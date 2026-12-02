# FASE 02.4.3 — Lote S1.2: BFF Seguro y Modernización de Spotify | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Migración de las operaciones de Spotify a Route Handlers BFF (`/api/spotify/search`, `/api/spotify/playlist`, `/api/spotify/tracks`), aislamiento de credenciales en módulos `server-only`, autorización por evento/playlist en servidor, compatibilidad con Spotify Web API 2026 (`/items`, búsqueda `limit <= 10`) y remediación de `SEC-003` (lado cliente/BFF), `DIAG-005` y `DIAG-016`.

---

## 1. Resumen ejecutivo

Se completó la implementación de la capa **Backend-for-Frontend (BFF)** para las operaciones de Spotify, eliminando las llamadas directas del navegador a la API de Spotify y al endpoint público de tokens (`NEXT_PUBLIC_API_REFRESH_TOKEN`), y resolviendo los defectos funcionales `DIAG-005` y `DIAG-016`:

- **Ausencia de secretos verificada:** `SRC_PUBLIC_TOKEN_REFS:0` en `src/` y `STATIC_SECRET_LEAKS:0` en `.next/static/` compilando con credenciales y IDs sintéticos únicos.
- **Compatibilidad Spotify Web API 2026:** Uso exclusivo de `GET /v1/playlists/{id}/items` y `POST /v1/playlists/{id}/items`, normalización de `item ?? track` omitiendo elementos `null`/no-track, y límite de búsqueda acotado a `1..10`.
- **Corrección de `DIAG-005` y `DIAG-016`:** Los bloques `catch` defectuosos fueron corregidos en las 3 variantes de `src/hooks/useSpotify.ts`, y la resolución de playlist se movió al servidor por clave de evento (`default`, `pamela`, `invitation` o `SPOTIFY_EVENT_PLAYLISTS_JSON`), eliminando `/playlists/[object Object]/tracks`.
- **Pruebas y calidad:** **92/92** Vitest PASS (`73.44%` Stmts V8), **42/42** Playwright PASS (**14/14** E2E incluyendo BFF Spotify real + **28/28** comparaciones visuales con `SNAPSHOT_HASH_DIFFS:0 | TOTAL_CHECKED:56`), **4/4** defectos conocidos restantes reproducidos (`DIAG-003` x3, `DIAG-011` x1), **0** vulnerabilidades en producción, `tsc` PASS, `next build` PASS y **0** errores nuevos de ESLint (`17` preexistentes).
- **Veredicto:** **CONDITIONAL GO** técnico para continuar con el siguiente lote, condicionado a proteger/autenticar el servicio externo de tokens (`SEC-003`), confirmar el modo de cuota y scopes de la app en Spotify Developer Dashboard, y ejecutar el plan de despliegue/rotación.

---

## 2. Estado inicial y respaldo

- **Línea base verificada al inicio:** Rama `audit...origin/audit`, Node `v24.18.0`, npm `11.16.0`, `79/79` Vitest PASS, `6/6` `known-issues` reproducidos, `40/40` Playwright PASS, `17` errores preexistentes de ESLint (`1` warning), `0` vulnerabilidades en producción (`3` en desarrollo).
- **Respaldo previo:** Copiados en `scratch/backup-pre-s1-2/` (sin secretos ni `.env` reales): `package.json`, `package-lock.json`, `next.config.ts`, `.gitignore`, `.env.example`, `playwright.config.ts`, `src/hooks/useSpotify.ts`, `src/hooks/useSearch.ts`, `src/lib/server/env.ts`, `tests/setup/vitest.setup.ts`, `tests/mocks/playwright-routes.ts`, `tests/mocks/mock-upstream-server.mjs` y `tests/known-issues/known-defects.test.ts`.
- **Hashes SHA-256 iniciales:** Registrados los 56 archivos `.png` bajo `tests/` en `scratch/snapshots-pre-s1-2.sha256`.

---

## 3. Skills utilizadas

