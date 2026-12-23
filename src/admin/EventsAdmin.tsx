import { useState } from 'react';
import { Link } from 'react-router-dom';
import { store } from '../data/store';
import { useAsync } from '../lib/useAsync';
import { formatDate, periodOf } from '../lib/dates';
import { Icon } from '../components/Icon';
import { PageHead, errMsg, useToast } from './ui';
import type { EventItem } from '../data/types';

const LABEL = { month: 'Este mes', upcoming: 'Próximo', past: 'Realizado' } as const;

export function EventsAdmin() {
  const { data, loading, setData } = useAsync(() => store.listEvents(true), []);
  const [q, setQ] = useState('');
  const toast = useToast();
  const list = (data ?? []).filter((e) => e.title.toLowerCase().includes(q.toLowerCase()));

  const remove = async (e: EventItem) => {
    if (!confirm(`¿Eliminar "${e.title}" con todas sus fotos y videos? Esta acción no se puede deshacer.`)) return;
    try {
      await store.deleteEvent(e.id);
      setData((data ?? []).filter((x) => x.id !== e.id));
      toast('Evento eliminado.');
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  const togglePublish = async (e: EventItem) => {
    try {
      const saved = await store.saveEvent({ ...e, published: !e.published });
      setData((data ?? []).map((x) => (x.id === e.id ? saved : x)));
      toast(saved.published ? 'Evento publicado.' : 'Evento oculto del sitio.');
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  return (
    <>
      <PageHead
        title="Eventos"
        text="Publica eventos de este mes, próximos y los ya realizados con sus fotos y videos. En el sitio se ordenan solos según la fecha."
        actions={<Link to="/admin/eventos/nuevo" className="a-btn a-btn--primary"><Icon name="plus" size={16} /> Nuevo evento</Link>}
      />
      <input className="a-input a-search" placeholder="Buscar evento…" value={q} onChange={(e) => setQ(e.target.value)} />
      {loading ? (
        <div className="center a-pad"><span className="spinner" /></div>
      ) : list.length === 0 ? (
        <p className="a-empty">{q ? 'Ningún evento coincide con la búsqueda.' : 'Todavía no hay eventos. Crea el primero.'}</p>
      ) : (
        <ul className="a-list">
          {list.map((e) => {
            const p = periodOf(e.date, e.end_date);
            return (
              <li key={e.id} className="a-row">
                <Link to={`/admin/eventos/${e.id}`} className="a-row-img">
                  {e.cover_url ? <img src={store.resolve(e.cover_url)} alt="" /> : <span className="img-empty" />}
                </Link>
                <div className="a-row-body">
                  <Link to={`/admin/eventos/${e.id}`} className="a-row-title">{e.title || 'Sin título'}</Link>
                  <span className="a-row-meta">
                    {formatDate(e.date, e.end_date)} · <span className={`a-chip a-chip--${p}`}>{LABEL[p]}</span>
                    {!e.published && <span className="a-chip a-chip--draft">Oculto</span>}
                  </span>
                </div>
                <div className="a-row-actions">
                  <button className="icon-btn" title={e.published ? 'Ocultar del sitio' : 'Publicar'} aria-label={e.published ? 'Ocultar del sitio' : 'Publicar'} onClick={() => togglePublish(e)}>
                    <Icon name={e.published ? 'eye' : 'close'} size={16} />
                  </button>
                  {e.published && <a className="icon-btn" href={`/eventos/${e.id}`} target="_blank" rel="noopener noreferrer" title="Ver en el sitio" aria-label="Ver en el sitio"><Icon name="external" size={16} /></a>}
                  <Link className="icon-btn" to={`/admin/eventos/${e.id}`} title="Editar" aria-label="Editar"><Icon name="edit" size={16} /></Link>
                  <button className="icon-btn icon-btn--danger" title="Eliminar" aria-label="Eliminar" onClick={() => remove(e)}><Icon name="trash" size={16} /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
