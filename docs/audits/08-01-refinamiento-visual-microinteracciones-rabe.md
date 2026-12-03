# FASE 08.1 — Refinamiento Visual y Microinteracciones de la Landing Rabe

**Fecha:** 2026-12-03  
**Proyecto:** Invitaciones Virtuales (`c:\Users\victo\Documents\proyectos-vv\invitaciones-virtuales`)  
**Skills utilizadas:** `impeccable` (principios `polish.md` y `craft-floor.md` en modo manual por entorno offline sin CLI), `emil-design-eng`, `webapp-testing`  
**Rama / Commit base:** `audit...origin/audit` (`cf257c7`)  
**Decisión técnica:** **GO — Refinamientos aplicados y validados sin regresiones funcionales**

---

## 1. Resumen ejecutivo

Se realizó una revisión visual y de interacción dirigida sobre la landing page aprobada (`/`), preservando íntegramente su identidad cromática Rabe, logotipo, tipografía, composición inmersiva, reproducción musical real (Fase 07.4) y corrección de `Select` RSVP (Fase 07.4.1).

Todos los cambios respondieron a **problemas concretos reproducidos en navegador** antes de editar código (`audit-before.json`), evitando modificaciones subjetivas o rediseños.

---

## 2. Hallazgos detectados por prioridad y problemas corregidos

| ID | Prioridad | Hallazgo reproducido antes de editar | Corrección aplicada |
|---|---|---|---|
| `REF-01` | **P1** | Navegar por las anclas (`Beneficios`, `Proceso`, `Paquetes`) dejaba la parte superior de cada sección (`sectionTop: 2–10px`) oculta detrás del header sticky (`headerBottom: 73px`). | Se añadió `scroll-mt-20` en `#beneficios-landing-page`, `#proceso-landing-page`, `#paquetes-landing-page` y `#CTO-Section-landing-page` → verificado `sectionTop: 80px` (`sectionOverlappedByHeader: false`) en todas las anclas. |
| `REF-02` | **P1** | Las tarjetas interactivas del Hero (`.rabe-float-main`, `.rabe-float-sat-b`, `.rabe-float-sat-c`) tenían traslación vertical continua (`translate3d`), bloqueando clics normales sin `force: true` en `heroPlayBtn`, `heroRsvpCombobox` y `heroEnvelopeBtn`. | Se mantuvo el movimiento continuo en elementos decorativos/display (`.rabe-ring-spin`, `.rabe-glow-breathe`, `.rabe-float-sat-a`) y se estabilizaron los hit-targets de las 3 tarjetas interactivas con elevación suave en `:hover` (`hover:-translate-y-1`). Verificado `normalClickOk: true` en los 3 controles sin `force: true`. |
| `REF-03` | **P1** | Al cambiar de celebración mientras se reproducía música en el Hero, existía una ventana asíncrona de 1 frame antes de que `audio.pause()` actualizara el botón de Play/Pause. | Se añadió `key={activeCelebration.id}` en `HeroMusicAdapter` (igual que `HeroRsvpAdapter`), logrando reinicio síncrono y reproducción verificada de las 4 canciones MP3 al cambiar de celebración. |
| `REF-04` | **P1 (A11y)** | Existen animaciones automáticas infinitas > 5s (`.rabe-ring-spin` 44s, `.rabe-glow-breathe` 9s, `.rabe-float-sat-a` 7.6s) sin mecanismo de pausa en UI (WCAG 2.2 SC 2.2.2). | Se recuperó un control discreto en una sola línea (`whitespace-nowrap`, `"Pausar"` / `"Reanudar"`, `aria-pressed`) dentro de la barra de estado existente del Hero. Verificado `animationPlayState: "paused"` / `"running"`. |
| `REF-05` | **P2** | Las imágenes de los 3 paquetes (`420×315`, ratio `4:3`) se renderizaban con `aspect-[16/10]` (`ratioDiff: 0.27`), recortando ~17% vertical del mockup móvil. | Se ajustó a `aspect-[4/3]` en `packages-section.tsx` → `ratioDiff: 0` en los 3 paquetes. |
| `REF-06` | **P2 / P3** | Microinteracciones y acabado de superficie (`emil-design-eng` + `craft-floor`): selección de texto con azul genérico del SO, títulos sin `text-balance`, botones sin feedback táctil `:active`. | Se añadió `.landing-atelier ::selection` en paleta Rabe (`#bad5d1` / `#131f20`), `text-balance` en `h1`/`h2`, y `active:scale-[0.97]`/`active:scale-95` con transiciones acotadas (`duration-150`) en botones interactivos de Header, Hero, Beneficios y Proceso. |

