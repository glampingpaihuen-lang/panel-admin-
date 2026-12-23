import { useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { store } from '../data/store';
import type { MediaItem, MediaOwner } from '../data/types';
import { useAsync } from '../lib/useAsync';
import { embedUrl, MAX_VIDEO_MB, prepareImage } from '../lib/media';
import { MediaThumb } from '../components/MediaThumb';
import { Lightbox } from '../components/Lightbox';
import { Icon } from '../components/Icon';
import { errMsg, useToast } from './ui';

/**
 * Administra las fotos y videos de una galería: subir varios a la vez
 * (arrastrando o eligiendo), agregar enlaces de YouTube/Vimeo, escribir
 * descripciones, cambiar el orden y eliminar.
 */
export function MediaManager({ owner, ownerId = null }: { owner: MediaOwner; ownerId?: string | null }) {
  const { data, loading, reload, setData } = useAsync(() => store.listMedia(owner, ownerId), [owner, ownerId]);
  const items = data ?? [];
  const [uploading, setUploading] = useState<{ name: string; done: boolean; error?: string }[]>([]);
  const [drag, setDrag] = useState(false);
  const [link, setLink] = useState('');
  const [preview, setPreview] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const folder = owner === 'event' ? `eventos/${ownerId}` : owner;

  const nextOrder = () => (items.length ? Math.max(...items.map((i) => i.sort_order)) + 1 : 1);

  const uploadFiles = async (files: FileList | File[]) => {
    const list = [...files].filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
    if (!list.length) return toast('Elige fotos (JPG, PNG, WebP) o videos (MP4, MOV, WebM).', 'error');
    setUploading(list.map((f) => ({ name: f.name, done: false })));
    let order = nextOrder();
    let ok = 0;
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      try {
        const kind = f.type.startsWith('video/') ? 'video' : 'image';
        if (kind === 'video' && f.size > MAX_VIDEO_MB * 1024 * 1024)
          throw new Error(`supera ${MAX_VIDEO_MB} MB; súbelo a YouTube y agrega el enlace`);
        const { blob, name } = kind === 'image' ? await prepareImage(f) : { blob: f, name: f.name };
        const { url, path } = await store.upload(blob, folder, name);
        await store.addMedia({ owner_type: owner, owner_id: ownerId, kind, url, path, caption: '', sort_order: order++ });
        ok++;
        setUploading((u) => u.map((x, j) => (j === i ? { ...x, done: true } : x)));
      } catch (e) {
        setUploading((u) => u.map((x, j) => (j === i ? { ...x, done: true, error: errMsg(e) } : x)));
      }
    }
    await reload();
    if (ok) toast(ok === 1 ? 'Archivo agregado a la galería.' : `${ok} archivos agregados a la galería.`);
    setTimeout(() => setUploading((u) => u.filter((x) => x.error)), 1500);
  };

  const addLink = async () => {
    const url = link.trim();
    if (!embedUrl(url)) return toast('Pega un enlace válido de YouTube o Vimeo.', 'error');
    try {
      await store.addMedia({ owner_type: owner, owner_id: ownerId, kind: 'video', url, path: null, caption: '', sort_order: nextOrder() });
      setLink('');
      await reload();
      toast('Video agregado.');
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  const saveCaption = async (item: MediaItem, caption: string) => {
    if (caption === item.caption) return;
    try {
      await store.updateMedia(item.id, { caption });
      setData(items.map((i) => (i.id === item.id ? { ...i, caption } : i)));
      toast('Descripción guardada.');
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    const reordered = next.map((it, k) => ({ ...it, sort_order: k + 1 }));
    setData(reordered);
    try {
      const before = new Map(items.map((it) => [it.id, it.sort_order]));
      await Promise.all(reordered.filter((it) => before.get(it.id) !== it.sort_order).map((it) => store.updateMedia(it.id, { sort_order: it.sort_order })));
    } catch (e) {
      toast(errMsg(e), 'error');
      reload();
    }
  };

  const remove = async (item: MediaItem) => {
    if (!confirm('¿Eliminar este archivo de la galería? Esta acción no se puede deshacer.')) return;
    try {
      await store.deleteMedia(item);
      setData(items.filter((i) => i.id !== item.id));
      toast('Archivo eliminado.');
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <div className="media-manager">
      <div
        className={`dropzone ${drag ? 'is-drag' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => input.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
      >
        <Icon name="upload" size={30} stroke={1.2} />
        <strong>Arrastra aquí fotos y videos o haz clic para elegirlos</strong>
        <span>Puedes elegir varios a la vez. Fotos JPG, PNG o WebP · Videos MP4, MOV o WebM hasta {MAX_VIDEO_MB} MB</span>
        <input ref={input} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => { if (e.target.files) uploadFiles(e.target.files); e.target.value = ''; }} />
      </div>

      {uploading.length > 0 && (
        <ul className="upload-list">
          {uploading.map((u, i) => (
            <li key={i} className={u.error ? 'is-error' : u.done ? 'is-done' : ''}>
              {u.done ? <Icon name={u.error ? 'close' : 'check'} size={14} stroke={2} /> : <span className="spinner spinner--sm" />}
              <span>{u.name}</span>
              {u.error && <em>{u.error}</em>}
            </li>
          ))}
        </ul>
      )}

      <div className="link-row">
        <Icon name="video" size={18} />
        <input className="a-input" placeholder="O pega un enlace de YouTube o Vimeo" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addLink()} />
        <button type="button" className="a-btn" onClick={addLink} disabled={!link.trim()}>Agregar video</button>
      </div>

      {loading ? (
        <div className="center a-pad"><span className="spinner" /></div>
      ) : items.length === 0 ? (
        <p className="a-empty">Esta galería aún no tiene fotos ni videos.</p>
      ) : (
        <>
          <p className="a-muted">{items.length} {items.length === 1 ? 'archivo' : 'archivos'} · El orden aquí es el orden en el sitio.</p>
          <ul className="media-grid">
            {items.map((it, i) => (
              <li key={it.id} className="media-tile">
                <button type="button" className="media-tile-img" onClick={() => setPreview(i)} aria-label="Ver en grande">
                  <MediaThumb item={it} />
                  <span className="media-kind">{it.kind === 'video' ? 'Video' : 'Foto'}</span>
                </button>
                <input className="a-input a-input--sm" placeholder="Descripción (opcional)" defaultValue={it.caption} onBlur={(e) => saveCaption(it, e.target.value.trim())} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
                <div className="media-tile-actions">
                  <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Mover antes" title="Mover antes"><Icon name="arrowLeft" size={15} /></button>
                  <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Mover después" title="Mover después"><Icon name="arrowRight" size={15} /></button>
                  <button type="button" className="icon-btn icon-btn--danger" onClick={() => remove(it)} aria-label="Eliminar" title="Eliminar"><Icon name="trash" size={15} /></button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <AnimatePresence>{preview !== null && <Lightbox key="lb" items={items} index={preview} onClose={() => setPreview(null)} onIndex={setPreview} />}</AnimatePresence>
    </div>
  );
}
