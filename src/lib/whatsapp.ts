import type { SiteContent } from '../data/types';

export type WaLine = 'hotel' | 'glamping';

export function waLink(number: string, message: string) {
  const digits = (number || '').replace(/\D/g, '');
  const text = encodeURIComponent(message || '');
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}

/** 573107878001 → 310 787 8001 */
export function formatPhone(number: string) {
  let d = (number || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('57')) d = d.slice(2);
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : number;
}

export interface WaGroup {
  line: WaLine;
  title: string;
  numbers: string[];
}

/** Líneas de WhatsApp por área; sin `line` devuelve hotel y glamping. */
export function waGroups(contact: SiteContent['contact'], line?: WaLine): WaGroup[] {
  const groups: WaGroup[] = [
    { line: 'hotel', title: 'Hotel', numbers: [contact.wa_hotel_1, contact.wa_hotel_2] },
    { line: 'glamping', title: 'Glamping', numbers: [contact.wa_glamping_1, contact.wa_glamping_2] },
  ].map((g) => ({ ...g, line: g.line as WaLine, numbers: g.numbers.filter((n) => (n || '').replace(/\D/g, '').length >= 10) }));
  return groups.filter((g) => g.numbers.length && (!line || g.line === line));
}

/** Línea según la página: /hotel → hotel, /glamping → glamping, otras → ambas. */
export function lineForPath(pathname: string): WaLine | undefined {
  if (pathname.startsWith('/hotel')) return 'hotel';
  if (pathname.startsWith('/glamping')) return 'glamping';
  return undefined;
}
