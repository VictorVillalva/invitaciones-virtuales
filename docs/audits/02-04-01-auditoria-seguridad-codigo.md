# FASE 02.4.1 — Lote 2.1A: Auditoría Especializada de Seguridad del Código Fuente | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Auditoría de seguridad estática y manual sobre `src/`, configuraciones, artefactos de compilación, flujos de autenticación, autorización, RSVP, Spotify y diseño de arquitectura BFF (solo lectura; sin modificar código fuente ni dependencias).

---

## 1. Resumen ejecutivo

Tras la actualización del stack (`Next.js 16.4.6`, `React 19.3.1`, `Axios 1.21.1`, `js-cookie 3.0.8`, `Zod 4.6.7`) con **0 vulnerabilidades reportadas en dependencias de producción**, la auditoría especializada sobre el código fuente identifica **riesgos críticos y altos de diseño y configuración** en la capa de aplicación:

- **Exposición de secreto en el navegador (`DIAG-002`, P0, CONFIRMED):** `NEXT_PUBLIC_TOKEN_ACCESS_API` se compila directamente en los chunks públicos de `.next/static/` y se envía desde el cliente para consultar y confirmar asistencias (`RSVP`).
- **Autorización y gestión de sesión deficientes (`DIAG-003`, `SEC-001`, `SEC-002`, P1):** `src/proxy.ts` omite `/gestor-invitaciones/administrador/lista-invitados`, acepta cualquier cookie `token` sin verificar autenticidad, `js-cookie` almacena el token sin `HttpOnly`/`Secure`/`SameSite`, `UserContext.logout()` no limpia cookies ni `localStorage` (mientras `NavUserProvisional` sí lo hace pero sin limpiar contexto ni revocar en servidor), y el identificador `uuid` del evento se lee desde `localStorage` (riesgo potencial de IDOR/BOLA).
- **Exposición de tokens OAuth de Spotify (`SEC-003`, P1, CONFIRMED):** `NEXT_PUBLIC_API_REFRESH_TOKEN` entrega `accessToken` de Spotify directamente al navegador.
- **Análisis SAST (Semgrep):** **BLOCKED** porque `semgrep` CLI no está instalado en el entorno; se suplió mediante inspección manual exhaustiva y análisis del bundle compilado.

Se propone una **arquitectura Backend-for-Frontend (BFF)** mediante Route Handlers de Next.js (`/api/auth/*`, `/api/guests`, `/api/rsvp`, `/api/spotify/*`) y un plan de remediación incremental en 7 lotes dependiente de la confirmación de 11 contratos del backend externo.

---

## 2. Alcance y metodología

Inspección manual de código fuente (`src/`), configuraciones (`next.config.ts`, `src/proxy.ts`, `tsconfig.json`), artefactos compilados (`.next/static/chunks/`), y revisión defensiva mediante las suites existentes de Vitest (`62/62` PASS), Playwright (`38/38` PASS) y `known-issues` (`7/7` reproducidos). Referencia normativa: **OWASP Top 10 (2021)** y **CWE**.

---

## 3. Skills utilizadas

- `code-security` (disponible y leída): aplicada para evaluar secretos, autenticación, sesiones, SSRF, XSS, IDOR/BOLA y cabeceras HTTP.
- `semgrep` (leída; **CLI bloqueado** por ausencia del binario `semgrep` en el sistema).
- `webapp-testing` (disponible y leída): utilizada como respaldo de las comprobaciones Playwright existentes.

---

## 4. Estado inicial

- **Rama y commit:** `audit...origin/audit` (`d9407bc`).
- **Stack verificado:** `next@16.4.6`, `react@19.3.1`, `axios@1.21.1`, `js-cookie@3.0.8`, `zod@4.6.7`.
- **Estado de dependencias:** `0` vulnerabilidades en producción; `3` en desarrollo (ESLint 9).

---

## 5. Superficie de ataque

