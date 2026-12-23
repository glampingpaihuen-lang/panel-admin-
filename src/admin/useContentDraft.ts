import { useEffect, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { store } from '../data/store';
import type { SiteContent } from '../data/types';
import { errMsg, useToast } from './ui';

const urlsIn = (obj: unknown, out = new Set<string>()) => {
  if (typeof obj === 'string') out.add(obj);
  else if (obj && typeof obj === 'object') Object.values(obj).forEach((v) => urlsIn(v, out));
  return out;
};

/** Copia editable del contenido del sitio; al guardar borra los archivos que ya no se usan. */
export function useContentDraft() {
  const { content, save } = useContent();
  const [draft, setDraft] = useState<SiteContent>(content);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  useEffect(() => setDraft(content), [content]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(content);

  const update = <S extends keyof SiteContent>(section: S, patch: Partial<SiteContent[S]>) =>
    setDraft((d) => ({ ...d, [section]: { ...d[section], ...patch } }));

  const commit = async () => {
    setSaving(true);
    try {
      const before = urlsIn(content);
      const after = urlsIn(draft);
      await save(draft);
      await Promise.all([...before].filter((u) => !after.has(u)).map((u) => store.removeFile(u)));
      toast('Cambios guardados y publicados.');
    } catch (e) {
      toast(`No se pudo guardar: ${errMsg(e)}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return { draft, update, dirty, saving, commit, reset: () => setDraft(content) };
}