- `code-security` — Aplicada para diseño de BFF de propósito específico, `server-only`, prevención de SSRF/open-redirect (`maxRedirects: 0`), `Cache-Control: no-store`, validación `.strict()` y sanitización de errores.
- `webapp-testing` — Aplicada para pruebas E2E reales del navegador contra Route Handlers `/api/spotify/*` y servidor upstream simulado local.
- *Semgrep:* No declarado como ejecutado al no estar disponible su CLI en el entorno.

---

## 4. Inventario de integración existente

### Hallazgos del inventario en `src/`

- `Playlist.tsx` → `<PlaylistSpotify />` → `useSpotify()` (diseñado para playlist general).
- `Playlist-Invitation.tsx` → `<CardSpotifyInvitation />` → `useSpotifyPamela()` (diseñado para invitación Pamela).
- `useSpotifyInvitation({ apiRefreshToken, spotifyPlaylistId })` → exportado en `src/hooks/useSpotify.ts`, sin consumidor activo en `src/app/` (cubierto previamente en `known-defects.test.ts`).
- Ninguna página activa bajo `src/app/**/page.tsx` monta actualmente `Playlist`, `PlaylistInvitation`, `PlaylistSpotify` o `CardSpotifyInvitation` (`src/app/page.tsx:369` solo menciona `"Playlist de spotify"` como texto comercial).
- `useSearch.ts` gestiona debounce de `100ms`, cache en `localStorage` por término de búsqueda (no almacena tokens) y llama a `searchSong(debouncedQuery)`.

### Matriz de inventario (estado previo → estado migrado)

| Hook | Invitación / Consumidor | Operación | Endpoint anterior | Payload / Params | Respuesta esperada |
|---|---|---|---|---|---|
| `useSpotify` | `PlaylistSpotify.tsx` (general) | Token + Playlist + Búsqueda + Alta | `NEXT_PUBLIC_API_REFRESH_TOKEN`, `GET/POST .../playlists/{id}/tracks`, `GET .../search` | `q`, `type=track`, `limit=10`; `{ uris: ["spotify:track:{id}"] }` | `SpotifySongs[]` (`id, name, artists, album.images`) |
| `useSpotifyPamela` | `CardSpotify-Invitation.tsx` (Pamela) | Token + Playlist + Búsqueda + Alta | `NEXT_PUBLIC_API_REFRESH_TOKEN`, `GET/POST .../playlists/{id}/tracks`, `GET .../search` | `q`, `type=track`, `limit=10`; `{ uris: ["spotify:track:{id}"] }` | `SpotifySongs[]` + `showAlertSuccess` |
| `useSpotifyInvitation` | Sin página activa (export público) | Token + Playlist + Búsqueda + Alta | `apiRefreshToken`, `GET/POST .../playlists/[object Object]/tracks`, `GET .../search` | `q`, `type=track`, `limit=10`; `{ uris: ["spotify:track:{id}"] }` | `SpotifySongs[]` |

### Matriz de migración de operaciones Spotify

| Operación | Endpoint anterior | Endpoint vigente Spotify (2026) | Endpoint BFF | Estado |
|---|---|---|---|---|
| Búsqueda de canciones | `GET ${NEXT_PUBLIC_SPOTIFY_BASE_URL_SEARCH}` | `GET /v1/search?type=track&limit=10` | `GET /api/spotify/search` | **Migrado** |
| Consulta de playlist | `GET ${NEXT_PUBLIC_SPOTIFY_BASE_URL}/playlists/{id}/tracks` | `GET /v1/playlists/{id}/items` | `GET /api/spotify/playlist?event=...` | **Migrado** |
| Incorporación de canción | `POST ${NEXT_PUBLIC_SPOTIFY_BASE_URL}/playlists/{id}/tracks` | `POST /v1/playlists/{id}/items` | `POST /api/spotify/tracks` | **Migrado** |
| Obtención de access token | `GET ${NEXT_PUBLIC_API_REFRESH_TOKEN}` (cliente) | Proveedor OAuth privado del servidor | Solo servidor (`spotify.service.ts`) | **Eliminado del navegador** |

---

