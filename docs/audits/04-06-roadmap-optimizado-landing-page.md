# FASE 04.2.1 — Roadmap Optimizado Centrado en la Landing Page (`/`)

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`)  
**Documento base:** [`04-04-backlog-mejoras-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-04-backlog-mejoras-landing-page.md) y [`04-05-revision-integral-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-05-revision-integral-landing-page.md)

---

## 1. Roadmap anterior vs. alcance actual

El roadmap previo contemplaba continuar inmediatamente con **Fase 04.3** (corrección de enlaces/breadcrumbs del gestor administrativo: `FUNC-001`, `FUNC-002` en login) y posteriormente abordar arquitectura general (`Fase 05`) y mejoras visuales (`Etapa 5` / `Fases 06-11`), manteniendo las invitaciones históricas dentro del alcance.

### Evaluación del alcance actual
- **Invitaciones históricas fuera de uso:** Las rutas `/misXV/aimee-sabbagh/*`, `/misXV/darinka-raquel`, `/misXV/pamela` y sus flujos de RSVP/Spotify no requieren nuevas intervenciones (`FUNC-004`, `FUNC-005`, `FUNC-006`, `RESP-001` quedan pospuestos por cambio de alcance).
- **Reevaluación del gestor administrativo (`Fase 04.3`):** Conviene **posponer temporalmente** la Fase 04.3 hasta concluir la estabilización y mejora de `/` (o ejecutarla solo si el propietario confirma operación activa inmediata del panel). Razones:
  1. **Valor comercial:** `/` es la vitrina pública de captación por WhatsApp; mejorar su claridad, CTA de paquetes, accesibilidad, responsive/ultrawide y SEO genera impacto directo e inmediato.
  2. **Riesgo y trabajo evitable:** Corregir primero `/` evita desviar esfuerzo hacia un panel administrativo cuya prioridad depende de si el cliente usará el gestor o atenderá pedidos vía WhatsApp.
  3. **Preservación de deuda documentada:** `FUNC-001`, `FUNC-002` (en `login/page.tsx`) y `DIAG-003` permanecen documentados como abiertos en [`registro-hallazgos.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/registro-hallazgos.md) y no se declaran resueltos.

---

## 2. Diagrama del roadmap propuesto

```mermaid
flowchart LR
  F0422["Fase 04.2.2: Definición comercial y CTA"] --> F05["Fase 05: Arquitectura y Server Components"]
  F05 --> F06["Fase 06: A11y WCAG 2.2 AA, Responsive y Ultrawide"]
  F06 --> F07["Fase 07: Pulido UI/UX, Copy y Animaciones"]
  F07 --> F08["Fase 08: Rendimiento y SEO"]
  F08 --> F09["Fase 09: Validación Integral y Baselines"]
  F09 --> F043["Fase 04.3 (Diferida): Gestor Admin FUNC-001/002"]
```

---

## 3. Roadmap propuesto y justificación del orden

Evaluado el orden tentativo del diagnóstico, se recomienda **agrupar Accesibilidad + Responsive antes del pulido UI/UX final**, y **adelantar Arquitectura (`use client` -> Server Component + extracción de datos/secciones) antes de editar estilos**, para no duplicar trabajo sobre JSX repetitivo ni invalidar capturas visuales dos veces:

| Fase | Objetivo | Alcance | Dependencias | Riesgo | Complejidad | Skills recomendadas | Entregable |
|---|---|---|---|---|---|---|---|
| **04.2.2 — Definición comercial y CTA (`COMPLETADA`)** | Deshabilitar `"Ver Invitación"` con `"Próximamente"` y ocultar Facebook/Instagram hasta URLs oficiales | `src/app/page.tsx`, `LandingPage.test.tsx`, `landing-functional.spec.ts` | Confirmado por propietario | Bajo | Muy baja | `webapp-testing` | [`04-07-estabilizacion-comercial-cta-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-07-estabilizacion-comercial-cta-landing-page.md) |
| **05 — Arquitectura de `/` (`COMPLETADA`)** | Convertir `page.tsx` en Server Component y extraer datos y secciones reutilizables | `src/app/page.tsx`, `src/data/landing.ts`, `src/components/components-landing-page/*` | 04.2.2 | Bajo-Medio | Media | `webapp-testing`, `code-security` | [`05-01-refactorizacion-arquitectura-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/05-01-refactorizacion-arquitectura-landing-page.md) |
| **06 — Calidad de Código, A11y y Responsive (`PARCIAL: CALIDAD COMPLETADA EN 06-01`)** | Limpieza/calidad interna completada en `06-01`; pendientes A11y WCAG 2.2 AA, responsive móvil y contenedores ultrawide | `layout.tsx`, `header.tsx`, `bento-grid.tsx`, `page.tsx`/`sections`, `globals.css` | Fase 05 | Medio | Media | `impeccable` (`audit`, `adapt`), `webapp-testing` | [`06-01-calidad-limpieza-codigo-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/06-01-calidad-limpieza-codigo-landing-page.md) + pendiente A11y/Responsive |
| **07 — Pulido UI/UX, Copy y Animaciones** | Refinar tipografía (`tracking`), erratas de copy, `:active` states y `prefers-reduced-motion` | Copy comercial, `button.tsx`/`Link` press states, `animate-pulse` y transiciones de `BentoCard`/`Header` | Fase 06 | Medio (visual) | Media | `impeccable` (`polish`, `typeset`), `emil-design-eng`, `animate` | Baselines visuales actualizados con aprobación explícita |
| **08 — Rendimiento y SEO** | Optimizar LCP/CLS/imágenes/fuentes e implementar metadata OpenGraph, canonical, `robots.ts` y `sitemap.ts` | `headerImage` (`priority`), compresión/redimensionado de PNGs, `fonts.ts`, `metadata` en `page.tsx`/`layout.tsx` | Fase 05 y 07 | Bajo | Baja-Media | `impeccable` (`optimize`), `webapp-testing` | Reporte de laboratorio LCP/CLS/bundle + SEO técnico |
| **09 — Validación Integral y Pruebas** | Ampliar cobertura Vitest a `/`, estabilizar `responsive-matrix` en Firefox y validar los 3 navegadores | `vitest.config.ts`, `LandingPage.test.tsx`, `responsive-matrix.spec.ts`, `visual-interactions.spec.ts` | Fases 05–08 | Bajo | Baja-Media | `webapp-testing` | Cierre de optimización de `/` (`GO` multinavegador) |
| **04.3 — Gestor Administrativo (Diferida)** | Corregir `FUNC-001` y `FUNC-002` en login cuando se requiera operación admin | `app-sidebar.tsx`, `dashboard`, `lista-invitados`, `columns.tsx`, `login/page.tsx` | Priorización del propietario | Bajo | Baja | `webapp-testing` | `04-08-correcciones-admin.md` |

---

## 4. Backlog priorizado consolidado de `/`

*(No duplica IDs existentes `FUNC-001..006`, `DIAG-*`, `SEC-*`, `RESP-001`, `WEBKIT-001`, ni `LAND-*` ya registrados en `04-04`; los consolida y amplía con los nuevos hallazgos técnicos de Fase 04.2.1.)*

| ID | Categoría | Problema | Evidencia | Impacto | Prioridad | Complejidad | Fase propuesta |
|---|---|---|---|---|---|---|---|
| `LAND-COM-01` | Definición comercial | Contradicción entre texto `"Ver Invitación"` (Core/Rise/Nova) y destino `#CTO-Section-landing-page` (`FUNC-002` parcial) | `src/app/page.tsx:244-248,330-334,408-412` | Expectativa rota al usuario | **P1** | Muy baja | **04.2.2** |
| `LAND-COM-02` | Definición comercial | Redes Facebook e Instagram apuntan provisionalmente a `#CTO-Section-landing-page` (`LAND-UI-03`) | `src/app/page.tsx:476-480`, búsqueda repo `[]` | Confianza comercial reducida | **P1** | Muy baja | **04.2.2** |
| `LAND-COM-03` | Definición comercial | Rutas `/paquetes/{core,rise,nova}` e `/invitacion-core` son stubs/demos expuestos (`FUNC-003`) | `src/app/paquetes/core/page.tsx`, `invitacion-core/page.tsx` | Contenido demo accesible por URL | **P2** | Media | **04.2.2 / 05** |
| `LAND-A11Y-04` | Accesibilidad | `<html lang="en">` en página íntegramente en español (WCAG 3.1.1 A) | `src/app/layout.tsx:12`, `diag-report` | Lectores de pantalla pronuncian mal | **P1** | Muy baja | **06** |
| `LAND-A11Y-05` | Accesibilidad | Salto de jerarquía de encabezados `H2` -> `H4` en paquetes (`Invitación Core/Rise/Nova`) | `src/app/page.tsx:190,270,346` | Navegación por encabezados rota | **P1** | Muy baja | **06** |
| `LAND-A11Y-06` | Accesibilidad | Enlaces nav con `focus:outline-none` sin `focus-visible`, y `BentoCard` CTA oculto (`opacity-0`) sin `group-focus-within` | `header.tsx:91,101,111`, `bento-grid.tsx:88` | Usuarios de teclado pierden foco visual | **P1** | Baja | **06** |
| `LAND-A11Y-07` | Accesibilidad | Patrón ARIA `role="menubar"`/`menuitem` usado en barra de navegación estándar; falta `aria-controls` y retorno de foco en `Escape` | `header.tsx:78-115` | Semántica ARIA incorrecta | **P2** | Baja | **06** |
| `LAND-RESP-01` | Responsive | Footer con `px-[134px]` fijo comprime contenido a `120px` en `320px` y `122px` en `390px` | `src/app/page.tsx:453`, `diag-report` | Texto apretado en móvil | **P1** | Baja | **06** |
| `LAND-RESP-03` | Responsive | `h1 text-[64px]` ocupa 6 líneas y empuja CTA e imagen hero fuera de pantalla en `320×568` | `chromium-320x568.png`, `page.tsx:47` | Pérdida de propuesta de valor above-the-fold | **P1** | Baja | **06** |
| `LAND-RESP-04` | Responsive / Ultrawide | Sin `max-w-*` en secciones principales: en `2560px`/`3440px` `BentoGrid` se estira >3100px y separa paquetes | `chromium-3440x1440.png`, `page.tsx:83,102,187` | Pérdida de jerarquía y líneas largas | **P1** | Baja | **06** |
| `LAND-RESP-02` | Responsive | `processImage` con ancho fijo `w-[400px]` sin `max-w-full` y hero con `max-h-[1025px]` recorta en móvil | `src/app/page.tsx:39,165` | Riesgo de desbordamiento/recorte | **P2** | Baja | **06** |
| `LAND-A11Y-08` | Accesibilidad / Responsive | Iconos sociales (`24×24px`) y `"Conocer mas"` (`139×32px`) bajo recomendación táctil `44×44px` | `diag-report` (`smallTargets: 7`) | Dificultad táctil en móvil | **P2** | Baja | **06** |
| `LAND-ARCH-01` | Arquitectura | `src/app/page.tsx` (502 líneas) usa `'use client'` innecesariamente y duplica JSX de 3 paquetes y 4 pasos | `src/app/page.tsx:1-502` | Impide `metadata` en página y agranda bundle JS cliente | **P1** | Media | **05** |
| `LAND-QUAL-01` | Calidad de código | Desajuste en `globals.css` (`--font-sans: var(--font-geist-sans)` mientras `layout.tsx` carga `inter`) | `globals.css:17`, `layout.tsx:2` | Token tipográfico inconsistente | **P2** | Muy baja | **05** |
| `LAND-COPY-01` | UI/UX / Copy | Erratas `"Télefono"`, `"Mexico"`, `"2 mes"`, `"3 mes"`, `"Conocer mas"`, `"Envio"`, `"Fecha limite"`, `"Papas"` | `page.tsx:27,33,289,326,379,391,404`, `bento-beneficios.tsx` | Percepción poco cuidada | **P1** | Muy baja | **07** |
| `LAND-UI-04` | UI/UX / Interacciones | `tracking-[-0.07em]`/`[-0.08em]` excesivo en `text-xs` reduce legibilidad; falta estado `:active` en botones y `Header` no es sticky | `page.tsx`, `header.tsx`, `emil-design-eng` | Legibilidad y tacto mejorables | **P2** | Baja | **07** |
| `LAND-MOT-01` | Animaciones | `group-hover:animate-pulse` en `ArrowUpRight` y transiciones `BentoCard`/`Header` sin `motion-reduce:` | `page.tsx:68`, `header.tsx`, `bento-grid.tsx` | Distracción / incumple movimiento reducido | **P2** | Baja | **07** |
| `LAND-PERF-01` | Rendimiento | `headerImage` LCP sin `priority`, PNGs de hasta `2123px`/`1920px` (`530.5 KB` img + `1130.7 KB` fonts), `CLS: 0.0998` | `diag-report` (`PERF`) | LCP/CLS subóptimos | **P1** | Baja-Media | **08** |
| `LAND-SEO-01` | SEO | Sin OpenGraph, Twitter Card, `canonical`, `robots.txt` ni `sitemap.xml`; `title` sin tilde (`"Invitacion Virtual"`) | `layout.tsx:5-8`, `diag-report` (`SEO`) | Baja visibilidad orgánica y vistas previas rotas al compartir | **P1** | Baja | **08** |
| `LAND-QA-01` | Infraestructura pruebas | Timeout de `responsive-matrix.spec.ts` en Firefox (`4 rutas × 8 viewports` en un test de 30s) | `tests/e2e/responsive-matrix.spec.ts` | Falso negativo por fatiga de runner en Firefox | **P2** | Baja | **09** |

---

## 5. Criterios de aceptación y decisiones pendientes del propietario

### Decisiones confirmadas por el propietario (aplicadas en Fase 04.2.2)
1. **Botones `"Ver Invitación"` (Core, Rise, Nova):** Se conserva el texto `"Ver Invitación"` con estado deshabilitado + `"Próximamente"`; las demos reales se desarrollarán en una fase futura.
2. **Facebook e Instagram:** Ocultos hasta contar con las URLs oficiales.
3. **Rutas `/paquetes/core`, `/paquetes/rise`, `/paquetes/nova` e `/invitacion-core`:** Conservadas sin modificaciones para futuras demos.
4. **Dominio oficial SEO:** Se definirá en Fase 08.
5. **Gestor administrativo (`Fase 04.3`) y Firefox:** Fase 04.3 pospuesta temporalmente; Firefox excluido expresamente.

### Estado actual del Roadmap (actualizado en Fase 07.3)
- **Fase 05 (Arquitectura Modular):** Completada (`docs/audits/05-01-refactorizacion-arquitectura-landing-page.md`).
- **Fase 06 (Calidad, Accesibilidad y Responsive/Ultrawide):** Completada (`docs/audits/06-01-calidad-limpieza-codigo-landing-page.md`).
- **Fase 07.1 / 07.1.2 (Exploración creativa y Prototipo inmersivo Rabe):** Aprobada (`docs/audits/07-03-prototipo-inmersivo-interactivo-rabe.md`).
- **Fase 07.2 (Rediseño completo e integración directa en `src/`):** Aprobada (`docs/audits/07-05-rediseno-integral-landing-rabe.md`).
- **Fase 07.3 (Consolidación y cierre de línea base visual):** **Cerrada (`GO`)** (`docs/audits/07-06-cierre-rediseno-landing-rabe.md`).
- **Fase 07.4 / 07.4.1 (Audio MP3 real y corrección scroll-lock Select RSVP):** **Cerradas (`GO`)** (`docs/audits/07-07-reproduccion-musical-landing-rabe.md`, `docs/audits/07-08-correccion-scroll-select-landing-rabe.md`).
- **Fase 08.1 (Refinamiento visual y microinteracciones):** **Cerrada (`GO`)** (`docs/audits/08-01-refinamiento-visual-microinteracciones-rabe.md`).
- **Fase 08.2 (Validación responsive, ultrawide y accesibilidad WCAG 2.2 AA):** **Cerrada (`GO`)** (`docs/audits/08-02-responsive-accesibilidad-landing-rabe.md`).

### Próxima actividad recomendada
Cuando el propietario autorice continuar, iniciar **Fase 08.3 — Optimización de rendimiento de animaciones, GPU/CPU y composición**.
