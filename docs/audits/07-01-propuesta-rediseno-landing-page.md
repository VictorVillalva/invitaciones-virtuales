# FASE 07.1 — Propuesta de Rediseño Integral UI/UX de la Landing Page (`/`)

**Fecha:** 2026-12-02  
**Estado:** **`PROPUESTA LISTA PARA REVISIÓN`** *(pendiente de aprobación explícita del propietario antes de integrarse a `/`)*  
**Rama vigente intacta:** `audit` (`origin/audit`, base `cf257c7`)  
**Ubicación del preview aislado:** `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\preview-fase07-1`

---

## 1. Concepto creativo y justificación de diseño

- **Concepto:** **"Atelier Botánico & Papel Fino"** — dirección editorial contemporánea evolucionada a partir del verde botánico de marca Rabe (`#335251`), evitando clichés genéricos de SaaS (tarjetas idénticas, gradientes morado-azul, etiquetas en mayúsculas con tracking excesivo o fondos crema-terracota).
- **Personalidad:** Editorial, serena, táctil y adaptable a cualquier celebración (XV años, bodas, bautizos, graduaciones y cumpleaños), sin limitarse únicamente a bodas.
- **Skills aplicadas:** `hallmark` (modo rediseño: reglas Floor de tokens, `overflow-x: clip`, sin `transition: all`, sin palabras sueltas en cursiva dentro de titulares romanos, sin eyebrows en mayúsculas, contenedor acotado a `80rem` para ultrawide), `frontend-design` y `webapp-testing`.

---

## 2. Sistema visual: Paleta y Tipografía

### Paleta de colores (tokens en `src/styles/landing-redesign.css`)
| Token | Hex | Uso |
|---|---|---|
| `--lp-paper` | `#f5f7f6` | Fondo base editorial alabastro-piedra |
| `--lp-surface` | `#ffffff` | Superficies elevadas y tarjetas porcelana |
| `--lp-surface-tint` | `#eaf0ee` | Escenarios de producto y paquete intermedio (`Rise`) |
| `--lp-ink` | `#132222` | Titulares y texto principal |
| `--lp-ink-muted` | `#435a59` | Texto secundario y descripciones |
| `--lp-brand` / `--lp-brand-hover` | `#2b4c4b` / `#1d3736` | CTA principal y acentos de marca |
| `--lp-brand-deep` | `#172b2b` | Panel `Invitación Nova` y banda CTA final |
| `--lp-accent` / `--lp-accent-soft` | `#8a662e` / `#f5efe3` | Acento dorado-latón (contraste AA > 4.6:1 sobre blanco) y etiqueta `"Próximamente"` |
| `--lp-border` / `--lp-border-strong` | `#d4dfdc` / `#b0c4bf` | Filetes divisorios y bordes estructurales |

### Sistema tipográfico (fuentes ya presentes en `src/assets/fonts/fonts.ts`)
- **Display (`h1`, `h2`, `h3` de marca y numeración de proceso):** `Libre Caslon Text` (`--lp-font-display`), serif editorial con carácter de papelería fina.
- **Cuerpo, navegación y botones:** `Inter` (`--lp-font-sans`), legible y limpia sin tracking negativo agresivo.

---

## 3. Descripción de secciones, copy y elementos gráficos

1. **Barra superior + Header (`header.tsx`, único `'use client'`):** Barra fija translúcida (`sticky top-0`) con logo Rabe, enlaces semánticos (`Beneficios`, `Proceso`, `Paquetes`), botón `"Pedir información"` en escritorio y menú móvil accesible (`aria-controls="mobile-nav-drawer"`, cierre con `Escape` restaurando foco al botón, objetivos `44×44px`).
2. **Hero (`hero-section.tsx`):** Composición asimétrica `1.05fr / 0.95fr`. Izquierda: titular `"Celebra momentos únicos con diseño digital."`, una oración clara, CTA `"Pedir información"` (WhatsApp) y enlace `"Ver paquetes"`. Derecha: escenario editorial con ornamento geométrico SVG, `image-header-1.png` con `priority` y pie conceptual adaptable a cualquier evento. En `320×568` y `1280×800`, el `h1` y el CTA principal son visibles sin scroll.
3. **Beneficios (`benefits-section.tsx`, `bento-beneficios.tsx`):** Grilla Bento asimétrica de 12 columnas (`5/7` y `5/7`) con las 4 imágenes reales y jerarquía limpia; se eliminó la repetición de 4 botones `"Conocer mas"` y se colocó un enlace único `"Conocer más en paquetes"`.
4. **Proceso (`process-section.tsx`):** Lista ordenada semántica `<ol>` con numeración editorial `01`–`04` para los 4 pasos reales de `LANDING_PROCESS_STEPS`, acompañada de `image-proceso-1.png` en contenedor fluido (`max-w-[520px]`).
5. **Paquetes (`packages-section.tsx`):** Tres paneles visualmente diferenciados para **Invitación Core** (porcelana), **Invitación Rise** (salvia suave con orden invertido) e **Invitación Nova** (panel contrastado verde pino profundo). Todos conservan sus características reales (con erratas corregidas: `"2 meses"`, `"3 meses"`, `"Papás"`, `"Envío"`, `"Fecha límite"`, `"WhatsApp"`), texto exacto `"Ver Invitación"` en botón nativo `disabled` (`aria-disabled="true"`) y etiqueta discreta `"Próximamente"`.
6. **CTA Final y Footer (`cta-section.tsx`, `footer-landing.tsx`):** Banda de cierre en `--lp-brand-deep` con ornamento SVG y botón `"Diseñar mi invitación"` (WhatsApp); footer de 3 columnas con marca, navegación, contacto (`Teléfono de contacto`, `México Centro`), enlace WhatsApp de `44×44px` (`target="_blank" rel="noopener noreferrer"`), **Facebook e Instagram ocultos** y aviso `© 2025 Rabe Innovations. Todos los derechos reservados.`