## 5. Compatibilidad con Spotify Web API 2026

Según la documentación oficial de Spotify (Guía de migración febrero 2026, `get-playlists-items`, `add-items-to-playlist`, `search`, `concepts/scopes`):

1. **Rutas `/playlists/{id}/tracks` → `/playlists/{id}/items`:** Actualizadas tanto para lectura (`GET`) como para escritura (`POST`).
2. **Estructura de respuesta:** Las respuestas de `/playlists/{id}/items` usan `items[].item` en lugar de `items[].track`. `spotify.service.ts` normaliza `record.item ?? record.track`, descarta entradas `null` o no-`track`, y entrega el DTO interno `SpotifySongs` intacto a los hooks y componentes.
3. **Límites de búsqueda:** El límite máximo de `GET /v1/search` pasó de `50` a `10` (y el default a `5`). `spotifySearchQuerySchema` impone `limit` entre `1` y `10` (default `10`) y soporta `offset` (`0..1000`).
4. **Development Mode vs. Extended Quota Mode:** En Development Mode (febrero/marzo 2026), la cuenta propietaria requiere Spotify Premium activo, máximo 5 usuarios en allowlist, y `GET /playlists/{id}/items` solo devuelve `items` para playlists propiedad del usuario autenticado o colaborativas.

---

## 6. Contratos y permisos OAuth

- **Contrato observado:** El proveedor externo actual responde `GET` con `{ accessToken }` (el servicio BFF acepta también `access_token` y `expiresIn` / `expires_in` opcionales, sin inventar TTL si el proveedor no lo informa).
- **Limitación crítica:** No se puede verificar desde este repositorio el modo de cuota de la app Spotify (Development vs. Extended Quota), los scopes exactos otorgados (`playlist-modify-public`, `playlist-modify-private`, `playlist-read-private`, `playlist-read-collaborative`), ni la autenticación/red del endpoint externo `SPOTIFY_TOKEN_ENDPOINT`.

---

## 7. Arquitectura implementada

El navegador solo invoca `/api/spotify/search`, `/api/spotify/playlist?event=...` y `/api/spotify/tracks` sin credenciales. El servidor Next.js (`server-only`) valida parámetros con Zod `.strict()`, aplica rate limiting diferenciado, resuelve la playlist autorizada desde configuración privada por clave de evento, obtiene el `accessToken` desde `SPOTIFY_TOKEN_ENDPOINT` y ejecuta la petición contra `SPOTIFY_API_BASE_URL` con `timeout: 8000` y `maxRedirects: 0`.

---

## 8. Configuración privada

Extendida en [src/lib/server/env.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/server/env.ts) (`import "server-only"`) sin alterar `getServerRsvpEnv`:

- `SPOTIFY_TOKEN_ENDPOINT` (URL HTTPS en producción; HTTP local solo en dev o `ALLOW_LOCAL_HTTP_UPSTREAM=true`; sin fallback a `NEXT_PUBLIC_API_REFRESH_TOKEN`).
- `SPOTIFY_API_BASE_URL` (URL HTTPS en producción).
- `SPOTIFY_TOKEN_API_KEY` (opcional, cabecera `x-api-key` cuando el proveedor soporte autenticación servidor a servidor).
- `SPOTIFY_PLAYLIST_ID` (clave `default`), `SPOTIFY_PLAYLIST_ID_PAMELA` (clave `pamela`) y `SPOTIFY_EVENT_PLAYLISTS_JSON` (mapa JSON opcional de eventos adicionales).
- `.env.example` actualizada sin valores reales.

---

## 9. Autorización por evento y playlist

