# FASE 02.4.2 — Lote S1.1: BFF Seguro para Confirmaciones RSVP | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Eliminación de `NEXT_PUBLIC_TOKEN_ACCESS_API` del navegador mediante capa BFF (`GET/POST /api/rsvp/[code]`), módulos `server-only`, validación Zod, rate limiting acotado, migración de `src/hooks/useConfirmacion.ts` y remediación de `DIAG-004`.

---

## 1. Resumen ejecutivo

Se completó la implementación de la arquitectura **Backend-for-Frontend (BFF)** para las operaciones de consulta y confirmación de asistencia (**RSVP**), eliminando por completo la exposición de `TOKEN_ACCESS_API` al navegador:

- **Ausencia de secretos verificada:** `SRC_PUBLIC_TOKEN_REFS:0` en `src/` y `STATIC_SECRET_LEAKS:0` en `.next/static/` compilando con una credencial sintética única.
- **Corrección de `DIAG-004`:** Las 3 variantes de confirmación (`useConfirmacion`, `useConfirmacionPamela`, `useConfirmacion2`) ahora esperan la respuesta exitosa del BFF antes de marcar `isSubmitted = true` y abrir el modal de éxito, permitiendo reintentos ante fallos.
- **Pruebas y calidad:** **79/79** Vitest PASS (`52.29%` Stmts V8), **40/40** Playwright PASS (**12/12** E2E incluyendo BFF real contra upstream local + **28/28** comparaciones visuales con `SNAPSHOT_HASH_DIFFS:0`), **6/6** defectos conocidos restantes reproducidos, **0** vulnerabilidades en producción, `tsc` PASS, `next build` PASS y **0** errores nuevos de ESLint.
- **Veredicto:** **CONDITIONAL GO** técnico para continuar con el siguiente lote (sujeto a rotación coordinada de `TOKEN_ACCESS_API` en producción, verificación de validaciones autoritativas del backend para `DIAG-010` y resolución de los 17 errores preexistentes de ESLint en su fase correspondiente).

---

## 2. Estado inicial

- **Respaldo previo:** `package.json`, `package-lock.json`, `next.config.ts`, `.gitignore` y `src/hooks/useConfirmacion.ts` respaldados en `scratch/backup-pre-s1-1/`.
- **Línea base previa:** 62 Vitest, 10 E2E, 28 visuales, 7 `known-issues`, 17 errores ESLint, 0 vulnerabilidades prod.

---

## 3. Skills utilizadas

- `code-security` — Aplicada para diseño de BFF de propósito específico, `server-only`, prevención de SSRF/open-redirect (`maxRedirects: 0`), `Cache-Control: no-store` y sanitización de respuestas/errores.
- `webapp-testing` — Aplicada para pruebas E2E reales del navegador contra Route Handlers y servidor upstream local controlado.

---

## 4. Inventario de operaciones RSVP (Matriz de migración)

| Operación | Endpoint anterior | Endpoint BFF | Control implementado | Estado |
|---|---|---|---|---|
| `useConfirmacionAsistencia` (`aimee-sabbagh/[code]`) | `GET ${NEXT_PUBLIC_BACKEND_URL}/api/guests/${code}` (`NEXT_PUBLIC_TOKEN_ACCESS_API`) | `GET /api/rsvp/${code}` | Validación código, rate limit, DTO sanitizado, `no-store` | **Migrado** |
| `useConfirmacionAsistenciaPamela` (`aimee-sabbagh/confirmacion/[code]`) | `GET ${NEXT_PUBLIC_BACKEND_URL}/api/guests/${code}` (`NEXT_PUBLIC_TOKEN_ACCESS_API`) | `GET /api/rsvp/${code}` | Validación código, rate limit, DTO sanitizado, `no-store` | **Migrado** |
| `useDatosInvitadoWhatsapp` (disponible en `useConfirmacion.ts`) | `GET ${NEXT_PUBLIC_BACKEND_URL}/api/guests/${code}` (`NEXT_PUBLIC_TOKEN_ACCESS_API`) | `GET /api/rsvp/${code}` | Validación código, rate limit, DTO sanitizado, `no-store` | **Migrado** |
| `useConfirmacion` (`CardConfirmacion-Invitation2`, `Confirmacion`) | `POST ${NEXT_PUBLIC_BACKEND_URL}/api/guests/confirm-assistance/${code}` | `POST /api/rsvp/${code}` | Zod `.strict()`, límite `invitationQty` desde backend, `DIAG-004` | **Migrado** |
| `useConfirmacionPamela` (`CardConfirmacion-Invitation`) | `POST ${NEXT_PUBLIC_BACKEND_URL}/api/guests/confirm-assistance/${code}` | `POST /api/rsvp/${code}` | Zod `.strict()`, límite `invitationQty` desde backend, `DIAG-004` | **Migrado** |
| `useConfirmacion2` (disponible en `useConfirmacion.ts`) | `POST ${NEXT_PUBLIC_BACKEND_URL}/api/guests/confirm-assistance/${code}` | `POST /api/rsvp/${code}` | Zod `.strict()`, límite `invitationQty` desde backend, `DIAG-004` | **Migrado** |

