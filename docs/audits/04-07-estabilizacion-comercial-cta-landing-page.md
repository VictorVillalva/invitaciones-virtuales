# FASE 04.2.2 — Definición Comercial y Estabilización de CTA de la Landing Page (`/`)

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`, base `cf257c7`)  
**Alcance:** Página principal `/` — botones `"Ver Invitación"` (Core, Rise, Nova) y enlaces de redes sociales en el footer.

---

## 1. Decisiones comerciales aplicadas

De acuerdo con las definiciones confirmadas por el propietario:
1. Los paquetes **Core**, **Rise** y **Nova** conservarán el texto exacto `"Ver Invitación"` y tendrán demostraciones reales en una fase futura.
2. Mientras tanto, los tres botones se presentan como controles nativos deshabilitados (`disabled`) acompañados de una etiqueta discreta `"Próximamente"`, eliminando la redirección engañosa hacia `#CTO-Section-landing-page`.
3. **Facebook** e **Instagram** permanecen completamente ocultos del footer y del árbol de accesibilidad hasta disponer de las URLs oficiales.
4. Las rutas `/paquetes/core`, `/paquetes/rise`, `/paquetes/nova` e `/invitacion-core` permanecen intactas y sin enlazar desde `/`.
5. **WhatsApp** (`+52 1 961 374 4444`) se conserva funcional en Hero, CTO final y footer.
6. El gestor administrativo (`Fase 04.3`), las invitaciones históricas y **Firefox** quedan fuera del alcance / pospuestos / excluidos por decisión del propietario.

---

## 2. Cambios realizados y archivos modificados