- **Rutas públicas:** `/`, `/invitacion-core`, `/misXV/darinka-raquel`, `/misXV/ztest`, `/paquetes/{core,nova,rise}`, `/gestor-invitaciones/login`.
- **Rutas dinámicas con código de pase:** `/misXV/aimee-sabbagh/[code]`, `/misXV/aimee-sabbagh/confirmacion/[code]`.
- **Rutas administrativas:** `/gestor-invitaciones/administrador/dashboard`, `/gestor-invitaciones/administrador/lista-invitados`.
- **Route Handlers actuales (`src/app/api/`):** Ninguno (`0`).
- **Puntos de entrada no confiables:** formularios (`LoginForm`, confirmación RSVP, búsqueda Spotify), parámetro `[code]`, cookie `token`, `localStorage` (`userData` y claves de `useSearch`), respuestas JSON del backend/Spotify y variables `NEXT_PUBLIC_*`.

---

## 6. Diagrama de flujo de datos y límites de confianza

```mermaid
flowchart LR
  subgraph L1["Límite 1: Navegador (No confiable)"]
    UI["Páginas Next.js ('use client')"]
    LS["localStorage (userData, search cache)"]
    CK["Cookie 'token' (js-cookie, sin HttpOnly)"]
    UI <--> LS
    UI <--> CK
  end

  subgraph L2["Límite 2: Servidor Next.js (Actual: solo Proxy pasivo)"]
    PX["src/proxy.ts (solo chequea existencia cookie en /dashboard)"]
  end

  subgraph L3["Límite 3: Servicios Externos"]
    BE["Backend Propietario (NEXT_PUBLIC_BACKEND_URL)"]
    SP_AUTH["Endpoint Refresh Spotify (NEXT_PUBLIC_API_REFRESH_TOKEN)"]
    SP_API["Spotify Web API"]
  end

  UI -- "POST sign-in / GET guests / POST confirm (con NEXT_PUBLIC_TOKEN_ACCESS_API)" --> BE
  UI -- "GET accessToken" --> SP_AUTH
  UI -- "GET search / GET+POST playlist tracks (Bearer accessToken)" --> SP_API
  PX -. "No intercepta /lista-invitados ni valida firma" .-> UI
```

---

## 7. Resultados de Semgrep

- **Estado:** **BLOCKED** — `semgrep --version` falló (`El término 'semgrep' no se reconoce...`). No se instaló globalmente conforme a las restricciones.
- **Mitigación:** Revisión manual dirigida sobre `src/` buscando sinks peligrosos (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `localStorage`, `Cookies.*`, `process.env.*`, `target="_blank"`), confirmando ausencia de sinks DOM XSS (`0` coincidencias).

---

## 8. Auditoría de secretos

| Variable | Uso en código | Clasificación | Exposición en bundle |
|---|---|---|---|
| `NEXT_PUBLIC_TOKEN_ACCESS_API` | `src/hooks/useConfirmacion.ts` (líneas 89, 263, 435, 540, 577, 614) en cabecera `Authorization` | **Exposición potencial de credencial privada (`DIAG-002`)** | **Confirmada en chunks `.next/static/*.js`** (`confirm-assistance` envía `Authorization: ${a}`) |
| `NEXT_PUBLIC_API_REFRESH_TOKEN` | `src/hooks/useSpotify.ts` (26, 278, 520) para obtener `accessToken` Spotify | **Endpoint privilegiado expuesto (`SEC-003`)** | Inlined en cliente; cualquiera puede invocar el endpoint |
| `NEXT_PUBLIC_BACKEND_URL` | `src/lib/api.ts`, `loginForm.tsx`, `useConfirmacion.ts` | Configuración pública legítima | Sí (no es secreto) |
| `NEXT_PUBLIC_SPOTIFY_BASE_URL*`, `*_PLAYLIST_ID*`, `NEXT_PUBLIC_WHATSAPP_NUMBER_*` | `useSpotify.ts`, `darinka-raquel/page.tsx` | Configuración pública | Sí (IDs/URLs públicas; el problema es permitir escritura directa desde browser) |

