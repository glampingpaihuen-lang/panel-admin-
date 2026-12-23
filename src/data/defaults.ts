import type { EventItem, MediaItem, SiteContent, Unit } from './types';

/**
 * Contenido inicial con las fotos reales del Hotel Rosalinda y el Glamping
 * Paihuen (carpeta public/fotos/, optimizadas para la web). Todo se puede
 * cambiar desde el panel /admin.
 */
export const foto = (slug: string) => `/fotos/${slug}.jpg`;
export const video = (slug: string) => `/videos/${slug}.mp4`;

const RESERVE_TEXT = 'Escríbenos y te ayudamos a planear tu estadía, tu celebración o tu escapada.';

export const DEFAULT_CONTENT: SiteContent = {
  brand: {
    logo_dark: '/logo/logo-rosalinda.png',
    logo_light: '/logo/logo-rosalinda-claro.png',
    logo_paihuen: '/logo/logo-paihuen.png',
    seal_image: '/favicon.png',
    wa_hotel_image: foto('hab-superior'),
    wa_glamping_image: foto('glamping-deck-jacuzzi'),
  },
  contact: {
    booking_url: 'https://engine.lobbypms.com/hotel-rosalinda',
    wa_hotel_1: '573107878001',
    wa_hotel_2: '573107878003',
    wa_glamping_1: '573123532637',
    wa_glamping_2: '573118542345',
    whatsapp_message: 'Hola, quiero información para reservar en el Hotel Rosalinda Campestre del Llano.',
    phone: '',
    email: '',
    address: '',
    city: 'Villavicencio, Meta',
    maps_url: '',
    map_query: 'Hotel Rosalinda Campestre del Llano, Villavicencio, Meta',
    instagram: '',
    facebook: '',
    tiktok: '',
    hours: 'Recepción todos los días',
  },
  home: {
    hero_kicker: 'Hotel Rosalinda',
    hero_title: 'Bienvenido a tu *refugio*',
    hero_subtitle: 'Naturaleza, descanso y experiencias inolvidables',
    hero_image: foto('piscina-noche'),
    hero_video: '',
    arrival: { title: '¿Cómo *llegar?*', button: 'Cómo llegar', video: '' },
    intro_kicker: 'Hotel Rosalinda',
    intro_title: 'Un lugar para bajar el ritmo y volver a lo *esencial*',
    intro_text:
      'En medio del verde del Llano, entre palmeras, jardines y piscinas, el Hotel Rosalinda reúne la calidez de un hotel campestre con la magia del Glamping Paihuen. Cada espacio fue pensado para el descanso, los encuentros y los momentos que se quedan en la memoria.',
    hotel_card: 'Habitaciones amplias y luminosas, terrazas con hamaca y piscinas rodeadas de jardín.',
    glamping_card: 'Cabañas de madera y palma con jacuzzi privado, camas con dosel y vista a la naturaleza.',
    events_card: 'Salón de eventos, capilla y jardines para bodas, cumpleaños y celebraciones.',
    hotel_card_image: foto('hab-doble'),
    glamping_card_image: foto('glamping-jacuzzi-dosel'),
    events_card_image: foto('salon-eventos-3'),
    quote: 'El verdadero lujo es el tiempo, el silencio y un paisaje que te invita a quedarte.',
    quote_image: foto('terraza-hamaca-3'),
    pillars: ['Naturaleza', 'Descanso', 'Experiencias'],
    marquee: ['Hotel', 'Glamping', 'Eventos', 'Naturaleza llanera', 'Descanso', 'Atardeceres'],
    experiences: { kicker: 'Nuestras experiencias', title: 'Tres maneras de vivir *Rosalinda*' },
    events: { kicker: 'Agenda', title: 'Próximos *eventos*', text: 'Noches especiales, celebraciones y encuentros en medio de la naturaleza.' },
    gallery: { kicker: 'Galería', title: 'Un vistazo a tu próximo *refugio*' },
    reserve: { title: 'Tu refugio *te espera*', text: RESERVE_TEXT, image: foto('piscina-palmeras') },
  },
  glamping: {
    hero_title: 'Glamping *Paihuen*',
    hero_subtitle: 'Madera, palma y jacuzzi privado en medio de la naturaleza',
    hero_image: foto('glamping-deck-jacuzzi'),
    intro_title: 'La naturaleza como *habitación*',
    intro_text:
      'Nuestras cabañas de glamping combinan la emoción de dormir en la naturaleza con la comodidad de un hotel. Camas con dosel, terrazas de madera, duchas entre plantas y jacuzzi para terminar el día bajo el cielo del Llano.',
    amenities: [
      'Jacuzzi en terraza privada',
      'Camas con dosel y lencería blanca',
      'Baño privado con ducha entre plantas',
      'Terraza de madera con sillas y hamaca',
      'Construcción en madera y palma',
      'Acceso a piscinas y jardines',
      'Desayuno',
      'Decoración especial para parejas (consultar)',
    ],
    highlights: [
      { title: 'Jacuzzi privado', text: 'Terrazas de madera con jacuzzi para disfrutar al aire libre, de día o de noche.' },
      { title: 'Diseño natural', text: 'Cabañas en madera y palma, con ducha entre plantas y vista a los árboles.' },
      { title: 'Nido de amor', text: 'Cama con dosel, flores y detalles para una escapada romántica.' },
    ],
    stay_info: [
      'Consulta horarios de llegada y salida por WhatsApp',
      'Reserva confirmada con anticipo',
      'Decoraciones y planes especiales bajo pedido',
      'Consulta tarifas y disponibilidad por WhatsApp',
    ],
    intro_kicker: 'La experiencia',
    rooms: { kicker: 'Alojamiento', title: 'Nuestros *domos*' },
    amenities_heading: { kicker: 'Comodidades', title: 'Todo lo que necesitas, *nada que sobre*' },
    gallery: { kicker: 'Galería', title: 'Momentos en el *glamping*' },
    stay: { kicker: 'Información de alojamiento', title: 'Antes de tu llegada' },
    reserve: { title: 'Una noche bajo *las estrellas*', text: RESERVE_TEXT, image: foto('glamping-deck-jacuzzi') },
  },
  hotel: {
    hero_title: 'Hotel',
    hero_subtitle: 'Habitaciones cálidas rodeadas de palmeras y jardines',
    hero_image: foto('piscina-panoramica'),
    intro_title: 'Descanso con alma *campestre*',
    intro_text:
      'Habitaciones amplias, luminosas y silenciosas para parejas, familias y grupos. Terrazas con hamaca, piscinas rodeadas de palmeras, zonas de juego y espacios para celebrar, a pocos pasos de tu habitación.',
    services: [
      'Piscinas para adultos y niños',
      'Sauna',
      'Baño turco',
      'Desayuno',
      'Salón de eventos',
      'Capilla',
      'Zona de billar',
      'Zona de asados',
      'Jardines y senderos',
      'Parqueadero',
    ],
    spaces: [
      { title: 'Piscinas', text: 'Piscinas con jacuzzi y zona infantil, rodeadas de palmeras y chozas de palma.', image: foto('piscina-panoramica') },
      { title: 'Salón de eventos', text: 'Un salón amplio y luminoso para bodas, cumpleaños y reuniones.', image: foto('salon-eventos-2') },
      { title: 'Capilla', text: 'Una capilla con vitrales en medio de los jardines, ideal para ceremonias.', image: foto('capilla') },
      { title: 'Sauna y turco', text: 'Espacios de relajación para cerrar el día con calma.', image: foto('sauna') },
      { title: 'Zonas comunes', text: 'Salas, comedores y terrazas para compartir o simplemente descansar.', image: foto('sala-2') },
      { title: 'Billar y juegos', text: 'Mesa de billar y zonas de entretenimiento para grandes y chicos.', image: foto('billar') },
    ],
    stay_info: [
      'Planes para parejas, familias y grupos',
      'Consulta horarios de llegada y salida por WhatsApp',
      'Reserva confirmada con anticipo',
      'Consulta tarifas y disponibilidad por WhatsApp',
    ],
    intro_kicker: 'El hotel',
    rooms: { kicker: 'Habitaciones', title: 'Espacios para *descansar*' },
    spaces_heading: { kicker: 'Instalaciones', title: 'Piscina, restaurante y *zonas comunes*' },
    services_heading: { kicker: 'Servicios', title: 'Pensado para tu *comodidad*' },
    services_photos: [
      { title: 'Piscinas para adultos y niños', image: foto('piscina-panoramica') },
      { title: 'Sauna', image: foto('sauna') },
      { title: 'Baño turco', image: foto('turco') },
      { title: 'Salón de eventos', image: foto('salon-eventos') },
      { title: 'Capilla', image: foto('capilla') },
    ],
    gallery: { kicker: 'Galería', title: 'Recorre el *hotel*' },
    stay: { kicker: 'Información de alojamiento', title: 'Antes de tu llegada' },
    reserve: { title: 'Reserva tu *descanso*', text: RESERVE_TEXT, image: foto('piscina-panoramica') },
  },
  events: {
    hero_title: 'Eventos',
    hero_subtitle: 'Momentos que se viven en medio de la naturaleza',
    hero_image: foto('salon-eventos-3'),
    private_title: '¿Quieres celebrar *con nosotros*?',
    private_text:
      'Bodas, cumpleaños, cenas románticas, reuniones empresariales y celebraciones íntimas. Diseñamos contigo cada detalle.',
    private_image: foto('salon-eventos-3'),
    agenda: {
      kicker: 'Agenda',
      title: 'Vive nuestros *eventos*',
      text: 'Consulta lo que viene este mes, lo que está por llegar y revive los momentos que compartimos durante el año.',
    },
  },
};

