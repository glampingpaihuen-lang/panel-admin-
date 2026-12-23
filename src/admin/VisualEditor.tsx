import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SITE_URL, store } from '../data/store';
import type { SiteContent, Unit } from '../data/types';
import { useContent } from '../context/ContentContext';
import { Icon } from '../components/Icon';
import { ImageField, LinesInput, TextArea, TextInput, errMsg, useToast } from './ui';

/*
 * Editor visual: muestra la página web real en un marco. Al tocar un texto o una
 * foto, aquí al lado aparece el campo para cambiarlo y se ve en vivo. Lo
 * cambiado queda marcado en dorado hasta que se guarda.
 */

type Kind = 'text' | 'title' | 'textarea' | 'lines' | 'image' | 'link';
interface Selection { path: string; kind: Kind; label: string }

const PAGES = [
  { to: '/', label: 'Inicio' },
  { to: '/hotel', label: 'Hotel' },
  { to: '/glamping', label: 'Glamping' },
  { to: '/eventos', label: 'Eventos' },
];
const SITE_ORIGIN = new URL(SITE_URL).origin;
const UNIT_FIELDS: Record<string, string> = { name: 'Nombre', description: 'Descripción', features: 'Características', image_url: 'Foto' };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function getAt(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), obj);
}
function setAt<T>(obj: T, path: string, value: unknown): T {
  const out = clone(obj) as Record<string, unknown>;
  const keys = path.split('.');
  let cur: Record<string, unknown> = out;
  keys.slice(0, -1).forEach((k) => {
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {};
    cur = cur[k] as Record<string, unknown>;
  });
  cur[keys[keys.length - 1]] = value;
  return out as T;
}
/** 'unit:u-g1.name' → ['u-g1', 'name'] */
const unitPath = (p: string) => (p.startsWith('unit:') ? (p.slice(5).split('.') as [string, string]) : null);