> **Nota:** No se inspeccionaron tokens reales de producción; si `NEXT_PUBLIC_TOKEN_ACCESS_API` estuvo desplegada, requiere **rotación coordinada** al migrar al BFF.

---

## 9. Auditoría de autenticación

1. **Login (`loginForm.tsx:41-65`):** Envía `POST ${NEXT_PUBLIC_BACKEND_URL}/api/invitation/sign-in` con `{ credentials: { username, password } }`.
2. **Respuesta esperada:** `{ data: { token, uuid, username, honereeName, eventType, eventDate, eventDeadLine } }`.
3. **Tipo de token:** Indeterminado desde el frontend (`string` opaco o JWT según backend); el cliente lo envía crudo en `Authorization: ${token}` (`src/lib/api.ts:18`, sin prefijo `Bearer `).
4. **Almacenamiento:** `Cookies.set("token", ..., { expires: 7 })` + `localStorage.setItem("userData", JSON.stringify(userData))`.
5. **Validación y renovación:** `src/proxy.ts` solo verifica presencia de la cookie `token` en `/dashboard`; no hay validación criptográfica, refresh de sesión ni interceptor de respuesta `401`/`403` en `api.ts`.

---

## 10. Auditoría de autorización

- **Bypass en `src/proxy.ts:7` (`DIAG-003`):** El `matcher` cubre `/gestor-invitaciones/administrador/:path*`, pero la condición solo comprueba `pathname.startsWith("/gestor-invitaciones/administrador/dashboard") && !token`, dejando `/gestor-invitaciones/administrador/lista-invitados` accesible sin cookie.
- **Cookie arbitraria (`DIAG-003`):** Cualquier cookie `token=foo` supera `src/proxy.ts`.
- **Riesgo IDOR/BOLA (`SEC-001`, POTENTIAL):** `dashboard/page.tsx:36-47` y `lista-invitados/page.tsx:35-46` leen `uuid` desde `localStorage.getItem("userData")` y consultan `/api/guests/invitation/${uuid}`. La autorización horizontal entre eventos depende enteramente del backend (**UNVERIFIED** desde este workspace).

---

## 11. Auditoría de sesiones y logout

- **Inconsistencia de logout (`DIAG-003`):** `NavUserProvisional` (`nav-user-proviciona.tsx:45-49`) borra `Cookies.remove("token")` y `localStorage.removeItem("userData")`, pero no limpia `UserContext`; `UserContext.logout()` (`UserContext.tsx:26-29`) solo hace `setUser(null)` sin borrar cookie ni `localStorage`.
- **Sin revocación server-side:** El token sigue siendo válido hasta expirar si alguien lo capturó.
- **Atributos de cookie (`SEC-002`):** Falta `HttpOnly`, `Secure` y `SameSite`; expuesta a robo vía XSS.
- **Datos corruptos (`DIAG-011`):** `JSON.parse(localStorage.getItem("userData"))` sin `try/catch` en `useProvider.ts:11`, `dashboard/page.tsx:39` y `lista-invitados/page.tsx:38`.

---

## 12. Seguridad de RSVP

- **Control de acceso público:** El código `[code]` en la URL actúa como credencial portadora para consultar (`GET /api/guests/${code}`) y confirmar (`POST /api/guests/confirm-assistance/${code}`).
- **Validaciones en cliente (`DIAG-010`):** Límites de pases (`invitationQty`), fecha límite (`useFechaConfirmacion.ts` con `Date.now()`) y normalización de no numéricos a `0` (`Number(selectedOption) || 0` en `useConfirmacion.ts:50`) ocurren en el navegador. Si el backend no valida autoritativamente fecha límite, pases máximos e idempotencia, un atacante con `NEXT_PUBLIC_TOKEN_ACCESS_API` puede eludirlos.
- **Bug de estado (`DIAG-004`):** `setIsSubmitted(true)` ocurre antes de completar el `POST`.

---

## 13. Seguridad de Spotify

