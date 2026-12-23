import { Card, Field, PageHead, TextInput } from './ui';
import { useContentDraft } from './useContentDraft';
import { SaveBar } from './SaveBar';
import { waLink } from '../lib/whatsapp';
import { Icon } from '../components/Icon';

export function ContactAdmin() {
  const { draft, update, dirty, saving, commit, reset } = useContentDraft();
  const c = draft.contact;
  const set = (k: keyof typeof c) => (v: string) => update('contact', { [k]: v });
  const ok = (n: string) => n.replace(/\D/g, '').length >= 12;
  const lineField = (k: 'wa_hotel_1' | 'wa_hotel_2' | 'wa_glamping_1' | 'wa_glamping_2', label: string) => (
    <Field label={label} hint={ok(c[k]) ? undefined : 'Debe incluir el indicativo 57. Ej.: 573107878001'}>
      <div className="a-inline">
        <TextInput value={c[k]} onChange={set(k)} inputMode="tel" />
        {ok(c[k]) && <a className="a-btn a-btn--sm" href={waLink(c[k], c.whatsapp_message)} target="_blank" rel="noopener noreferrer" title="Probar"><Icon name="whatsapp" size={15} /></a>}
      </div>
    </Field>
  );

  return (
    <>
      <PageHead title="Reservas y WhatsApp" text="Estos datos se usan en los botones de reserva, de WhatsApp, el pie de página y los enlaces de contacto." />
      <Card title="Reserva en línea">
        <Field label="Enlace del motor de reservas (Lobby)" hint="Los botones «Reservar» de habitaciones y glampings llevan aquí" wide>
          <TextInput value={c.booking_url} onChange={set('booking_url')} placeholder="https://engine.lobbypms.com/…" />
        </Field>
        {c.booking_url && <a className="a-btn a-btn--sm" href={c.booking_url} target="_blank" rel="noopener noreferrer"><Icon name="external" size={15} /> Abrir motor de reservas</a>}
      </Card>
      <Card title="Líneas de WhatsApp">
        <p className="a-muted">El hotel y el glamping tienen dos líneas cada uno. En la página Hotel se muestran las del hotel, en Glamping las del glamping, y en Inicio y Eventos la persona elige. Con indicativo del país, sin espacios ni +.</p>
        <div className="a-grid">
          {lineField('wa_hotel_1', 'Hotel · línea 1')}
          {lineField('wa_hotel_2', 'Hotel · línea 2')}
          {lineField('wa_glamping_1', 'Glamping · línea 1')}
          {lineField('wa_glamping_2', 'Glamping · línea 2')}
          <Field label="Mensaje inicial" hint="Texto que aparece escrito al abrir el chat" wide><TextInput value={c.whatsapp_message} onChange={set('whatsapp_message')} /></Field>
        </div>
      </Card>
      <Card title="Otros datos">
        <div className="a-grid">
          <Field label="Teléfono fijo (opcional)"><TextInput value={c.phone} onChange={set('phone')} /></Field>
          <Field label="Correo electrónico"><TextInput type="email" value={c.email} onChange={set('email')} /></Field>
          <Field label="Dirección"><TextInput value={c.address} onChange={set('address')} /></Field>
          <Field label="Ciudad / región"><TextInput value={c.city} onChange={set('city')} /></Field>
          <Field label="Enlace de Google Maps" hint="Abre Google Maps, busca el lugar, pulsa Compartir y copia el enlace" wide><TextInput value={c.maps_url} onChange={set('maps_url')} placeholder="https://maps.app.goo.gl/…" /></Field>
          <Field label="Horario de atención" wide><TextInput value={c.hours} onChange={set('hours')} /></Field>
        </div>
      </Card>
      <Card title="Redes sociales">
        <div className="a-grid">
          <Field label="Instagram" hint="Enlace completo"><TextInput value={c.instagram} onChange={set('instagram')} placeholder="https://instagram.com/…" /></Field>
          <Field label="Facebook"><TextInput value={c.facebook} onChange={set('facebook')} placeholder="https://facebook.com/…" /></Field>
          <Field label="TikTok"><TextInput value={c.tiktok} onChange={set('tiktok')} placeholder="https://tiktok.com/@…" /></Field>
        </div>
      </Card>
      <SaveBar dirty={dirty} saving={saving} onSave={commit} onReset={reset} />
    </>
  );
}
