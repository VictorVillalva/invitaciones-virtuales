# FASE 04.1 — Auditoría Funcional Integral del Frontend | Invitaciones Virtuales

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`) — Commit base: `cf257c7`  
**Alcance:** Diagnóstico funcional integral de las 16 rutas reales del frontend (12 páginas + 4 Route Handlers), flujos de usuario, reglas de negocio, datos extremos (`break-ui`), `WEBKIT-001` y `RESP-001`, sin modificar código productivo.

---

## 1. Resumen ejecutivo

Se completó la auditoría funcional integral sobre el frontend (`16` rutas reales inventariadas y verificadas):

- **Hallazgos funcionales nuevos (`FUNC-001` a `FUNC-006`):**
  - **`FUNC-001` (Alta / P1 — CONFIRMED):** Enlaces y breadcrumbs administrativos rotos sin el prefijo `/gestor-invitaciones` en [app-sidebar.tsx:55](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-admin/app-sidebar.tsx#L55) (`/administrador/dashboard`), [dashboard/page.tsx:15](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/gestor-invitaciones/administrador/dashboard/page.tsx#L15) (ruta relativa sin `/` inicial), [lista-invitados/page.tsx:14](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/gestor-invitaciones/administrador/lista-invitados/page.tsx#L14) (`/administrador/lista-invitados`) y `<Link href="#">` en [columns.tsx:220](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-admin/datatable/columns.tsx#L220).
  - **`FUNC-002` (Media / P2 — CONFIRMED):** `5` CTAs con `href={""}` y `3` enlaces `href="#"` en [page.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/page.tsx), además de `2` enlaces `href="#"` en [login/page.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/gestor-invitaciones/login/page.tsx).
  - **`FUNC-003` (Media / P2 — CONFIRMED):** Rutas placeholder públicas (`/paquetes/{core,nova,rise}`, `/misXV/ztest`, `/invitacion-core` con texto demo `"hola mundo"` / `"Leslie Alexander & Marvin McKinney"`).
  - **`FUNC-004` (Media / P2 — CONFIRMED, `DIAG-013`):** Nomenclatura y fechas cruzadas Pamela ↔ Aimee Sabbagh / Darinka (`useConfirmacionAsistenciaPamela` en `aimee-sabbagh/confirmacion/[code]/page.tsx`, `targetDate` hardcodeada `"2025-12-27T14:00:00"` en `aimee-sabbagh/[code]/page.tsx:233`, clase `"invitacion-pamela-castillo"`).
  - **`FUNC-005` (Media / P2 — CONFIRMED):** `useBackgroundMusic.ts:34-53` remueve los listeners globales `click`/`touchstart` tras el primer toque aunque `play()` falle o `audioRef` aún no esté listo.
  - **`FUNC-006` (Baja / P3 — CONFIRMED):** `useItinerario` y `useSobre` sí tienen componentes consumidores (`Itinerario-Invitation.tsx`, `SobreAnimation*.tsx`), aunque `Itinerario-Invitation.tsx` no está montado en las invitaciones activas.
- **`WEBKIT-001` y `RESP-001`:** En `test:e2e:webkit` el resultado subió a **`20/21` PASS**; el único fallo restante corresponde a la advertencia de consola de WebKit por falta de `report-to` en `Content-Security-Policy-Report-Only` (comportamiento esperado de motor sin bloqueo funcional ni infracción CSP). `RESP-001` (`w-[360px]` en `GaleriaFotos-Invitation.tsx:34`) confirmado como defecto visual/responsive a `320×568` (`+40px` overflow) sin impedir la navegación de la galería.
- **Suites y seguridad:** **`145/145`** Vitest PASS (`82.76%` Stmts), **`49/49`** Chromium PASS (`PW_CLEAN_EXIT:0`), **`21/21`** Firefox PASS, **`20/21`** WebKit PASS, **`0` errores ESLint**, **`0` vulnerabilidades npm**, **`ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`**, **`H10_STATIC_SECRET_LEAKS:0`** y `1/1` conocido `DIAG-003` + `2/2` diagnósticos en [functional-diagnostics.test.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/known-issues/functional-diagnostics.test.ts).
- **Decisión técnica:** **GO** para la finalización del diagnóstico funcional **Fase 04.1** (listo para ejecutar correcciones en **Fase 04.2** y **Fase 04.3**).

---

## 2–4. Alcance, Skills y Estado inicial

- **Alcance:** Solo frontend (diagnóstico, pruebas y documentación); sin cambios productivos, sin S3, sin tocar backend externo.
- **Skills:** `webapp-testing`, `break-ui` y `code-security`.
- **Estado inicial:** Respaldo en `scratch/backup-pre-fase04-1/` (Node `v24.18.0`, npm `11.16.0`, `0` errores ESLint, `0` vulnerabilidades npm, `56` PNGs intactos).

---

## 5–7. Inventario de rutas, funcionalidades y flujos de usuario

### Matriz funcional

| Ruta | Funcionalidad | Escenario | Esperado | Observado | Evidencia | Estado |
|---|---|---|---|---|---|---|
| `/` | Landing comercial | Carga, CTAs y enlaces | Navegación válida a paquetes/contacto | 5 CTAs `href={""}`, 3 links `href="#"` (`FUNC-002`) | `src/app/page.tsx` | **DEFECTO (`FUNC-002`)** |
| `/paquetes/{core,nova,rise}` | Detalle de paquetes | Acceso directo | Contenido comercial del paquete | Páginas stub (`<div>Core</div>`) (`FUNC-003`) | `src/app/paquetes/*/page.tsx` | **INCOMPLETO (`FUNC-003`)** |
| `/invitacion-core`, `/misXV/ztest` | Demo / prueba | Acceso directo | Demo/prueba acotada | Texto placeholder `"hola mundo"` (`FUNC-003`) | `src/app/invitacion-core/page.tsx` | **DEMO (`FUNC-003`)** |
| `/misXV/darinka-raquel` | Invitación estática | Galería, AOS, WhatsApp | Sin overflow ni contenido oculto | OK `390–2560px`; overflow `+40px` a `320px` (`RESP-001`) | `responsive-matrix.spec.ts` | **PASS (`RESP-001` visual)** |
| `/misXV/aimee-sabbagh/[code]` | Invitación dinámica + Spotify | Consulta invitado y playlist | Datos del código y playlist aislada | OK; `CountDownInvitation` fecha hardcodeada y nombre Pamela (`FUNC-004`) | `spotify-bff.spec.ts`, `page.tsx` | **PASS (`FUNC-004`)** |
| `/misXV/aimee-sabbagh/confirmacion/[code]` | Confirmación RSVP | Consulta, límites y `POST` BFF | Espera HTTP 200 (`DIAG-004`) | PASS; usa `useConfirmacionAsistenciaPamela` (`FUNC-004`) | `rsvp-bff.spec.ts`, `useConfirmacion.test.ts` | **PASS (`FUNC-004`)** |
| `/gestor-invitaciones/login` | Login admin | Validación Zod `jitless` + cookie | Redirige a dashboard; 0 `eval` CSP | PASS; 2 enlaces `href="#"` (`FUNC-002`) | `loginForm.test.tsx`, `admin.spec.ts` | **PASS (`FUNC-002`)** |
| `/gestor-invitaciones/administrador/{dashboard,lista-invitados}` | Dashboard y tabla | KPIs, `DataTable`, sidebar, logout | Enlaces válidos y limpieza de sesión | KPIs OK; sidebar/breadcrumbs rotos (`FUNC-001`) | `dashboard-summary.test.tsx`, `app-sidebar.tsx` | **DEFECTO (`FUNC-001`)** |
| `/api/rsvp/[code]`, `/api/spotify/*` | BFF `server-only` | Validación Zod + rate limit | 0 fugas de secretos | PASS | `rsvp-bff.test.ts`, `spotify-bff.test.ts` | **PASS** |

---

## 8–18. Auditoría por módulo y reglas de negocio

### Matriz de reglas de negocio

| Funcionalidad | Regla observada | Evidencia | Contradicción | Requiere confirmación |
|---|---|---|---|---|
| RSVP (`useConfirmacion.ts`) | `invitationQty`, `hasKids`, `adultsNo`, `kidsNo` validados contra backend antes de `POST`; `DIAG-004` resuelto | `rsvp.service.ts`, `useConfirmacion.test.ts` (`22/22`) | 3 variantes (`useConfirmacion`, `Pamela`, `2`) con lógica duplicada | Sí: consolidación de variantes y límites por evento |
| Fechas RSVP (`useFechaConfirmacion.ts`) | `useFechaConfirmacion` hardcodea `"2025-08-19T00:00:00"`; `useFechaConfirmacionInvitation` recibe `fechaLimite` dinámica | `useFechaConfirmacion.ts:4,28` | `aimee-sabbagh/[code]/page.tsx:233` usa `"2025-12-27T14:00:00"` en countdown | Sí: fecha oficial de vigencia de cada invitación |
| Dashboard (`dashboard/page.tsx`) | Suma `adultsNo` y `kidsNo` únicamente cuando `hasConfirmed === true` | `dashboard/page.tsx:32-42`, `dashboard-summary.test.tsx` | Ninguna en cálculo | No |
| Música (`useBackgroundMusic.ts`) | Primer `click`/`touchstart` intenta `play()` y remueve listeners globales | `useBackgroundMusic.ts:33-54` | Si falla autoplay inicial, solo queda botón manual (`FUNC-005`) | Sí: reintento en siguiente interacción |
| Spotify BFF (`spotify.service.ts`) | `SPOTIFY_PUBLIC_WRITE_EVENTS` seguro por defecto; `DIAG-005` y `DIAG-016` resueltos | `spotify-bff.test.ts`, `spotify-bff.spec.ts` | Ninguna | No |

---

## 19–21. Datos extremos (`break-ui`), `WEBKIT-001` y `RESP-001`

- **Datos extremos (`break-ui`):** `BreakUiExtremeData.test.tsx` (`4/4` PASS) confirma resistencia en `DataTable`, `ConfirmacionWhatsapp` y `rsvp.schema.ts`.
- **Resultado `WEBKIT-001`:**
  - `admin.spec.ts` pasó `5/5` en la última ejecución WebKit (`task-1743`).
  - `visual-interactions.spec.ts:53` falló en WebKit por el aviso de consola `"The Content Security Policy '...' was delivered in report-only mode, but does not specify a 'report-to'; the policy will have no effect."` (**CLASIFICACIÓN: ADVERTENCIA ESPERADA DE MOTOR**; `headers-csp-privacy.spec.ts` confirma que la detección de infracciones CSP sigue operativa en WebKit).
- **Resultado `RESP-001`:** Confirmado en `GaleriaFotos-Invitation.tsx:34` (`w-[360px]`); genera `scrollWidth = 360` en viewport `320px` (defecto visual sin bloqueo funcional del carrusel; asignado a **Fase 04.2 / Fase 08**).

### Matriz multinavegador

| Escenario | Chromium (`1255`) | Firefox (`159.0`) | WebKit (`27.2`) | Evidencia | Observación |
|---|---|---|---|---|---|
| E2E funcionales (`21` specs) | **21/21 PASS** | **21/21 PASS** | **20/21 PASS** | `task-1743` | WebKit solo falla por aviso `report-to` en `visual-interactions.spec.ts` |
| Comparaciones visuales (`28`) | **28/28 PASS** | N/A | N/A | `ACTIVE_28_DIFFS:0` | Exclusivo Chromium |

---

## 22–26. Hallazgos, pruebas de reproducción y validación (Bloque P)

### Matriz de defectos nuevos (`FUNC-001`–`FUNC-006`)

| ID | Archivo | Descripción | Reproducción | Causa raíz | Severidad | Prioridad | Fase |
|---|---|---|---|---|---|---|---|
| `FUNC-001` | `app-sidebar.tsx:55`, `dashboard/page.tsx:15`, `lista-invitados/page.tsx:14`, `columns.tsx:220` | Enlaces y breadcrumbs admin rotos (`/administrador/*` sin `/gestor-invitaciones`, `href="#"`) | `functional-diagnostics.test.ts` | Rutas heredadas previas a mover gestor bajo `/gestor-invitaciones` | Alta | **P1** | **04.3** |
| `FUNC-002` | `src/app/page.tsx`, `login/page.tsx` | 5 CTAs `href={""}` y 5 enlaces `href="#"` | `git grep href` | Placeholders sin destino conectado | Media | **P2** | **04.2 / 04.3** |
| `FUNC-003` | `paquetes/*/page.tsx`, `invitacion-core/page.tsx`, `ztest/page.tsx` | Páginas stub/demo expuestas públicamente | Inspección directa | Rutas en construcción / demo | Media | **P2** | **04.2 / 05** |
| `FUNC-004` | `aimee-sabbagh/*`, `useConfirmacion.ts`, `useFechaConfirmacion.ts` | Referencias cruzadas Pamela ↔ Aimee y fecha countdown hardcodeada | `git grep -i pamela` | Reutilización sin parametrizar (`DIAG-013`) | Media | **P2** | **04.2** |
| `FUNC-005` | `useBackgroundMusic.ts:34-53` | Listeners globales eliminados tras primer fallo de autoplay | Inspección de hook | `removeEventListener` incondicional en `handle()` | Media | **P2** | **04.2** |
| `FUNC-006` | `useItinerario.ts`, `Itinerario-Invitation.tsx` | Hook/componente con consumidor no montado en invitaciones activas | `git grep useItinerario` | Módulo desacoplado de las rutas activas | Baja | **P3** | **05** |

- **Validación Bloque P:** `check:runtime` (`0`), `npm ls` (`0`), `next typegen` (`0`), `typecheck` (`0`), `eslint` (`0` errores, `1` warning `datatable.tsx:55`, exit `0`), `7/7` negativas ESLint PASS, `npm run test:coverage` (**`145/145` PASS**, `22/22` archivos, **`82.76%` Stmts / `69.06%` Branch / `85.16%` Funcs / `84.12%` Lines**), `test:known-issues` (`1/1` `DIAG-003` + `2/2` diagnósticos en `functional-diagnostics.test.ts`, exit `1`), `build` (`0`), Chromium (`49/49`, `PW_CLEAN_EXIT:0`), Firefox (`21/21`, `PW_CLEAN_EXIT:0`), WebKit (`20/21`), `H10_STATIC_SECRET_LEAKS:0`, `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`, `npm audit` = `0` (`--omit=dev` = `0`).

---

## 27–31. Riesgos, archivos, limitaciones, Git y decisión técnica

- **Archivos creados en 04.1:** [dashboard-summary.test.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/unit/admin/dashboard-summary.test.tsx), [functional-diagnostics.test.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/known-issues/functional-diagnostics.test.ts), [04-01-auditoria-funcional-integral.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-01-auditoria-funcional-integral.md), [04-02-backlog-correcciones-funcionales.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-02-backlog-correcciones-funcionales.md) y actualización de [registro-hallazgos.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/registro-hallazgos.md). `0` cambios en código productivo (`src/`).
- **Limitaciones:** Sin acceso al backend productivo; `DIAG-003` / Lote S3 pospuestos; WebKit ejecutado en Windows (`win32`).
- **Git:** Rama `audit...origin/audit` sin commits ni pushes.
- **Decisión técnica:** **GO** para la finalización del diagnóstico **Fase 04.1** (la aprobación del diagnóstico habilita ejecutar el backlog priorizado en **Fase 04.2** y **Fase 04.3**).
