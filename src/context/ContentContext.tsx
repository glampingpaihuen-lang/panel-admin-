import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { store } from '../data/store';
import { DEFAULT_CONTENT } from '../data/defaults';
import type { SiteContent } from '../data/types';

/** Mezcla lo guardado con los valores por defecto, para que nunca falte un campo. */
function merge<T>(base: T, saved: unknown): T {
  if (saved === undefined || saved === null) return base;
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return saved as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
    out[k] = k in out ? merge(out[k], v) : v;
  }
  return out as T;
}

interface Ctx {
  content: SiteContent;
  ready: boolean;
  reload: () => Promise<void>;
  save: (c: SiteContent) => Promise<void>;
}

const ContentContext = createContext<Ctx | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try {
      const saved = await store.getContent();
      setContent(merge(DEFAULT_CONTENT, saved));
    } catch (e) {
      console.error('No se pudo cargar el contenido', e);
    } finally {
      setReady(true);
    }
  }, []);

  const save = useCallback(async (c: SiteContent) => {
    await store.saveContent(c);
    setContent(c);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return <ContentContext.Provider value={{ content, ready, reload, save }}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const c = useContext(ContentContext);
  if (!c) throw new Error('useContent fuera de ContentProvider');
  return c;
}
