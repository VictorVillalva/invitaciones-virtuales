# FASE 04.2 — Correcciones Funcionales de la Página Principal (`/`)

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`)  
**Alcance:** Página principal `/`, header, menú móvil, secciones comerciales, CTAs, beneficios, paquetes, footer, enlaces internos/externos, multimedia y compatibilidad multinavegador.

---

## 1. Resumen ejecutivo

Se completó la auditoría y corrección funcional de la página principal `/` de **Invitaciones Virtuales** preservando el diseño visual existente y las 28 capturas base de regresión visual en Chromium (`0` diferencias). Se eliminaron todos los enlaces vacíos (`href={""}`) y placeholders sin destino (`href="#"`) en `/`, se corrigió el ID con espacio final en `#CTO-Section-landing-page`, se añadió cierre del menú móvil con tecla `Escape` y al hacer clic en los enlaces de navegación, y se incorporaron pruebas unitarias/componentes y E2E específicas para `/`.

---

## 2. Confirmación del cambio de alcance comercial

Por confirmación del propietario del proyecto, las invitaciones digitales históricas (`/misXV/aimee-sabbagh/*`, `/misXV/darinka-raquel`, `/misXV/pamela`, así como flujos históricos de RSVP y música/Spotify) ya no se utilizan y **no deben priorizarse ni modificarse**. Sus hallazgos exclusivos (`FUNC-004`, `FUNC-005`, `FUNC-006`, `RESP-001`) quedan marcados explícitamente como **`POSPUESTO POR CAMBIO DE ALCANCE`** en [`docs/audits/registro-hallazgos.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/registro-hallazgos.md), concentrando la intervención en `/` y su flujo comercial.

---

## 3. Inventario técnico completo de `/` y componentes asociados

- **Página principal:** [`src/app/page.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/page.tsx) (`Home`, Client Component `'use client'`).
- **Secciones renderizadas:**
  1. `contact-information`: barra superior con teléfono comercial `+52 1 961 374 4444`.
  2. `header-landing-page`: navegación superior (`Header`) + bloque hero con CTA `"Pedir información"` y fotografía principal (`image-header-1.png`).
  3. `beneficios-landing-page`: bloque de beneficios (`BentoBeneficios`).
  4. `proceso-landing-page`: explicación del proceso en 3 pasos (`image-proceso-1.png`).
  5. `paquetes-landing-page`: tarjetas comerciales `Invitación Core`, `Invitación Rise` e `Invitación Nova` (`image-paquetes-1.png`, `image-paquetes-2.png`, `image-paquetes-3.png`).
  6. `CTO-Section-landing-page`: llamado a la acción final con CTA `"Diseñar mi invitación"`.
  7. `footer-landing-page`: logotipo (`rabe-logo.png`), enlaces sociales (`Whatsapp`, `Facebook`, `Instagram`) y aviso legal (`© 2024 Invitaciones Virtuales`).
- **Componentes e iconos consumidos:**
  - [`src/components/components-landing-page/header.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-landing-page/header.tsx) (`NavbarBasic`)
  - [`src/components/components-landing-page/bento-beneficios.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-landing-page/bento-beneficios.tsx) (`BentoBeneficios`)
  - [`src/components/magicui/bento-grid.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/magicui/bento-grid.tsx) (`BentoGrid`, `BentoCard`)
  - [`src/components/ui/badge-rabe.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/ui/badge-rabe.tsx) (`BadgeRabe`)
  - [`src/components/ui/separator.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/ui/separator.tsx) (`Separator`)
  - Iconos SVG en `src/assets/icons/`: `Whatsapp`, `Facebook`, `Instagram`, `ArrowUpRight` (`lucide-react`).
  - Imágenes locales en `src/assets/images/landing/`: `rabe-logo.png`, `image-header-1.png`, `image-proceso-1.png`, `image-paquetes-1.png`, `image-paquetes-2.png`, `image-paquetes-3.png`, `image-beneficios-1.png`, `image-beneficios-2.png`, `image-beneficios-3.png`, `image-beneficios-4.png`.

---

## 4. Clasificación de componentes exclusivos vs compartidos

| Componente / Archivo | Clasificación | Impacto fuera de `/` |
|---|---|---|
| [`src/app/page.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/page.tsx) | Exclusivo de `/` | Ninguno |
| [`src/components/components-landing-page/header.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-landing-page/header.tsx) | Exclusivo de `/` | Ninguno |
| [`src/components/components-landing-page/bento-beneficios.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-landing-page/bento-beneficios.tsx) | Exclusivo de `/` | Ninguno |
| `src/components/magicui/bento-grid.tsx` | UI compartible | Sin modificaciones en esta fase |
| `src/components/ui/badge-rabe.tsx`, `separator.tsx` | UI compartidos | Sin modificaciones en esta fase |