- **Regla estricta:** El cliente **nunca** envía `playlistId` (cualquier campo adicional es rechazado con `400` por `.strict()`).
- **Resolución en servidor:** `resolveAuthorizedPlaylist(event)` en `env.ts` mapea únicamente claves allowlisted en servidor (`default`, `pamela` o entradas explícitas en `SPOTIFY_EVENT_PLAYLISTS_JSON`) a `{ playlistId, allowRead, allowWrite }`. Un evento inexistente devuelve `403` antes de solicitar token o llamar a Spotify.
- **Invitaciones públicas:** Las invitaciones de música públicas permiten sugerir canciones de forma abierta por diseño del producto; por ello se aplicaron controles estrictos de abuso (rate limiting diferenciado lectura/escritura y cooldown anti-duplicados de `15s` por cliente/evento/canción).
- **Invitaciones con código RSVP:** Actualmente ninguna página `/misXV/aimee-sabbagh/[code]` integra Spotify y el DTO `Guest` del backend no contiene `eventId` ni `playlistId`; si se integrara en el futuro, deberá validarse la relación código→evento en servidor.

---

## 10. Endpoints creados

1. `GET /api/spotify/search` ([src/app/api/spotify/search/route.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/api/spotify/search/route.ts))
2. `GET /api/spotify/playlist` ([src/app/api/spotify/playlist/route.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/api/spotify/playlist/route.ts))
3. `POST /api/spotify/tracks` ([src/app/api/spotify/tracks/route.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/api/spotify/tracks/route.ts))

