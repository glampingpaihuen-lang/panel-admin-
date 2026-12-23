export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Fecha AAAA-MM-DD como fecha local (sin desfase de zona horaria). */
export function parseDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDate(iso: string, end?: string | null) {
  const a = parseDate(iso);
  const base = `${a.getDate()} de ${MONTHS[a.getMonth()]} de ${a.getFullYear()}`;
  if (!end || end === iso) return base;
  const b = parseDate(end);
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear())
    return `${a.getDate()} al ${b.getDate()} de ${MONTHS[a.getMonth()]} de ${a.getFullYear()}`;
  return `${base} al ${b.getDate()} de ${MONTHS[b.getMonth()]} de ${b.getFullYear()}`;
}

export type EventPeriod = 'month' | 'upcoming' | 'past';

/** Este mes = cae en el mes actual; Próximos = meses siguientes; Realizados = ya terminaron. */
export function periodOf(date: string, end: string | null): EventPeriod {
  const today = todayISO();
  const monthKey = today.slice(0, 7);
  if (date.slice(0, 7) === monthKey) return 'month';
  if ((end || date) < today) return 'past';
  return 'upcoming';
}