---

## 5. Contratos identificados y 6. Contratos faltantes

- **Contratos identificados:** `GET /api/guests/${code}` → `{ data: Guest }` y `POST /api/guests/confirm-assistance/${code}` ← `{ adultsNo, kidsNo, message, hasConfirmed }` con cabecera `Authorization: ${TOKEN_ACCESS_API}`.
- **Contratos faltantes del backend:**
  1. Validación autoritativa de fecha límite (`eventDeadLine`) e idempotencia/atomicidad en `POST`.
  2. Política sobre edición posterior de confirmaciones ya enviadas.
  3. Alcance mínimo de permisos de `TOKEN_ACCESS_API` (si está restringido solo a RSVP).

---

## 7. Arquitectura implementada

El navegador únicamente consume rutas internas `/api/rsvp/[code]` sin credenciales; el servidor Next.js (`server-only`) valida la entrada, consulta al backend el contexto autoritativo del invitado, verifica límites y reenvía la operación al upstream usando `BACKEND_URL` y `TOKEN_ACCESS_API` privados.

### Matriz de responsabilidades

| Control | Frontend | Next.js servidor | Backend externo | Estado |
|---|---|---|---|---|
| Credencial `TOKEN_ACCESS_API` | Eliminada | Adjunta en `rsvp.service.ts` | Valida token | Implementado |
| Formato de código y payload | UX básica | Zod `rsvpCodeSchema` + `.strict()` | Validación final | Implementado |
| Límite de pases (`invitationQty`, `hasKids`) | UX (`< datos.invitationQty`) | Obtiene `guest` del backend y valida antes de `POST` | Autoridad final / concurrencia | Parcial (BFF + Backend pendiente) |
| Fecha límite (`DIAG-010`) | UX (`useFechaConfirmacion*`) | Documentado (backend no expone deadline en `/api/guests/[code]`) | Autoridad final | Pendiente backend |

---

## 8. Configuración privada del servidor

- **`src/lib/server/env.ts`:** Protegido con `import "server-only"`. Lee `BACKEND_URL` y `TOKEN_ACCESS_API` bajo demanda (sin fallar en `next build`), valida formato URL, exige `https:` en producción (permitiendo `http://127.0.0.1` / `localhost` solo en desarrollo o con `ALLOW_LOCAL_HTTP_UPSTREAM=true`), y nunca realiza fallback a `NEXT_PUBLIC_TOKEN_ACCESS_API`.
- **`.env.example`:** Creada con nombres y descripciones sin valores reales (excepción `!.env.example` en `.gitignore`).

---

## 9. Route Handlers creados