/* ---------- Datos de ejemplo (modo demostración y supabase/seed.sql) ---------- */

const pad = (n: number) => String(n).padStart(2, '0');
const isoOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const thisMonth = (day: number) => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(day)}`;
};

const ev = (e: Omit<EventItem, 'cover_path' | 'published'>): EventItem => ({ ...e, cover_path: null, published: true });

export const SAMPLE_EVENTS: EventItem[] = [
  ev({
    id: 'ev-1',
    title: 'Cena romántica bajo las estrellas',
    summary: 'Mesa decorada con pétalos, velas y menú especial para dos.',
    description:
      'Una noche para celebrar el amor: mesa privada decorada con pétalos de rosa, velas y globos, con un menú especial de la casa.\n\nCupos limitados. Reserva previa por WhatsApp.',
    date: thisMonth(Math.min(new Date().getDate() + 3, 28)),
    end_date: null,
    time: '7:00 p. m.',
    location: 'Jardín y terraza',
    price: 'Consultar',
    cover_url: foto('cena-romantica'),
  }),
  ev({
    id: 'ev-2',
    title: 'Pasadía en familia',
    summary: 'Piscinas, jardines y almuerzo para disfrutar todo el día.',
    description:
      'Un día completo para disfrutar de las piscinas, los jardines y las zonas de juego, con almuerzo incluido.\n\nIdeal para familias y grupos de amigos.',
    date: isoOffset(40),
    end_date: null,
    time: '9:00 a. m. a 5:00 p. m.',
    location: 'Piscinas y zonas sociales',
    price: 'Consultar',
    cover_url: foto('piscina-chozas'),
  }),
  ev({
    id: 'ev-3',
    title: 'Escapada de amor y amistad',
    summary: 'Glamping con decoración especial, jacuzzi y cena.',
    description:
      'Una noche en el Glamping Paihuen con decoración de corazones, jacuzzi en la terraza y cena para dos.',
    date: isoOffset(70),
    end_date: isoOffset(71),
    time: 'Desde las 3:00 p. m.',
    location: 'Glamping Paihuen',
    price: 'Consultar',
    cover_url: foto('glamping-amor'),
  }),
  ev({
    id: 'ev-4',
    title: 'Boda en la capilla',
    summary: 'Una ceremonia íntima rodeada de jardines.',
    description: 'Así vivimos una boda en nuestra capilla: ceremonia entre vitrales, recepción en el salón y celebración en los jardines.',
    date: isoOffset(-60),
    end_date: null,
    time: '4:00 p. m.',
    location: 'Capilla y salón de eventos',
    price: '',
    cover_url: foto('capilla'),
  }),
  ev({
    id: 'ev-5',
    title: 'Celebración en el salón de eventos',
    summary: 'Una noche de fiesta con mesas vestidas de azul.',
    description: 'Una celebración en nuestro salón de eventos, con mesas decoradas y espacio para bailar. Gracias a todos los que nos acompañaron.',
    date: isoOffset(-120),
    end_date: null,
    time: '7:00 p. m.',
    location: 'Salón de eventos',
    price: '',
    cover_url: foto('salon-eventos-3'),
  }),
];

const m = (id: string, owner_type: MediaItem['owner_type'], owner_id: string | null, slug: string, caption: string, sort_order: number): MediaItem => ({
  id, owner_type, owner_id, kind: 'image', url: foto(slug), path: null, caption, sort_order,
});

const gallery = (owner: MediaItem['owner_type'], prefix: string, items: [string, string][], ownerId: string | null = null) =>
  items.map(([slug, caption], i) => m(`${prefix}${i + 1}`, owner, ownerId, slug, caption, i + 1));

const vid = (id: string, owner_type: MediaItem['owner_type'], owner_id: string | null, slug: string, caption: string, sort_order: number): MediaItem => ({
  id, owner_type, owner_id, kind: 'video', url: video(slug), path: null, caption, sort_order,
});

export const SAMPLE_MEDIA: MediaItem[] = [
  ...gallery('home', 'm-i', [
    ['piscina-panoramica', 'Piscinas entre palmeras'],
    ['jacuzzi-petalos', 'Jacuzzi en el glamping'],
    ['nido-dosel', 'Nido de amor'],
    ['sendero-capilla', 'Sendero a la capilla'],
    ['terraza-hamaca', 'Terraza con hamaca'],
    ['piscina-vista-choza', 'Vista desde la choza'],
    ['glamping-choza', 'Glamping Paihuen'],
    ['piscina-glamping', 'Piscina entre chozas'],
  ]),
  vid('m-iv1', 'home', null, 'glamping-nido-decorado', 'Nido de amor decorado', 8),
  ...gallery('glamping', 'm-g', [
    ['glamping-deck-jacuzzi', 'Terraza con jacuzzi y dosel'],
    ['glamping-jacuzzi-petalos', 'Jacuzzi con pétalos'],
    ['glamping-dosel-flores', 'Cama con dosel y flores'],
    ['glamping-jacuzzi-1', 'Jacuzzi entre palmeras'],
    ['glamping-cama-vista', 'Despertar con vista'],
    ['glamping-terraza', 'Terraza de la cabaña'],
    ['glamping-mirador', 'Mirador'],
    ['glamping-ducha-natural', 'Ducha entre plantas'],
    ['glamping-choza', 'Cabaña de palma'],
    ['glamping-hamaca-deck', 'Descanso al aire libre'],
    ['glamping-jacuzzi-dosel', 'Jacuzzi con cortinas'],
    ['glamping-escaleras', 'Subida a la cabaña'],
    ['glamping-nido-2', 'Nido de amor'],
    ['glamping-sala-exterior', 'Sala exterior'],
    ['glamping-porche', 'Porche'],
    ['glamping-jacuzzi-bosque', 'Jacuzzi en el bosque'],
  ]),
  vid('m-gv1', 'glamping', null, 'glamping-nido-decorado', 'Decoración romántica en el nido de amor', 2),
  ...gallery('hotel', 'm-h', [
    ['hab-doble', 'Habitación doble'],
    ['terraza-hamaca', 'Terraza con hamaca'],
    ['piscina-hotel', 'Piscina'],
    ['hab-superior', 'Habitación con vista al jardín'],
    ['hab-familiar', 'Habitación familiar'],
    ['piscina-jacuzzi-hotel', 'Piscina con jacuzzi'],
    ['hab-matrimonial', 'Habitación matrimonial'],
    ['sala', 'Sala'],
    ['hab-triple', 'Habitación triple'],
    ['comedor', 'Comedor'],
    ['terraza-hamaca-2', 'Terraza'],
    ['recibidor', 'Entrada'],
    ['fachada', 'Fachada'],
    ['zona-bbq', 'Zona de asados'],
    ['turco', 'Baño turco'],
  ]),
  ...gallery('event', 'm-e1-', [
    ['cena-romantica', 'La mesa'],
    ['cena-velas', 'Velas y pétalos'],
    ['cena-plato', 'Menú de la casa'],
    ['cena-velas-2', 'Detalles'],
  ], 'ev-1'),
  vid('m-e1v', 'event', 'ev-1', 'cena-aniversario', 'Una cena de aniversario', 5),
  m('m-e3-1', 'event', 'ev-3', 'glamping-amor', 'Decoración de corazones', 1),
  vid('m-e3v', 'event', 'ev-3', 'glamping-nido-decorado', 'El nido de amor decorado', 2),
  m('m-e3-2', 'event', 'ev-3', 'glamping-jacuzzi-petalos', 'Jacuzzi con pétalos', 3),
  ...gallery('event', 'm-e4-', [
    ['capilla', 'La capilla'],
    ['sendero-capilla', 'El camino'],
    ['salon-eventos', 'La recepción'],
  ], 'ev-4'),
  ...gallery('event', 'm-e5-', [
    ['salon-eventos-3', 'El salón'],
    ['salon-eventos-2', 'Las mesas'],
  ], 'ev-5'),
];

const unit = (u: Omit<Unit, 'image_path' | 'size' | 'price'>): Unit => ({ ...u, size: '', price: '', image_path: null });

export const SAMPLE_UNITS: Unit[] = [
  unit({ id: 'u-g1', category: 'glamping', name: 'Nido de Amor', description: 'Cabaña romántica con cama de dosel, flores y terraza con jacuzzi rodeada de árboles.', capacity: '', bed: 'Cama con dosel', features: ['Jacuzzi', 'Baño privado', 'Terraza'], image_url: foto('nido-dosel'), sort_order: 1 }),
  unit({ id: 'u-g2', category: 'glamping', name: 'Glamping Familiar', description: 'Cabaña de madera y palma con espacio para la familia y terraza con jacuzzi.', capacity: '', bed: '', features: ['Jacuzzi', 'Baño privado', 'Terraza'], image_url: foto('glamping-familiar'), sort_order: 2 }),
  unit({ id: 'u-g3', category: 'glamping', name: 'Glamping Gemelos', description: 'Cabaña con dos camas sencillas, ideal para amigos o hermanos.', capacity: '', bed: 'Dos camas sencillas', features: ['Baño privado', 'Terraza'], image_url: foto('glamping-gemelos'), sort_order: 3 }),
  unit({ id: 'u-h1', category: 'hotel', name: 'Habitación Doble', description: 'Luminosa, con cama amplia, aire acondicionado y salida a la terraza.', capacity: '', bed: '', features: ['Baño privado', 'TV'], image_url: foto('hab-doble'), sort_order: 1 }),
  unit({ id: 'u-h2', category: 'hotel', name: 'Habitación Familiar', description: 'Amplia, con varias camas para que toda la familia descanse junta.', capacity: '', bed: '', features: ['Baño privado', 'TV'], image_url: foto('hab-familiar'), sort_order: 2 }),
  unit({ id: 'u-h3', category: 'hotel', name: 'Habitación Triple', description: 'Tres camas y mucha luz natural, perfecta para grupos pequeños.', capacity: '', bed: '', features: ['Baño privado', 'TV'], image_url: foto('hab-triple'), sort_order: 3 }),
  unit({ id: 'u-h4', category: 'hotel', name: 'Habitación Cuádruple', description: 'Espaciosa, con camas para cuatro personas y sala de descanso.', capacity: '4 personas', bed: '', features: ['Baño privado', 'TV'], image_url: foto('hab-cuadruple'), sort_order: 4 }),
];
