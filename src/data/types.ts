export type MediaKind = 'image' | 'video';
/** Dónde se muestra un archivo: galería de inicio, glamping, hotel o un evento. */
export type MediaOwner = 'home' | 'glamping' | 'hotel' | 'event';
export type UnitCategory = 'glamping' | 'hotel';

export interface MediaItem {
  id: string;
  owner_type: MediaOwner;
  owner_id: string | null;
  kind: MediaKind;
  url: string;
  /** Ruta interna del archivo en el almacenamiento (vacía si es un enlace externo, p. ej. YouTube). */
  path: string | null;
  caption: string;
  sort_order: number;
  created_at?: string;
}

export interface EventItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  /** Fecha de inicio, formato AAAA-MM-DD */
  date: string;
  end_date: string | null;
  time: string;
  location: string;
  price: string;
  cover_url: string;
  cover_path: string | null;
  published: boolean;
  created_at?: string;
}

export interface Unit {
  id: string;
  category: UnitCategory;
  name: string;
  description: string;
  capacity: string;
  bed: string;
  size: string;
  price: string;
  features: string[];
  image_url: string;
  image_path: string | null;
  sort_order: number;
}

export interface Feature {
  title: string;
  text: string;
}

/** Título de una sección: texto pequeño (kicker) y título grande. */
export interface SectionText {
  kicker: string;
  title: string;
}

/** Franja final con foto y botón de reserva. */
export interface ReserveText {
  title: string;
  text: string;
  image: string;
}

export interface SiteContent {
  brand: {
    /** Logo del hotel con letras oscuras (fondos claros). */
    logo_dark: string;
    /** Logo del hotel con letras claras (fondos oscuros y fotos). */
    logo_light: string;
    /** Sello del Glamping Paihuen. */
    logo_paihuen: string;
    /** Ícono del sello giratorio del Inicio. */
    seal_image: string;
    /** Fotos de la ventana de WhatsApp. */
    wa_hotel_image: string;
    wa_glamping_image: string;
  };
  contact: {
    /** Enlace del motor de reservas (Lobby). */
    booking_url: string;
    /** Dos líneas de WhatsApp del hotel y dos del glamping. */
    wa_hotel_1: string;
    wa_hotel_2: string;
    wa_glamping_1: string;
    wa_glamping_2: string;
    whatsapp_message: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    maps_url: string;
    /** Lo que se busca en el mapa (nombre del lugar o coordenadas "4.1,-73.5"). */
    map_query: string;
    instagram: string;
    facebook: string;
    tiktok: string;
    hours: string;
  };
  home: {
    hero_kicker: string;
    hero_title: string;
    hero_subtitle: string;
    hero_image: string;
    hero_video: string;
    /** Ventana "¿Cómo llegar?": título, texto del botón y video del camino (archivo o YouTube). */
    arrival: { title: string; button: string; video: string };
    intro_kicker: string;
    intro_title: string;
    intro_text: string;
    hotel_card: string;
    glamping_card: string;
    events_card: string;
    hotel_card_image: string;
    glamping_card_image: string;
    events_card_image: string;
    quote: string;
    quote_image: string;
    pillars: string[];
    marquee: string[];
    experiences: SectionText;
    events: SectionText & { text: string };
    gallery: SectionText;
    reserve: ReserveText;
  };
  glamping: {
    hero_title: string;
    hero_subtitle: string;
    hero_image: string;
    intro_title: string;
    intro_text: string;
    amenities: string[];
    highlights: Feature[];
    stay_info: string[];
    intro_kicker: string;
    rooms: SectionText;
    amenities_heading: SectionText;
    gallery: SectionText;
    stay: SectionText;
    reserve: ReserveText;
  };
  hotel: {
    hero_title: string;
    hero_subtitle: string;
    hero_image: string;
    intro_title: string;
    intro_text: string;
    services: string[];
    spaces: (Feature & { image: string })[];
    stay_info: string[];
    intro_kicker: string;
    rooms: SectionText;
    spaces_heading: SectionText;
    services_heading: SectionText;
    /** Fotos del mosaico de servicios en celular (el resto sale en pastillas). */
    services_photos: { title: string; image: string }[];
    gallery: SectionText;
    stay: SectionText;
    reserve: ReserveText;
  };
  events: {
    hero_title: string;
    hero_subtitle: string;
    hero_image: string;
    private_title: string;
    private_text: string;
    private_image: string;
    agenda: SectionText & { text: string };
  };
}
