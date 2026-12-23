import { Link } from 'react-router-dom';
import { store } from '../data/store';
import { useAsync } from '../lib/useAsync';
import { formatDate, periodOf } from '../lib/dates';
import { useContent } from '../context/ContentContext';
import { Icon } from '../components/Icon';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

export function Dashboard() {
  const { content } = useContent();
  const { data } = useAsync(async () => {
    const [events, glamping, hotel, home, units] = await Promise.all([
      store.listEvents(true),
      store.listMedia('glamping'),
      store.listMedia('hotel'),
      store.listMedia('home'),
      store.listUnits(),
    ]);
    return { events, media: glamping.length + hotel.length + home.length, units };
  }, []);
  const upcoming = (data?.events ?? [])
    .filter((e) => periodOf(e.date, e.end_date) !== 'past')
    .sort((a, b) => a.date.localeCompare(b.date));
  const c = content.contact;
  const noLines = ![c.wa_hotel_1, c.wa_hotel_2, c.wa_glamping_1, c.wa_glamping_2].some((n) => n.replace(/\D/g, '').length >= 12);

  const stats = [
    { n: data ? upcoming.length : '–', label: 'Eventos por venir', to: '/admin/eventos' },
    { n: data?.media ?? '–', label: 'Fotos y videos', to: '/admin/galerias' },
    { n: data?.units.length ?? '–', label: 'Alojamientos', to: '/admin/alojamientos' },
  ];
  const pages = [
    { title: 'Inicio', text: 'Portada, frases y galería', image: content.home.hero_image, to: '/admin/pagina?p=/' },
    { title: 'Hotel', text: 'Habitaciones y servicios', image: content.hotel.hero_image, to: '/admin/pagina?p=/hotel' },
    { title: 'Glamping', text: 'Domos y comodidades', image: content.glamping.hero_image, to: '/admin/pagina?p=/glamping' },
    { title: 'Eventos', text: 'Agenda y portada', image: content.events.hero_image, to: '/admin/pagina?p=/eventos' },
  ];

  return (
    <div className="dash">
      <section className="dash-hero" style={{ backgroundImage: `url("${store.resolve(content.home.reserve.image || content.home.hero_image)}")` }}>
        <div className="dash-hero-text">
          <small>Panel · Hotel Rosalinda</small>
          <h1>{greeting()}, <em>Rosalinda</em></h1>
          <p>¿Qué quieres actualizar hoy en tu página?</p>
        </div>
        <div className="dash-stats">
          {stats.map((s) => (
            <Link key={s.label} to={s.to} className="dash-stat">
              <b>{s.n}</b>
              <span>{s.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {noLines && (
        <div className="a-alert">
          <Icon name="phone" size={18} />
          <span>No hay líneas de WhatsApp configuradas. <Link to="/admin/contacto">Agrégalas en Reservas y WhatsApp</Link> para recibir las reservas.</span>
        </div>
      )}

      <h2 className="dash-h2">Tu página web <small className="dash-h2-note">Toca una para editarla tal como se ve</small></h2>
      <div className="dash-pages">
        {pages.map((p) => (
          <Link key={p.title} to={p.to} className="dash-page" style={{ backgroundImage: `url("${store.resolve(p.image)}")` }}>
            <span className="dash-page-edit"><Icon name="edit" size={14} /> Editar</span>
            <span className="dash-page-text">
              <strong>{p.title}</strong>
              <span>{p.text}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="dash-row">
        <section className="dash-box">
          <div className="dash-box-head">
            <h2 className="dash-h2">Próximos eventos</h2>
            <Link to="/admin/eventos" className="dash-more">Ver todos <Icon name="arrowRight" size={14} /></Link>
          </div>
          {upcoming.length ? (
            upcoming.slice(0, 4).map((e) => (
              <Link key={e.id} to={`/admin/eventos/${e.id}`} className="dash-event">
                <i style={{ backgroundImage: `url("${store.resolve(e.cover_url)}")` }} />
                <span>
                  {e.title}
                  <small>{formatDate(e.date, e.end_date)}{e.location ? ` · ${e.location}` : ''}{!e.published ? ' · Oculto' : ''}</small>
                </span>
                <Icon name="chevronRight" size={16} />
              </Link>
            ))
          ) : (
            <p className="a-muted">No hay eventos por venir. <Link to="/admin/eventos/nuevo">Crea uno</Link>.</p>
          )}
        </section>
        <section className="dash-box">
          <h2 className="dash-h2">Accesos rápidos</h2>
          <div className="dash-actions">
            <Link to="/admin/eventos/nuevo" className="dash-action is-main"><Icon name="plus" size={18} /> Nuevo evento</Link>
            <Link to="/admin/galerias" className="dash-action"><Icon name="upload" size={18} /> Subir fotos</Link>
            <Link to="/admin/pagina" className="dash-action"><Icon name="edit" size={18} /> Editar mi página</Link>
            <Link to="/admin/contacto" className="dash-action"><Icon name="whatsapp" size={18} /> Líneas de WhatsApp</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