### Resumen técnico de microinteracciones (`emil-design-eng`)

| Before | After | Why |
| --- | --- | --- |
| `animation: rabe-float-*-kf infinite` en tarjetas con botones (`main`, `sat-b`, `sat-c`) | `transition: transform 280ms var(--rabe-ease-out)` + elevación en `@media (hover: hover)` | Evita que el hit-target de Play, Select y Sobre se desplace bajo cursor/táctil |
| Sin `scroll-margin-top` en secciones con ancla | `scroll-mt-20` en Beneficios, Proceso, Paquetes y CTA | Impide que el header sticky (`73px`) cubra la entrada de cada sección |
| `aspect-[16/10]` sobre PNGs `420×315` (`4:3`) | `aspect-[4/3]` en `packages-section.tsx` | Elimina recorte vertical (`ratioDiff: 0.27` → `0.00`) |
| `::selection` por defecto del navegador | `.landing-atelier ::selection` (`#bad5d1` / `#131f20`) | Coherencia de superficie del navegador con la escala cromática Rabe |
| Botones interactivos sin feedback `:active` | `active:scale-[0.97]` / `active:scale-95` (`150ms`) | Respuesta táctil inmediata al presionar |

---

## 3. Componentes refinados vs. conservados

- **Refinados:** `rabe-immersive.css`, `header.tsx`, `hero-section.tsx`, `hero-interactive-showcase.tsx`, `interactive-benefits-preview.tsx`, `process-section.tsx`, `process-interactive-timeline.tsx`, `packages-section.tsx`, `cta-section.tsx`.
- **Conservados sin modificaciones:** `footer-landing.tsx`, `hero-countdown-adapter.tsx`, `hero-envelope-preview.tsx`, `hero-music-adapter.tsx`, `hero-rsvp-adapter.tsx`, `src/data/landing.ts`, `src/data/demo-fixtures/celebrations.ts`, invitaciones históricas (`/misXV/*`), panel administrativo y backend.
- **Respaldo previo a Fase 08.1:** `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\backup-pre-fase08-1\`.

---

## 4. Verificación musical (Fase 07.4), RSVP (Fase 07.4.1) y responsive

- **4 canciones MP3 verificadas con clics normales (sin `force: true`):**
  - `XV Años` → `/audio/landing-page/cumple.mp3` (`matchedSrc: true`, `playing: true`, `currentTimeAdvanced: true`)
  - `Boda` → `/audio/landing-page/boda.mp3` (`matchedSrc: true`, `playing: true`, `currentTimeAdvanced: true`)
  - `Bautizo` → `/audio/landing-page/bautizo.mp3` (`matchedSrc: true`, `playing: true`, `currentTimeAdvanced: true`)
  - `Graduación` → `/audio/landing-page/evento.mp3` (`matchedSrc: true`, `playing: true`, `currentTimeAdvanced: true`)
- **Confirmación RSVP:** Se conservó intacta `body:has(> main.landing-atelier)[data-scroll-locked] { margin-right: 0 !important; }`; prueba E2E `Fase 07.4.1` PASS en Chromium y WebKit.
- **Responsive (6 viewports):** `320×568`, `390×844`, `768×1024`, `1440×900`, `2560×1080`, `3440×1440` → `0/6` desbordamientos horizontales.

---

## 5. Resultados de pruebas y validación técnica

| Validación | Resultado | Código de salida | Detalle |
|---|---|---|---|
| `npm run check:runtime` | **PASS** | `0` | `Node.js v24.18.0 \| npm 11.16.0` |
| `npx next typegen` + `npm run typecheck` | **PASS** | `0` | `0` errores |
| `npm run lint` | **PASS** | `0` | `0` errores, `1` warning preexistente administrativo (`datatable.tsx:55`) |
| 7 pruebas negativas ESLint (`eslint-neg.mjs`) | **PASS** | `0` | `7/7 PASS` |
| `npm run test:coverage` (Vitest) | **PASS** | `0` | `23/23` archivos, **`149/149` pruebas**, Statements `82.84%` |
| `npm run build` | **PASS** | `0` | Ruta `○ /` prerenderizada estáticamente |
| Verificación dirigida (`verify-fase08-1.mjs`) | **PASS** | `0` | `3/3` anclas sin solapamiento, `3/3` clics normales, `4/4` canciones MP3, `ratioDiff: 0`, `0/6` overflows |
| Suite Chromium (`PW_PORT=3106 npm run test:e2e:clean`) | **48/51 PASS** | `1` | **`23/23` funcionales PASS** + **`25/28` baselines PASS** (`24/24` no-landing + `landing-ultrawide`). Solo `3` diffs visuales intencionales en `landing` (`mobile`, `tablet`, `desktop`). |
| Suite WebKit (`PW_PORT=3107 npm run test:e2e:webkit`) | **20/23 PASS** | `1` | **`2/2` `landing-functional.spec.ts` PASS** y `landing-and-invitations` PASS. Solo 3 fallos ajenos a `/` (`admin.spec.ts:18`, `WEBKIT-001`, y aborto de `/api/rsvp/INV-SYNTH-001` en `responsive-matrix`). |
| Integridad de baselines (`hashes-56-pre-08-1.json`) | **PASS** | `0` | **`0/56`** snapshots modificados |

---

## 6. Diferencias visuales pendientes de aprobación y evidencias

- **Diferencias visuales intencionales (3 viewports de `/`):** `landing-mobile-390x844.png` (`ratio 0.04`), `landing-tablet-768x1024.png` y `landing-desktop-1440x900.png` (`ratio 0.03`), producidas exclusivamente por:
  1. Sustitución de `"Simulación local"` → `"Listo para reproducir"` (Fase 07.4).
  2. Recuperación del botón discreto `"Pausar"` junto a `"Vista interactiva de ejemplo"` (WCAG 2.2.2, Fase 08.1).
- **No se sobrescribieron snapshots** (`0/56` cambios). Los 24 baselines ajenos a `/` pasaron `24/24`.
- **Evidencias antes/después:** `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\evidencias-fase08-1\` (`before-anchor-beneficios-1440x900.png`, `after-anchor-beneficios-1440x900.png`, `after-hero-1440x900.png`, `after-hero-390x844.png`, `after-hero-2560x1080.png`, `after-paquetes-1440x900.png`, `audit-before.json`, `audit-after.json`).
- **Recursos visuales pendientes:** Ninguno crítico; los recursos existentes cumplen con `ratioDiff: 0` tras el ajuste `aspect-[4/3]`.

---

## 7. Limitaciones, estado de Git y decisión técnica

- **Limitaciones:** CLI de `impeccable` no disponible por entorno offline (revisión realizada manualmente aplicando `polish.md` y `craft-floor.md`); puerto `3000` bloqueado en Windows para el harness E2E (se utilizó `PW_PORT=3106`/`3107`); `npm audit` omitido por falta de red sin cambios en dependencias; **Firefox excluido expresamente**.
- **Estado de Git:** Rama `audit...origin/audit` (`cf257c7`), cambios locales conservados sin commits, pushes ni despliegues.
- **Decisión técnica:** **GO** — Fase 08.1 completada y lista para revisión del propietario antes de iniciar Fase 08.2 (accesibilidad exhaustiva y responsive).
