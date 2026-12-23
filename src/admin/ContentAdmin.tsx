import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Field, ImageField, LinesInput, PageHead, TextArea, TextInput } from './ui';
import { useContentDraft } from './useContentDraft';
import { SaveBar } from './SaveBar';
import { Icon } from '../components/Icon';
import type { ReserveText, SectionText } from '../data/types';

type Tab = 'home' | 'glamping' | 'hotel' | 'events' | 'brand';
const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Inicio' },
  { id: 'glamping', label: 'Glamping' },
  { id: 'hotel', label: 'Hotel' },
  { id: 'events', label: 'Eventos' },
  { id: 'brand', label: 'Logos y marca' },
];

export function ContentAdmin() {
  const { draft, update, dirty, saving, commit, reset } = useContentDraft();
  const [params] = useSearchParams();
  const initial = params.get('pagina') as Tab | null;
  const [tab, setTab] = useState<Tab>(initial && TABS.some((t) => t.id === initial) ? initial : 'home');
  const [resetKey, setResetKey] = useState(0);
  const h = draft.home, g = draft.glamping, o = draft.hotel, e = draft.events, b = draft.brand;

  return (
    <>
      <PageHead title="Textos y portadas" text="Cambia los títulos, descripciones, listas y fotos de portada de cada página." />
      <div className="a-tabs">
        {TABS.map((t) => <button key={t.id} className={`a-tab ${tab === t.id ? 'is-active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </div>

      <div key={`${tab}-${resetKey}`}>
        {tab === 'home' && (
          <>
            <Card title="Bienvenida (portada principal)">
              <div className="a-grid">
                <Field label="Texto pequeño superior"><TextInput value={h.hero_kicker} onChange={(v) => update('home', { hero_kicker: v })} /></Field>
                <Field label="Frase principal" hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={h.hero_title} onChange={(v) => update('home', { hero_title: v })} /></Field>
                <Field label="Texto secundario" wide><TextInput value={h.hero_subtitle} onChange={(v) => update('home', { hero_subtitle: v })} /></Field>
              </div>
              <div className="a-grid a-grid--media">
                <ImageField label="Foto de fondo" value={h.hero_image} onChange={(v) => update('home', { hero_image: v })} folder="portadas" />
                <ImageField label="Video de fondo (opcional)" accept="video/*" value={h.hero_video.match(/youtu|vimeo/) ? '' : h.hero_video} onChange={(v) => update('home', { hero_video: v })} folder="portadas" />
              </div>
              <Field label="…o enlace de YouTube / Vimeo para el fondo" hint="Si hay video, se muestra en lugar de la foto (la foto se usa mientras carga)."><TextInput value={h.hero_video.match(/youtu|vimeo/) ? h.hero_video : ''} onChange={(v) => update('home', { hero_video: v })} placeholder="https://www.youtube.com/watch?v=…" /></Field>
            </Card>
            <Card title="¿Cómo llegar? (ventana con video y mapa)">
              <div className="a-grid">
                <Field label="Título de la ventana" hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={h.arrival.title} onChange={(v) => update('home', { arrival: { ...h.arrival, title: v } })} /></Field>
                <Field label="Texto del botón"><TextInput value={h.arrival.button} onChange={(v) => update('home', { arrival: { ...h.arrival, button: v } })} /></Field>
                <Field label="Lugar que muestra el mapa" hint="Nombre del hotel como aparece en Google Maps, o coordenadas (ej.: 4.0827,-73.5512)." wide><TextInput value={draft.contact.map_query} onChange={(v) => update('contact', { map_query: v })} /></Field>
              </div>
              <div className="a-grid a-grid--media">
                <ImageField label="Video del camino (opcional)" accept="video/*" value={h.arrival.video.match(/youtu|vimeo/) ? '' : h.arrival.video} onChange={(v) => update('home', { arrival: { ...h.arrival, video: v } })} folder="portadas" />
              </div>
              <Field label="…o enlace de YouTube / Vimeo del video" hint="Si no pones video, la ventana muestra solo el mapa."><TextInput value={h.arrival.video.match(/youtu|vimeo/) ? h.arrival.video : ''} onChange={(v) => update('home', { arrival: { ...h.arrival, video: v } })} placeholder="https://www.youtube.com/watch?v=…" /></Field>
            </Card>
            <Card title="Presentación">
              <div className="a-grid">
                <Field label="Texto pequeño"><TextInput value={h.intro_kicker} onChange={(v) => update('home', { intro_kicker: v })} /></Field>
                <Field label="Título" hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={h.intro_title} onChange={(v) => update('home', { intro_title: v })} /></Field>
                <Field label="Texto" wide><TextArea value={h.intro_text} onChange={(v) => update('home', { intro_text: v })} rows={5} /></Field>
              </div>
            </Card>
            <Card title="Tarjetas de experiencias (Hotel · Glamping · Eventos)">
              <div className="a-grid">
                <Field label="Texto Hotel" wide><TextInput value={h.hotel_card} onChange={(v) => update('home', { hotel_card: v })} /></Field>
                <Field label="Texto Glamping" wide><TextInput value={h.glamping_card} onChange={(v) => update('home', { glamping_card: v })} /></Field>
                <Field label="Texto Eventos" wide><TextInput value={h.events_card} onChange={(v) => update('home', { events_card: v })} /></Field>
              </div>
              <div className="a-grid a-grid--media a-grid--3">
                <ImageField label="Foto Hotel" value={h.hotel_card_image} onChange={(v) => update('home', { hotel_card_image: v })} folder="portadas" />
                <ImageField label="Foto Glamping" value={h.glamping_card_image} onChange={(v) => update('home', { glamping_card_image: v })} folder="portadas" />
                <ImageField label="Foto Eventos" value={h.events_card_image} onChange={(v) => update('home', { events_card_image: v })} folder="portadas" />
              </div>
            </Card>
            <Card title="Frase destacada">
              <Field label="Frase"><TextArea value={h.quote} onChange={(v) => update('home', { quote: v })} rows={2} /></Field>
              <div className="a-grid a-grid--media">
                <ImageField label="Foto de fondo" value={h.quote_image} onChange={(v) => update('home', { quote_image: v })} folder="portadas" />
              </div>
            </Card>
            <Card title="Palabras de la presentación y franja que se desliza">
              <div className="a-grid">
                <Field label="Tres palabras bajo la presentación" hint="Una por línea (se usan las 3 primeras)"><LinesInput value={h.pillars} onChange={(v) => update('home', { pillars: v })} rows={3} /></Field>
                <Field label="Palabras de la franja que se desliza" hint="Una por línea. Déjala vacía para ocultar la franja."><LinesInput value={h.marquee} onChange={(v) => update('home', { marquee: v })} rows={6} /></Field>
              </div>
            </Card>
            <Card title="Títulos de las secciones">
              <SectionFields label="Experiencias" value={h.experiences} onChange={(v) => update('home', { experiences: v })} />
              <SectionFields label="Próximos eventos" value={h.events} onChange={(v) => update('home', { events: { ...h.events, ...v } })} />
              <Field label="Texto bajo «Próximos eventos»" wide><TextInput value={h.events.text} onChange={(v) => update('home', { events: { ...h.events, text: v } })} /></Field>
              <SectionFields label="Galería" value={h.gallery} onChange={(v) => update('home', { gallery: v })} />
            </Card>
            <ReserveCard value={h.reserve} onChange={(v) => update('home', { reserve: v })} />
          </>
        )}

        {tab === 'glamping' && (
          <>
            <Card title="Portada">
              <div className="a-grid">
                <Field label="Título"><TextInput value={g.hero_title} onChange={(v) => update('glamping', { hero_title: v })} /></Field>
                <Field label="Subtítulo"><TextInput value={g.hero_subtitle} onChange={(v) => update('glamping', { hero_subtitle: v })} /></Field>
              </div>
              <div className="a-grid a-grid--media"><ImageField label="Foto de portada" value={g.hero_image} onChange={(v) => update('glamping', { hero_image: v })} folder="portadas" /></div>
            </Card>
            <Card title="Descripción de la experiencia">
              <div className="a-grid">
                <Field label="Texto pequeño" wide><TextInput value={g.intro_kicker} onChange={(v) => update('glamping', { intro_kicker: v })} /></Field>
                <Field label="Título" wide hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={g.intro_title} onChange={(v) => update('glamping', { intro_title: v })} /></Field>
                <Field label="Texto" wide><TextArea value={g.intro_text} onChange={(v) => update('glamping', { intro_text: v })} rows={5} /></Field>
              </div>
              <h3 className="a-h3">Puntos destacados</h3>
              <FeatureEditor items={g.highlights} onChange={(v) => update('glamping', { highlights: v })} />
            </Card>
            <Card title="Comodidades y servicios">
              <Field label="Una por línea"><LinesInput value={g.amenities} onChange={(v) => update('glamping', { amenities: v })} rows={9} /></Field>
            </Card>
            <Card title="Información de alojamiento">
              <Field label="Una por línea" hint="Horarios, políticas, condiciones de reserva…"><LinesInput value={g.stay_info} onChange={(v) => update('glamping', { stay_info: v })} /></Field>
            </Card>
            <Card title="Títulos de las secciones">
              <SectionFields label="Domos" value={g.rooms} onChange={(v) => update('glamping', { rooms: v })} />
              <SectionFields label="Comodidades" value={g.amenities_heading} onChange={(v) => update('glamping', { amenities_heading: v })} />
              <SectionFields label="Galería" value={g.gallery} onChange={(v) => update('glamping', { gallery: v })} />
              <SectionFields label="Información de alojamiento" value={g.stay} onChange={(v) => update('glamping', { stay: v })} />
            </Card>
            <ReserveCard value={g.reserve} onChange={(v) => update('glamping', { reserve: v })} />
          </>
        )}

        {tab === 'hotel' && (
          <>
            <Card title="Portada">
              <div className="a-grid">
                <Field label="Título"><TextInput value={o.hero_title} onChange={(v) => update('hotel', { hero_title: v })} /></Field>
                <Field label="Subtítulo"><TextInput value={o.hero_subtitle} onChange={(v) => update('hotel', { hero_subtitle: v })} /></Field>
              </div>
              <div className="a-grid a-grid--media"><ImageField label="Foto de portada" value={o.hero_image} onChange={(v) => update('hotel', { hero_image: v })} folder="portadas" /></div>
            </Card>
            <Card title="Presentación del hotel">
              <div className="a-grid">
                <Field label="Texto pequeño" wide><TextInput value={o.intro_kicker} onChange={(v) => update('hotel', { intro_kicker: v })} /></Field>
                <Field label="Título" wide hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={o.intro_title} onChange={(v) => update('hotel', { intro_title: v })} /></Field>
                <Field label="Texto" wide><TextArea value={o.intro_text} onChange={(v) => update('hotel', { intro_text: v })} rows={5} /></Field>
              </div>
            </Card>
            <Card title="Instalaciones (piscina, restaurante, zonas comunes…)">
              <SpacesEditor items={o.spaces} onChange={(v) => update('hotel', { spaces: v })} />
            </Card>
            <Card title="Servicios">
              <Field label="Uno por línea"><LinesInput value={o.services} onChange={(v) => update('hotel', { services: v })} rows={9} /></Field>
              <h3 className="a-h3">Fotos de servicios (mosaico en celular)</h3>
              <p className="a-muted">La primera sale grande. Usa el mismo nombre del servicio para que no se repita en las pastillas. Máximo 5.</p>
              <PhotosEditor items={o.services_photos} onChange={(v) => update('hotel', { services_photos: v })} />
            </Card>
            <Card title="Información de alojamiento">
              <Field label="Una por línea"><LinesInput value={o.stay_info} onChange={(v) => update('hotel', { stay_info: v })} /></Field>
            </Card>
            <Card title="Títulos de las secciones">
              <SectionFields label="Habitaciones" value={o.rooms} onChange={(v) => update('hotel', { rooms: v })} />
              <SectionFields label="Instalaciones" value={o.spaces_heading} onChange={(v) => update('hotel', { spaces_heading: v })} />
              <SectionFields label="Servicios" value={o.services_heading} onChange={(v) => update('hotel', { services_heading: v })} />
              <SectionFields label="Galería" value={o.gallery} onChange={(v) => update('hotel', { gallery: v })} />
              <SectionFields label="Información de alojamiento" value={o.stay} onChange={(v) => update('hotel', { stay: v })} />
            </Card>
            <ReserveCard value={o.reserve} onChange={(v) => update('hotel', { reserve: v })} />
          </>
        )}

        {tab === 'events' && (
          <>
            <Card title="Portada de la página Eventos">
              <div className="a-grid">
                <Field label="Título"><TextInput value={e.hero_title} onChange={(v) => update('events', { hero_title: v })} /></Field>
                <Field label="Subtítulo"><TextInput value={e.hero_subtitle} onChange={(v) => update('events', { hero_subtitle: v })} /></Field>
              </div>
              <div className="a-grid a-grid--media"><ImageField label="Foto de portada" value={e.hero_image} onChange={(v) => update('events', { hero_image: v })} folder="portadas" /></div>
            </Card>
            <Card title="Bloque de eventos privados">
              <div className="a-grid">
                <Field label="Título" wide hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={e.private_title} onChange={(v) => update('events', { private_title: v })} /></Field>
                <Field label="Texto" wide><TextArea value={e.private_text} onChange={(v) => update('events', { private_text: v })} rows={3} /></Field>
              </div>
              <div className="a-grid a-grid--media"><ImageField label="Foto de fondo" value={e.private_image} onChange={(v) => update('events', { private_image: v })} folder="portadas" /></div>
            </Card>
            <Card title="Agenda (título sobre los eventos)">
              <SectionFields label="Agenda" value={e.agenda} onChange={(v) => update('events', { agenda: { ...e.agenda, ...v } })} />
              <Field label="Texto" wide><TextArea value={e.agenda.text} onChange={(v) => update('events', { agenda: { ...e.agenda, text: v } })} rows={2} /></Field>
            </Card>
          </>
        )}

        {tab === 'brand' && (
          <>
            <Card title="Logos">
              <p className="a-muted">Usa imágenes PNG con fondo transparente.</p>
              <div className="a-grid a-grid--media a-grid--3">
                <ImageField label="Logo del hotel (letras oscuras, fondos claros)" value={b.logo_dark} onChange={(v) => update('brand', { logo_dark: v })} folder="logos" />
                <ImageField label="Logo del hotel (letras claras, sobre fotos)" value={b.logo_light} onChange={(v) => update('brand', { logo_light: v })} folder="logos" />
                <ImageField label="Sello Glamping Paihuen" value={b.logo_paihuen} onChange={(v) => update('brand', { logo_paihuen: v })} folder="logos" />
              </div>
              <div className="a-grid a-grid--media a-grid--3">
                <ImageField label="Ícono del sello giratorio (Inicio)" value={b.seal_image} onChange={(v) => update('brand', { seal_image: v })} folder="logos" />
              </div>
            </Card>
            <Card title="Fotos de la ventana de WhatsApp">
              <div className="a-grid a-grid--media">
                <ImageField label="Foto del Hotel" value={b.wa_hotel_image} onChange={(v) => update('brand', { wa_hotel_image: v })} folder="portadas" />
                <ImageField label="Foto del Glamping" value={b.wa_glamping_image} onChange={(v) => update('brand', { wa_glamping_image: v })} folder="portadas" />
              </div>
            </Card>
          </>
        )}
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={commit} onReset={() => { reset(); setResetKey((k) => k + 1); }} />
    </>
  );
}

function FeatureEditor({ items, onChange }: { items: { title: string; text: string }[]; onChange: (v: { title: string; text: string }[]) => void }) {
  const set = (i: number, patch: Partial<{ title: string; text: string }>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  return (
    <div className="a-repeat">
      {items.map((it, i) => (
        <div key={i} className="a-repeat-row">
          <TextInput value={it.title} onChange={(v) => set(i, { title: v })} placeholder="Título" />
          <TextInput value={it.text} onChange={(v) => set(i, { text: v })} placeholder="Texto" />
          <button type="button" className="icon-btn icon-btn--danger" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Quitar"><Icon name="trash" size={15} /></button>
        </div>
      ))}
      <button type="button" className="a-btn a-btn--sm" onClick={() => onChange([...items, { title: '', text: '' }])}><Icon name="plus" size={14} /> Agregar</button>
    </div>
  );
}

type Space = { title: string; text: string; image: string };
function SpacesEditor({ items, onChange }: { items: Space[]; onChange: (v: Space[]) => void }) {
  const set = (i: number, patch: Partial<Space>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  return (
    <div className="a-spaces">
      {items.map((s, i) => (
        <div key={i} className="a-space">
          <ImageField label={`Foto ${i + 1}`} value={s.image} onChange={(v) => set(i, { image: v })} folder="instalaciones" />
          <TextInput value={s.title} onChange={(v) => set(i, { title: v })} placeholder="Nombre (p. ej. Piscina)" />
          <TextArea value={s.text} onChange={(v) => set(i, { text: v })} rows={3} placeholder="Descripción" />
          <button type="button" className="a-btn a-btn--sm a-btn--ghost" onClick={() => onChange(items.filter((_, j) => j !== i))}><Icon name="trash" size={14} /> Quitar</button>
        </div>
      ))}
      <button type="button" className="a-add-tile" onClick={() => onChange([...items, { title: '', text: '', image: '' }])}><Icon name="plus" size={22} /> Agregar instalación</button>
    </div>
  );
}

function SectionFields({ label, value, onChange }: { label: string; value: SectionText; onChange: (v: SectionText) => void }) {
  return (
    <div className="a-grid">
      <Field label={`${label} · texto pequeño`}><TextInput value={value.kicker} onChange={(v) => onChange({ ...value, kicker: v })} /></Field>
      <Field label={`${label} · título`} hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={value.title} onChange={(v) => onChange({ ...value, title: v })} /></Field>
    </div>
  );
}

function ReserveCard({ value, onChange }: { value: ReserveText; onChange: (v: ReserveText) => void }) {
  return (
    <Card title="Franja final de reserva (con foto)">
      <div className="a-grid">
        <Field label="Título" hint="Escribe *entre asteriscos* la palabra que quieres resaltar en cursiva dorada."><TextInput value={value.title} onChange={(v) => onChange({ ...value, title: v })} /></Field>
        <Field label="Texto"><TextInput value={value.text} onChange={(v) => onChange({ ...value, text: v })} /></Field>
      </div>
      <div className="a-grid a-grid--media"><ImageField label="Foto de fondo" value={value.image} onChange={(v) => onChange({ ...value, image: v })} folder="portadas" /></div>
    </Card>
  );
}

type Photo = { title: string; image: string };
function PhotosEditor({ items, onChange }: { items: Photo[]; onChange: (v: Photo[]) => void }) {
  const set = (i: number, patch: Partial<Photo>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  return (
    <div className="a-spaces">
      {items.map((p, i) => (
        <div key={i} className="a-space">
          <ImageField label={`Foto ${i + 1}`} value={p.image} onChange={(v) => set(i, { image: v })} folder="servicios" />
          <TextInput value={p.title} onChange={(v) => set(i, { title: v })} placeholder="Nombre del servicio" />
          <button type="button" className="a-btn a-btn--sm a-btn--ghost" onClick={() => onChange(items.filter((_, j) => j !== i))}><Icon name="trash" size={14} /> Quitar</button>
        </div>
      ))}
      {items.length < 5 && <button type="button" className="a-add-tile" onClick={() => onChange([...items, { title: '', image: '' }])}><Icon name="plus" size={22} /> Agregar foto</button>}
    </div>
  );
}