export function VisualEditor() {
  const { content, save } = useContent();
  const toast = useToast();
  const [params] = useSearchParams();
  const startPage = PAGES.some((p) => p.to === params.get('p')) ? params.get('p')! : '/';

  const [saved, setSaved] = useState<SiteContent>(() => clone(content));
  const [draft, setDraft] = useState<SiteContent>(() => clone(content));
  const [savedUnits, setSavedUnits] = useState<Unit[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [touched, setTouched] = useState<string[]>([]);
  const [sel, setSel] = useState<Selection | null>(null);
  const labels = useRef(new Map<string, { label: string; kind: Kind }>());
  const [page, setPage] = useState(startPage);
  const [device, setDevice] = useState<'desktop' | 'mobile'>(() => (window.innerWidth < 900 ? 'mobile' : 'desktop'));
  const [saving, setSaving] = useState(false);
  const [previewTick, setPreviewTick] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const src = useMemo(() => `${SITE_URL}${startPage}?editor=1`, [startPage]);

  // Cuando termina de cargar el contenido guardado (y aún no hay cambios), se toma como base.
  useEffect(() => {
    if (touched.length) return;
    setSaved(clone(content));
    setDraft(clone(content));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  useEffect(() => {
    store.listUnits().then((u) => {
      setSavedUnits(clone(u));
      setUnits(clone(u));
    });
  }, []);

  const valueOf = useCallback(
    (path: string, fromSaved = false) => {
      const up = unitPath(path);
      if (up) return (fromSaved ? savedUnits : units).find((u) => u.id === up[0])?.[up[1] as keyof Unit];
      return getAt(fromSaved ? saved : draft, path);
    },
    [draft, saved, units, savedUnits],
  );
  const dirty = useMemo(() => touched.filter((p) => !same(valueOf(p), valueOf(p, true))), [touched, valueOf]);

  const change = (path: string, value: unknown) => {
    const up = unitPath(path);
    if (up) setUnits((list) => list.map((u) => (u.id === up[0] ? { ...u, [up[1]]: value } : u)));
    else setDraft((d) => setAt(d, path, value));
    setTouched((t) => (t.includes(path) ? t : [...t, path]));
  };

  // Las fotos subidas en modo demostración viven solo en el panel: para verlas
  // dentro de la página se convierten a datos incrustados.
  const dataUrls = useRef(new Map<string, string>());
  const previewable = useCallback(<T,>(v: T): T => {
    const walk = (x: unknown): unknown => {
      if (typeof x === 'string' && x.startsWith('local:')) {
        const hit = dataUrls.current.get(x);
        if (hit) return hit;
        const blobUrl = store.resolve(x);
        if (blobUrl && !dataUrls.current.has(x)) {
          dataUrls.current.set(x, '');
          fetch(blobUrl)
            .then((r) => r.blob())
            .then((b) => new Promise<string>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.readAsDataURL(b); }))
            .then((d) => { dataUrls.current.set(x, d); setPreviewTick((n) => n + 1); });
        }
        return '';
      }
      if (Array.isArray(x)) return x.map(walk);
      if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, val]) => [k, walk(val)]));
      return x;
    };
    return walk(v) as T;
  }, []);

  const send = useCallback(
    (msg: Record<string, unknown>) => frame.current?.contentWindow?.postMessage({ source: 'rosalinda-admin', ...msg }, SITE_ORIGIN),
    [],
  );
  const pushState = useCallback(() => {
    send({ type: 'state', content: previewable(draft), units: units.length ? previewable(units) : null, dirty, selected: sel?.path ?? null });
  }, [send, previewable, draft, units, dirty, sel]);

  useEffect(() => { pushState(); }, [pushState, previewTick]);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      // Solo se escuchan los avisos del marco con la página.
      if (e.source !== frame.current?.contentWindow || e.data?.source !== 'rosalinda-site') return;
      const d = e.data;
      if (d.type === 'ready') pushState();
      else if (d.type === 'location') setPage(d.path);
      else if (d.type === 'select') {
        labels.current.set(d.path, { label: d.label, kind: d.kind });
        setSel({ path: d.path, kind: d.kind, label: d.label });
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [pushState]);

  useEffect(() => {
    if (!dirty.length) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  const goTo = (to: string) => {
    setSel(null);
    send({ type: 'navigate', to });
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      const contentDirty = dirty.some((p) => !unitPath(p));
      if (contentDirty) await save(draft);
      const changedUnits = units.filter((u) => !same(u, savedUnits.find((s) => s.id === u.id)));
      for (const u of changedUnits) await store.saveUnit(u);
      setSaved(clone(draft));
      setSavedUnits(clone(units));
      setTouched([]);
      toast(`Listo: ${dirty.length} ${dirty.length === 1 ? 'cambio publicado' : 'cambios publicados'}.`);
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setSaving(false);
    }
  };
  const discard = () => {
    if (!confirm('¿Descartar todos los cambios sin guardar?')) return;
    setDraft(clone(saved));
    setUnits(clone(savedUnits));
    setTouched([]);
    setSel(null);
  };

  const labelOf = (p: string) => {
    const known = labels.current.get(p)?.label;
    if (known) return known;
    const up = unitPath(p);
    if (up) {
      const u = units.find((x) => x.id === up[0]);
      return `${UNIT_FIELDS[up[1]] ?? up[1]} · ${u?.name ?? 'Alojamiento'}`;
    }
    return p.split('.').slice(-2).join(' › ').replace(/_/g, ' ');
  };

  return (
    <div className={`ve ${sel ? 'has-sel' : ''}`}>
      <div className="ve-bar">
        <div className="ve-pages">
          {PAGES.map((p) => (
            <button key={p.to} className={`ve-page ${page === p.to ? 'is-active' : ''}`} onClick={() => goTo(p.to)}>{p.label}</button>
          ))}
        </div>
        <div className="ve-devices">
          <button className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')} aria-label="Ver como computador" title="Computador"><Icon name="grid" size={16} /> <span>Computador</span></button>
          <button className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')} aria-label="Ver como celular" title="Celular"><Icon name="phone" size={16} /> <span>Celular</span></button>
        </div>
        <div className="ve-save">
          {dirty.length > 0 && <span className="ve-count"><i />{dirty.length} {dirty.length === 1 ? 'cambio' : 'cambios'}</span>}
          <button className="a-btn a-btn--ghost" onClick={discard} disabled={!dirty.length || saving}>Descartar</button>
          <button className="ve-publish" onClick={saveAll} disabled={!dirty.length || saving}>{saving ? 'Guardando…' : 'Guardar y publicar'}</button>
        </div>
      </div>

      <div className="ve-body">
        <div className={`ve-stage ve-stage--${device}`}>
          <iframe ref={frame} src={src} title="Vista de la página web" className="ve-frame" />
        </div>

        <aside className="ve-panel">
          {sel ? (
            <SelectionEditor key={sel.path} sel={sel} value={valueOf(sel.path)} changed={dirty.includes(sel.path)} onChange={(v) => change(sel.path, v)} onRevert={() => change(sel.path, clone(valueOf(sel.path, true)))} onClose={() => setSel(null)} />
          ) : (
            <div className="ve-help">
              <span className="ve-help-icon"><Icon name="edit" size={22} /></span>
              <h3>Toca lo que quieras cambiar</h3>
              <p>Haz clic en cualquier <b>texto</b> o <b>foto</b> de la página. Aquí aparece para editarlo y ves el resultado al instante.</p>
              <ul className="ve-legend">
                <li><i className="is-hover" /> Lo que se puede cambiar se marca en azul al pasar el mouse.</li>
                <li><i className="is-edited" /> Lo que ya cambiaste queda en dorado.</li>
              </ul>
              {dirty.length > 0 && (
                <>
                  <h4>Cambios sin guardar</h4>
                  <ul className="ve-changes">
                    {dirty.map((p) => (
                      <li key={p}><button onClick={() => { send({ type: 'focus', path: p }); setSel({ path: p, kind: labels.current.get(p)?.kind ?? kindOf(valueOf(p), p), label: labelOf(p) }); }}><i />{labelOf(p)}</button></li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function kindOf(v: unknown, path: string): Kind {
  if (Array.isArray(v)) return 'lines';
  if (/image|logo|_url$/.test(path)) return 'image';
  if (typeof v === 'string' && v.length > 80) return 'textarea';
  return 'text';
}

function SelectionEditor({ sel, value, changed, onChange, onRevert, onClose }: { sel: Selection; value: unknown; changed: boolean; onChange: (v: unknown) => void; onRevert: () => void; onClose: () => void }) {
  const link = sel.path.startsWith('link:') ? sel.path.slice(5) : null;
  return (
    <div className="ve-edit">
      <div className="ve-edit-head">
        <div>
          <small>{changed ? 'Cambiado · sin guardar' : 'Editando'}</small>
          <h3>{sel.label || 'Elemento'}</h3>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><Icon name="close" size={18} /></button>
      </div>

      {link ? (
        <div className="ve-link">
          <p>Esta parte de la página se arma con la lista de <b>{sel.label}</b>. Para cambiarla, ábrela en su sección.</p>
          <Link to={link} className="a-btn a-btn--primary"><Icon name="arrowRight" size={16} /> Ir a {sel.label.split(' (')[0]}</Link>
        </div>
      ) : sel.kind === 'image' ? (
        <ImageField label="Foto" value={String(value ?? '')} onChange={onChange} folder="editor" />
      ) : sel.kind === 'lines' ? (
        <>
          <LinesInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} rows={8} />
          <p className="a-hint">Una por línea.</p>
        </>
      ) : sel.kind === 'textarea' ? (
        <TextArea value={String(value ?? '')} onChange={onChange} rows={6} autoFocus />
      ) : (
        <>
          <TextInput value={String(value ?? '')} onChange={onChange} autoFocus />
          {sel.kind === 'title' && <p className="a-hint">Escribe *entre asteriscos* la palabra que quieres en cursiva dorada.</p>}
        </>
      )}

      {!link && (
        <div className="ve-edit-foot">
          {changed && <button className="a-btn a-btn--sm a-btn--ghost" onClick={onRevert}><Icon name="arrowLeft" size={14} /> Volver a como estaba</button>}
          <button className="a-btn a-btn--sm" onClick={onClose}>Listo</button>
        </div>
      )}
    </div>
  );
}
