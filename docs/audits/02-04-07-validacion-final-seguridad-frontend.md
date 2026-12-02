# FASE 02.4.7 — Lote S5: Validación Integral y Cierre de Seguridad del Frontend | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Validación integral de seguridad, privacidad y disponibilidad exclusivamente sobre el repositorio frontend (Lote S3 de BFF Auth pospuesto por decisión del propietario).

---

## 1. Resumen ejecutivo y 2. Alcance autorizado

Se completó la validación integral del frontend de **Invitaciones Virtuales**, conservando los BFF de RSVP y Spotify, la protección administrativa de S2 y las cabeceras/privacidad de S4 sin modificar el backend externo:

- **Semgrep CLI:** **BLOCKED** (ejecutable `semgrep` ausente; alias de `python.exe` sin runtime accesible; sin WSL ni Docker instalados). Compensado con auditoría SAST manual dirigida bajo OWASP Top 10 (2021) y ASVS.
- **Origen de infracción CSP `eval` identificado:** Causada exclusivamente por `zod@4.6.7` (`zod/v4/core` en `.next/static/chunks/3rw5p3n0u014i.js:1:5794`) en `/gestor-invitaciones/login` al sondear `try { Function("") } catch` para modo JIT. Al fallar o bloquearse, Zod cae automáticamente a modo `jitless`, por lo que **no** se requiere `'unsafe-eval'`.
- **Correcciones puntuales S5:** Eliminada la directiva obsoleta `interest-cohort=()` de `Permissions-Policy` en `next.config.ts`, y ajustada la validación de límite en `useSearch.ts` (`32,768` bytes UTF-8 reales vía `TextEncoder` sobre clave + payload).
- **Verificación integral final:** **116/116** Vitest PASS (`74.39%` Stmts V8), **47/47** Playwright PASS (**19/19** E2E + **28/28** visuales con `PW_CLEAN_EXIT:0`), **1/1** defecto conocido restante (`DIAG-003` cookie arbitraria), **0** fugas de secretos, **0** errores nuevos de ESLint (`17` preexistentes), **0** vulnerabilidades npm en producción (`3` dev) y `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`.
- **Decisión técnica:** **CONDITIONAL GO** dentro del alcance frontend (debido al bloqueo de Semgrep CLI y a los riesgos externos pospuestos de backend/infraestructura).

---

## 3. Skills utilizadas y 4. Estado inicial

- **Skills:** `code-security`, `semgrep` (documentado el bloqueo de CLI) y `webapp-testing`.
- **Respaldo previo:** Guardado en `scratch/backup-pre-s5/` junto con hashes SHA-256 iniciales (`ACTIVE:28`, `ORIG:28`).

---

## 5. Resultado de Semgrep y 6. Auditoría manual complementaria (OWASP Top 10:2021)