| Archivo | Cambio | Motivo |
|---|---|---|
| [`src/app/page.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/page.tsx) | Reemplazo de los 3 `<Link href="#CTO-Section-landing-page">Ver Invitación</Link>` por `<button type="button" disabled aria-disabled="true" ...>Ver Invitación</button>` + `<BadgeRabe variant="outline">Próximamente</BadgeRabe>` | Comunicar disponibilidad futura sin navegación engañosa |
| [`src/app/page.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/page.tsx) | Eliminación de los enlaces provisionales de Facebook e Instagram en footer e imports sin uso (`Facebook`, `Instagram`) | Ocultar redes sin URLs oficiales preservando `src/assets/icons/*` |
| [`tests/components/LandingPage.test.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/LandingPage.test.tsx) | Aserciones para 3 botones `"Ver Invitación"` `disabled`, 3 `"Próximamente"`, ausencia de Facebook/Instagram, 3 enlaces WhatsApp con `noopener noreferrer` y enlaces `"Conocer mas"` | Regresión unitaria/componente |
| [`tests/e2e/landing-functional.spec.ts`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/landing-functional.spec.ts) | Verificación E2E de los 3 botones deshabilitados sin navegación al intentar clic, `"Próximamente"`, WhatsApp y ausencia de Facebook/Instagram en `390×844` | Regresión E2E real en Chromium y WebKit |

---

## 3. Estado anterior y final de los CTA y redes sociales

| Elemento | Estado anterior (Fase 04.2) | Estado final (Fase 04.2.2) |
|---|---|---|
| `"Pedir información"` (Hero) | `https://wa.me/5219613744444?text=...` (`_blank`, `noopener noreferrer`) | Sin cambios (funcional) |
| `"Diseñar mi invitación"` (CTO final) | `https://wa.me/5219613744444?text=...` (`_blank`, `noopener noreferrer`) | Sin cambios (funcional) |
| `"Conocer mas"` × 4 (`BentoBeneficios`) | `#paquetes-landing-page` | Sin cambios (funcional) |
| `"Ver Invitación"` (Core, Rise, Nova) | `<Link href="#CTO-Section-landing-page">` | `<button type="button" disabled>` + badge `"Próximamente"` |
| Footer — WhatsApp | `https://wa.me/5219613744444` (`_blank`, `noopener noreferrer`) | Sin cambios (funcional) |
| Footer — Facebook e Instagram | `<Link href="#CTO-Section-landing-page">` | Ocultos (eliminados del DOM de `/` y del orden de tabulación) |

---

## 4. Resultados de validación técnica

| Verificación | Resultado | Salida / Detalle |
|---|---|---|
| `npx vitest run tests/components/LandingPage.test.tsx` | **PASS** (`exit 0`) | `1` archivo, `2/2` pruebas |
| `npm run check:runtime` | **PASS** (`exit 0`) | `Node.js v24.18.0 \| npm 11.16.0` |
| `npm run typecheck` | **PASS** (`exit 0`) | `0` errores TypeScript |
| `npm run lint` | **PASS** (`exit 0`) | `0` errores, `1` warning preexistente en `datatable.tsx:55` |
| `npm run test:coverage` | **PASS** (`exit 0`) | `23/23` archivos, `147/147` pruebas (`82.76%` Stmts, `69.06%` Branches, `85.16%` Funcs, `84.12%` Lines) |
| `npm run build` | **PASS** (`exit 0`) | Build de producción limpio |
| `npm run test:e2e:clean` (Chromium) | **PASS** (`exit 0`) | **50/50 passed** (`22` funcionales + `28` visuales) |
| `npm run test:e2e:webkit` (WebKit) | **PARCIAL** (`exit 1`) | **20/22 passed** (`2` fallos externos a `/`: `admin.spec.ts:94` y `visual-interactions.spec.ts:4`; `landing-functional.spec.ts` **PASS**) |
| `npm audit --fetch-timeout=5000 --fetch-retries=0` | **BLOQUEADO POR RED** (`exit 1`) | `ENOTFOUND registry.npmjs.org` en sandbox sin red; sin cambios en dependencias (último audit en Fase 04.2: `0` vulnerabilidades) |
| Hashes de `56` PNGs baseline | **PASS** (`0/56` diffs) | `SNAPSHOT_HASH_DIFFS:0/56` |

---

## 5. Evidencias visuales y diferencias

- **Verificación en 6 viewports (`320×568`, `390×844`, `768×1024`, `1440×900`, `2560×1080`, `3440×1440`):** `overflowX: false` en todos, `3` etiquetas `"Próximamente"` visibles y `1` enlace en footer (WhatsApp) sin espacios vacíos artificiales.
- **Comparaciones baseline (`visual-baseline.spec.ts`):** `28/28` PASS en Chromium porque las 4 capturas baseline de `/` (`mobile-390`, `tablet-768`, `desktop-1440`, `ultrawide-2560`) corresponden al primer pantallazo (`fullPage: false`) y tanto `#paquetes-landing-page` como `footer` quedan debajo del pliegue. No existen diferencias en los snapshots aprobados ni se regeneraron capturas.
- **Capturas diagnósticas de verificación:** `C:/Users/victo/.gemini/antigravity/brain/11c0116c-59d0-44f7-9a12-5b93044c7f44/scratch/diag-04-2-2/{paquete-1440,footer-1440}.png`.

---

## 6. Limitaciones, estado de Git y decisión técnica

- **Limitaciones:** Firefox excluido expresamente por el propietario; `npm audit` bloqueado por entorno sin red; los fallos de WebKit (`admin.spec.ts:94` y `visual-interactions.spec.ts:4`) corresponden a rutas administrativas/CSP conocidas fuera del alcance de `/`.
- **Estado de Git:** Cambios acotados a `src/app/page.tsx`, `tests/components/LandingPage.test.tsx`, `tests/e2e/landing-functional.spec.ts` y documentos en `docs/audits/`, sin commits ni modificaciones a dependencias o snapshots.
- **Decisión técnica:** **`GO`** para el cierre de **Fase 04.2.2** (estabilización comercial de CTA en `/`). La siguiente fase recomendada según [`04-06-roadmap-optimizado-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-06-roadmap-optimizado-landing-page.md) es **Fase 05 — Arquitectura y Server Components de `/`**.
