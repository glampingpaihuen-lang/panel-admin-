import { useState } from 'react';
import type { MediaOwner } from '../data/types';
import { Card, PageHead } from './ui';
import { MediaManager } from './MediaManager';

const TABS: { id: MediaOwner; label: string; text: string }[] = [
  { id: 'glamping', label: 'Glamping', text: 'Fotos y videos de los domos y la experiencia, en la página Glamping.' },
  { id: 'hotel', label: 'Hotel', text: 'Habitaciones, piscina, restaurante y zonas comunes, en la página Hotel.' },
  { id: 'home', label: 'Inicio', text: 'La galería que aparece en la página de inicio.' },
];

export function GalleriesAdmin() {
  const [tab, setTab] = useState<MediaOwner>('glamping');
  const t = TABS.find((x) => x.id === tab)!;
  return (
    <>
      <PageHead title="Galerías" text="Sube, ordena, describe y elimina las fotos y videos de cada página. Las fotos se optimizan automáticamente al subirlas." />
      <div className="a-tabs">
        {TABS.map((x) => (
          <button key={x.id} className={`a-tab ${tab === x.id ? 'is-active' : ''}`} onClick={() => setTab(x.id)}>{x.label}</button>
        ))}
      </div>
      <Card title={`Galería · ${t.label}`}>
        <p className="a-muted">{t.text}</p>
        <MediaManager key={tab} owner={tab} />
      </Card>
    </>
  );
}
