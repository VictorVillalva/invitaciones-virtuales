# Matriz de Trazabilidad y Cobertura de Pruebas (Fase 03) | Invitaciones Virtuales

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`)

---

## 1. Matriz de trazabilidad

| Ruta o módulo | Funcionalidad | Riesgo | Tipo de prueba | Archivo de prueba | Navegador | Estado |
|---|---|---|---|---|---|---|
| `/` | Landing comercial, CTAs y menú móvil | Medio | Component + E2E + Visual + Responsive | `LandingPage.test.tsx`, `landing-and-invitations.spec.ts`, `visual-baseline.spec.ts`, `responsive-matrix.spec.ts` | Chromium, Firefox, WebKit | **PASS** |
| `/misXV/darinka-raquel` | Invitación estática, galería Embla, AOS, WhatsApp | Medio | Component + E2E + Visual + Responsive | `SharedInvitationComponents.test.tsx`, `landing-and-invitations.spec.ts`, `visual-interactions.spec.ts`, `responsive-matrix.spec.ts` | Chromium, Firefox, WebKit | **PASS** |
| `/misXV/aimee-sabbagh/[code]` | Invitación dinámica, `no-referrer`, Spotify BFF | Alto | Hook + E2E + Visual + Responsive | `useSpotify.test.ts`, `spotify-bff.spec.ts`, `headers-csp-privacy.spec.ts`, `responsive-matrix.spec.ts` | Chromium, Firefox, WebKit | **PASS** |
| `/misXV/aimee-sabbagh/confirmacion/[code]` | Consulta y confirmación RSVP sin falso éxito | Crítico | Hook + Component + E2E + Visual | `useConfirmacion.test.ts`, `CardConfirmacion.test.tsx`, `rsvp-bff.spec.ts` | Chromium, Firefox, WebKit | **PASS** |
| `/api/rsvp/[code]` | BFF RSVP (`GET`/`POST`), Zod `.strict()`, rate limit | Crítico | Integration + E2E | `rsvp-bff.test.ts`, `rsvp-bff.spec.ts` | Node + Chromium/Firefox/WebKit | **PASS** |
| `/api/spotify/*` | BFF Spotify (`search`, `playlist`, `tracks`), aislamiento por evento | Alto | Integration + E2E | `spotify-bff.test.ts`, `spotify-bff.spec.ts` | Node + Chromium/Firefox/WebKit | **PASS** |
| `/gestor-invitaciones/login` | Login admin, Zod `jitless`, cookie y `localStorage` | Crítico | Component + E2E + Visual | `loginForm.test.tsx`, `real-browser-libs.spec.ts`, `admin.spec.ts` | Chromium, Firefox, WebKit | **PASS** |
| `/gestor-invitaciones/administrador/*` | Dashboard KPIs, tabla TanStack, logout, 401/403 | Crítico | Unit + Component + E2E + Visual | `useAdminGuests.test.ts`, `dashboard-summary.test.tsx`, `DataTable.test.tsx`, `admin.spec.ts` | Chromium, Firefox *(WebKit: aviso `_rsc`)* | **PASS / COND.** |
| `src/proxy.ts` + `session.ts` | Protección de rutas admin y limpieza de sesión | Crítico | Unit + Known Issues | `proxy.test.ts`, `session.test.ts`, `known-defects.test.ts` (`DIAG-003`) | Node | **PASS (DIAG-003 doc.)** |
| `scripts/check-runtime.mjs` | Validación Node `24.18.0` / npm `11.16.0` | Medio | Unit | `check-runtime.test.ts` | Node | **PASS** |

---

## 2. Matriz multinavegador (E2E funcionales)

| Escenario | Chromium (`1255`) | Firefox (`159.0`) | WebKit (`27.2`) | Observaciones |
|---|---|---|---|---|
| Landing, invitaciones y confirmación RSVP (`landing-and-invitations.spec.ts`) | **5/5 PASS** | **5/5 PASS** | **5/5 PASS** | Sin errores JS |
| BFF RSVP (`rsvp-bff.spec.ts`) | **2/2 PASS** | **2/2 PASS** | **2/2 PASS** | `DIAG-004` verificado en 3 motores |
| BFF Spotify (`spotify-bff.spec.ts`) | **2/2 PASS** | **2/2 PASS** | **2/2 PASS** | Aislamiento de playlists verificado |
| Cabeceras HTTP, CSP y `no-referrer` (`headers-csp-privacy.spec.ts`) | **3/3 PASS** | **3/3 PASS** | **3/3 PASS** | `0` violaciones `eval` |
| Axios + `js-cookie` en navegador real (`real-browser-libs.spec.ts`) | **1/1 PASS** | **1/1 PASS** | **1/1 PASS** | Sin errores |
| Matriz responsive 9 viewports (`responsive-matrix.spec.ts`) | **1/1 PASS** | **1/1 PASS** | **1/1 PASS** | `0` overflows en 36 comprobaciones |
| Panel admin (`admin.spec.ts`) | **5/5 PASS** | **5/5 PASS** | **4/5 PASS** | WebKit emite `console.error` en `_rsc` tras redirección `307` en logout |
| Tailwind v4 + Embla + AOS (`visual-interactions.spec.ts`) | **1/1 PASS** | **1/1 PASS** | **0/1 FAIL** | WebKit emite `console.error` por `CSP-Report-Only` sin `report-to` |
| **Total funcional** | **21/21 PASS** | **21/21 PASS** | **19/21 PASS** | WebKit requiere atender `report-to` y `_rsc` |

---

## 3. Matriz responsive (`responsive-matrix.spec.ts` + `visual-baseline.spec.ts`)

| Ruta | Resoluciones verificadas | Comprobación | Resultado | Evidencia |
|---|---|---|---|---|
| `/` | `320×568`, `390×844`, `430×932`, `768×1024`, `1366×768`, `1440×900`, `1920×1080`, `2560×1080`, `844×390` | `scrollWidth <= innerWidth`, `0` errores JS, snapshots | **PASS** | `responsive-matrix.spec.ts`, `visual-baseline.spec.ts` |
| `/misXV/darinka-raquel` | Las 9 resoluciones | `scrollWidth <= innerWidth`, Embla, AOS, snapshots | **PASS** | `responsive-matrix.spec.ts`, `visual-baseline.spec.ts` |
| `/misXV/aimee-sabbagh/[code]` | Las 9 resoluciones | `scrollWidth <= innerWidth`, snapshots | **PASS** | `responsive-matrix.spec.ts`, `visual-baseline.spec.ts` |
| `/gestor-invitaciones/login` | Las 9 resoluciones | `scrollWidth <= innerWidth`, formulario utilizable, snapshots | **PASS** | `responsive-matrix.spec.ts`, `visual-baseline.spec.ts` |

---

## 4. Matriz de cobertura (Universo histórico `vitest.config.ts`)

| Módulo | Cobertura inicial (Lote 5) | Cobertura final (Fase 03) | Escenarios faltantes | Prioridad |
|---|---|---|---|---|
| `All files` *(configurado)* | `78.85%` Stmts / `66.21%` Branch | **`82.76%` Stmts / `69.06%` Branch** | `useItinerario.ts`, `useSobre.ts`, ramas de error en `UserContext` | Media |
| `src/hooks/useAdminGuests.ts` | `0%` | **`89.36%` Stmts (`93.18%` Lines)** | Rama 401 explícita en hook | Baja |
| `src/hooks/useBackgroundMusic.ts` | `57.14%` | **`73.01%` Stmts** | Listeners globales `click`/`touchstart` | Baja |
| `src/hooks/useConfirmacion.ts` | `90.08%` | `90.08%` Stmts | Ramas residuales de fallback | Baja |
| `src/lib/auth/session.ts` | `87.39%` | `87.39%` Stmts | Errores `QuotaExceededError` adicionales | Baja |
| `src/hooks/useItinerario.ts` / `useSobre.ts` | `0%` | `0%` | Evaluar uso real / código huérfano en Fase 04 | Media |
