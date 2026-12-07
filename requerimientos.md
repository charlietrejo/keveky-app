# Documento de requerimientos — Keveky App

> Versión 0.5 — idioma, temas, alcance de la v1, proceso de desarrollo (ub-mode) y sistema de diseño (letterboxd.design) definidos.

## 1. Resumen

Aplicación web instalable (PWA), pensada primero para móvil y con buena visualización en iOS y Android, para guardar las películas que otras personas te recomiendan y, cuando no sabes qué ver, sugerirte una al azar de tu lista. Además mantiene un registro de lo que ya viste, diferenciado visualmente de lo pendiente. La información de cada película (póster, sinopsis, año, etc.) se obtiene de una API pública.

## 2. Objetivos

- Capturar recomendaciones rápido, sin fricción.
- Resolver el "¿qué veo hoy?" con una sugerencia aleatoria.
- Tener un historial claro de lo pendiente y lo ya visto.
- Evitar cargar datos a mano usando una API pública de películas.

## 3. Alcance

**Incluye (v1):** web app responsive e instalable en la pantalla de inicio (iOS y Android), registro e inicio de sesión, perfil de usuario con avatar, lista de pendientes, lista de vistas, búsqueda y alta de películas vía API, selección aleatoria, diferenciación visual de estados, datos en la nube por cuenta con caché local.

**No incluye (v1):** recomendaciones automáticas, funciones sociales (seguir usuarios, listas compartidas), reproducción o streaming, publicación en App Store o Google Play (se distribuye solo por URL).

## 4. Usuarios

Múltiples usuarios, cada uno con su cuenta y su lista privada. Un solo rol (usuario) en la v1; no hay administrador dentro de la app.

## 5. Conceptos clave

| Estado | Significado |
|---|---|
| **Pendiente** | Película apuntada que aún no se ha visto. |
| **Vista** | Película que el usuario marcó como ya vista. |

## 6. Requerimientos funcionales

### 6.1 Gestión de la lista

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-01 | Buscar películas por título usando la API pública y mostrar resultados con póster, título y año. | Alta |
| RF-02 | Agregar una película de los resultados a la lista como **Pendiente**. | Alta |
| RF-03 | Evitar duplicados: si la película ya está en la lista, avisar y no agregarla de nuevo. | Alta |
| RF-04 | Eliminar una película de la lista (con confirmación). | Alta |
| RF-05 | Ver el detalle de una película: póster, sinopsis, año, duración, géneros, calificación y reparto principal. | Media |
| RF-06 | Registrar opcionalmente **quién recomendó** la película al agregarla. | Media |
| RF-07 | Agregar una nota personal a cada película. | Baja |

### 6.2 Estados y registro

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-08 | Marcar una película pendiente como **Vista**, guardando la fecha en que se vio. | Alta |
| RF-09 | Poder revertir una película de Vista a Pendiente. | Media |
| RF-10 | Mostrar dos secciones o pestañas separadas: **Por ver** y **Vistas**. | Alta |
| RF-11 | Permitir calificar con estrellas (1–5) una película vista. | Baja |
| RF-12 | Diferenciar visualmente ambos estados (ver sección 7). | Alta |

### 6.3 Selección aleatoria

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-13 | Botón visible "Sorpréndeme" que elige una película al azar **solo entre las Pendientes**. | Alta |
| RF-14 | Mostrar la película elegida con póster, sinopsis y acciones: **Aceptar** (ir al detalle / marcar como vista), **Otra** (volver a sortear) y **Cerrar**. | Alta |
| RF-15 | Al pulsar "Otra", no repetir la película recién descartada (salvo que sea la única). | Media |
| RF-16 | Si no hay pendientes, mostrar un mensaje invitando a agregar películas. | Alta |

### 6.4 Organización

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-18 | Ordenar la lista por fecha de agregado, título, año o calificación. | Media |
| RF-19 | Filtrar por género. | Media |
| RF-20 | Buscar dentro de la propia lista. | Media |

