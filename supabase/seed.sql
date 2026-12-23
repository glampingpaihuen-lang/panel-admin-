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
