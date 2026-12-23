# Hotel Rosalinda — Panel de administración

Aplicación aparte para manejar el contenido de la página web (`../pagina-web`):
eventos, fotos, videos, textos, habitaciones, glampings y contacto, sin tocar código.
Se puede **instalar como aplicación** en el computador y en el celular.

## Ejecutar en tu computador

```powershell
cd panel-admin
npm install
npm run dev
```

Abre http://localhost:5190 (para ver las fotos de la página, deja corriendo
también la página web en http://localhost:5180).

Sin Supabase funciona en **modo demostración** con la contraseña `2026`. En ese
modo los cambios se guardan solo en este navegador y **no se ven en la página
web**, porque son dos aplicaciones distintas. Para que los cambios lleguen a la
página hay que conectar Supabase.

## Conectar Supabase (una sola vez, plan gratuito)

1. Crea un proyecto en https://supabase.com.
2. Abre `supabase/INSTALAR-TODO.sql`, cambia `cambia-este-correo@ejemplo.com`
   (línea marcada con `>>>`) por tu correo, y pega **todo** el archivo en
   **SQL Editor → New query** → **Run**. Crea las tablas, los permisos, el
   almacenamiento de fotos y videos y el contenido de ejemplo.
3. (Los archivos `schema.sql` y `seed.sql` son las dos mitades por separado, por si las necesitas.)
4. En **Authentication → Users → Add user** crea tu usuario con ese mismo correo
   y una contraseña (por ejemplo `2026`, si Supabase la acepta; pide mínimo 6 caracteres).
   En **Authentication → Sign In / Providers** desactiva *Allow new users to sign up*.
5. Copia `.env.example` como `.env` y pega **Project URL** y **anon public key**
   (Project Settings → API). En `VITE_SITE_URL` pon la dirección de la página web.
6. Pon los mismos dos datos de Supabase en `../pagina-web/.env`.
7. Reinicia los dos `npm run dev`. Entra al panel con tu correo y contraseña.

Seguridad: cualquiera puede ver la página, pero solo los correos de la tabla
`admins` pueden crear, editar o borrar (reglas RLS de Supabase).

## Publicar en Vercel (proyecto separado de la página)

1. En https://vercel.com crea **otro** proyecto con el mismo repositorio.
2. En **Root Directory** elige `panel-admin`.
3. Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_SITE_URL`
   (la dirección pública de la página, por ejemplo `https://hotelrosalinda.com`).
4. Deploy. El panel no aparece en Google (`noindex`).

## Instalarlo como aplicación

- **Computador (Chrome o Edge):** abre la dirección del panel y pulsa el ícono
  de instalar que aparece en la barra de direcciones (o menú ⋮ → *Instalar Panel Rosalinda*).
- **Android (Chrome):** menú ⋮ → *Agregar a la pantalla principal* / *Instalar aplicación*.
- **iPhone (Safari):** botón Compartir → *Agregar a inicio*.

Queda con su propio ícono y se abre en su propia ventana, sin barra del navegador.
La instalación funciona con la dirección publicada (https); en `localhost` también
funciona en Chrome y Edge al usar `npm run build` y `npm run preview`.

## Editor visual (Editar mi página)

Muestra la página web real. Tocas cualquier texto o foto, lo cambias en el panel
de la derecha (en celular, abajo) y lo ves al instante. Lo que cambiaste queda
marcado en dorado hasta que pulsas **Guardar y publicar**. Lo que sale de una lista
(eventos, galerías) lleva a su sección. Necesita la página web corriendo
(`http://localhost:5180`, o `VITE_SITE_URL` publicada) y, en la página, `VITE_ADMIN_URL`
con la dirección del panel.

## Secciones

| Sección | Qué haces |
| --- | --- |
| Eventos | Crear, editar, ocultar y eliminar eventos; portada; varias fotos y videos (o enlaces de YouTube/Vimeo). Se clasifican solos en *Este mes*, *Próximos* y *Realizados*. |
| Galerías | Fotos y videos de Glamping, Hotel e Inicio. |
| Domos y habitaciones | Fichas con foto, capacidad, cama, tarifa y características. |
| Textos y portadas | Títulos, textos, listas de servicios, fotos de portada y video de fondo. |
| Contacto | Enlace de Lobby, 2 líneas de WhatsApp del hotel y 2 del glamping, dirección, horario y redes. |

Fotos: se optimizan al subirlas (máx. 2400 px). Videos: hasta 50 MB; para más, un enlace de YouTube.

## Contenido de ejemplo

`supabase/seed.sql` e `INSTALAR-TODO.sql` se generan desde `src/data/defaults.ts` con `npm run seed`.
Si cambias `src/data/types.ts` o `defaults.ts`, copia los mismos archivos a `../pagina-web/src/data/`.
Usa las fotos de `../pagina-web/public/fotos`.