---

## 4. Animaciones, responsive, accesibilidad y arquitectura

- **Animaciones (CSS puro, sin librerías nuevas):** Entrada suave `lp-animate-enter`, flotación ambiental sutil `lp-animate-float` (7s) en el mockup del hero, elevación sutil en tarjetas `lp-card-hover`, zoom ligero en imágenes `lp-img-zoom`, feedback `:active` (`scale(0.98)`) en botones y transición `lp-drawer` en menú móvil. Solo `transform` y `opacity` (cero `transition: all`), con fallback completo en `@media (prefers-reduced-motion: reduce)`.
- **Responsive y Ultrawide (`320×568` a `3440×1440`):** `0/11` desbordamientos horizontales en Chromium; en `2560×1080` y `3440×1440`, el contenido se mantiene acotado en `.lp-container` (`max-width: 80rem`) mientras las bandas de color respiran a ancho completo.
- **Accesibilidad (referencia WCAG 2.2 AA):** `<html lang="es">`, jerarquía estricta `H1 (1) -> H2 (4) -> H3 (13)` con `0` saltos `H4`, eliminación de `role="menubar"`, `aria-controls` + retorno de foco en `Escape`, `:focus-visible` inmediato en controles interactivos, objetivos táctiles `>= 44px` y `alt` descriptivos. *(No equivale a certificación WCAG formal completa.)*
- **Arquitectura y rendimiento preliminar:** `src/app/page.tsx` sigue siendo Server Component (`20` líneas), `/` se prerenderiza estáticamente (`○ (Static)`), único Client Component `header.tsx`; JS descargado en `1440×900` local: **`481.74 KB` (`8` peticiones)** frente a `513.30 KB` (`10` peticiones) en Fase 05, `FCP 196ms`, `0` errores HTTP `>= 400`, `0` errores JS/hidratación.

---

## 5. Resultados de validación y evidencias visuales

| Verificación (sobre `preview-fase07-1`) | Resultado | Detalle |
|---|---|---|
| `npm run check:runtime` | **PASS** (`exit 0`) | `Node.js v24.18.0 \| npm 11.16.0` |
| `npx next typegen` y `npm run typecheck` | **PASS** (`exit 0`) | `0` errores TypeScript |
| `npm run lint` | **PASS** (`exit 0`) | `0` errores, `1` warning preexistente en `datatable.tsx:55` |
| `npx vitest run tests/components/LandingPage.test.tsx` | **PASS** (`exit 0`) | `3/3` pruebas PASS |
| `npm run build` | **PASS** (`exit 0`) | Build limpio con caché local de fuentes; `/` estático `○` |
| Chromium (`11` viewports `320×568`–`3440×1440`) | **PASS** | `0/11` desbordamientos; `h1` y CTA visibles above-the-fold en `320×568` y `1280×800`; `focusRestored: true`; `0` imágenes rotas |
| WebKit (`390×844` y `1440×900`) | **PASS** | `0` desbordamientos, `0` errores JS, `0` imágenes rotas, `3` botones `"Ver Invitación"` |
| Repositorio vigente e históricos | **INTACTO** | `0/56` diffs en PNGs baseline; cero cambios en `src/` del repo principal |

- **Evidencias visuales generadas:** `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\evidencias-fase07-1\` (`fullpage-{390x844,768x1024,1440x900,2560x1080,3440x1440}.png`, `hero-1440x900.png`, `section-{beneficios,proceso,paquetes,cta,footer}.png`, `mobile-menu-open-390x844.png`).

---

## 6. Cómo visualizar localmente la propuesta y plan de integración

### Comando local para visualizar el preview aislado
```powershell
cd C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\preview-fase07-1
npx next start -p 3110
```
Luego abrir `http://127.0.0.1:3110/` en el navegador. *(Para modo desarrollo con recarga en vivo: `npm run dev -- -p 3110`.)*

### Plan de integración posterior (solo tras aprobación del propietario)
1. Copiar `src/styles/landing-redesign.css`, `src/data/landing.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` y `src/components/components-landing-page/*` al repositorio principal (sin incluir `turbopack.root` de `preview-fase07-1/next.config.ts`).
2. Actualizar `tests/components/LandingPage.test.tsx`, `tests/e2e/landing-functional.spec.ts` y regenerar los 4 baselines visuales de `/` con aprobación explícita (`test:visual:update`).
3. Ejecutar validación completa de Fase 07.2 / Fase 08 (optimización de imágenes/fuentes y SEO).

### Limitaciones
- `hallmark` CLI (`sloplint.mjs`) no se ejecutó de forma automatizada; sus 16 reglas Floor fueron verificadas manualmente y mediante Playwright.
- Firefox excluido por decisión del propietario; las fotografías de muestra actuales reutilizan los mockups existentes (ver recursos recomendados en [`07-02-recursos-visuales-pendientes.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/07-02-recursos-visuales-pendientes.md)).