### 6.5 Cuentas y usuarios

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-21 | Registro con correo y contraseña. | Alta |
| RF-22 | El acceso es solo con correo y contraseña en la v1 (sin login de Google ni de Apple). | Alta |
| RF-23 | Sesión persistente: no pedir login cada vez que se abre la app. | Alta |
| RF-24 | Recuperar contraseña por correo. | Alta |
| RF-25 | Perfil con nombre de usuario único y **avatar** (imagen guardada en almacenamiento de blobs). | Media |
| RF-26 | Editar perfil: nombre de usuario, avatar, contraseña. | Media |
| RF-27 | Cerrar sesión. | Alta |
| RF-28 | Eliminar cuenta y todos sus datos (buena práctica de privacidad). | Alta |
| RF-29 | Cada usuario solo puede ver y modificar sus propios datos. | Alta |

### 6.6 Web app instalable (PWA)

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-30 | Incluir `manifest` con nombre "Keveky App", iconos (incl. 180×180 para iOS y maskable para Android), colores y `display: standalone` para abrir sin barra del navegador. | Alta |
| RF-31 | Poder instalarse desde el navegador: "Agregar a pantalla de inicio" en iOS (Safari) y "Instalar app" en Android (Chrome). | Alta |
| RF-32 | Mostrar una guía breve de instalación dentro de la app, con pasos distintos para iOS y Android, mientras no esté instalada. | Media |
| RF-33 | Service worker para cachear la interfaz y que la app abra aunque no haya conexión. | Alta |
| RF-34 | Respetar las áreas seguras (`safe-area-inset`, notch y barra inferior del iPhone) y usar `viewport-fit=cover`. | Alta |
| RF-35 | Diseño mobile-first, responsive también para escritorio. | Alta |

### 6.7 Idioma y tema

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-36 | Interfaz en **español** por defecto, con opción de cambiar a **inglés** desde Ajustes. Todos los textos van en archivos de traducción, nunca fijos en el código. | Alta |
| RF-37 | La preferencia de idioma se guarda en el perfil y se aplica en todos los dispositivos. | Media |
| RF-38 | Los datos de las películas (título, sinopsis, géneros) se piden a la API en el idioma elegido. | Media |
| RF-39 | Tema **claro** y **oscuro**, con tres opciones: seguir el sistema (por defecto), claro u oscuro. | Alta |
| RF-40 | La preferencia de tema se guarda y se aplica sin parpadeo al abrir la app. | Media |

## 7. Diseño visual y diferenciación de estados

### 7.1 Sistema de diseño: `letterboxd.design`

- **Es obligatorio usar el archivo `letterboxd.design`** que está en la carpeta del proyecto como única fuente de verdad del diseño: colores, tipografías, espaciados, componentes y tema claro/oscuro.
- Toda decisión de diseño (nuevas pantallas, componentes, estados, iconos) debe consultarlo antes de implementarse. Si algo no está cubierto en el archivo, se propone la adición en el propio archivo y luego se usa.
- Los tokens del archivo se traducen a variables CSS y a la configuración de Tailwind (RNF-13), sin valores de color o tipografía escritos a mano en los componentes.
- Reemplaza la inspiración inicial en IMDb. Se toma como referencia de estilo: no se usan logotipos, nombre ni recursos de marca de Letterboxd.
- Los lineamientos de abajo son **provisionales** y solo aplican donde `letterboxd.design` no diga otra cosa; si hay conflicto, prevalece el archivo.

- Dos temas, **claro** y **oscuro**, que comparten los mismos componentes mediante variables de diseño (tokens) tomadas de `letterboxd.design`.
- Carruseles horizontales de pósters, tarjetas con póster grande y calificación visible.
- Barra de navegación inferior (en móvil): **Por ver**, **Vistas**, **Buscar**, **Perfil**; en escritorio puede pasar a barra lateral o superior.
- Áreas táctiles de al menos 44 px y sin depender de hover.

