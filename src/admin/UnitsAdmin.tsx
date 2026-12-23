import { useEffect, useRef, useState } from 'react';
import { store } from '../data/store';
import type { Unit, UnitCategory } from '../data/types';
import { useAsync } from '../lib/useAsync';
import { Icon } from '../components/Icon';
import { Card, Field, ImageField, LinesInput, PageHead, TextArea, TextInput, errMsg, useToast } from './ui';

const blank = (category: UnitCategory, sort_order: number): Omit<Unit, 'id'> => ({
  category, name: '', description: '', capacity: '', bed: '', size: '', price: '', features: [], image_url: '', image_path: null, sort_order,
});

export function UnitsAdmin() {
  const [cat, setCat] = useState<UnitCategory>('glamping');
  const { data, loading, reload } = useAsync(() => store.listUnits(cat), [cat]);
  const [editing, setEditing] = useState<(Omit<Unit, 'id'> & { id?: string }) | null>(null);
  const [originalImg, setOriginalImg] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (editing) formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [editing?.id, editing === null]);
  const list = data ?? [];
  const noun = cat === 'glamping' ? 'domo' : 'habitación';

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name.trim()) return toast('Escribe el nombre.', 'error');
    setSaving(true);
    try {
      const saved = await store.saveUnit({ ...editing, name: editing.name.trim() });
      if (originalImg && originalImg !== saved.image_url) await store.removeFile(originalImg);
      setEditing(null);
      await reload();
      toast('Guardado.');
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (u: Unit) => {
    if (!confirm(`¿Eliminar "${u.name}"? Esta acción no se puede deshacer.`)) return;
    try {
      await store.deleteUnit(u);
      await reload();
      toast('Eliminado.');
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    try {
      await Promise.all(next.map((u, k) => (u.sort_order !== k + 1 ? store.saveUnit({ ...u, sort_order: k + 1 }) : null)));
      await reload();
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  const open = (u: Omit<Unit, 'id'> & { id?: string }) => {
    setEditing(u);
    setOriginalImg(u.image_url);
  };

  const editor = editing && (
        <form onSubmit={save} ref={formRef} className="a-unit-form">
          <Card title={editing.id ? `Editar ${noun}` : `Nuevo ${noun}`}>
            <div className="a-grid">
              <Field label="Nombre *" wide><TextInput value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} required /></Field>
              <Field label="Descripción" wide><TextArea value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} rows={3} /></Field>
              <Field label="Capacidad"><TextInput value={editing.capacity} onChange={(v) => setEditing({ ...editing, capacity: v })} placeholder="Ej.: 2 personas" /></Field>
              <Field label="Cama"><TextInput value={editing.bed} onChange={(v) => setEditing({ ...editing, bed: v })} placeholder="Ej.: Cama king" /></Field>
              <Field label="Tamaño"><TextInput value={editing.size} onChange={(v) => setEditing({ ...editing, size: v })} placeholder="Ej.: 28 m²" /></Field>
              <Field label="Tarifa" hint="Déjalo vacío para no mostrar precio"><TextInput value={editing.price} onChange={(v) => setEditing({ ...editing, price: v })} placeholder="Ej.: Desde $350.000 / noche" /></Field>
              <Field label="Características" hint="Una por línea" wide><LinesInput value={editing.features} onChange={(v) => setEditing({ ...editing, features: v })} rows={4} /></Field>
            </div>
            <div className="a-grid a-grid--media">
              <ImageField label="Foto principal" value={editing.image_url} onChange={(v) => setEditing({ ...editing, image_url: v })} folder={`alojamientos/${cat}`} />
            </div>
            <div className="a-form-foot">
              <button type="button" className="a-btn a-btn--ghost" onClick={() => setEditing(null)}>Cancelar</button>
              <button className="a-btn a-btn--primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
            </div>
          </Card>
        </form>
  );

  return (
    <>
      <PageHead
        title="Domos y habitaciones"
        text="Las fichas de alojamiento que se muestran en las páginas Glamping y Hotel, Toca «Editar textos y foto» para cambiar el nombre, la descripción, la capacidad, la tarifa, las características y la foto."
        actions={<button className="a-btn a-btn--primary" onClick={() => open(blank(cat, list.length + 1))}><Icon name="plus" size={16} /> Agregar {noun}</button>}
      />
      <div className="a-tabs">
        <button className={`a-tab ${cat === 'glamping' ? 'is-active' : ''}`} onClick={() => { setCat('glamping'); setEditing(null); }}>Domos (glamping)</button>
        <button className={`a-tab ${cat === 'hotel' ? 'is-active' : ''}`} onClick={() => { setCat('hotel'); setEditing(null); }}>Habitaciones (hotel)</button>
      </div>

      {editing && !editing.id && editor}

      {loading ? (
        <div className="center a-pad"><span className="spinner" /></div>
      ) : list.length === 0 ? (
        <p className="a-empty">No hay fichas todavía. Si no agregas ninguna, la sección no se muestra en el sitio.</p>
      ) : (
        <ul className="a-list">
          {list.map((u, i) => editing?.id === u.id ? (
            <li key={u.id} className="a-row-editing">{editor}</li>
          ) : (
            <li key={u.id} className="a-row">
              <button className="a-row-img" onClick={() => open(u)}>{u.image_url ? <img src={store.resolve(u.image_url)} alt="" /> : <span className="img-empty" />}</button>
              <div className="a-row-body">
                <button className="a-row-title" onClick={() => open(u)}>{u.name}</button>
                <span className="a-row-meta">{[u.capacity, u.bed, u.price].filter(Boolean).join(' · ') || u.description || 'Sin detalles'}</span>
              </div>
              <div className="a-row-actions">
                <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir" title="Subir"><Icon name="up" size={16} /></button>
                <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Bajar" title="Bajar"><Icon name="down" size={16} /></button>
                <button className="a-btn a-btn--sm" onClick={() => open(u)}><Icon name="edit" size={15} /> Editar textos y foto</button>
                <button className="icon-btn icon-btn--danger" onClick={() => remove(u)} aria-label="Eliminar" title="Eliminar"><Icon name="trash" size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