- **Semgrep CLI:** `MISSING: semgrep`, `python.exe` sin acceso/runtime, `wsl` sin distribución, `docker`/`pipx`/`uv` ausentes → **BLOCKED** (sin instalaciones globales ni transferencias a servicios externos).
- **Auditoría manual complementaria (OWASP Top 10:2021):** Escaneo estático dirigido sobre `src/` buscando `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `javascript:`, `eval(`, `new Function(` (`0` coincidencias en `src/`), además de revisión de entrada/salida, SSRF (`maxRedirects: 0`), URLs dinámicas, ReDoS, memoria acotada (`MAX_STORE_ENTRIES = 5000`, `MAX_CACHE_ENTRIES = 20`) y manejo de errores.

### Matriz SAST (manual + evidencia runtime CSP)

| Regla / Patrón | Archivo / Artefacto | Línea | Severidad | Clasificación | Acción |
|---|---|---|---|---|---|
| `dangerouslySetInnerHTML` / `innerHTML` / `javascript:` | `src/**` | — | Alta | **NOT APPLICABLE** (`0` hallazgos) | Verificado mediante `git grep` |
| `Function("")` (probe JIT en dependencia `zod@4.6.7`) | `.next/static/chunks/3rw5p3n0u014i.js` | `1:5794` | Baja | **FALSE POSITIVE** (probe en `try/catch` sin entrada de usuario) | Documentado; sin añadir `'unsafe-eval'` |
| `Permissions-Policy: interest-cohort=()` | `next.config.ts` | `56` | Baja | **CONFIRMED** (directiva obsoleta) | Eliminada en S5 |
| Medición de tamaño en `useSearch.ts` | `src/hooks/useSearch.ts` | `83-90` | Baja | **CONFIRMED** (medía caracteres en vez de bytes UTF-8 totales) | Corregida con `TextEncoder` en S5 |
| `localStorage.setItem` / cookie JS en admin | `src/lib/auth/session.ts` | `50-156` | Media/Alta | **POTENTIAL / POSPUESTO BACKEND** | Pospuesto a S3 (`SEC-001`, `SEC-002`) |

---

## 7. Hallazgos confirmados/potenciales, 8. Falsos positivos y 9. Investigación de `eval`

- **Probe CSP en build real (`scratch/probe-csp-eval.mjs` contra `next start`):**
  - `/`: `0` violaciones.
  - `/misXV/darinka-raquel`: `0` violaciones.
  - `/misXV/aimee-sabbagh/INV-SYNTH-001`: `0` violaciones.
  - `/gestor-invitaciones/login`: `1` violación (`effectiveDirective: "script-src"`, `blockedURI: "eval"`, `sourceFile: ".../_next/static/chunks/3rw5p3n0u014i.js"`, `lineNumber: 1`, `columnNumber: 5794`, `disposition: "report"`).
- **Origen exacto:** `zod@4.6.7` ejecutando `try { return Function(""), !0 } catch { return !1 }` para detectar soporte JIT. No es código propio ni entrada no confiable, y degrada a `jitless` automáticamente.

---

## 10. Estado final de CSP

- **Aplicada (`Content-Security-Policy`):** `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'` (verificada bloqueando `<object>` y framing sin romper rutas estáticas).
- **Monitorizada (`Content-Security-Policy-Report-Only`):** Política completa sin `'unsafe-eval'` ni `report-uri` externo (`0` violaciones en estilos, imágenes, fuentes, audio, conexiones ni frames; `1` reporte esperado de `zod@4.6.7` en `/gestor-invitaciones/login`).

---

## 11. Auditoría de secretos

- `P11_SRC_PUBLIC_TOKEN_REFS:0` en `src/` (sin referencias a `NEXT_PUBLIC_TOKEN_ACCESS_API`, `NEXT_PUBLIC_API_REFRESH_TOKEN` ni `NEXT_PUBLIC_SPOTIFY_*`).
- `P11_STATIC_SECRET_LEAKS:0` en `.next/static/` compilando con credenciales sintéticas únicas.
- Los tokens de RSVP y Spotify solo se adjuntan en `rsvp.service.ts` y `spotify.service.ts` (`server-only`) hacia los upstreams autorizados.
- *Nota:* La rotación en producción de credenciales expuestas antes de S1.1/S1.2 permanece como requisito externo.

---

## 12–16. Verificación de controles (RSVP, Spotify, Admin, Cabeceras/Privacidad, Disponibilidad)

| Control | Implementación | Prueba | Resultado | Riesgo residual |
|---|---|---|---|---|
| BFF RSVP (`GET/POST /api/rsvp/[code]`) | `server-only`, Zod `.strict()`, `timeout: 8000`, `maxRedirects: 0`, `16KB` reales, `DIAG-004` corregido | `rsvp-bff.test.ts` (14), `useConfirmacion.test.ts` (22), `rsvp-bff.spec.ts` (2) | **PASS** | Validación autoritativa de deadline e idempotencia pendiente en backend (`DIAG-010`) |
| BFF Spotify (`/api/spotify/*`) | `server-only`, API 2026 (`/items`, `limit<=10`), `SPOTIFY_PUBLIC_WRITE_EVENTS` seguro por defecto, `DIAG-005`/`DIAG-016` corregidos | `spotify-bff.test.ts` (9), `useSpotify.test.ts` (10), `PlaylistSpotify.test.tsx` (2), `spotify-bff.spec.ts` (2) | **PASS** | Proveedor externo de tokens (`SEC-003`) y scopes/modo Spotify Dashboard pendientes |
| Protección administrativa (S2) | `proxy.ts` cubre raíz + subrutas, `session.ts` (`sessionEpoch`, logout único, Zod), `api.ts` (`401`/`403`) | `proxy.test.ts` (12), `session.test.ts` (6), `admin.spec.ts` (6) | **PASS** | Cookie arbitraria (`DIAG-003`), ownership `uuid` (`SEC-001`) y `HttpOnly` (`SEC-002`) pospuestos a S3 |
| Cabeceras, CSP y privacidad (S4/S5) | `next.config.ts` (`nosniff`, `DENY`, `Permissions-Policy` sin `interest-cohort`, `no-referrer`, `no-store`, `X-Robots-Tag: noindex`), WhatsApp sanitizado | `headers-storage-links.test.tsx` (4), `headers-csp-privacy.spec.ts` (3) | **PASS** | HSTS en proxy HTTPS; `script-src` en Report-Only por probe JIT de `zod@4.6.7` |
| Disponibilidad y almacenamiento | Timeouts `10s` cliente / `8s` BFF, rate limiters acotados (`TRUST_PROXY_HEADERS=false`), `useSearch.ts` (`20` entradas, `10m`, `32KB` UTF-8) | `rsvp-bff.test.ts`, `spotify-bff.test.ts`, `headers-storage-links.test.tsx` | **PASS** | Rate limiters en memoria aplican por instancia |

---

## 17–22. Correcciones, pruebas nuevas, regresión, visual, ESLint y dependencias

### Matriz consolidada de hallazgos (resumen — detalle completo en `registro-hallazgos.md`)

| ID | Hallazgo | Prioridad | Estado inicial | Estado final | Evidencia | Próxima fase |
|---|---|---|---|---|---|---|
| `DIAG-001` | Vulnerabilidades npm | Alta | Abierto (`17`) | **PARCIALMENTE RESUELTO** (`0` prod, `3` dev ESLint) | `npm audit --omit=dev` (`0`) | Lote 2.2 (ESLint) |
| `DIAG-002` | `NEXT_PUBLIC_TOKEN_ACCESS_API` expuesto | Crítica | Abierto | **PARCIALMENTE RESUELTO** (eliminado en repo; falta rotación prod) | `STATIC_SECRET_LEAKS:0` | Operaciones / Prod |
| `DIAG-003` | Acceso admin sin sesión / logout / cookie arbitraria | Crítica | Abierto | **PARCIALMENTE RESUELTO** (`1` caso abierto: cookie arbitraria) | `proxy.test.ts`, `session.test.ts`, `known-defects.test.ts` | Lote S3 (pospuesto) |
| `DIAG-004` | Falso éxito en confirmación RSVP | Alta | Abierto | **RESUELTO** | `useConfirmacion.test.ts`, `rsvp-bff.spec.ts` | Cerrado |
| `DIAG-005` | Bloques `catch` sin parámetro en `useSpotify` | Media | Abierto | **RESUELTO** | `useSpotify.test.ts` (3 variantes) | Cerrado |
| `DIAG-010` | Validación autoritativa deadline/concurrencia RSVP | Media | Abierto | **PARCIALMENTE RESUELTO** (BFF valida `invitationQty`/`hasKids`) | `rsvp-bff.test.ts` | Backend externo |
| `DIAG-011` | `JSON.parse` sin protección en `localStorage` | Media | Abierto | **RESUELTO** | `session.test.ts`, `admin.spec.ts` | Cerrado |
| `DIAG-016` | `[object Object]` en `useSpotifyInvitation` | Media | Abierto | **RESUELTO** | `useSpotify.test.ts`, `spotify-bff.test.ts` | Cerrado |
| `DIAG-017`/`018` | 17 errores ESLint (`react-hooks/*`) | Baja/Media | Abierto | **PENDIENTE FRONTEND** (`17` intactos, `0` nuevos) | `eslint-post-s5.json` | Lote 2.2 |
| `SEC-001` | Ownership admin por `uuid` desde cliente | Crítica | Abierto | **POSPUESTO BACKEND** | `useAdminGuests.ts` | Lote S3 |
| `SEC-002` | Cookie de sesión accesible por JS | Alta | Abierto | **POSPUESTO BACKEND** | `session.ts` | Lote S3 |
| `SEC-003` | Exposición de token Spotify en navegador | Alta | Abierto | **PARCIALMENTE RESUELTO** (eliminado en repo; falta asegurar proveedor externo) | `spotify-bff.test.ts`, `STATIC_SECRET_LEAKS:0` | Infra / Proveedor |
| `SEC-004` | Cabeceras HTTP y CSP | Media | Abierto | **PARCIALMENTE RESUELTO** (HSTS y `script-src` estricto pendientes) | `headers-csp-privacy.spec.ts` | Infra / S5+ |
| `SEC-005` | Controles de disponibilidad / timeouts / rate limit | Media | Abierto | **PARCIALMENTE RESUELTO** (por instancia en memoria) | `rsvp-bff.test.ts`, `spotify-bff.test.ts` | Infra |
| `SEC-006` | Privacidad, indexación y almacenamiento local | Media | Abierto | **RESUELTO** (en frontend) | `headers-csp-privacy.spec.ts`, `headers-storage-links.test.tsx` | Cerrado frontend |

### Matriz de regresión final (Ejecución secuencial)

| Comprobación | Línea base (S4) | Resultado final (S5) | Código de salida | Estado |
|---|---|---|---|---|
| `npx next typegen` | PASS | PASS (`2.75s`) | `0` | **PASS** |
| `npx tsc --noEmit` | PASS | PASS (`4.54s`) | `0` | **PASS** |
| `npx eslint . --format json` | `17` (`0` nuevos) | **`17` (`0` nuevos)** (`14.03s`) | `1` (preexistentes) | **PASS (0 nuevos)** |
| `npm run test:coverage` (Vitest) | `116/116` (`74.27%`) | **`116/116` PASS (`74.39%` Stmts, `14/14` archivos, `10.87s`)** | `0` | **PASS** |
| `npm run test:known-issues` | `1/1` | **`1/1` KNOWN FAILURE (`DIAG-003` cookie arbitraria, `2.22s`)** | `1` | **KNOWN FAILURE** |
| `npm run build` (sintético) | PASS (`0` fugas) | **PASS (`0` fugas, `10.67s`)** | `0` | **PASS** |
| Playwright E2E + Visual (`run-e2e-clean.mjs`) | `47/47` | **`47/47` PASS (`19` E2E + `28` visual, `22.39s`)** | `0` (`PW_CLEAN_EXIT:0`) | **PASS** |
| Hashes snapshots | `ACTIVE:0 \| ORIG:0` | **`ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0`** | `0` | **PASS** |
| `npm audit --omit=dev` | `0` | **`0`** | `0` | **PASS** |
| `npm audit` | `3` | **`3`** (dev ESLint) | `1` | **PASS (sin cambios)** |
| Semgrep CLI | BLOCKED | **BLOCKED** (sin ejecutable/WSL/Docker) | N/A | **BLOCKED** |

---

## 23–27. Archivos modificados, riesgos, limitaciones, Git y decisión técnica

- **Archivos modificados en S5:** `next.config.ts`, `src/hooks/useSearch.ts`, `tests/unit/security/headers-storage-links.test.tsx`, `docs/audits/02-04-07-validacion-final-seguridad-frontend.md`, `docs/audits/registro-hallazgos.md`, `docs/audits/riesgos-pendientes-fuera-de-alcance.md`.
- **Estado final de Git:** Rama `audit...origin/audit` sin commits ni pushes.
- **Decisión técnica:** **CONDITIONAL GO** — El frontend ha completado satisfactoriamente todas las remediaciones y verificaciones posibles dentro de su alcance (`116/116` Vitest, `47/47` Playwright con `PW_CLEAN_EXIT:0`, `28/28` visuales intactas, `0` fugas de secretos, `0` errores nuevos de ESLint, `0` vulnerabilidades en producción). El cierre queda condicionado por el bloqueo de Semgrep CLI en el entorno local y por los riesgos externos pospuestos documentados en `riesgos-pendientes-fuera-de-alcance.md`.
