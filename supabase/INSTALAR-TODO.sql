-- =====================================================================
-- HOTEL ROSALINDA — INSTALACIÓN COMPLETA DE LA BASE DE DATOS
-- 1. Cambia el correo de la línea marcada con >>> (casi al final de la parte 1).
-- 2. Copia TODO este archivo en Supabase > SQL Editor > New query y pulsa Run.
-- Se puede ejecutar varias veces sin duplicar nada.
-- =====================================================================

-- ======================= PARTE 1: ESTRUCTURA =========================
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


-- Registro de textos y portadas (los valores que falten se toman del contenido inicial).
insert into public.site_content (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- ================== PARTE 2: CONTENIDO DE EJEMPLO ====================
-- =====================================================================
-- Contenido de ejemplo con las fotos reales del hotel (opcional).
-- Ejecútalo después de schema.sql. Generado por scripts/generar-seed.mjs.
-- Las fotos se sirven desde la carpeta public/fotos del propio sitio.
-- =====================================================================

insert into public.events (id, title, summary, description, date, end_date, time, location, price, cover_url, published) values
('ev-1', 'Cena romántica bajo las estrellas', 'Mesa decorada con pétalos, velas y menú especial para dos.', 'Una noche para celebrar el amor: mesa privada decorada con pétalos de rosa, velas y globos, con un menú especial de la casa.

Cupos limitados. Reserva previa por WhatsApp.', least(current_date + 3, (date_trunc('month', current_date) + interval '1 month - 1 day')::date), null, '7:00 p. m.', 'Jardín y terraza', 'Consultar', '/fotos/cena-romantica.jpg', true),
('ev-2', 'Pasadía en familia', 'Piscinas, jardines y almuerzo para disfrutar todo el día.', 'Un día completo para disfrutar de las piscinas, los jardines y las zonas de juego, con almuerzo incluido.

Ideal para familias y grupos de amigos.', current_date + 40, null, '9:00 a. m. a 5:00 p. m.', 'Piscinas y zonas sociales', 'Consultar', '/fotos/piscina-chozas.jpg', true),
('ev-3', 'Escapada de amor y amistad', 'Glamping con decoración especial, jacuzzi y cena.', 'Una noche en el Glamping Paihuen con decoración de corazones, jacuzzi en la terraza y cena para dos.', current_date + 70, current_date + 71, 'Desde las 3:00 p. m.', 'Glamping Paihuen', 'Consultar', '/fotos/glamping-amor.jpg', true),
('ev-4', 'Boda en la capilla', 'Una ceremonia íntima rodeada de jardines.', 'Así vivimos una boda en nuestra capilla: ceremonia entre vitrales, recepción en el salón y celebración en los jardines.', current_date - 60, null, '4:00 p. m.', 'Capilla y salón de eventos', '', '/fotos/capilla.jpg', true),
('ev-5', 'Celebración en el salón de eventos', 'Una noche de fiesta con mesas vestidas de azul.', 'Una celebración en nuestro salón de eventos, con mesas decoradas y espacio para bailar. Gracias a todos los que nos acompañaron.', current_date - 120, null, '7:00 p. m.', 'Salón de eventos', '', '/fotos/salon-eventos-3.jpg', true)
on conflict (id) do nothing;

insert into public.media (id, owner_type, owner_id, kind, url, caption, sort_order) values
('m-i1', 'home', null, 'image', '/fotos/piscina-panoramica.jpg', 'Piscinas entre palmeras', 1),
('m-i2', 'home', null, 'image', '/fotos/jacuzzi-petalos.jpg', 'Jacuzzi en el glamping', 2),
('m-i3', 'home', null, 'image', '/fotos/nido-dosel.jpg', 'Nido de amor', 3),
('m-i4', 'home', null, 'image', '/fotos/sendero-capilla.jpg', 'Sendero a la capilla', 4),
('m-i5', 'home', null, 'image', '/fotos/terraza-hamaca.jpg', 'Terraza con hamaca', 5),
('m-i6', 'home', null, 'image', '/fotos/piscina-vista-choza.jpg', 'Vista desde la choza', 6),
('m-i7', 'home', null, 'image', '/fotos/glamping-choza.jpg', 'Glamping Paihuen', 7),
('m-i8', 'home', null, 'image', '/fotos/piscina-glamping.jpg', 'Piscina entre chozas', 8),
('m-iv1', 'home', null, 'video', '/videos/glamping-nido-decorado.mp4', 'Nido de amor decorado', 8),
('m-g1', 'glamping', null, 'image', '/fotos/glamping-deck-jacuzzi.jpg', 'Terraza con jacuzzi y dosel', 1),
('m-g2', 'glamping', null, 'image', '/fotos/glamping-jacuzzi-petalos.jpg', 'Jacuzzi con pétalos', 2),
('m-g3', 'glamping', null, 'image', '/fotos/glamping-dosel-flores.jpg', 'Cama con dosel y flores', 3),
('m-g4', 'glamping', null, 'image', '/fotos/glamping-jacuzzi-1.jpg', 'Jacuzzi entre palmeras', 4),
('m-g5', 'glamping', null, 'image', '/fotos/glamping-cama-vista.jpg', 'Despertar con vista', 5),
('m-g6', 'glamping', null, 'image', '/fotos/glamping-terraza.jpg', 'Terraza de la cabaña', 6),
('m-g7', 'glamping', null, 'image', '/fotos/glamping-mirador.jpg', 'Mirador', 7),
('m-g8', 'glamping', null, 'image', '/fotos/glamping-ducha-natural.jpg', 'Ducha entre plantas', 8),
('m-g9', 'glamping', null, 'image', '/fotos/glamping-choza.jpg', 'Cabaña de palma', 9),
('m-g10', 'glamping', null, 'image', '/fotos/glamping-hamaca-deck.jpg', 'Descanso al aire libre', 10),
('m-g11', 'glamping', null, 'image', '/fotos/glamping-jacuzzi-dosel.jpg', 'Jacuzzi con cortinas', 11),
('m-g12', 'glamping', null, 'image', '/fotos/glamping-escaleras.jpg', 'Subida a la cabaña', 12),
('m-g13', 'glamping', null, 'image', '/fotos/glamping-nido-2.jpg', 'Nido de amor', 13),
('m-g14', 'glamping', null, 'image', '/fotos/glamping-sala-exterior.jpg', 'Sala exterior', 14),
('m-g15', 'glamping', null, 'image', '/fotos/glamping-porche.jpg', 'Porche', 15),
('m-g16', 'glamping', null, 'image', '/fotos/glamping-jacuzzi-bosque.jpg', 'Jacuzzi en el bosque', 16),
('m-gv1', 'glamping', null, 'video', '/videos/glamping-nido-decorado.mp4', 'Decoración romántica en el nido de amor', 2),
('m-h1', 'hotel', null, 'image', '/fotos/hab-doble.jpg', 'Habitación doble', 1),
('m-h2', 'hotel', null, 'image', '/fotos/terraza-hamaca.jpg', 'Terraza con hamaca', 2),
('m-h3', 'hotel', null, 'image', '/fotos/piscina-hotel.jpg', 'Piscina', 3),
('m-h4', 'hotel', null, 'image', '/fotos/hab-superior.jpg', 'Habitación con vista al jardín', 4),
('m-h5', 'hotel', null, 'image', '/fotos/hab-familiar.jpg', 'Habitación familiar', 5),
('m-h6', 'hotel', null, 'image', '/fotos/piscina-jacuzzi-hotel.jpg', 'Piscina con jacuzzi', 6),
('m-h7', 'hotel', null, 'image', '/fotos/hab-matrimonial.jpg', 'Habitación matrimonial', 7),
('m-h8', 'hotel', null, 'image', '/fotos/sala.jpg', 'Sala', 8),
('m-h9', 'hotel', null, 'image', '/fotos/hab-triple.jpg', 'Habitación triple', 9),
('m-h10', 'hotel', null, 'image', '/fotos/comedor.jpg', 'Comedor', 10),
('m-h11', 'hotel', null, 'image', '/fotos/terraza-hamaca-2.jpg', 'Terraza', 11),
('m-h12', 'hotel', null, 'image', '/fotos/recibidor.jpg', 'Entrada', 12),
('m-h13', 'hotel', null, 'image', '/fotos/fachada.jpg', 'Fachada', 13),
('m-h14', 'hotel', null, 'image', '/fotos/zona-bbq.jpg', 'Zona de asados', 14),
('m-h15', 'hotel', null, 'image', '/fotos/turco.jpg', 'Baño turco', 15),
('m-e1-1', 'event', 'ev-1', 'image', '/fotos/cena-romantica.jpg', 'La mesa', 1),
('m-e1-2', 'event', 'ev-1', 'image', '/fotos/cena-velas.jpg', 'Velas y pétalos', 2),
('m-e1-3', 'event', 'ev-1', 'image', '/fotos/cena-plato.jpg', 'Menú de la casa', 3),
('m-e1-4', 'event', 'ev-1', 'image', '/fotos/cena-velas-2.jpg', 'Detalles', 4),
('m-e1v', 'event', 'ev-1', 'video', '/videos/cena-aniversario.mp4', 'Una cena de aniversario', 5),
('m-e3-1', 'event', 'ev-3', 'image', '/fotos/glamping-amor.jpg', 'Decoración de corazones', 1),
('m-e3v', 'event', 'ev-3', 'video', '/videos/glamping-nido-decorado.mp4', 'El nido de amor decorado', 2),
('m-e3-2', 'event', 'ev-3', 'image', '/fotos/glamping-jacuzzi-petalos.jpg', 'Jacuzzi con pétalos', 3),
('m-e4-1', 'event', 'ev-4', 'image', '/fotos/capilla.jpg', 'La capilla', 1),
('m-e4-2', 'event', 'ev-4', 'image', '/fotos/sendero-capilla.jpg', 'El camino', 2),
('m-e4-3', 'event', 'ev-4', 'image', '/fotos/salon-eventos.jpg', 'La recepción', 3),
('m-e5-1', 'event', 'ev-5', 'image', '/fotos/salon-eventos-3.jpg', 'El salón', 1),
('m-e5-2', 'event', 'ev-5', 'image', '/fotos/salon-eventos-2.jpg', 'Las mesas', 2)
on conflict (id) do nothing;

insert into public.units (id, category, name, description, capacity, bed, features, image_url, sort_order) values
('u-g1', 'glamping', 'Nido de Amor', 'Cabaña romántica con cama de dosel, flores y terraza con jacuzzi rodeada de árboles.', '', 'Cama con dosel', array['Jacuzzi', 'Baño privado', 'Terraza']::text[], '/fotos/nido-dosel.jpg', 1),
('u-g2', 'glamping', 'Glamping Familiar', 'Cabaña de madera y palma con espacio para la familia y terraza con jacuzzi.', '', '', array['Jacuzzi', 'Baño privado', 'Terraza']::text[], '/fotos/glamping-familiar.jpg', 2),
('u-g3', 'glamping', 'Glamping Gemelos', 'Cabaña con dos camas sencillas, ideal para amigos o hermanos.', '', 'Dos camas sencillas', array['Baño privado', 'Terraza']::text[], '/fotos/glamping-gemelos.jpg', 3),
('u-h1', 'hotel', 'Habitación Doble', 'Luminosa, con cama amplia, aire acondicionado y salida a la terraza.', '', '', array['Baño privado', 'TV']::text[], '/fotos/hab-doble.jpg', 1),
('u-h2', 'hotel', 'Habitación Familiar', 'Amplia, con varias camas para que toda la familia descanse junta.', '', '', array['Baño privado', 'TV']::text[], '/fotos/hab-familiar.jpg', 2),
('u-h3', 'hotel', 'Habitación Triple', 'Tres camas y mucha luz natural, perfecta para grupos pequeños.', '', '', array['Baño privado', 'TV']::text[], '/fotos/hab-triple.jpg', 3),
('u-h4', 'hotel', 'Habitación Cuádruple', 'Espaciosa, con camas para cuatro personas y sala de descanso.', '4 personas', '', array['Baño privado', 'TV']::text[], '/fotos/hab-cuadruple.jpg', 4)
on conflict (id) do nothing;