Cabeceras en todas las respuestas (y en `next.config.ts` para `/api/spotify/:path*`): `Cache-Control: no-store, no-cache, must-revalidate, private`, `Pragma: no-cache`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`.

---

## 11. Servicio de Spotify

Implementado en [src/lib/server/services/spotify.service.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/server/services/spotify.service.ts) (`import "server-only"`):

- Deduplicación de solicitudes concurrentes de token (`inFlightTokenPromise`) y caché acotada **solo** cuando el proveedor informa `expiresIn` / `expires_in` (margen de `30s`).
- Renovación automática tras `401` únicamente para lecturas idempotentes (`GET`) cuando existía token en caché.
- `POST` sin reintentos automáticos para evitar inserciones duplicadas.
- `timeout: 8000`, `maxRedirects: 0`, `maxContentLength` y `maxBodyLength` acotados.

---

## 12. Validaciones y controles contra abuso

- **Validación Zod** ([src/lib/validation/spotify.schema.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/validation/spotify.schema.ts)): `q` (`1..100`), `limit` (`1..10` en búsqueda, `1..50` en playlist), `offset` (`0..1000`), `event` (`^[a-z0-9_-]+$`), `songId` (`^[A-Za-z0-9_-]+$`) y `.strict()` en todos los esquemas de entrada. `POST` valida `Content-Type: application/json` (`415`), tamaño `<= 16,384` bytes (`413`) y JSON válido (`400`).
- **Rate limiting** ([src/lib/server/security/spotify-rate-limit.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/server/security/spotify-rate-limit.ts)): almacén en memoria acotado (`MAX_STORE_ENTRIES = 5000`):
  - Lectura: `45` req/min por cliente, `120` por scope, `600` globales.
  - Escritura: `10` req/min por cliente, `30` por evento, `180` globales + cooldown de `15s` por `(cliente, evento, songId)`.
  - *Limitación documentada:* Almacenamiento en memoria por instancia; en despliegues multi-instancia/serverless se requiere store compartido (p. ej. Redis) y un proxy inverso confiable para `x-forwarded-for`.

---

## 13. Hooks migrados

[src/hooks/useSpotify.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/hooks/useSpotify.ts) migrado manteniendo los 3 exports (`useSpotify`, `useSpotifyPamela`, `useSpotifyInvitation`), firmas públicas, tipos y mensajes de UI. Se eliminó toda obtención o almacenamiento de tokens en el navegador.

---

## 14. Estado de `SEC-003`, 15. `DIAG-005` y 16. `DIAG-016`

| Hallazgo | Control implementado | Evidencia | Riesgo residual |
|---|---|---|---|
| `SEC-003` | Eliminada `NEXT_PUBLIC_API_REFRESH_TOKEN` del navegador; token gestionado en `spotify.service.ts` (`server-only`) | `SRC_PUBLIC_TOKEN_REFS:0`, `STATIC_SECRET_LEAKS:0`, `spotify-bff.spec.ts` PASS | **CONDICIONADO:** El endpoint externo original de tokens sigue siendo un servicio separado; requiere autenticación servidor-a-servidor, restricción de red y rotación si estuvo expuesto públicamente. |
| `DIAG-005` | `catch (err)` parametrizado con `axios.isAxiosError(err)`, `setIsLoading(false)` en `finally`, sin `throw null` | 3 variantes parametrizadas en `useSpotify.test.ts` + `PlaylistSpotify.test.tsx` PASS | Resuelto en cliente |
| `DIAG-016` | Eliminado `{ spotifyPlaylistId }`; playlist resuelta en servidor por `event` hacia `/v1/playlists/{id}/items` | `useSpotify.test.ts` + `spotify-bff.test.ts` verificando URL upstream real PASS | Resuelto (sujeto a configurar `SPOTIFY_EVENT_PLAYLISTS_JSON` si se usan eventos adicionales) |

---

## 17. Pruebas implementadas y 19. Resultados de regresión

| Prueba / Suite | Escenario | Resultado esperado | Resultado observado | Estado |
|---|---|---|---|---|
| `tests/integration/spotify-bff.test.ts` (7 tests) | Config privada, caché/dedup token, `401` refresh, búsqueda, `429` + `Retry-After`, 2 eventos/2 playlists (`/items` 2026), rechazo `403`/`400`, anti-duplicado, no-retry `POST` | Todas las validaciones y protecciones activas | 7/7 PASS | **PASS** |
| `tests/unit/hooks/useSpotify.test.ts` (10 tests) | Hooks BFF, `DIAG-005` en 3 variantes, `DIAG-016`, reintento | Comportamiento correcto y sin tokens | 10/10 PASS | **PASS** |
| `tests/components/PlaylistSpotify.test.tsx` (2 tests) | `PlaylistSpotify` y `CardSpotifyInvitation` con búsqueda, alta, duplicado y error | UI responde sin errores | 2/2 PASS | **PASS** |
| `tests/e2e/spotify-bff.spec.ts` (2 tests) | Navegador real contra `/api/spotify/*` y `mock-upstream-server.mjs`: aislamiento, búsqueda, alta, `400`, `429`, `502`, reintento, no-leak | 0 fugas y 0 llamadas directas a upstream | 2/2 PASS | **PASS** |
| `npm run test:coverage` (Vitest) | Unitarias + componentes + integración RSVP & Spotify | Suite normal completa en verde | **92/92 PASS** (`11/11` archivos, `73.44%` Stmts V8) | **PASS** |
| `npm run test:e2e` (Playwright) | 14 E2E funcionales (RSVP + Spotify + admin + landing) + 28 comparaciones visuales | Suite E2E completa en verde | **42/42 PASS** | **PASS** |
| `npm run test:known-issues` | Defectos conocidos restantes (`DIAG-003` x3, `DIAG-011` x1) | 4 fallos esperados | **4/4 KNOWN FAILURE** | **KNOWN FAILURE** |
| `next typegen` / `tsc --noEmit` / `next build` | Generación, TypeScript estricto y build Turbopack | Exit `0` | Exit `0` | **PASS** |

---

## 18. Evidencia de ausencia de secretos

- Build ejecutado con valores sintéticos únicos (`TOKEN_ACCESS_API`, `SPOTIFY_TOKEN_API_KEY`, `SPOTIFY_TOKEN_ENDPOINT`, `SPOTIFY_PLAYLIST_ID*`):
  - Escaneo de `.next/static/`: **`STATIC_SECRET_LEAKS:0`**.
  - Escaneo de `src/` buscando `NEXT_PUBLIC_TOKEN_ACCESS_API|NEXT_PUBLIC_API_REFRESH_TOKEN|NEXT_PUBLIC_SPOTIFY_`: **`SRC_PUBLIC_TOKEN_REFS:0`**.
  - Verificación en red y HTML de Playwright (`rsvp-bff.spec.ts` y `spotify-bff.spec.ts`): `leakedSecrets = []`, `externalSpotifyCalls = []`.

---

## 20. Integridad de snapshots y 21. ESLint y 22. Dependencias

- **Snapshots:** **28/28** comparaciones visuales PASS sin modificar tolerancias; verificación SHA-256: **`SNAPSHOT_HASH_DIFFS:0 | TOTAL_CHECKED:56`**.
- **ESLint:** **`ESLINT ERRORS BEFORE: 17 | AFTER: 17 | NEW ERRORS: 0`** (los 17 errores son los preexistentes de `react-hooks/*`).
- **Dependencias:** Sin dependencias nuevas instaladas; `npm audit --omit=dev`: **0** vulnerabilidades (`npm audit` total: **3** de desarrollo en ESLint 9).

---

## 23. Archivos modificados y creados

- **Creados:** `src/lib/validation/spotify.schema.ts`, `src/lib/server/security/spotify-rate-limit.ts`, `src/lib/server/security/spotify-http.ts`, `src/lib/server/services/spotify.service.ts`, `src/app/api/spotify/search/route.ts`, `src/app/api/spotify/playlist/route.ts`, `src/app/api/spotify/tracks/route.ts`, `tests/integration/spotify-bff.test.ts`, `tests/components/PlaylistSpotify.test.tsx`, `tests/e2e/spotify-bff.spec.ts`, `docs/audits/02-04-03-bff-spotify.md`.
- **Modificados:** `src/lib/server/env.ts`, `src/hooks/useSpotify.ts`, `next.config.ts`, `.env.example`, `playwright.config.ts`, `tests/setup/vitest.setup.ts`, `tests/known-issues/known-defects.test.ts`, `tests/unit/hooks/useSpotify.test.ts`, `tests/mocks/mock-upstream-server.mjs`.

---

## 24. Riesgos residuales y 25. Contratos faltantes

1. **`SEC-003` externo:** Si el endpoint `SPOTIFY_TOKEN_ENDPOINT` continúa abierto en Internet sin autenticación servidor-a-servidor o restricción IP/VPC, un atacante externo aún podría consultarlo directamente.
2. **Contratos Spotify 2026 faltantes:** Confirmar si la app Spotify está en *Development Mode* o *Extended Quota Mode*, confirmar cuenta Premium activa del propietario, propiedad/colaboración sobre las playlists y scopes OAuth emitidos por el servicio de tokens.
3. **Rate limiter en memoria:** Aplica por instancia de Node.js.

---

## 26. Configuración de despliegue, 27. Rollback y 28. Git

- **Despliegue requerido:** Configurar en servidor las variables privadas `SPOTIFY_TOKEN_ENDPOINT`, `SPOTIFY_API_BASE_URL` (`https://api.spotify.com/v1`), `SPOTIFY_PLAYLIST_ID`, `SPOTIFY_PLAYLIST_ID_PAMELA`, `SPOTIFY_TOKEN_API_KEY` (si aplica) y `SPOTIFY_EVENT_PLAYLISTS_JSON` (si aplica); eliminar `NEXT_PUBLIC_API_REFRESH_TOKEN` y `NEXT_PUBLIC_SPOTIFY_*`; restringir y rotar el servicio externo de tokens.
- **Rollback:** Restaurar los archivos desde `scratch/backup-pre-s1-2/` y retirar los archivos nuevos de `/api/spotify/*`, `spotify.*` y pruebas asociadas.
- **Estado de Git:** Rama `audit...origin/audit` sin commits ni pushes.

---

## 29. Decisión técnica

**CONDITIONAL GO** — El **Lote S1.2 (BFF Spotify)** cumple todos los criterios técnicos y de verificación dentro del repositorio (`92/92` Vitest, `42/42` Playwright, `SNAPSHOT_HASH_DIFFS:0`, `0` fugas de secretos, `0` errores nuevos de ESLint, `0` vulnerabilidades en producción). La aprobación para despliegue productivo queda condicionada a asegurar y rotar el servicio externo de tokens (`SEC-003`) y confirmar los permisos/modo de la aplicación en Spotify Developer Dashboard.