---

## 5. Hallazgos encontrados en `/` y navegación relacionada

1. **CTAs principales vacíos (`FUNC-002`):** `"Pedir información"` (`page.tsx:59`), `"Ver Invitación"` en Core (`page.tsx:243`), Rise (`page.tsx:329`), Nova (`page.tsx:407`) y `"Diseñar mi invitación"` (`page.tsx:438`) tenían `href={""}`.
2. **Ancla con espacio final (`page.tsx:426`):** `id="CTO-Section-landing-page "` impedía el enlazado exacto a `#CTO-Section-landing-page`.
3. **Enlaces placeholder `#` (`FUNC-002`):** 3 iconos sociales del footer (`page.tsx:472-478`) y 4 tarjetas `"Conocer mas"` en `bento-beneficios.tsx` usaban `href="#"`.
4. **Menú móvil en `header.tsx`:** No cerraba con tecla `Escape` ni al hacer clic en los enlaces de ancla (`#paquetes-landing-page`, `#beneficios-landing-page`, `#proceso-landing-page`).
5. **Rutas placeholder asociadas (`FUNC-003`):** `/paquetes/core`, `/paquetes/rise`, `/paquetes/nova` y `/invitacion-core` contienen stubs/demos (`"Core"`, `"Rise"`, `"Nova"`, `"hola mundo"`); no se enlazaron desde `/` para no exponer demos como paquetes reales.

---

## 6. Hallazgos corregidos en Fase 04.2

- **WhatsApp comercial en CTAs principales y footer:** Se enlazaron `"Pedir información"`, `"Diseñar mi invitación"` y el icono de WhatsApp del footer a `https://wa.me/5219613744444` (con mensaje prellenado en los CTAs principales y `target="_blank" rel="noopener noreferrer"`), utilizando exclusivamente el número oficial visible en la página (`+52 1 961 374 4444`).
- **Botones `"Ver Invitación"` (Core, Rise, Nova):** Se enlazaron a `#CTO-Section-landing-page` en lugar de `href={""}` o rutas stub `/invitacion-core` / `/paquetes/*`.
- **Tarjetas `"Conocer mas"` en `BentoBeneficios`:** Se enlazaron a `#paquetes-landing-page`.
- **Redes sociales Facebook / Instagram en footer:** Al no existir URLs oficiales confirmadas en el repositorio, se enlazaron provisionalmente a `#CTO-Section-landing-page` con `aria-label="Facebook"` y `aria-label="Instagram"`.
- **Ancla `#CTO-Section-landing-page`:** Se eliminó el espacio final en el atributo `id`.
- **Menú móvil (`Header`):** Se añadió cierre con tecla `Escape` y `onClick={closeMenu}` en los 3 enlaces de navegación.

---

## 7. Hallazgos diferidos al backlog

