-- =====================================================================
-- Hotel Rosalinda Campestre del Llano — base de datos y almacenamiento
-- Ejecuta este archivo completo en Supabase > SQL Editor > New query.
-- Se puede ejecutar más de una vez sin dañar nada.
-- =====================================================================

-- 1. Administradores: solo los correos de esta tabla pueden editar el sitio.
create table if not exists public.admins (
  email text primary key
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 2. Textos, portadas y datos de contacto (un solo registro en formato JSON).
create table if not exists public.site_content (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Eventos.
create table if not exists public.events (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  summary text not null default '',
  description text not null default '',
  date date not null,
  end_date date,
  time text not null default '',
  location text not null default '',
  price text not null default '',
  cover_url text not null default '',
  cover_path text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists events_date_idx on public.events (date desc);

-- 4. Fotos y videos de las galerías (inicio, glamping, hotel y cada evento).
create table if not exists public.media (
  id text primary key default gen_random_uuid()::text,
  owner_type text not null check (owner_type in ('home', 'glamping', 'hotel', 'event')),
  owner_id text references public.events (id) on delete cascade,
  kind text not null check (kind in ('image', 'video')),
  url text not null,
  path text,
  caption text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists media_owner_idx on public.media (owner_type, owner_id, sort_order);

-- 5. Domos y habitaciones.
create table if not exists public.units (
  id text primary key default gen_random_uuid()::text,
  category text not null check (category in ('glamping', 'hotel')),
  name text not null,
  description text not null default '',
  capacity text not null default '',
  bed text not null default '',
  size text not null default '',
  price text not null default '',
  features text[] not null default '{}',
  image_url text not null default '',
  image_path text,
  sort_order int not null default 0
);

-- 6. Permisos (Row Level Security): todos pueden ver, solo administradores editan.
alter table public.admins enable row level security;
alter table public.site_content enable row level security;
alter table public.events enable row level security;
alter table public.media enable row level security;
alter table public.units enable row level security;

drop policy if exists "admins_self" on public.admins;
create policy "admins_self" on public.admins for select using (public.is_admin());

drop policy if exists "content_read" on public.site_content;
drop policy if exists "content_write" on public.site_content;
create policy "content_read" on public.site_content for select using (true);
create policy "content_write" on public.site_content for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "events_read" on public.events;
drop policy if exists "events_write" on public.events;
create policy "events_read" on public.events for select using (published or public.is_admin());
create policy "events_write" on public.events for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "media_read" on public.media;
drop policy if exists "media_write" on public.media;
create policy "media_read" on public.media for select using (true);
create policy "media_write" on public.media for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "units_read" on public.units;
drop policy if exists "units_write" on public.units;
create policy "units_read" on public.units for select using (true);
create policy "units_write" on public.units for all using (public.is_admin()) with check (public.is_admin());

-- 6b. Acceso por la API (por si el proyecto se creó sin dar acceso automático a las tablas nuevas).
--     Las reglas de arriba (RLS) siguen decidiendo quién puede ver y quién puede editar.
grant usage on schema public to anon, authenticated;
grant select on public.site_content, public.events, public.media, public.units to anon, authenticated;
grant insert, update, delete on public.site_content, public.events, public.media, public.units to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 7. Almacenamiento de archivos: bucket público "media" (máx. 50 MB por archivo).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/*', 'video/*'])
on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = array['image/*', 'video/*'];

drop policy if exists "media_files_read" on storage.objects;
drop policy if exists "media_files_insert" on storage.objects;
drop policy if exists "media_files_update" on storage.objects;
drop policy if exists "media_files_delete" on storage.objects;
create policy "media_files_read" on storage.objects for select using (bucket_id = 'media');
create policy "media_files_insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media_files_update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media_files_delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- 8. TU CORREO DE ADMINISTRADOR: cámbialo por el correo con el que vas a entrar
--    (el mismo del usuario que crees en Authentication > Users).
-- >>> CAMBIA ESTE CORREO:
insert into public.admins (email) values ('cambia-este-correo@ejemplo.com')
on conflict do nothing;
