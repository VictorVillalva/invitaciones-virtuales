# FASE 07.4.1 — Corrección de Espacio Blanco Lateral al Abrir Select en la Landing

**Fecha:** 2026-12-03  
**Proyecto:** Invitaciones Virtuales (`c:\Users\victo\Documents\proyectos-vv\invitaciones-virtuales`)  
**Skills utilizadas:** `webapp-testing`, `break-ui`  
**Decisión técnica:** **GO — Defecto corregido, validado y sin regresiones**

---

## 1. Descripción del defecto

Al abrir el selector de cantidad de adultos (`SelectConfirmation-Invitation`) dentro de la tarjeta de confirmación RSVP del Hero (y de Beneficios) en la landing (`/`), aparecía una franja vertical blanca en el extremo derecho de toda la página (`Header`, `Hero`, resto de secciones) en navegadores de escritorio con scrollbar clásica en Windows; al cerrar el selector, la franja desaparecía.

---

## 2. Diagnóstico y causa raíz confirmada

### Cadena causal observada
1. `SelectConfirmation-Invitation` (`src/components/components-invitations/Confirmacion/SelectConfirmation-Invitation.tsx`) utiliza `@radix-ui/react-select` (`src/components/ui/select.tsx`), el cual emplea `react-remove-scroll` para bloquear el scroll mientras el menú está abierto (`data-scroll-locked="1"` en `<body>`).
2. `src/styles/landing-redesign.css` define `html, body { overflow-x: clip; }`, manteniendo la scrollbar vertical del documento sobre el viewport raíz (`<html>`).
3. En Chromium visible en Windows (`scrollbarWidth: 15px`), cuando `react-remove-scroll` aplica `overflow: hidden !important` a `<body>`, **`<html>` conserva su scrollbar de `15px`** (`document.documentElement.clientWidth` permanece en `1425px`).
4. Aun así, `react-remove-scroll` lee `window.innerWidth - documentElement.clientWidth = 15px` (`--removed-body-scroll-bar-size: 15px`) y aplica **`margin-right: 15px !important`** sobre `<body>`.
5. Al conservarse la scrollbar de `<html>` (`1425px`) y sumarse `margin-right: 15px` en `<body>`, el ancho de `<body>`, `Header` y `HeroSection` se contraía de **`1425px` a `1410px`**, exponiendo una franja vertical blanca de **`15px`** en el extremo derecho (`1410px`–`1425px`).

---

## 3. Evidencia comparativa antes y después (`1440×900`, Chromium visible con scrollbar clásica de `15px`)

| Medición | Antes — Cerrado | Antes — Select abierto (defecto) | Después — Select abierto (corregido) | Después — Cerrado |
|---|---|---|---|---|
| `window.innerWidth` / `clientWidth` | `1440` / `1425` | `1440` / `1425` | `1440` / `1425` | `1440` / `1425` |
| `body` `margin-right` | `0px` | **`15px`** | **`0px`** | `0px` |
| `data-scroll-locked` | `null` | `"1"` | `"1"` | `null` |
| `body` / `Hero` / `Header` width | `1425px` | **`1410px` (`-15px`)** | **`1425px` (`0px` delta)** | `1425px` |
| `scrollY` | `376` | `376` | `377` (`0` salto) | `377` |

Capturas guardadas en `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\evidencias-fase07-4-1\`:
- `before-closed.png`, `before-open.png`, `diag-before.json`
- `after-closed.png`, `after-open.png`, `diag-after.json`
- `matrix-report.json`

---

## 4. Solución aplicada y archivos modificados

- **`src/styles/rabe-immersive.css`:** Se añadió una regla CSS **estrictamente acotada a la landing** mediante `:has(> main.landing-atelier)`:
  ```css
  body:has(> main.landing-atelier)[data-scroll-locked] {
    margin-right: 0 !important;
  }
  ```
  Con esto se elimina la compensación duplicada de `margin-right` en `<body>` mientras `<html>` mantiene su scrollbar clásica, conservando intactos `data-scroll-locked`, el bloqueo JS de `react-remove-scroll`, el foco, la navegación por teclado y sin afectar invitaciones históricas ni panel administrativo.
- **`tests/e2e/landing-functional.spec.ts`:** Se añadió la prueba automatizada `Fase 07.4.1 — abrir Select RSVP del Hero no genera franja blanca lateral ni altera geometría`, verificando apertura normal, geometría de `Header` y `Hero`, `marginRight: "0px"`, `scrollWidth <= clientWidth + 1`, selección de `"No podremos asistir"` y restauración tras cerrar.

---

## 5. Validación responsive, accesibilidad, casos adicionales y pruebas

- **8 viewports en Chromium visible (`320×568`, `390×844`, `768×1024`, `1366×768`, `1440×900`, `1920×1080`, `2560×1080`, `3440×1440`):** `0` desbordamientos horizontales, `0px` delta en `body`/`Hero`/`Header`, `marginRightOpen: "0px"`, restauración completa al cerrar.
- **Casos adicionales:** `XV Años`, `Boda`, `Bautizo`, `Graduación`, selector RSVP de `Beneficios` (`"No podremos asistir"`), clic fuera y `Escape` → `0px` delta en todos.
- **Accesibilidad por teclado:** Apertura con `Enter`, navegación con `ArrowDown`, selección con `Enter`, retorno de foco confirmado al `combobox` (`focusReturned: true`).
- **WebKit (`1440×900` y `landing-functional.spec.ts`):** `2/2 PASS`, `0px` delta.
- **Pruebas y build:**
  - `npm run typecheck`: **PASS** (`0` errores)
  - `npm run lint`: **PASS** (`0` errores, `1` warning preexistente en `datatable.tsx:55`)
  - `npx vitest run tests/components/LandingPage.test.tsx`: **PASS** (`4/4`)
  - `npm run build`: **PASS** (`○ /` estática)
  - `landing-functional.spec.ts` (Chromium + WebKit): **PASS** (`2/2` en Chromium, `2/2` en WebKit)
  - `validate-audio-07-4.mjs` (Chromium + WebKit): **PASS** (reproducción musical de Fase 07.4 intacta)

---

## 6. Limitaciones y decisión técnica

- En Chromium headless estándar las scrollbars son superpuestas (`scrollbarWidth: 0`), por lo que la reproducción del defecto se realizó en **Chromium visible en Windows** (`scrollbarWidth: 15px`). Firefox permanece excluido expresamente.
- **Decisión técnica:** **GO** — Defecto resuelto de forma localizada y accesible, sin cambios en invitaciones históricas, administración, backend ni snapshots.