### 7.2 Pendiente vs. Vista

- **Pendiente:** tarjeta a todo color, con una etiqueta o insignia "Por ver".
- **Vista:** póster atenuado (menor opacidad o escala de grises), icono de check y fecha de visionado.
- La diferencia debe notarse sin depender solo del color (icono + texto), por accesibilidad.
- En la vista "Todas" (si existe), ambos estados conviven mostrando claramente cuál es cuál.

## 8. Integración con API pública

### 8.1 Opciones evaluadas

| API | Ventajas | Consideraciones |
|---|---|---|
| **TMDB (The Movie Database)** | Gratuita para uso no comercial, amplia base de datos, pósters y reparto, soporta varios idiomas (incluido español). | Requiere clave de API gratuita y mostrar atribución. |
| **OMDb** | Muy simple de usar. | Plan gratuito limitado en peticiones; menos metadatos. |
| **Trakt** | Orientada a seguimiento de lo visto. | Más compleja (OAuth), innecesaria para la v1. |

**Propuesta:** usar **TMDB**, pidiendo los datos en el idioma elegido por el usuario (por ejemplo `es-MX` o `en-US`).

### 8.2 Requerimientos de integración

| ID | Requerimiento |
|---|---|
| RI-01 | Consumir los endpoints de búsqueda y detalle de películas de la API. |
| RI-02 | Guardar localmente los datos esenciales de cada película al agregarla (id externo, título, año, póster, sinopsis, géneros) para no depender de la red al consultarla. |
| RI-03 | La clave de API no debe ir dentro de la app móvil: las consultas pasan por una función en el backend que la guarda como secreto. |
| RI-04 | Manejar errores de red o límites de la API con mensajes claros y sin cerrar la app. |
| RI-05 | Mostrar la atribución a la fuente de datos según sus términos de uso. |
| RI-06 | Cachear imágenes de pósters (service worker y/o optimización de imágenes) para ahorrar datos y acelerar la carga. |

## 9. Modelo de datos (propuesto)

**Usuario (perfil):** `id`, `username` (único), `email`, `avatarUrl` (blob), `language` (es/en), `theme` (sistema/claro/oscuro), `createdAt`.

**Película**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | texto/número | Identificador interno. |
| `userId` | texto | Dueño de la película (cuenta del usuario). |
| `externalId` | número | ID de la película en la API. |
| `title` | texto | Título. |
| `year` | número | Año de estreno. |
| `posterUrl` | texto | Ruta del póster. |
| `overview` | texto | Sinopsis. |
| `genres` | lista | Géneros. |
| `runtime` | número | Duración en minutos. |
| `status` | enum | `pendiente` / `vista`. |
| `recommendedBy` | texto | Quién la recomendó (opcional). |
| `addedAt` | fecha | Fecha en que se agregó. |
| `watchedAt` | fecha | Fecha en que se vio (opcional). |
| `rating` | número | Calificación personal 1–5 (opcional). |
| `notes` | texto | Nota personal (opcional). |

## 10. Requerimientos no funcionales

| ID | Requerimiento |
|---|---|
| RNF-01 | **Persistencia en la nube:** los datos se guardan por cuenta y se recuperan al iniciar sesión en cualquier dispositivo. |
| RNF-02 | **Uso sin conexión:** la app abre y muestra la última lista cargada sin internet; buscar y sincronizar cambios requieren conexión. |
| RNF-03 | **Rendimiento:** la lista debe cargar en menos de 1 segundo con hasta 500 películas. |
| RNF-08 | **Compatibilidad:** Safari en iOS 16.4 o superior y Chrome en Android; navegadores de escritorio modernos. |
| RNF-04 | **Usabilidad:** agregar una película en máximo 3 toques/clics desde la búsqueda. |
| RNF-05 | **Privacidad y seguridad:** contraseñas gestionadas por el servicio de autenticación (nunca en texto plano), comunicación por HTTPS y reglas de acceso por usuario en la base de datos. Política de privacidad publicada. |
| RNF-06 | **Accesibilidad:** contraste suficiente y no depender únicamente del color. |
| RNF-07 | **Exportación (deseable):** poder exportar/importar la lista como JSON o CSV como respaldo. |

