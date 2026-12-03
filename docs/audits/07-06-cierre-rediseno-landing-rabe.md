# FASE 07.3 — Consolidación y Cierre del Rediseño Aprobado de Invitaciones Virtuales

**Fecha:** 2026-12-03  
**Proyecto:** Invitaciones Virtuales (`c:\Users\victo\Documents\proyectos-vv\invitaciones-virtuales`)  
**Rama / Commit base:** `audit...origin/audit` (`cf257c7`)  
**Skill principal utilizada:** `webapp-testing`  
**Runtime verificado:** `Node.js v24.18.0 | npm 11.16.0` (`npm run check:runtime` PASS)  
**Decisión técnica:** **GO — Fase 07 cerrada; línea base visual de `/` consolidada**

---

## 1. Aprobación del diseño y alcance de la fase

El propietario revisó y aprobó el rediseño integral **Rabe** integrado en la Fase 07.2 (`docs/audits/07-05-rediseno-integral-landing-rabe.md`), estableciendo la nueva landing (`/`) como la dirección visual definitiva para las siguientes fases.

Durante esta fase de consolidación:
- Se conservaron íntegramente la composición, paleta Rabe, tipografía, componentes, animaciones, interacciones y reglas comerciales de `/`.
- A solicitud expresa del propietario tras su edición en `src/components/components-landing-page/hero-interactive-showcase.tsx`, se mantuvo la eliminación del botón `"Pausar movimiento"`, limpiando los 5 imports/estado sin uso y actualizando `tests/components/LandingPage.test.tsx`.
- Se actualizaron de forma dirigida exclusivamente los **4 snapshots activos de la landing** en `tests/e2e/baseline-screenshots/`, sin modificar las 24 referencias activas no-landing ni las copias históricas.
- **No se ejecutó Firefox** (expresamente excluido) y **no se realizaron commits, pushes ni despliegues**.

---

## 2. Respaldo y archivado de referencias visuales anteriores

Antes de actualizar los snapshots, se registraron los hashes SHA-256 completos de los **56 archivos** presentes en `tests/e2e/baseline-screenshots/` (`hashes-56-pre-07-3.json`) y se archivó una copia histórica recuperable de las 4 referencias de la landing en:

`C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\backup-snapshots-landing-pre-07-3\`

### Detalle técnico de nombres en Playwright (`landing__*` vs `landing-*.png`)
En `tests/e2e/visual-baseline.spec.ts`, cada aserción invoca `toHaveScreenshot(`${view.slug}__${vp.name}.png`)`. Playwright sanitiza el doble guion bajo (`__`) a un guion simple (`-`) al resolver la ruta en `snapshotPathTemplate: "{testDir}/baseline-screenshots/{arg}{ext}"`. Por ello:
- Los **4 archivos activos** que Playwright lee y regenera en disco son `landing-{mobile-390x844,tablet-768x1024,desktop-1440x900,ultrawide-2560x1080}.png`.
- Los **4 archivos históricos** `landing__*.png` + los **24 archivos originales** no-landing + las **24 referencias activas** no-landing = **52/56 archivos** en `tests/e2e/baseline-screenshots/` permanecieron **100% intactos** (`UNCHANGED: 52/56`).

### Hashes SHA-256 anteriores y nuevos (4 snapshots actualizados)

| Archivo actualizado (`tests/e2e/baseline-screenshots/`) | Tamaño anterior / nuevo | SHA-256 anterior (archivado) | SHA-256 nuevo (activo) |
|---|---|---|---|
| `landing-mobile-390x844.png` | `79 326 B` -> `207 105 B` | `0a3c4fc19909646d1de64b4465d65a5048274ce5d2f1df7a08eef1a828f60d09` | `d1617b8cfe4974f700655ce28ba25f1396b8bfd402ce1089e73fba66715184c6e` |
| `landing-tablet-768x1024.png` | `366 302 B` -> `466 368 B` | `7221fc3634e120cf728f4afdaf1f409f5c7a1c4cf3bedaf235713249cfb8bdd0` | `31eb12adb72f012b35e4910898e47ea969ec7d5cb313f6b8a09d031dbceb9737` |
| `landing-desktop-1440x900.png` | `318 215 B` -> `668 243 B` | `6ddc24543a75a32b5c2f75dacac4519a5725b54566ce4a6b02d5be98e1f5c963` | `0b483719bf45a9b76c334e018040470b495f343401c18e79e30fc00d884b8d86` |
| `landing-ultrawide-2560x1080.png` | `473 325 B` -> `1 152 369 B` | `c1518db633aa37c314015f4b71298fb7028a14f6ca4644ffca9a155dc552fd9a` | `70def48ea6f7181f876a6671aa8a5d5de1e89a4737b616dc5efa9b99d8bee5b9` |

---

## 3. Estabilidad visual en componentes dinámicos

Para garantizar capturas deterministas sin desactivar animaciones en el código comercial ni relajar tolerancias (`maxDiffPixelRatio: 0.01`):
- `tests/e2e/visual-baseline.spec.ts` congela el reloj (`page.clock.install({ time: new Date("2026-06-01T12:00:00Z") })`) para estabilizar `HeroCountdownAdapter`, ejecuta con `animations: "disabled"` y espera `document.fonts.ready`.
- Se añadió para `view.slug === "landing"` la espera `waitForLoadState("networkidle")` junto con una espera acotada (`1500 ms`) de carga y decodificación de imágenes `eager` (como el logotipo Rabe en el header), evitando falsos diffs con el logotipo en blanco sin alterar el comportamiento `waitForLoadState("load")` de las vistas no-landing.
- La segunda ejecución dirigida de los 4 casos (`VERIFY_EXIT:0` en `2.8 s`) y la ejecución posterior dentro de la suite completa (`50/50 PASS`) confirmaron estabilidad visual total.

---

## 4. Cobertura visual existente y recomendaciones para Fase 08

| Superficie / Sección | Protección en `visual-baseline.spec.ts` | Evidencia complementaria Fase 07.2 | Recomendación Fase 08 |
|---|---|---|---|
| **Header + Hero + Showcase inicial** | **Cubierto** en 4 viewports (`390×844`, `768×1024`, `1440×900`, `2560×1080`, `fullPage: false`) | `section-hero.png`, `fullpage-*.png` | Mantener |
| **Beneficios (Bento Grid)** | Sin snapshot dedicado (debajo del pliegue) | `section-beneficios.png`, `interactive-beneficios-active.png` | Añadir 1 snapshot por sección en desktop si se requiere regresión below-the-fold |
| **Proceso de contratación** | Sin snapshot dedicado (debajo del pliegue) | `section-proceso.png`, `interactive-proceso-step3.png` | Cubierto funcionalmente en Vitest/Playwright; opcional en Fase 08 |
| **Paquetes (`Core`, `Rise`, `Nova`)** | Sin snapshot dedicado (debajo del pliegue) | `section-paquetes.png` | Recomendado 1 snapshot comparativo de sección si se activan demos futuras |
| **CTA final y Footer** | Sin snapshot dedicado (debajo del pliegue) | `section-cta.png`, `section-footer.png` | Opcional en Fase 08 |
| **Menú móvil y estados interactivos** | No cubiertos por `visual-baseline.spec.ts` | `mobile-menu-open-390x844.png`, `interactive-hero-boda.png` | Cubiertos funcionalmente en `landing-functional.spec.ts` y `LandingPage.test.tsx` |

Las evidencias de página completa (`fullpage-{390x844,768x1024,1440x900,2560x1080,3440x1440}.png`) y la grabación `demo-landing-integral-rabe-1440x900.webm` se conservan en `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\evidencias-fase07-2\` como referencia del diseño aprobado.

---

## 5. Resultados de validación final

| Validación / Comando | Resultado | Código de salida | Detalle |
|---|---|---|---|
| `npm run check:runtime` | **PASS** | `0` | `Node.js v24.18.0 \| npm 11.16.0` |
| `npx next typegen` + `npm run typecheck` | **PASS** | `0` | `0` errores TypeScript estricto |
| `npm run lint` | **PASS** | `0` | `0` errores, `1` warning histórico administrativo (`datatable.tsx:55`) |
| `npm run test:coverage` (Vitest) | **PASS** | `0` | `23/23` archivos, **`149/149` pruebas**, Statements `82.76%` |
| `npx vitest run tests/components/LandingPage.test.tsx` | **PASS** | `0` | `4/4` pruebas dirigidas de la landing |
| `npm run test:known-issues` | **Esperado** | `1` | `2/2` diagnósticos PASS; `1` defecto histórico documentado (`DIAG-003`) |
| `npm run build` | **PASS** | `0` | Ruta `○ /` prerenderizada estáticamente |
| Actualización dirigida + 2ª verificación (`update-landing-snapshots.mjs`) | **PASS** | `0` | `UPDATE_EXIT:0` + `VERIFY_EXIT:0` (`4/4` en `2.8 s`) |
| Suite Chromium completa (`PW_PORT=3106 npm run test:e2e:clean`) | **PASS** | `0` | **`50/50 PASS`** (`22/22` funcionales + `4/4` landing + `24/24` no-landing) |
| Suite WebKit (`PW_PORT=3107 npm run test:e2e:webkit`) | **PASS s/regresión** | `1` | **`20/22 PASS`** (solo persisten `WEBKIT-001` y `admin.spec.ts:18` históricos) |
| Verificación de animaciones, aislamiento y 10 viewports (`validate-fase07-2.mjs`) | **PASS** | `0` | `14` animaciones WAAPI (`6` running), delta `transform` real, `prefers-reduced-motion: reduce` -> `0`, `0/10` overflows Chromium, `0/2` overflows WebKit, `0/65` peticiones externas/API |
| Verificación SHA-256 de 56 baselines | **PASS** | `0` | **`52/56` intactos**; **`4/56`** snapshots de landing actualizados |

---

## 6. Verificación de animaciones e interacciones

- **Animaciones reales (`validate-fase07-2.mjs` en Chromium `1440×900`):** `14` animaciones registradas en `document.getAnimations()`, `6` en estado `running`, desplazamiento verificado en `.rabe-float-main` (`matrix(1, 0, 0, 1, 0, -7.4598)` -> `matrix(1, 0, 0, 1, 0, -9.68871)`).
- **Movimiento reducido (`prefers-reduced-motion: reduce`):** `runningAnimations: 0`, `floatAnimationName: "none"`.
- **Interacciones y aislamiento:** Selector de celebración (`Boda`), sobre digital, música simulada, confirmación RSVP local en Hero y Beneficios (`26 pases (ejemplo)`), cambio de estilo (`Botánico` -> `Gala`), copia simulada (`"Copiado (ejemplo)"`), avance de Proceso (`Paso 02 de 04` y `Paso 03 de 04`), botones `"Ver Invitación"` deshabilitados (`3/3`), etiquetas `"Próximamente"` (`3/3`), WhatsApp seguro y ausencia de Facebook/Instagram; `0` solicitudes a `/api/*`, Spotify, RSVP BFF, S3 ni terceros (`65/65` recursos locales).

---

## 7. Hallazgos pendientes, limitaciones y estado de Git

### Hallazgos pendientes (fuera de alcance de Fase 07)
- `DIAG-003`: Validación de autenticidad de cookie `token` en middleware administrativo.
- `WEBKIT-001` y 2 aserciones RSC/cookie de `admin.spec.ts` en WebKit.
- `FUNC-006`: `useItinerario` / `Itinerario-Invitation` pospuesto (invitaciones históricas).
- Cobertura visual automatizada below-the-fold (`Beneficios`, `Proceso`, `Paquetes`, `CTA`, `Footer`) recomendada como opcional para Fase 08.

### Limitaciones del entorno
- El puerto `3000` presentó bloqueo `EACCES` / reserva en Windows durante las pruebas locales, por lo que las suites E2E se ejecutaron de forma limpia usando puertos alternativos (`3105`, `3106`, `3107`, `3114`) mediante `PW_PORT`.
- `npm audit` no se repitió por entorno offline (sin cambios en `package.json` ni `package-lock.json` en Fase 07).
- **Firefox** permanece excluido expresamente.

### Archivos modificados en Fase 07.3
- `src/components/components-landing-page/hero-interactive-showcase.tsx` (limpieza de imports y estado sin uso tras la edición aprobada del usuario).
- `tests/components/LandingPage.test.tsx` (ajuste de aserción acorde a la eliminación del botón de pausa).
- `tests/e2e/visual-baseline.spec.ts` (espera `networkidle` + decodificación acotada de imágenes para `landing`).
- `tests/e2e/baseline-screenshots/landing-{mobile-390x844,tablet-768x1024,desktop-1440x900,ultrawide-2560x1080}.png` (4 referencias visuales actualizadas).
- `docs/audits/07-06-cierre-rediseno-landing-rabe.md`, `docs/audits/registro-hallazgos.md` y `docs/audits/04-06-roadmap-optimizado-landing-page.md`.

### Estado de Git
- Rama `audit...origin/audit` (`cf257c7`), cambios locales conservados sin commits, pushes ni despliegues.

---

## 8. Decisión técnica

**GO** — La **Fase 07** queda formalmente cerrada con la línea base visual y funcional consolidada (`50/50` Chromium, `149/149` Vitest, `0` errores TS/ESLint, build estático de `/` verde), lista para iniciar **Fase 08 (Rendimiento y SEO)** cuando el propietario lo autorice.
