import { useEffect, useState } from 'react';
import { InstallButton } from './InstallButton';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SITE_URL, store } from '../data/store';
import { LogoImage } from '../components/Logo';
import { Icon } from '../components/Icon';
import { ToastProvider } from './ui';
import { LoginPage } from './LoginPage';
import { Dashboard } from './Dashboard';
import { EventsAdmin } from './EventsAdmin';
import { EventEditor } from './EventEditor';
import { GalleriesAdmin } from './GalleriesAdmin';
import { UnitsAdmin } from './UnitsAdmin';
import { ContentAdmin } from './ContentAdmin';
import { ContactAdmin } from './ContactAdmin';
import { VisualEditor } from './VisualEditor';
import './admin.css';

const NAV = [
  { to: '/admin', label: 'Resumen', icon: 'home', end: true },
  { to: '/admin/pagina', label: 'Editar mi página', icon: 'edit' },
  { to: '/admin/eventos', label: 'Eventos', icon: 'calendar' },
  { to: '/admin/galerias', label: 'Fotos y videos', icon: 'image' },
  { to: '/admin/alojamientos', label: 'Domos y habitaciones', icon: 'bed' },
  { to: '/admin/textos', label: 'Textos y portadas', icon: 'text' },
  { to: '/admin/contacto', label: 'Reservas y WhatsApp', icon: 'whatsapp' },
];

export default function AdminApp() {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = 'Administración · Hotel Rosalinda';
    store.getUser().then(setUser).catch(() => setUser(null));
  }, []);
  useEffect(() => setMenu(false), [pathname]);

  if (user === undefined) return <div className="page-loading"><span className="spinner" /></div>;

  return (
    <ToastProvider>
      {!user ? (
        <LoginPage onLogin={setUser} />
      ) : (
        <div className={`admin ${menu ? 'menu-open' : ''} ${pathname.startsWith('/admin/pagina') ? 'is-visual' : ''}`}>
          <aside className="a-side">
            <Link to="/admin" className="a-brand" aria-label="Resumen">
              <img src="/icon-192.png" alt="" className="a-brand-icon" />
              <LogoImage light height={46} />
            </Link>
            <nav className="a-nav">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className="a-nav-link" data-tip={n.label} aria-label={n.label}>
                  <Icon name={n.icon} size={19} /> <span className="a-nav-label">{n.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="a-side-foot">
              <InstallButton />
              <a href={SITE_URL} target="_blank" rel="noopener noreferrer" className="a-nav-link" data-tip="Ver la página" aria-label="Ver la página"><Icon name="external" size={18} /> <span className="a-nav-label">Ver la página</span></a>
              <button className="a-nav-link" data-tip="Cerrar sesión" aria-label="Cerrar sesión" onClick={async () => { await store.signOut(); setUser(null); }}><Icon name="logout" size={18} /> <span className="a-nav-label">Cerrar sesión</span></button>
            </div>
          </aside>
          <div className="a-main">
            <header className="a-topbar">
              <button className="icon-btn" onClick={() => setMenu((m) => !m)} aria-label="Menú"><Icon name={menu ? 'close' : 'menu'} size={20} /></button>
              <LogoImage light height={34} />
            </header>
            <div className="a-content">
              <Routes>
                <Route index element={<Dashboard />} />
                <Route path="eventos" element={<EventsAdmin />} />
                <Route path="eventos/nuevo" element={<EventEditor />} />
                <Route path="eventos/:id" element={<EventEditor />} />
                <Route path="galerias" element={<GalleriesAdmin />} />
                <Route path="alojamientos" element={<UnitsAdmin />} />
                <Route path="textos" element={<ContentAdmin />} />
                <Route path="pagina" element={<VisualEditor />} />
                <Route path="contacto" element={<ContactAdmin />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Routes>
            </div>
          </div>
          <div className="a-scrim" onClick={() => setMenu(false)} />
        </div>
      )}
    </ToastProvider>
  );
}