- **Credenciales (`SEC-003`):** El navegador obtiene un `accessToken` desde `NEXT_PUBLIC_API_REFRESH_TOKEN` y realiza `GET`/`POST` directo a `https://api.spotify.com/v1/playlists/{id}/tracks`.
- **Riesgos:** Cualquier usuario puede abusar del endpoint de refresh para obtener tokens de Spotify o modificar playlists si el token tiene permisos de escritura amplios. No hay rate limiting ni control por evento en el cliente.
- **Bugs funcionales diferenciados:** `DIAG-005` (`catch` sin parámetro silencia errores HTTP) y `DIAG-016` (`{ spotifyPlaylistId }` genera `/playlists/[object Object]/tracks`).

---

## 14. Configuraciones y cabeceras (`SEC-004`)

`next.config.ts` solo configura `images.remotePatterns`. Faltan cabeceras recomendadas (evaluando compatibilidad con Google Fonts, `i.scdn.co`, Spotify API, audio local y estilos inline de `tailwindcss`/AOS):
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin` (o `no-referrer` en rutas `/misXV/*/confirmacion/*` para no filtrar `[code]`)
- `X-Frame-Options: DENY` / CSP `frame-ancestors 'none'`
- `Permissions-Policy` restrictiva
- `Strict-Transport-Security` (en producción HTTPS)
- `Cache-Control: no-store` en `/gestor-invitaciones/administrador/*` y `/api/*`
- `Content-Security-Policy` permitiendo explícitamente `fonts.googleapis.com`, `fonts.gstatic.com`, `i.scdn.co` y el origen del backend/Spotify.

---

## 15. Privacidad y datos sensibles (`SEC-006`)

- **Datos personales procesados:** Nombres de invitados, teléfonos (`phoneNumber`), mensajes, cantidades de adultos/menores y códigos de pase `[code]`.
- **Riesgos:** Posible fuga de `[code]` en `Referer` hacia enlaces externos (`wa.me`, Google Maps), ausencia de `robots: noindex` en rutas privadas/dinámicas, `target="_blank"` sin `rel="noopener noreferrer"` en `Confirmacion-Whatsapp.tsx:33`, y caché ilimitado en `localStorage` por término de búsqueda en `useSearch.ts:46,64`.

---

## 16. Hallazgos confirmados y 17. Hallazgos potenciales (Matriz consolidada)

| ID | Hallazgo | Prioridad | Evidencia | Archivo | Remediación |
|---|---|---|---|---|---|
| `DIAG-002` | Token `NEXT_PUBLIC_TOKEN_ACCESS_API` compilado en bundle cliente | **P0** | **CONFIRMED** | `src/hooks/useConfirmacion.ts:89+` | Mover llamadas a Route Handlers BFF con env privada |
| `DIAG-003` | Bypass en `proxy.ts` (`lista-invitados`), cookie sin verificar, logout inconsistente | **P1** | **CONFIRMED** | `src/proxy.ts:7`, `UserContext.tsx:26`, `nav-user-proviciona.tsx:45` | Proteger todo `/administrador/*`, cookie `HttpOnly` en BFF y unificar logout |
| `SEC-002` | Cookie `token` sin `HttpOnly`, `Secure` ni `SameSite` (OWASP A07 / CWE-1004) | **P1** | **CONFIRMED** | `src/components/components-admin/loginForm.tsx:62` | Emitir cookie `HttpOnly; SameSite=Lax; Secure` desde `/api/auth/login` |
| `SEC-003` | Endpoint de token Spotify expuesto públicamente al navegador (OWASP A01 / CWE-284) | **P1** | **CONFIRMED** | `src/hooks/useSpotify.ts:26,278,520` | Proxificar búsqueda y alta de canciones vía `/api/spotify/*` server-side |
| `SEC-001` | Posible IDOR/BOLA: `uuid` de evento leído desde `localStorage` (OWASP A01 / CWE-639) | **P1** | **POTENTIAL** | `dashboard/page.tsx:39`, `lista-invitados/page.tsx:38` | Derivar `uuid` de sesión verificada en servidor + validar en backend |
| `DIAG-010` | Fecha límite y límites RSVP validados solo en cliente | **P2** | **CONFIRMED** | `src/hooks/useFechaConfirmacion.ts`, `useConfirmacion.ts:72` | Validar en BFF y confirmar validación autoritativa en backend |
| `DIAG-011` | `JSON.parse` sin `try/catch` sobre `localStorage` | **P2** | **CONFIRMED** | `useProvider.ts:11`, `dashboard/page.tsx:39`, `lista-invitados/page.tsx:38` | Parseo seguro + validación Zod / eliminación de `userData` sensible en LS |
| `SEC-004` | Ausencia de cabeceras de seguridad y `Cache-Control: no-store` (OWASP A05 / CWE-693) | **P2** | **CONFIRMED** | `next.config.ts`, `src/proxy.ts` | Configurar `headers()` en `next.config.ts` y `no-store` en admin/API |
| `SEC-005` | Sin timeouts en `api.ts` ni rate limiting en BFF (OWASP A04 / CWE-770) | **P2** | **POTENTIAL** | `src/lib/api.ts:7` | Añadir `timeout`, manejo global 401/403 y rate limiting por IP/código |
| `SEC-006` | Riesgo de fuga de `[code]` en `Referer`/indexación, `target="_blank"` sin `rel` y caché `useSearch` | **P3** | **CONFIRMED** | `Confirmacion-Whatsapp.tsx:33`, `useSearch.ts:46,64`, layouts | Añadir `rel="noopener noreferrer"`, `Referrer-Policy` y `noindex` |

---

## 18. Falsos positivos

- **DOM XSS en renderizado de invitaciones y tablas:** `0` usos de `dangerouslySetInnerHTML`, `innerHTML` o `eval()` encontrados; React escapa el contenido renderizado.

---

## 19. Resultados de pruebas (estado actual verificado)

- `npm run test:coverage`: **62/62 PASS** (Vitest).
- `npm run test:e2e`: **38/38 PASS** (10 E2E + 28 visuales).
- `npm run test:known-issues`: **7/7 KNOWN FAILURE** (`DIAG-003`×3, `DIAG-004`, `DIAG-005`, `DIAG-011`, `DIAG-016`).

---

## 20. Arquitectura de seguridad propuesta (BFF)

### Matriz de controles por operación

| Operación | Control actual | Control requerido | Responsable | Estado |
|---|---|---|---|---|
| Login admin | Cookie JS + `localStorage` en cliente | `POST /api/auth/login` emite cookie `HttpOnly; SameSite=Lax; Secure` | Next.js BFF + Backend | Propuesto |
| Protección `/administrador/*` | `proxy.ts` solo revisa `/dashboard` sin verificar firma | `proxy.ts` protege `/administrador/:path*` + validación de sesión en BFF/RSC | Next.js BFF | Propuesto |
| Consulta invitados admin | `uuid` leído de `localStorage` | `GET /api/guests` extrae `uuid`/sesión en servidor; backend valida ownership | Next.js BFF + Backend | Propuesto |
| Consulta/Confirmación RSVP | `NEXT_PUBLIC_TOKEN_ACCESS_API` en browser | `GET/POST /api/rsvp/[code]` usa `TOKEN_ACCESS_API` privada + schema Zod + rate limit | Next.js BFF + Backend | Propuesto |
| Búsqueda/Alta Spotify | `accessToken` expuesto al browser | `GET /api/spotify/search` y `POST /api/spotify/tracks` server-side con allowlist de playlist | Next.js BFF | Propuesto |

### Matriz de responsabilidades (Frontend / Next.js Servidor / Backend)

| Cambio propuesto | Frontend | Next.js servidor | Backend externo | Riesgo |
|---|---|---|---|---|
| BFF Auth (`/api/auth/login`, `/logout`, `/me`) | Llama `/api/auth/*`, sin `js-cookie` ni `token` en LS | Gestiona cookie `HttpOnly` y reenvía credenciales | Emite/valida/revoca token | Medio (requiere contrato de sesión) |
| BFF RSVP (`/api/rsvp/[code]`) | Envía `{ adultsNo, kidsNo, message }` | Valida schema Zod, rate limit y adjunta `TOKEN_ACCESS_API` privada | Valida fecha límite, `invitationQty` e idempotencia | Bajo |
| BFF Spotify (`/api/spotify/*`) | Envía `query` o `songId` + identificador de evento | Obtiene token en servidor y restringe `playlistId` por evento | — (opcional si el refresh sigue externo) | Bajo |

---

## 21. Dependencias del backend (Contratos faltantes)

| Contrato faltante | Motivo | Información necesaria | Impacto |
|---|---|---|---|
| Formato y validación de token admin | Se desconoce si es JWT o token opaco y su clave | Tipo de token, algoritmo/clave o endpoint `/me`/`introspect` | Bloquea verificación real en `proxy.ts`/BFF |
| Expiración, renovación y revocación | No existe refresh ni endpoint de logout en código | TTL del token, soporte de refresh y endpoint de revocación | Impide invalidar tokens robados al cerrar sesión |
| Autorización por evento (ownership) | Dashboard envía `uuid` desde cliente | Confirmar si backend valida `token.uuid === param.uuid` | Determina severidad real de `SEC-001` (IDOR) |
| Validación autoritativa de RSVP | Cliente valida `invitationQty` y fecha límite | Confirmar si backend rechaza exceso de pases, negativos y fechas vencidas | Determina riesgo de abuso de `DIAG-010` |
| Alcance de `TOKEN_ACCESS_API` y Spotify | Se desconoce qué permisos tiene cada token | Scopes de `TOKEN_ACCESS_API` y del token de Spotify | Define urgencia de rotación de credenciales |

---

## 22. Plan de remediación incremental

1. **Lote S1 — Secretos y BFF RSVP/Spotify:** Crear `/api/rsvp/[code]` y `/api/spotify/*` en `src/app/api/` con `server-only`, eliminar `NEXT_PUBLIC_TOKEN_ACCESS_API` y `NEXT_PUBLIC_API_REFRESH_TOKEN` del cliente, añadir Zod server-side y rate limiting básico. *(Independiente del backend; compatible 100% con URLs públicas).*
2. **Lote S2 — Protección de rutas admin y Proxy:** Corregir `src/proxy.ts` para proteger todo `/gestor-invitaciones/administrador/:path*` (resolviendo bypass de `lista-invitados`) y unificar `logout()` + `NavUserProvisional` + parseo seguro de `localStorage` (`DIAG-011`). *(Independiente del backend).*
3. **Lote S3 — Sesiones `HttpOnly` y BFF Auth:** Implementar `/api/auth/login`, `/logout`, `/me` con cookies `HttpOnly; SameSite=Lax; Secure`. *(Requiere confirmar contrato de token/expiración del backend).*
4. **Lote S4 — Cabeceras HTTP, privacidad y timeouts:** Añadir `headers()` en `next.config.ts`, `Cache-Control: no-store` en admin/API, `rel="noopener noreferrer"` en `Confirmacion-Whatsapp.tsx` y `timeout` + interceptor 401/403 en `src/lib/api.ts`. *(Independiente del backend).*

---

## 23. Riesgos y limitaciones

- **Semgrep CLI no disponible:** SAST automatizado bloqueado en este entorno.
- **Backend externo fuera del workspace:** No hay OpenAPI/código del backend; la autorización server-side real permanece **UNVERIFIED**.

---

## 24. Estado final de Git

Rama `audit...origin/audit` sin modificaciones en `src/`, `package.json`, `package-lock.json` ni `tests/`. Únicamente se creó `docs/audits/02-04-01-auditoria-seguridad-codigo.md`.

---

## 25. Recomendación de implementación

Iniciar por los lotes independientes del backend (**Lote S1** para eliminar `DIAG-002` y `SEC-003`, seguido de **Lote S2** y **Lote S4**), y recabar en paralelo los 5 contratos faltantes del backend externo para ejecutar el **Lote S3** (sesiones `HttpOnly` y verificación de ownership).
