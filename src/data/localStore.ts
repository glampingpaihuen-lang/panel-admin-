/**
 * Modo demostración: se usa cuando no hay claves de Supabase en el archivo .env.
 * Los datos se guardan en el navegador (localStorage + IndexedDB para fotos y
 * videos), así el panel funciona de verdad para probarlo, pero los cambios
 * solo los ve quien los hizo en ese navegador. Para publicar, conecta Supabase.
 */
import type { Store } from './store';
import { uid } from './uid';
import type { EventItem, MediaItem, SiteContent, Unit } from './types';
import { SAMPLE_EVENTS, SAMPLE_MEDIA, SAMPLE_UNITS } from './defaults';

const KEY = 'rosalinda-demo-v1';
const AUTH_KEY = 'rosalinda-demo-auth';
export const DEMO_PASSWORD = '2026';

interface DB {
  content: Partial<SiteContent> | null;
  events: EventItem[];
  media: MediaItem[];
  units: Unit[];
}

const seed = (): DB => ({
  content: null,
  events: structuredClone(SAMPLE_EVENTS),
  media: structuredClone(SAMPLE_MEDIA),
  units: structuredClone(SAMPLE_UNITS),
});

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {
    /* datos dañados: se vuelve al contenido de ejemplo */
  }
  return seed();
}

/* ---------- IndexedDB mínimo para archivos ---------- */
const IDB_NAME = 'rosalinda-files';
function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('files');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbTx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', mode);
    const req = fn(tx.objectStore('files'));
    tx.oncomplete = () => resolve(req ? (req.result as T) : undefined);
    tx.onerror = () => reject(tx.error);
  });
}

export function createLocalStore(): Store {
  let db = load();
  const blobUrls = new Map<string, string>();
  const persist = () => localStorage.setItem(KEY, JSON.stringify(db));
  const delay = <T,>(v: T) => Promise.resolve(structuredClone(v));

  const s: Store = {
    mode: 'demo',

    async init() {
      try {
        const keys = (await idbTx<IDBValidKey[]>('readonly', (st) => st.getAllKeys())) ?? [];
        const values = (await idbTx<Blob[]>('readonly', (st) => st.getAll())) ?? [];
        keys.forEach((k, i) => blobUrls.set(String(k), URL.createObjectURL(values[i])));
      } catch {
        /* IndexedDB no disponible (modo privado): solo se pierden archivos subidos */
      }
    },

    resolve(url) {
      if (url?.startsWith('local:')) return blobUrls.get(url.slice(6)) ?? '';
      return url;
    },

    getContent: async () => delay(db.content),
    async saveContent(content) {
      db.content = content;
      persist();
    },

    async listEvents(includeDrafts = false) {
      const list = db.events.filter((e) => includeDrafts || e.published);
      return delay(list.sort((a, b) => b.date.localeCompare(a.date)));
    },
    getEvent: async (id) => delay(db.events.find((e) => e.id === id) ?? null),
    async saveEvent(ev) {
      const item = { ...ev, id: ev.id ?? uid(), created_at: ev.created_at ?? new Date().toISOString() } as EventItem;
      const i = db.events.findIndex((e) => e.id === item.id);
      if (i >= 0) db.events[i] = item;
      else db.events.push(item);
      persist();
      return delay(item);
    },
    async deleteEvent(id) {
      const ev = db.events.find((e) => e.id === id);
      for (const m of db.media.filter((m) => m.owner_type === 'event' && m.owner_id === id)) await s.removeFile(m.url);
      await s.removeFile(ev?.cover_url);
      db.media = db.media.filter((m) => !(m.owner_type === 'event' && m.owner_id === id));
      db.events = db.events.filter((e) => e.id !== id);
      persist();
    },

    async listMedia(owner, ownerId = null) {
      const list = db.media.filter((m) => m.owner_type === owner && (owner !== 'event' || m.owner_id === ownerId));
      return delay(list.sort((a, b) => a.sort_order - b.sort_order));
    },
    async addMedia(item) {
      const full = { ...item, id: uid(), created_at: new Date().toISOString() };
      db.media.push(full);
      persist();
      return delay(full);
    },
    async updateMedia(id, patch) {
      db.media = db.media.map((m) => (m.id === id ? { ...m, ...patch, id } : m));
      persist();
    },
    async deleteMedia(item) {
      await s.removeFile(item.url);
      db.media = db.media.filter((m) => m.id !== item.id);
      persist();
    },

    async listUnits(category) {
      const list = db.units.filter((u) => !category || u.category === category);
      return delay(list.sort((a, b) => a.sort_order - b.sort_order));
    },
    async saveUnit(u) {
      const item = { ...u, id: u.id ?? uid() } as Unit;
      const i = db.units.findIndex((x) => x.id === item.id);
      if (i >= 0) db.units[i] = item;
      else db.units.push(item);
      persist();
      return delay(item);
    },
    async deleteUnit(u) {
      await s.removeFile(u.image_url);
      db.units = db.units.filter((x) => x.id !== u.id);
      persist();
    },

    async upload(file) {
      const id = uid();
      await idbTx('readwrite', (st) => st.put(file, id));
      blobUrls.set(id, URL.createObjectURL(file));
      return { url: `local:${id}`, path: id };
    },
    async removeFile(url) {
      if (!url?.startsWith('local:')) return;
      const id = url.slice(6);
      await idbTx('readwrite', (st) => st.delete(id));
      const b = blobUrls.get(id);
      if (b) URL.revokeObjectURL(b);
      blobUrls.delete(id);
    },

    getUser: async () => (sessionStorage.getItem(AUTH_KEY) ? 'demo' : null),
    async signIn(_email, password) {
      if (password !== DEMO_PASSWORD) throw new Error('Contraseña incorrecta.');
      sessionStorage.setItem(AUTH_KEY, '1');
    },
    async signOut() {
      sessionStorage.removeItem(AUTH_KEY);
    },
  };

  return s;
}

/** Borra todo lo guardado en modo demostración y vuelve al contenido de ejemplo. */
export async function resetDemo() {
  localStorage.removeItem(KEY);
  await new Promise<void>((r) => {
    const req = indexedDB.deleteDatabase(IDB_NAME);
    req.onsuccess = req.onerror = req.onblocked = () => r();
  });
}