## 10.1 Stack tecnológico

Mismo stack que la app financiera, para reutilizar experiencia y configuración.

| Capa | Tecnología | Motivo |
|---|---|---|
| Frontend | **Next.js + TypeScript** | Rutas, renderizado y API routes en un solo proyecto. |
| Estilos | **Tailwind CSS** | Tema oscuro y diseño mobile-first rápido de construir. |
| PWA | **Serwist** (o `next-pwa`) + `manifest` | Service worker, caché y funcionamiento sin conexión. |
| Autenticación | **Supabase Auth** | Correo y Google; sesiones y recuperación de contraseña. |
| Base de datos | **Supabase Postgres** con Row Level Security | Cada usuario solo accede a sus propias filas (RF-29). |
| Blobs (avatares) | **Supabase Storage** | Archivos con reglas de acceso por usuario. |
| Proxy de la API | **Route Handlers de Next.js** (servidor) | Oculta la clave de TMDB. |
| Datos en cliente | **TanStack Query** | Caché y estados de carga. |
| Idioma | **next-intl** (o similar) | Español por defecto e inglés, con textos en archivos de traducción. |
| Temas | Variables CSS + clases de Tailwind (`dark:`) con los tokens de `letterboxd.design` | Tema claro, oscuro y seguir el sistema. |
| Pruebas | **Vitest** + React Testing Library + `@vitest/coverage-v8` | Pruebas unitarias y de componentes, con cobertura para las métricas de calidad. |
| Hosting | **Vercel** (plan gratuito) | HTTPS incluido, necesario para instalar la PWA. |

**Costo:** Supabase, Vercel y TMDB tienen planes gratuitos suficientes para uso personal; no hace falta cuenta de Apple Developer ni de Google Play.

**Limitaciones conocidas en iOS:** la instalación es manual desde Safari (no hay aviso automático de instalar) y el almacenamiento y las notificaciones push de una PWA tienen más restricciones que en Android; por eso las notificaciones quedan fuera de la v1.

## 10.2 Proceso de desarrollo (ub-mode)

