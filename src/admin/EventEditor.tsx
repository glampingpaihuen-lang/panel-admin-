import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { store } from '../data/store';
import type { EventItem } from '../data/types';
import { todayISO } from '../lib/dates';
import { Icon } from '../components/Icon';
import { Card, Field, ImageField, PageHead, TextArea, TextInput, errMsg, useToast } from './ui';
import { MediaManager } from './MediaManager';

const EMPTY: Omit<EventItem, 'id'> = {
  title: '', summary: '', description: '', date: todayISO(), end_date: null, time: '', location: '', price: '', cover_url: '', cover_path: null, published: true,
};

export function EventEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const toast = useToast();
  const [ev, setEv] = useState<Omit<EventItem, 'id'> & { id?: string }>(EMPTY);
  const [original, setOriginal] = useState<string>('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) {
      setEv({ ...EMPTY, date: todayISO() });
      setOriginal('');
      setLoading(false);
      return;
    }
    store.getEvent(id!).then((e) => {
      if (e) {
        setEv(e);
        setOriginal(e.cover_url);
      }
      setLoading(false);
    });
  }, [id, isNew]);

  const set = <K extends keyof EventItem>(k: K, v: EventItem[K]) => setEv((p) => ({ ...p, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ev.title.trim()) return toast('Escribe el nombre del evento.', 'error');
    if (!ev.date) return toast('Elige la fecha del evento.', 'error');
    if (ev.end_date && ev.end_date < ev.date) return toast('La fecha final no puede ser anterior a la inicial.', 'error');
    setSaving(true);
    try {
      const saved = await store.saveEvent({ ...ev, title: ev.title.trim(), end_date: ev.end_date || null });
      if (original && original !== saved.cover_url) await store.removeFile(original);
      setOriginal(saved.cover_url);
      setEv(saved);
      toast(isNew ? 'Evento creado. Ahora puedes agregar fotos y videos.' : 'Cambios guardados.');
      if (isNew) navigate(`/admin/eventos/${saved.id}`, { replace: true });
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="center a-pad"><span className="spinner" /></div>;
  if (!isNew && !ev.id) return <p className="a-empty">Este evento no existe. <Link to="/admin/eventos">Volver</Link></p>;

  return (
    <>
      <Link to="/admin/eventos" className="a-back"><Icon name="arrowLeft" size={15} /> Eventos</Link>
      <PageHead title={isNew ? 'Nuevo evento' : ev.title || 'Editar evento'} actions={!isNew && ev.published ? <a className="a-btn" href={`/eventos/${ev.id}`} target="_blank" rel="noopener noreferrer"><Icon name="external" size={15} /> Ver en el sitio</a> : undefined} />
      <form onSubmit={save}>
        <Card title="Información del evento">
          <div className="a-grid">
            <Field label="Nombre del evento *" wide><TextInput value={ev.title} onChange={(v) => set('title', v)} required placeholder="Ej.: Noche de fogata y música en vivo" /></Field>
            <Field label="Fecha *"><TextInput type="date" value={ev.date} onChange={(v) => set('date', v)} required /></Field>
            <Field label="Fecha final" hint="Solo si dura varios días"><TextInput type="date" value={ev.end_date ?? ''} onChange={(v) => set('end_date', v || null)} min={ev.date} /></Field>
            <Field label="Hora"><TextInput value={ev.time} onChange={(v) => set('time', v)} placeholder="Ej.: 7:00 p. m." /></Field>
            <Field label="Lugar"><TextInput value={ev.location} onChange={(v) => set('location', v)} placeholder="Ej.: Jardín principal" /></Field>
            <Field label="Valor"><TextInput value={ev.price} onChange={(v) => set('price', v)} placeholder="Ej.: $80.000 por persona, Consultar…" /></Field>
            <Field label="Frase corta" hint="Aparece en la tarjeta del evento" wide><TextInput value={ev.summary} onChange={(v) => set('summary', v)} maxLength={140} /></Field>
            <Field label="Descripción y detalles" hint="Deja una línea en blanco para separar párrafos" wide><TextArea value={ev.description} onChange={(v) => set('description', v)} rows={7} /></Field>
          </div>
          <div className="a-grid a-grid--media">
            <ImageField label="Foto de portada" value={ev.cover_url} onChange={(v) => set('cover_url', v)} folder="eventos/portadas" />
            <label className="a-switch">
              <input type="checkbox" checked={ev.published} onChange={(e) => set('published', e.target.checked)} />
              <span className="a-switch-ui" />
              <span><b>Publicado</b><small>{ev.published ? 'Visible en el sitio' : 'Oculto: solo lo ves tú'}</small></span>
            </label>
          </div>
          <div className="a-form-foot">
            <button className="a-btn a-btn--primary" disabled={saving}>{saving ? 'Guardando…' : isNew ? 'Crear evento' : 'Guardar cambios'}</button>
          </div>
        </Card>
      </form>

      <Card title="Fotografías y videos del evento">
        {isNew ? <p className="a-muted">Primero crea el evento; después podrás subir sus fotos y videos aquí mismo.</p> : <MediaManager owner="event" ownerId={ev.id} />}
      </Card>
    </>
  );
}
