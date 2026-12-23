import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { store } from '../data/store';
import { prepareImage } from '../lib/media';
import { Icon } from '../components/Icon';

/* ---------- Avisos ---------- */
type Toast = { id: number; text: string; kind: 'ok' | 'error' };
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.kind}`}>
            <Icon name={t.kind === 'ok' ? 'check' : 'close'} size={16} stroke={2} /> {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

/* ---------- Campos ---------- */
export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`a-field ${wide ? 'a-field--wide' : ''}`}>
      <span className="a-label">{label}</span>
      {children}
      {hint && <span className="a-hint">{hint}</span>}
    </label>
  );
}

export function TextInput({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  return <input className="a-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function TextArea({ value, onChange, rows = 4, ...rest }: { value: string; onChange: (v: string) => void; rows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'>) {
  return <textarea className="a-input" rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

/** Lista editable: un elemento por línea. */
export function LinesInput({ value, onChange, rows = 6 }: { value: string[]; onChange: (v: string[]) => void; rows?: number }) {
  const [text, setText] = useState(value.join('\n'));
  return (
    <textarea
      className="a-input"
      rows={rows}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

/** Imagen única (portadas, fotos de habitaciones…): subir, reemplazar o pegar un enlace. */
export function ImageField({ value, onChange, folder, label, accept = 'image/*' }: { value: string; onChange: (url: string) => void; folder: string; label: string; accept?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const isVideo = accept.startsWith('video');

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      if (isVideo && file.size > 50 * 1024 * 1024) throw new Error('El video supera 50 MB. Usa un enlace de YouTube o comprímelo.');
      const { blob, name } = isVideo ? { blob: file, name: file.name } : await prepareImage(file);
      const { url } = await store.upload(blob, folder, name);
      onChange(url);
      toast('Archivo subido. Recuerda guardar los cambios.');
    } catch (e) {
      toast(`No se pudo subir: ${errMsg(e)}`, 'error');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const src = store.resolve(value);
  return (
    <div className="a-field a-image-field">
      <span className="a-label">{label}</span>
      <div
        className={`a-image-box ${busy ? 'is-busy' : ''}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
      >
        {src ? (
          isVideo ? <video src={src} muted playsInline controls /> : <img src={src} alt="" />
        ) : (
          <span className="a-image-empty"><Icon name={isVideo ? 'video' : 'image'} size={28} stroke={1.2} />Sin {isVideo ? 'video' : 'imagen'}</span>
        )}
        {busy && <span className="a-image-busy"><span className="spinner" /></span>}
      </div>
      <div className="a-image-actions">
        <button type="button" className="a-btn a-btn--sm" onClick={() => input.current?.click()} disabled={busy}>
          <Icon name="upload" size={15} /> {value ? 'Reemplazar' : 'Subir'}
        </button>
        {value && (
          <button type="button" className="a-btn a-btn--sm a-btn--ghost" onClick={() => onChange('')} disabled={busy}>
            Quitar
          </button>
        )}
      </div>
      <input ref={input} type="file" accept={accept} hidden onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="a-card">
      {(title || actions) && (
        <header className="a-card-head">
          {title && <h2>{title}</h2>}
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHead({ title, text, actions }: { title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="a-page-head">
      <div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {actions && <div className="a-page-actions">{actions}</div>}
    </div>
  );
}