El desarrollo se hará con [ub-mode](https://github.com/unclebob/ub-mode), una *skill* para agentes de código que obliga a trabajar con disciplina de ingeniería: primero que funcione, luego que esté bien hecho.

**Cómo se instala:** copiar su `SKILL.md` en la carpeta de skills del agente (por ejemplo `~/.claude/skills/ub-mode/SKILL.md`) e invocarla con `/ub-mode`.

**Reglas que adoptamos para Keveky App**

| Área | Regla |
|---|---|
| Primero que funcione | Desarrollo guiado por pruebas (TDD): primero la prueba, luego el código. Eliminar antes de añadir. |
| Pruebas | Probar el comportamiento, no la implementación. |
| Complejidad | Ninguna función con CRAP ≥ 10 (herramienta [crapper](https://github.com/unclebob/crapper)). |
| Duplicación | Eliminar bloques con similitud ≥ 0,8 (herramienta [dryer](https://github.com/unclebob/dryer)). |
| Calidad de las pruebas | Cubrir lo no cubierto, matar mutantes sobrevivientes y borrar código muerto (herramienta [mutator](https://github.com/unclebob/mutator)). |
| Arquitectura | Modelar el dominio, separar límites (UI, API, datos) y hacer las operaciones idempotentes (por ejemplo, agregar dos veces la misma película no duplica). |
| Práctica | Llevar un registro del trabajo, cuidar el contexto del agente y hacer commits pequeños y ordenados. |

**Compatibilidad con nuestro stack:** crapper soporta TypeScript/TSX y usa la cobertura de Vitest, por lo que encaja con Next.js. Requiere Python 3 en la máquina de desarrollo, porque crea su propio entorno `.venv`. Falta comprobar el soporte de TypeScript de dryer y mutator antes de convertirlos en requisito.

**Requerimientos de calidad derivados**

| ID | Requerimiento |
|---|---|
| RNF-13 | **Consistencia de diseño:** todos los colores, tipografías y componentes salen de los tokens de `letterboxd.design`; no se escriben valores de diseño a mano en los componentes. |
| RNF-09 | Cada función nueva se desarrolla con prueba previa (TDD). |
| RNF-10 | Ninguna función supera CRAP 10 (`./crapper --threshold 10`). |
| RNF-11 | La duplicación de código se mantiene por debajo de 0,8 de similitud. |
| RNF-12 | Los commits son pequeños y siguen un orden lógico. |

## 11. Pantallas principales

0. **Bienvenida / Login / Registro** (con guía de instalación de la PWA).
1. **Inicio / Por ver:** lista de pendientes + botón "Sorpréndeme".
2. **Vistas:** historial de películas vistas.
3. **Buscar:** búsqueda en la API y alta de películas.
4. **Detalle de película:** información completa y acciones (marcar vista, eliminar, nota).
5. **Resultado del sorteo:** película elegida con acciones Aceptar / Otra.
6. **Perfil y ajustes:** avatar, nombre de usuario, idioma, tema, cerrar sesión y eliminar cuenta.

## 12. Flujos principales

**Agregar una recomendación**
1. El usuario abre Buscar y escribe el título.
2. Elige el resultado correcto.
3. (Opcional) indica quién la recomendó.
4. La película queda guardada como Pendiente.

**Elegir qué ver**
1. El usuario pulsa "Sorpréndeme".
2. La app elige una película pendiente al azar.
3. El usuario acepta o pide otra.
4. Tras verla, la marca como Vista.

## 13. Criterios de aceptación (v1)

- [ ] Puedo buscar una película, agregarla y verla en "Por ver".
- [ ] No puedo agregar la misma película dos veces.
- [ ] "Sorpréndeme" solo propone películas pendientes.
- [ ] Al marcar una película como vista, pasa a "Vistas" y se ve distinta.
- [ ] Al cerrar y reabrir la app, mi lista sigue intacta.
- [ ] Si falla internet, la app abre y puedo consultar la última lista cargada.
- [ ] Puedo instalarla en la pantalla de inicio de un iPhone y de un Android, y abre sin barra del navegador.
- [ ] El contenido no queda tapado por el notch ni por la barra inferior del iPhone.
- [ ] Puedo cambiar entre español e inglés y la interfaz y los datos de las películas cambian.
- [ ] Puedo elegir tema claro, oscuro o el del sistema, y se conserva al reabrir la app.
- [ ] Todo el código nuevo tiene pruebas y ninguna función supera CRAP 10.

## 14. Fuera de alcance / ideas futuras

- Recomendaciones automáticas según gustos.
- Series de TV además de películas.
- Mostrar en qué plataforma de streaming está disponible cada película.
- Listas compartidas con amigos o pareja.
- Notificaciones o recordatorios.

- Filtros por género y duración en "Sorpréndeme".
- Inicio de sesión con Google (y con Apple si algún día se publica en tiendas).

## 15. Nombre de la app

**Keveky App** (definitivo). Se usa en el `manifest`, el título de la página y el icono de la pantalla de inicio.

## 16. Pendientes por definir

- Comprobar que dryer y mutator funcionan con TypeScript.
- Revisar el contenido de `letterboxd.design` y convertir sus tokens a variables CSS y configuración de Tailwind.