- **`src/app/api/rsvp/[code]/route.ts`:**
  - `GET` y `POST` con `params: Promise<{ code: string }>` (Next.js 16).
  - Cabeceras en todas las respuestas: `Cache-Control: no-store, no-cache, must-revalidate, private`, `Pragma: no-cache`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`.
  - `POST` exige `Content-Type: application/json` (`415`), límite de `16,384` bytes (`413`) y JSON válido (`400`).

---

## 10. Servicio RSVP (`src/lib/server/services/rsvp.service.ts`)

- `fetchGuestByCode(code)` y `submitGuestConfirmation(code, body)` con `import "server-only"`.
- `axios` configurado con `timeout: 8000`, `maxRedirects: 0`, `maxContentLength: 65536`, `maxBodyLength: 16384`.
- Rutas upstream fijas y codificadas con `encodeURIComponent(code)`; sin reintentos automáticos en `POST`.

---

## 11. Validaciones (`src/lib/validation/rsvp.schema.ts`)

- `rsvpCodeSchema`: `^[A-Za-z0-9_-]+$` (1–128 caracteres).
- `rsvpConfirmBodySchema`: `.strict()` (`adultsNo` y `kidsNo` enteros `0..100`, `message` máx. `1000` chars).
- `upstreamGuestSchema` + `sanitizeGuestDto()`: filtra cualquier campo inesperado devuelto por el backend.

---

## 12. Controles de autorización

- `submitGuestConfirmation` obtiene `invitationQty` y `hasKids` directamente del backend mediante `fetchGuestByCode(code)` antes de ejecutar `POST`, ignorando cualquier límite o campo enviado por el navegador.
- No se aceptan URLs, destinos ni cabeceras `Authorization` del cliente.

---

## 13. Controles contra abuso (`src/lib/server/security/rate-limit.ts`)

- Limitador en memoria acotado (`MAX_STORE_ENTRIES = 5000`, limpieza de expirados): `30` req/min por código, `60` req/min por cliente y `600` req/min globales (devuelve `429` + `Retry-After: 60`).
- *Limitación documentada:* Al ser en memoria, aplica por instancia; para entornos distribuidos/serverless se requerirá almacenamiento compartido (p. ej. Redis).

---

## 14. Manejo de errores

`mapAxiosError` traduce fallos upstream/red a respuestas seguras (`400`, `404`, `409`, `502`, `503`, `504`) sin incluir stack traces, tokens, cabeceras ni URLs internas.

---

## 15. Hooks migrados (`src/hooks/useConfirmacion.ts`)

Se migraron los 6 exports (`useConfirmacion`, `useConfirmacionPamela`, `useConfirmacion2`, `useConfirmacionAsistencia`, `useConfirmacionAsistenciaPamela`, `useDatosInvitadoWhatsapp`) hacia `/api/rsvp/${code}` preservando firmas, tipos y estados observables.

---

## 16. Estado de `DIAG-004`

**RESUELTO** en las 3 variantes de confirmación (`useConfirmacion`, `useConfirmacionPamela`, `useConfirmacion2`): `setIsSubmitted(true)` y el modal de éxito solo se disparan tras confirmación `200` del BFF; ante fallo HTTP, `isSubmitted` permanece `false` y el usuario puede reintentar. Las pruebas parametrizadas en `tests/unit/hooks/useConfirmacion.test.ts` (3 variantes) y el flujo E2E `INV-FAIL-001` en `tests/e2e/rsvp-bff.spec.ts` pasan en verde.

---

## 17. Pruebas implementadas y 18. Resultados de regresión

### Matriz de pruebas nuevas y existentes

| Caso / Suite | Escenario | Resultado esperado | Resultado observado | Estado |
|---|---|---|---|---|
| `tests/integration/rsvp-bff.test.ts` (14 tests) | `env.ts`, `GET/POST /api/rsvp/[code]`, códigos inválidos, `.strict()`, exceso pases, `hasKids: false`, `415/413/400/404/429/502/503`, no-leak | Validación y protección contra upstream local | 14/14 PASS | **PASS** |
| `tests/e2e/rsvp-bff.spec.ts` (2 tests) | Flujo real Radix Select contra `/api/rsvp/[code]` + upstream `127.0.0.1:4010`, error 500 sin falso éxito (`DIAG-004`), sin secreto en red | Sin llamadas directas a `:4010` ni token expuesto | 2/2 PASS | **PASS** |
| `npm run test:coverage` (Vitest) | Unitarias + componentes + integración real + BFF | Todas las pruebas normales en verde | **79/79 PASS** (`52.29%` Stmts V8) | **PASS** |
| `npm run test:e2e` (Playwright) | 12 E2E funcionales + 28 comparaciones visuales | Todas las pruebas en verde | **40/40 PASS** (`20.7s`) | **PASS** |
| `npm run test:known-issues` | Defectos conocidos restantes | 6 casos preexistentes reproducidos | **6/6 KNOWN FAILURE** | **KNOWN FAILURE** |
| `next typegen` / `tsc --noEmit` / `next build` | Generación, tipos estrictos y build Turbopack | Exit `0` | Exit `0` | **PASS** |

---

## 19. Evidencia de ausencia de secretos

- Build ejecutado con `TOKEN_ACCESS_API` sintético único (`SYNTHETIC_BUILD_PROBE_SECRET_445566`):
  - Escaneo completo de `.next/static/`: **`STATIC_SECRET_LEAKS:0`**.
  - Escaneo de `src/` buscando `NEXT_PUBLIC_TOKEN_ACCESS_API`: **`SRC_PUBLIC_TOKEN_REFS:0`**.
  - Inspección de red en Playwright (`rsvp-bff.spec.ts`): **`leakedSecrets = []`**, **`externalRequests = []`**.

---

## 20. Regresión visual

**28/28 PASS** en `toHaveScreenshot` sin modificar tolerancias ni snapshots. Verificación SHA-256: **`SNAPSHOT_HASH_DIFFS:0 | TOTAL_CHECKED:28`**.

---

## 21. Estado de dependencias

Se instaló únicamente `server-only` (`SO_EXIT:0`). `npm audit --omit=dev` permanece en **0 vulnerabilidades**; `npm audit` total permanece en **3** (solo ESLint 9 dev).

---

## 22. Estado de ESLint

Comparación JSON antes vs. después: **`ESLINT ERRORS BEFORE: 17 | AFTER: 17 | NEW ERRORS: 0 | REMOVED ERRORS: 0`** (`FAIL PREEXISTENTE` por `DIAG-017`/`DIAG-018`).

---

## 23. Archivos modificados y creados

- **Creados:** `.env.example`, `src/lib/server/env.ts`, `src/lib/server/security/rate-limit.ts`, `src/lib/server/services/rsvp.service.ts`, `src/lib/validation/rsvp.schema.ts`, `src/app/api/rsvp/[code]/route.ts`, `tests/integration/rsvp-bff.test.ts`, `tests/mocks/mock-upstream-server.mjs`, `tests/e2e/rsvp-bff.spec.ts`, `docs/audits/02-04-02-bff-rsvp.md`.
- **Modificados:** `.gitignore`, `next.config.ts`, `package.json`, `package-lock.json`, `playwright.config.ts`, `src/hooks/useConfirmacion.ts`, `tests/setup/vitest.setup.ts`, `tests/unit/hooks/useConfirmacion.test.ts`, `tests/known-issues/known-defects.test.ts`, `tests/mocks/playwright-routes.ts`.

---

## 24. Riesgos residuales (Matriz de seguridad)

| Hallazgo | Control anterior | Control nuevo | Evidencia | Riesgo residual |
|---|---|---|---|---|
| `DIAG-002` | `NEXT_PUBLIC_TOKEN_ACCESS_API` en browser | `TOKEN_ACCESS_API` solo en servidor (`server-only`) | `STATIC_SECRET_LEAKS:0` | **Pendiente rotación de credencial real en producción** |
| `DIAG-004` | Optimismo irreversible en cliente | Estado actualizado solo tras `200` del BFF | 3 variantes Vitest + E2E `INV-FAIL-001` PASS | Resuelto en cliente |
| `DIAG-010` | Solo cliente | BFF valida `invitationQty` y `hasKids` desde backend | `rsvp-bff.test.ts` PASS | **Pendiente validar deadline y atomicidad en backend** |

---

## 25. Configuración de despliegue requerida y 26. Plan de rotación de credenciales

1. Configurar en el entorno de producción las variables privadas `BACKEND_URL` (HTTPS) y `TOKEN_ACCESS_API`, eliminando `NEXT_PUBLIC_TOKEN_ACCESS_API`.
2. Desplegar la nueva versión e invalidar cachés/despliegues antiguos que contenían los chunks con `NEXT_PUBLIC_TOKEN_ACCESS_API`.
3. **Rotar `TOKEN_ACCESS_API`** en el backend propietario una vez retirados los despliegues anteriores.

---

## 27. Estrategia de rollback

Restaurar los archivos respaldados desde `scratch/backup-pre-s1-1/`, eliminar los archivos nuevos del BFF/tests asociados y ejecutar `npm ci`.

---

## 28. Estado final de Git

Rama `audit...origin/audit` sin commits ni pushes, con respaldo previo conservado.

---

## 29. Decisión técnica

**CONDITIONAL GO** — El **Lote S1.1 (BFF RSVP)** cumple todos los criterios técnicos y de seguridad del repositorio (`79/79` Vitest, `40/40` Playwright, `28/28` visuales intactas, `0` fugas de secretos, `0` errores nuevos de ESLint, `0` vulnerabilidades en producción). La aprobación queda condicionada a la rotación de `TOKEN_ACCESS_API` previa a producción, la confirmación de validaciones autoritativas de fecha límite/concurrencia en el backend (`DIAG-010`) y la resolución planificada de los 17 errores preexistentes de ESLint.
