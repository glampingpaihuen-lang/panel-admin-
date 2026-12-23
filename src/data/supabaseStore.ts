/**
 * Almacenamiento real: base de datos y archivos en Supabase.
 * Las tablas, permisos y el bucket "media" se crean con supabase/schema.sql.
 */
import { createClient } from '@supabase/supabase-js';
import type { Store } from './store';
import { uid } from './uid';
import type { EventItem, MediaItem, SiteContent, Unit } from './types';

const BUCKET = 'media';

export function createSupabaseStore(url: string, key: string): Store {
  // La sesión queda guardada en el equipo: solo se pide la contraseña la primera vez.
  const sb = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
  const marker = `/storage/v1/object/public/${BUCKET}/`;

  const check = <T,>(res: { data: T; error: { message: string } | null }): T => {
    if (res.error) throw new Error(res.error.message);
    return res.data;
  };

  const s: Store = {
    mode: 'supabase',
    async init() {},
    resolve: (u) => u,

    async getContent() {
      const data = check(await sb.from('site_content').select('data').eq('id', 1).maybeSingle());
      return (data?.data as Partial<SiteContent> | undefined) ?? null;
    },
    async saveContent(content) {
      check(await sb.from('site_content').upsert({ id: 1, data: content, updated_at: new Date().toISOString() }));
    },

    async listEvents(includeDrafts = false) {
      let q = sb.from('events').select('*').order('date', { ascending: false });
      if (!includeDrafts) q = q.eq('published', true);
      return check(await q) as EventItem[];
    },
    async getEvent(id) {
      return check(await sb.from('events').select('*').eq('id', id).maybeSingle()) as EventItem | null;
    },
    async saveEvent(ev) {
      const row = { ...ev, id: ev.id ?? uid() };
      delete (row as Partial<EventItem>).created_at;
      return check(await sb.from('events').upsert(row).select().single()) as EventItem;
    },
    async deleteEvent(id) {
      const media = await s.listMedia('event', id);
      const ev = await s.getEvent(id);
      await Promise.all([...media.map((m) => s.removeFile(m.url)), s.removeFile(ev?.cover_url)]);
      check(await sb.from('media').delete().eq('owner_type', 'event').eq('owner_id', id));
      check(await sb.from('events').delete().eq('id', id));
    },

    async listMedia(owner, ownerId = null) {
      let q = sb.from('media').select('*').eq('owner_type', owner).order('sort_order').order('created_at');
      if (owner === 'event') q = q.eq('owner_id', ownerId);
      return check(await q) as MediaItem[];
    },
    async addMedia(item) {
      return check(await sb.from('media').insert({ ...item, id: uid() }).select().single()) as MediaItem;
    },
    async updateMedia(id, patch) {
      const p = { ...patch };
      delete p.id;
      check(await sb.from('media').update(p).eq('id', id));
    },
    async deleteMedia(item) {
      await s.removeFile(item.url);
      check(await sb.from('media').delete().eq('id', item.id));
    },

    async listUnits(category) {
      let q = sb.from('units').select('*').order('sort_order');
      if (category) q = q.eq('category', category);
      return check(await q) as Unit[];
    },
    async saveUnit(u) {
      return check(await sb.from('units').upsert({ ...u, id: u.id ?? uid() }).select().single()) as Unit;
    },
    async deleteUnit(u) {
      await s.removeFile(u.image_url);
      check(await sb.from('units').delete().eq('id', u.id));
    },

    async upload(file, folder, filename) {
      const name = filename ?? (file instanceof File ? file.name : 'archivo');
      const ext = (name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `${folder}/${uid()}.${ext}`;
      check(
        await sb.storage.from(BUCKET).upload(path, file, {
          cacheControl: '31536000',
          contentType: file.type || undefined,
          upsert: false,
        }),
      );
      const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
      return { url: data.publicUrl, path };
    },
    async removeFile(u) {
      if (!u) return;
      const i = u.indexOf(marker);
      if (i < 0) return; // enlace externo: no hay archivo que borrar
      const path = decodeURIComponent(u.slice(i + marker.length).split('?')[0]);
      await sb.storage.from(BUCKET).remove([path]);
    },

    async getUser() {
      const { data } = await sb.auth.getSession();
      return data.session?.user.email ?? null;
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Contraseña incorrecta.' : error.message);
    },
    async signOut() {
      await sb.auth.signOut();
    },
  };
  return s;
}
