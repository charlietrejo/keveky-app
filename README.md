# Keveky App

[![CI](https://github.com/charlietrejo/keveky-app/actions/workflows/ci.yml/badge.svg)](https://github.com/charlietrejo/keveky-app/actions/workflows/ci.yml)

Aplicación web instalable (PWA) para guardar las películas que te recomiendan,
marcar las que ya viste y dejar que Keveky elija una al azar entre las
pendientes.

El diseño sigue `letterboxd.design.md` (paleta, tipografía, geometría y
componentes) con las extensiones de Keveky documentadas al final de ese archivo.
Los requisitos funcionales están en `requerimientos.md`.

## Estado

La app funciona de punta a punta en **modo nube** con Supabase Auth, Postgres y
Storage, y conserva el **modo local** como respaldo para desarrollo sin red.
El modo se elige con `NEXT_PUBLIC_DATA_MODE`:

- `cloud`: sesión, perfil, películas y avatares en Supabase.
- `local` (o cualquier otro valor): datos en `localStorage`, sin servicios
  externos.

El esquema está aplicado en `supabase/migrations/0001_init.sql`: `profiles`,
`movies` con RLS por `auth.uid()`, bucket público `avatars` y trigger
`handle_new_user`. La app incluye recuperación de contraseña por enlace,
subida de avatar y borrado de cuenta desde Perfil.

## Requisitos

- Node.js 20+ (probado con Node 22)
- Una clave v3 de TMDB (gratuita)
- Opcional: proyecto de Supabase para el modo nube

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # en PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Abre <http://localhost:3000>. La primera pantalla permite crear una cuenta o
entrar. No hay usuarios precargados: crea el tuyo.

### Variables de entorno

| Variable | Ámbito | Uso |
|---|---|---|
| `TMDB_API_KEY` | solo servidor | Clave v3 de TMDB. Se usa en `/api/tmdb/*` y nunca llega al navegador. |
| `NEXT_PUBLIC_DATA_MODE` | público | `cloud` activa Supabase; `local` fuerza el modo demo. |
| `NEXT_PUBLIC_SUPABASE_URL` | público | URL del proyecto Supabase. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | público | Clave publicable (`sb_publishable_…`). Necesaria para el modo nube. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | público | Clave anon heredada; se mantiene como compatibilidad. |
| `SUPABASE_SECRET_KEY` | solo servidor | Clave secreta usada por `/api/account/delete`. No prefijar con `NEXT_PUBLIC_`. |

`.env.local` está ignorado por git. No expongas `TMDB_API_KEY` ni
`SUPABASE_SECRET_KEY` en el cliente.

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Build de producción. |
| `npm start` | Sirve el build. |
| `npm run typecheck` | TypeScript sin emitir. |
| `npm run lint` | ESLint. |
| `npm test` | Tests unitarios (Vitest + RTL). |
| `npm run test:coverage` | Tests con cobertura. |

En PowerShell, si `npm` está bloqueado por la política de ejecución, usa
`npm.cmd` y `npx.cmd`.

## Arquitectura

```
src/app
  (auth)        bienvenida, entrar, crear-cuenta, recuperar
  (app)         por-ver, vistas, buscar, perfil, pelicula/[id]
  api/account   borrado de cuenta autenticado (clave secreta solo en servidor)
  api/tmdb      proxy server-side de búsqueda y detalle
  restablecer   nueva contraseña desde el enlace de recuperación
src/components  shell, navegación, pósters, hojas, valoración, PWA
src/i18n        diccionarios tipados es/en y provider
src/lib
  auth          AuthProvider (sesión, perfil, preferencias)
  domain        reglas puras: duplicados, orden, filtros, notas, ratings
  movies        MoviesProvider (TanStack Query + persistencia)
  storage       adaptador local (PBKDF2 + localStorage)
  supabase      cliente, mappers, auth, películas y Storage
  theme         tema claro/oscuro/sistema sin parpadeo
  tmdb.ts       cliente TMDB y mapeo de datos
supabase        migración SQL, RLS y bucket de avatares
public          manifest, service worker e iconos
```

### Modo local

- Usuarios y sesión en `localStorage`; contraseñas con PBKDF2-SHA256 y sal.
- Películas por usuario en `keveky.movies.v1.<userId>`.
- Recuperación de contraseña simulada: la app muestra el código en pantalla.
- Datos aislados por navegador; no se sincronizan entre dispositivos.

### Modo nube

1. Aplica la migración:

   ```bash
   supabase link --project-ref <ref>
   supabase db push
   ```

   También puedes pegar `supabase/migrations/0001_init.sql` en el SQL Editor.

2. Añade a `.env.local`:

   ```dotenv
   NEXT_PUBLIC_DATA_MODE=cloud
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SECRET_KEY=sb_secret_...
   ```

   La clave publicable se obtiene en Supabase → Project Settings → API Keys.
   **No uses la clave secreta en el cliente.**

3. Configura `site_url` con la URL pública de la app y añade
   `http://localhost:3000/**` a las Redirect URLs para probar la recuperación
   de contraseña en local.

4. El esquema crea `profiles`, `movies` (con RLS por `auth.uid()`) y el bucket
   público `avatars` con escritura limitada a la carpeta del usuario.

5. El trigger `handle_new_user` crea el perfil al registrarse y resuelve
   nombres de usuario duplicados con un sufijo.

En modo nube:

- La sesión se restaura desde Supabase y se refresca automáticamente.
- Las películas se leen y escriben en `public.movies`; la caché local queda como
  respaldo si falla la red.
- Los avatares se suben a `avatars/<userId>/avatar.webp` y se sirven por URL
  pública.
- La recuperación envía un enlace a `/restablecer`; al abrirlo se puede elegir
  una contraseña nueva.
- «Eliminar mi cuenta» llama a `/api/account/delete`, que valida el token del
  usuario y borra la cuenta con la clave secreta solo en el servidor.

Si el plan gratuito de Supabase no permite editar la plantilla del correo de
recuperación, usa el flujo por enlace (el que implementa la app) o configura
SMTP propio.

## PWA

- Manifest: `src/app/manifest.ts` (`Keveky App`, standalone, portrait).
- Iconos: `public/icons` (192, 512, maskable 512, Apple 180, favicon).
- Service worker: `public/sw.js` (shell y páginas network-first; imágenes
  cache-first con límite de 80).
- Página offline: `/offline`.
- Guía de instalación: Perfil → «Cómo instalarla» (iPhone/iPad, Android,
  escritorio).

## TMDB

Este producto usa la API de TMDB, pero no está avalado ni certificado por TMDB.
Los datos y pósters se muestran con atribución en Buscar y Detalle. La clave se
mantiene en el servidor y todas las peticiones pasan por
`/api/tmdb/search` y `/api/tmdb/movie/[id]`.

La calificación comunitaria de TMDB (`vote_average`) se guarda con cada película
y se muestra en Buscar, en la hoja de añadir, en las tarjetas de las listas, en
«Sorpréndeme» y en Detalle, siempre con la etiqueta `TMDB` para no confundirla con
la calificación personal de cinco estrellas. El contrato visual está en
`letterboxd.design.md` §5.2 y `src/components/PosterCard.test.tsx` lo protege.

## Créditos

- Avatares por defecto: [blobatar](https://blobatar.dev) (MIT), generados
  localmente a partir del nombre de usuario.
