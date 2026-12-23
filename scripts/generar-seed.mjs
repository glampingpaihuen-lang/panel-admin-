// Genera supabase/seed.sql a partir de src/data/defaults.ts (mismo contenido que el modo demostración).
// Uso: node scripts/generar-seed.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const out = join(mkdtempSync(join(tmpdir(), 'seed-')), 'defaults.mjs');
await build({ entryPoints: ['src/data/defaults.ts'], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { SAMPLE_EVENTS, SAMPLE_MEDIA, SAMPLE_UNITS } = await import(pathToFileURL(out).href);

const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => `array[${a.map(q).join(', ')}]::text[]`;
// Fechas relativas al día en que se ejecute el SQL, para que "Este mes", "Próximos" y "Realizados" tengan ejemplos.
const today = new Date(); today.setHours(0, 0, 0, 0);
const rel = (iso) => {
  if (!iso) return 'null';
  const [y, m, d] = iso.split('-').map(Number);
  const days = Math.round((new Date(y, m - 1, d) - today) / 86400000);
  return days === 0 ? 'current_date' : `current_date ${days > 0 ? '+' : '-'} ${Math.abs(days)}`;
};
const thisMonthFix = (e) => e.id === 'ev-1' ? "least(current_date + 3, (date_trunc('month', current_date) + interval '1 month - 1 day')::date)" : rel(e.date);

let sql = `-- =====================================================================
-- Contenido de ejemplo con las fotos reales del hotel (opcional).
-- Ejecútalo después de schema.sql. Generado por scripts/generar-seed.mjs.
-- Las fotos se sirven desde la carpeta public/fotos del propio sitio.
-- =====================================================================

insert into public.events (id, title, summary, description, date, end_date, time, location, price, cover_url, published) values
`;
sql += SAMPLE_EVENTS.map((e) => `(${q(e.id)}, ${q(e.title)}, ${q(e.summary)}, ${q(e.description)}, ${thisMonthFix(e)}, ${rel(e.end_date)}, ${q(e.time)}, ${q(e.location)}, ${q(e.price)}, ${q(e.cover_url)}, true)`).join(',\n');
sql += '\non conflict (id) do nothing;\n\ninsert into public.media (id, owner_type, owner_id, kind, url, caption, sort_order) values\n';
sql += SAMPLE_MEDIA.map((m) => `(${q(m.id)}, ${q(m.owner_type)}, ${q(m.owner_id)}, ${q(m.kind)}, ${q(m.url)}, ${q(m.caption)}, ${m.sort_order})`).join(',\n') + '\non conflict (id) do nothing;\n\n';
sql += 'insert into public.units (id, category, name, description, capacity, bed, features, image_url, sort_order) values\n';
sql += SAMPLE_UNITS.map((u) => `(${q(u.id)}, ${q(u.category)}, ${q(u.name)}, ${q(u.description)}, ${q(u.capacity)}, ${q(u.bed)}, ${arr(u.features)}, ${q(u.image_url)}, ${u.sort_order})`).join(',\n') + '\non conflict (id) do nothing;\n';
writeFileSync('supabase/seed.sql', sql);

// Un solo archivo para pegar en Supabase: estructura + permisos + contenido de ejemplo.
const schema = readFileSync('supabase/schema.sql', 'utf8');
const all = `-- =====================================================================
-- HOTEL ROSALINDA — INSTALACIÓN COMPLETA DE LA BASE DE DATOS
-- 1. Cambia el correo de la línea marcada con >>> (casi al final de la parte 1).
-- 2. Copia TODO este archivo en Supabase > SQL Editor > New query y pulsa Run.
-- Se puede ejecutar varias veces sin duplicar nada.
-- =====================================================================

-- ======================= PARTE 1: ESTRUCTURA =========================
${schema}

-- Registro de textos y portadas (los valores que falten se toman del contenido inicial).
insert into public.site_content (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- ================== PARTE 2: CONTENIDO DE EJEMPLO ====================
${sql}`;
writeFileSync('supabase/INSTALAR-TODO.sql', all);
console.log(`seed.sql e INSTALAR-TODO.sql: ${SAMPLE_EVENTS.length} eventos, ${SAMPLE_MEDIA.length} fotos, ${SAMPLE_UNITS.length} alojamientos`);