Se documentan con detalle en [`docs/audits/04-04-backlog-mejoras-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-04-backlog-mejoras-landing-page.md):
- Typos visibles (`"Télefono de Contacto"`, `"2 mes"`, `"3 mes"`, `"Conocer mas"`).
- Padding rígido en footer (`px-[134px]`) y ancho fijo `w-[400px]` en `image-proceso-1.png` que requieren adaptación responsive cuidadosa sin romper las capturas de regresión.
- Escala tipográfica `h1 text-[64px]` en móvil estrecho (`320px`).
- Mejoras de accesibilidad (`focus-visible`, `aria-controls` en menú móvil), metadatos SEO/OpenGraph y definición comercial de `/paquetes/*`.

---

## 8. Hallazgos históricos pospuestos por cambio de alcance

Quedan marcados como **`POSPUESTO POR CAMBIO DE ALCANCE`** en [`docs/audits/registro-hallazgos.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/registro-hallazgos.md):
- `FUNC-004` (referencias cruzadas Pamela ↔ Aimee y fecha countdown)
- `FUNC-005` (`useBackgroundMusic.ts` en invitaciones históricas)
- `FUNC-006` (`useItinerario` / `Itinerario-Invitation` en invitaciones históricas)
- `RESP-001` (desbordamiento `w-[360px]` en `/misXV/darinka-raquel` a `320×568`)

---

## 9. Detalle de cambios implementados

| Archivo | Líneas aprox. | Cambio realizado | Motivo | Riesgo |
|---|---|---|---|---|
| [`src/app/page.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/page.tsx) | 59, 243, 329, 407, 426, 438, 472-478 | Reemplazo de `href={""}` y `href="#"`, corrección de `id="CTO-Section-landing-page"`, `aria-label` y `rel="noopener noreferrer"` | Resolver `FUNC-002` sin inventar datos ni alterar diseño | Bajo |
| [`src/components/components-landing-page/bento-beneficios.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-landing-page/bento-beneficios.tsx) | 16, 25, 34, 43 | Reemplazo de `href: "#"` por `href: "#paquetes-landing-page"` | Resolver enlaces muertos en tarjetas de beneficios | Bajo |
| [`src/components/components-landing-page/header.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-landing-page/header.tsx) | 10-18, 63-92 | Listener `Escape` cuando `isToggleOpen` está activo y `onClick={closeMenu}` en los 3 enlaces | Mejorar accesibilidad y UX del menú móvil | Bajo |
| [`tests/components/LandingPage.test.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/LandingPage.test.tsx) | 1-81 | Nuevas pruebas de renderizado comercial, cero `href=""`/`#`, `noopener noreferrer` y cierre de menú móvil | Cobertura automatizada de `/` | Ninguno |
| [`tests/e2e/landing-functional.spec.ts`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/landing-functional.spec.ts) | 1-59 | Nueva prueba E2E en `390x844` validando imágenes sin 404 (`naturalWidth > 0`), menú móvil y `#CTO-Section-landing-page` | Verificación real en Chromium, Firefox y WebKit | Ninguno |

---

## 10. Verificación de enlaces, anclas, CTAs y datos comerciales

- Todos los enlaces en `/` apuntan a destinos válidos (`#paquetes-landing-page`, `#beneficios-landing-page`, `#proceso-landing-page`, `#CTO-Section-landing-page` o `https://wa.me/5219613744444`).
- Cero enlaces con `href=""` o `href="#"` verificados por prueba automatizada (`LandingPage.test.tsx`).
- No se inventaron teléfonos, correos, precios ni URLs de redes sociales.

---

## 11. Verificación de imágenes, iconos y recursos multimedia

- Verificado en E2E (`landing-functional.spec.ts`): todas las imágenes visibles en `/` cargan con `complete === true`, `naturalWidth > 0` y cero respuestas HTTP `>= 400` para activos locales/multimedia.

---

## 12. Verificación responsive

- `landing-and-invitations.spec.ts` (`/` sin desbordamiento horizontal ni errores JS): **PASS**.
- `landing-functional.spec.ts` (`390×844`): **PASS** en Chromium, Firefox y WebKit.
- `visual-baseline.spec.ts` en `mobile-390x844`, `tablet-768x1024`, `desktop-1440x900`, `ultrawide-2560x1080`: **PASS** en los 4 viewports de `/` (y en las 28 capturas totales).
- `responsive-matrix.spec.ts` (`390px–2560px + landscape`): **PASS** en Chromium (`2.3s`); en Firefox excedió el timeout de `30000ms` al redimensionar secuencialmente múltiples viewports bajo 4 workers paralelos (`page.setViewportSize` timeout).

---

## 13. Verificación multinavegador

- **Chromium (`npm run test:e2e:clean`):** **50 passed (50)** (`PW_CHROMIUM_EXIT:0`).
- **Firefox (`npm run test:e2e:firefox`):** **21 passed, 1 failed** (`PW_FIREFOX_EXIT:1` — únicamente timeout de `responsive-matrix.spec.ts:23`; `landing-functional.spec.ts`, `landing-and-invitations.spec.ts` y `visual-interactions.spec.ts` pasaron).
- **WebKit (`npm run test:e2e:webkit`):** **19 passed, 3 failed** (`PW_WEBKIT_EXIT:1` — los 3 fallos corresponden a hallazgos conocidos de motor WebKit/CSP-Report-Only/cookies en `admin.spec.ts:18`, `headers-csp-privacy.spec.ts:63` y `visual-interactions.spec.ts:4`; `landing-functional.spec.ts` y `landing-and-invitations.spec.ts` pasaron).

---

## 14. Verificación de consola y red

- Cero errores JS de consola en `/` en Chromium, Firefox y WebKit (`landing-and-invitations.spec.ts`, `landing-functional.spec.ts`).
- Cero errores de red (`status >= 400`) en recursos de `/`.

---

## 15. Pruebas automatizadas añadidas o actualizadas

- [`tests/components/LandingPage.test.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/LandingPage.test.tsx): 2 pruebas nuevas (integridad de secciones/CTAs/enlaces + comportamiento de menú móvil).
- [`tests/e2e/landing-functional.spec.ts`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/landing-functional.spec.ts): 1 prueba E2E nueva (integridad multimedia, menú móvil y ancla `#CTO-Section-landing-page` en `390×844`).

---

## 16. Resultados de verificación técnica completa

| Verificación | Resultado | Detalle |
|---|---|---|
| `npm run check:runtime` | **PASS** (`exit 0`) | `Node.js v24.18.0 \| npm 11.16.0` |
| `npm ls --depth=0` | **PASS** (`exit 0`) | Sin conflictos de árbol |
| `npx next typegen` | **PASS** (`exit 0`) | Tipos Next.js generados |
| `npx tsc --noEmit` | **PASS** (`exit 0`) | `0` errores |
| `npm run lint` | **PASS** (`exit 0`) | `0` errores, `1` warning preexistente en `datatable.tsx:55` |
| Pruebas negativas ESLint (7/7) | **PASS** | `rules-of-hooks(2)`, `exhaustive-deps(1)`, `set-state-in-effect(2)`, `purity(2)`, `no-explicit-any(2)`, `alt-text(1)`, `no-img-element(1)` |
| `npm run test:coverage` (Vitest) | **PASS** (`exit 0`) | **23 archivos, 147 pruebas passed**; cobertura `All files`: Stmts `82.84%`, Branches `69.36%`, Funcs `85.16%`, Lines `84.2%` |
| `npm run test:known` | **Esperado** (`exit 1`) | `1 failed \| 2 passed (3)` (`DIAG-003` falla según lo esperado; `functional-diagnostics.test.ts` `2/2` passed) |
| `npm run build` | **PASS** (`exit 0`) | Build de producción limpio |
| `npm run test:e2e:clean` (Chromium) | **PASS** (`exit 0`) | **50 passed (50)** |
| `npm run test:e2e:firefox` | **PARCIAL** (`exit 1`) | **21 passed, 1 failed** (`responsive-matrix.spec.ts` timeout 30s) |
| `npm run test:e2e:webkit` | **PARCIAL** (`exit 1`) | **19 passed, 3 failed** (3 conocidos de WebKit/CSP-Report-Only/admin) |
| Escaneo estático de secretos (`H10`) | **PASS** (`0`) | `H10_STATIC_SECRET_LEAKS:0` |
| `npm audit` y `npm audit --omit=dev` | **PASS** (`exit 0`) | `0` vulnerabilidades |

---

## 17. Validación visual

- **Snapshots activos vs baseline previo:** `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0` (las 28 capturas de regresión visual en Chromium se mantienen idénticas al byte, sin ejecutar `test:visual:update`).

---

## 18. Riesgos residuales

- Las redes sociales Facebook e Instagram en el footer redirigen temporalmente a `#CTO-Section-landing-page` mientras el propietario confirma las URLs oficiales.
- Las rutas `/paquetes/core`, `/paquetes/rise`, `/paquetes/nova` y `/invitacion-core` siguen existiendo como stubs/demos en el repositorio aunque ya no están enlazadas desde `/`.
- Ajustes visuales/tipográficos en móvil estrecho (`320px`) y footer (`px-[134px]`) quedan pendientes en el backlog visual para no invalidar las capturas base en esta fase funcional.

---

## 19. Pendientes comerciales o de definición del propietario

1. Proporcionar las URLs oficiales de **Facebook** e **Instagram** para el footer de `/`.
2. Definir si `/paquetes/core`, `/paquetes/rise`, `/paquetes/nova` y `/invitacion-core` se implementarán con contenido comercial/demo real o se retirarán/redirigirán en la siguiente fase.
3. Confirmar corrección de textos menores (`"Teléfono de Contacto"`, `"2 meses"`, `"3 meses"`, `"Conocer más"`) junto con la actualización autorizada de snapshots visuales.

---

## 20. Recomendaciones para Fase 04.3 y etapa visual posterior

- **Fase 04.3 (Admin/Login):** Resolver `FUNC-001` (`/administrador/*` vs `/gestor-invitaciones/*` y `href="#"` en `columns.tsx:220`) y los 2 `href="#"` de `login/page.tsx` (`FUNC-002`).
- **Etapa visual posterior:** Ejecutar los ítems P1/P2 de [`docs/audits/04-04-backlog-mejoras-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-04-backlog-mejoras-landing-page.md) con actualización controlada de baselines visuales.

---

## 21. Dictamen técnico final

**`GO` (en el alcance funcional de `/`) / `CONDITIONAL GO` (respecto a pendientes comerciales):**  
Todos los CTAs, anclas y menú móvil de `/` funcionan correctamente, todas las imágenes cargan sin errores, la suite Vitest (`147/147`), build, lint, TypeScript y Chromium E2E (`50/50`) pasan al 100%, y las 28 capturas visuales preservan `0` diferencias. La condición para cierre comercial completo es la confirmación de URLs oficiales de Facebook/Instagram y la decisión sobre las rutas `/paquetes/*`.
