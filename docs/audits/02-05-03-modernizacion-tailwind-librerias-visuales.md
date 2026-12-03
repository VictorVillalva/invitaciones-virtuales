# FASE 02.5.3 — Lote 3: Modernización de Tailwind CSS y Librerías Visuales | Invitaciones Virtuales

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`) — Commit base: `cf257c7` (con trabajo acumulado de Lote 2.2B en árbol de trabajo)  
**Alcance:** Modernización incremental y segura de Tailwind CSS v4, `@tailwindcss/postcss`, `tailwind-merge`, primitivas `@radix-ui/react-*`, `lucide-react` y `tw-animate-css`, preservando al 100% diseños, accesibilidad, carruseles, animaciones, seguridad y `0` vulnerabilidades.

---

## 1. Resumen ejecutivo

Se completó exitosamente la modernización de las dependencias visuales e interfaz del frontend sin regresiones visuales ni funcionales:

- **Grupo A (Tailwind CSS & Motor CSS):** `tailwindcss` (`4.1.3 → 4.3.5`), `@tailwindcss/postcss` (`4.1.3 → 4.3.5`), `tailwind-merge` (`3.1.0 → 3.7.3`). `clsx@2.1.1` y `class-variance-authority@0.7.1` ya estaban en su última versión estable.
- **Grupo B (Radix UI, shadcn/ui & Iconografía):** Actualizados los 9 paquetes `@radix-ui/react-*` desactualizados (`alert-dialog`, `avatar`, `collapsible`, `dialog`, `dropdown-menu`, `select`, `separator`, `slot`, `tooltip`) y `lucide-react` (`0.487.0 → 1.86.0`) sin errores de tipado ni exportaciones rotas. `@radix-ui/react-icons@1.3.2` se mantiene en la última versión estable.
- **Grupo C (Carruseles) y Grupo D (Animaciones):** `embla-carousel-react@8.6.0`, `embla-carousel-autoplay@8.6.0` y `aos@2.3.4` ya se encuentran en su última versión estable; `tw-animate-css` actualizado (`1.2.5 → 1.4.0`).
- **Regresión y calidad:** **`126/126`** Vitest PASS (`78.84%` Stmts V8), **`48/48`** Playwright PASS (**`20`** E2E + **`28`** comparaciones visuales con `PW_CLEAN_EXIT:0`), **`7/7`** pruebas negativas ESLint PASS, **`0` errores ESLint** (`1` warning preexistente en `datatable.tsx:55`), `tsc` PASS (`0`), `next build` PASS (`0`), **`H10_STATIC_SECRET_LEAKS:0`**, **`ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`**, **`0` vulnerabilidades** (`npm audit` y `npm audit --omit=dev`) y **`npm ci` aislado exitoso**.
- **Decisión técnica:** **GO** para el **Lote 3**.

---

## 2. Estado inicial y respaldo

- **Git inicial:** Rama `audit...origin/audit` (`cf257c7` + cambios locales de Lote 2.2B en `package-lock.json`, `docs/audits/registro-hallazgos.md`, `docs/audits/02-05-02-modernizacion-eslint.md`).
- **Runtime:** Node.js `v24.18.0` LTS, npm `11.16.0`.
- **Respaldo recuperable:** `<appDataDir>/brain/11c0116c-59d0-44f7-9a12-5b93044c7f44/scratch/backup-pre-lote3/` (`package.json`, `package-lock.json`, `postcss.config.mjs`, `components.json`, `src/app/globals.css`, `eslint-before.json`, `npm-audit-*.json`, `npm-outdated-before.json`, `npm-ls-all-before.txt`, `visual-hashes-before.txt`).

---

## 3. Skills utilizadas

- **`webapp-testing`:** Validación E2E y regresión visual en Chromium mediante `run-e2e-clean.mjs` (48 pruebas).
- **`impeccable` (modo diagnóstico):** Verificación de preservación de tokens, estilos computados, contraste/layout y ausencia de regresiones visuales.
- **`animation-performance` (modo diagnóstico):** Verificación de AOS, carruseles Embla, ausencia de contenido oculto en scroll y `prefers-reduced-motion` sin optimizaciones invasivas fuera de alcance.

---

## 4. Inventario de dependencias visuales y 5. Versiones candidatas y compatibilidad

### Matriz de actualización

| Paquete | Versión anterior | Versión final | Justificación | Compatibilidad | Estado |
|---|---|---|---|---|---|
| `tailwindcss` | `4.1.3` | **`4.3.5`** | Última v4 estable | Next.js 16 + PostCSS v4 | **Actualizado** |
| `@tailwindcss/postcss` | `4.1.3` | **`4.3.5`** | Alineado con `tailwindcss@4.3.5` | [postcss.config.mjs](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/postcss.config.mjs) | **Actualizado** |
| `tailwind-merge` | `3.1.0` | **`3.7.3`** | Soporte mejorado utilidades Tailwind v4 | [src/lib/utils.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/utils.ts) | **Actualizado** |
| `clsx` | `2.1.1` | `2.1.1` | Ya en última versión estable | Node `>=6` | **Conservado** |
| `class-variance-authority` | `0.7.1` | `0.7.1` | Ya en última versión estable | `ui/*` | **Conservado** |
| `@radix-ui/react-alert-dialog` | `1.1.6` | **`1.2.1`** | Parches y soporte React 19 estable | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-avatar` | `1.1.10` | **`1.3.1`** | Última estable React 19 | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-collapsible` | `1.1.12` | **`1.2.1`** | Última estable React 19 | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-dialog` | `1.1.15` | **`1.3.1`** | Última estable React 19 (`sheet.tsx`) | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-dropdown-menu` | `2.1.16` | **`2.2.1`** | Última estable React 19 | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-icons` | `1.3.2` | `1.3.2` | Ya en última versión estable | `react ^19.0.0` | **Conservado** |
| `@radix-ui/react-select` | `2.2.5` | **`2.4.1`** | Última estable React 19 | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-separator` | `1.1.7` | **`1.2.0`** | Última estable React 19 | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-slot` | `1.2.3` | **`1.5.0`** | Última estable React 19 | `react ^19.0.0` | **Actualizado** |
| `@radix-ui/react-tooltip` | `1.2.8` | **`1.4.1`** | Última estable React 19 | `react ^19.0.0` | **Actualizado** |
| `lucide-react` | `0.487.0` | **`1.86.0`** | Major estable; todos los iconos verificados | `react ^19.0.0`, `tsc` `0` | **Actualizado** |
| `embla-carousel-react` | `8.6.0` | `8.6.0` | Ya en última versión estable | `useSyncExternalStore` intacto | **Conservado** |
| `embla-carousel-autoplay` | `8.6.0` | `8.6.0` | Ya en última versión estable | `embla-carousel@8.6.0` | **Conservado** |
| `aos` | `2.3.4` | `2.3.4` | Última versión estable publicada | Compatible Next.js client (`AOSInit`) | **Conservado** |
| `tw-animate-css` | `1.2.5` | **`1.4.0`** | Última estable para Tailwind v4 | `@import "tw-animate-css"` | **Actualizado** |

---

## 6. Tailwind CSS / PostCSS y 7. Configuración y utilidades CSS

- [globals.css](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/globals.css) conserva intactos `@import "tailwindcss"`, `@import "tw-animate-css"`, `@custom-variant dark`, `@theme inline`, `@utility mask-fade-bottom`, tokens `:root` / `.dark` y `@layer base`.
- **Tamaño de CSS compilado (`.next/static/chunks/*.css`):**
  - Baseline: `89499 + 25933 + 88263 = 203,695` bytes.
  - Final (Lote 3): `89499 + 25933 + 90596 = 206,028` bytes (`+2,333` bytes por actualización de `tailwindcss@4.3.5` y `tw-animate-css@1.4.0`).

---

## 8. Radix UI y shadcn/ui y 9. Iconografía

- No se ejecutó `shadcn add --overwrite`, no se migró a Base UI ni al paquete unificado `radix-ui`. La CLI `shadcn` no figura en `package.json` (`dependencies` ni `devDependencies`).
- Se limpiaron **72** paquetes transitivos redundantes al consolidar `@radix-ui/react-*`.
- Todos los iconos importados de `lucide-react@1.86.0` (`Eye`, `EyeClosed`, `Volume2`, `VolumeOff`, `EllipsisVertical`, `ArrowUpRight`, `MapPin`, `Clock3`, etc.) compilan y renderizan SVG correctamente.

---

## 10. Carruseles y galerías y 11. Animaciones

- `embla-carousel-react@8.6.0` y `embla-carousel-autoplay@8.6.0` preservan la suscripción `useSyncExternalStore` en [carousel.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/ui/carousel.tsx) y galerías reales.
- `aos@2.3.4` ([AOSInit.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-invitations/AOSInit.tsx)) inicializa y revela todas las secciones `[data-aos]` (`aos-animate`, `opacity > 0`) en scroll progresivo en Chromium.

---

## 12. Compatibilidad de navegadores y 13. Pruebas de interacción y accesibilidad

- **Navegador probado:** Chromium (Playwright `1.65.1`). WebKit y Firefox no están ejecutados en esta suite (Safari/iOS reales fuera de este entorno).
- **Pruebas nuevas añadidas:**
  - [VisualInteractive.test.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/VisualInteractive.test.tsx) (`5` pruebas reales en Vitest/RTL): `Sheet` (`@radix-ui/react-dialog`, `Escape` + retorno de foco), `AlertDialog`, `Select` con ítem `disabled`, `Carousel` real (`aria-roledescription="carousel"`) e iconos `lucide-react@1.86.0`.
  - [visual-interactions.spec.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/visual-interactions.spec.ts) (`1` prueba E2E real): estilos computados Tailwind v4, carrusel Embla en `/misXV/darinka-raquel`, scroll progresivo AOS (`opacity > 0`), `prefers-reduced-motion: reduce` y `0` errores de consola/hidratación.

---

## 14–16. Regresión visual y rendimiento

### Matriz de regresión visual

| Ruta | Resoluciones | Elemento | Diferencia detectada | Acción | Resultado |
|---|---|---|---|---|---|
| `/`, `/misXV/darinka-raquel`, `/misXV/aimee-sabbagh/[code]`, `/misXV/aimee-sabbagh/confirmacion/[code]`, `/gestor-invitaciones/*` | `390×844`, `768×1024`, `1440×900`, `2560×1080` (`28` baselines) | Página completa | Ninguna (`0` diffs en snapshots) | Ninguna | **28/28 PASS** (`ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0`) |

- Sin desbordamiento horizontal (`scrollWidth <= innerWidth`), `0` errores JS/hidratación y `0` tareas bloqueantes en las interacciones medidas.

---

## 17–21. Validación por grupo, regresión integral, ESLint, npm audit y `npm ci`

### Matriz de validación

| Grupo | Dependencias actualizadas | Pruebas | Vulnerabilidades | Estado |
|---|---|---|---|---|
| Grupo A | `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `tailwind-merge@3.7.3` | `tsc`, `eslint`, `build`, `47/47` Playwright | `0` | **PASS** |
| Grupo B | 9 `@radix-ui/react-*` + `lucide-react@1.86.0` | `tsc`, `eslint`, `121/121` Vitest | `0` | **PASS** |
| Grupos C y D | `tw-animate-css@1.4.0` (`embla`/`aos` conservados) | Suite integral completa | `0` | **PASS** |

- **Regresión integral (Bloque K):**
  - `npx next typegen`: PASS (`0`)
  - `npx tsc --noEmit`: PASS (`0`)
  - `npx eslint . --format json`: **`0` errores, `1` warning** (`datatable.tsx:55`, exit `0`)
  - `7/7` pruebas negativas ESLint: **PASS**
  - `npm run test:coverage` (Vitest): **`126/126` PASS** (`16/16` archivos, `78.84%` Stmts, `66.21%` Branch, `80.86%` Funcs, `80.14%` Lines, exit `0`)
  - `npm run test:known-issues`: **`1/1` KNOWN FAILURE (`DIAG-003`)** (exit `1`)
  - `npm run build` (sintético): **PASS** (`H10_STATIC_SECRET_LEAKS:0`, exit `0`)
  - `run-e2e-clean.mjs` (Playwright): **`48/48` PASS** (`20` E2E + `28` visuales, `PW_CLEAN_EXIT:0`)
  - `npm audit --json` y `npm audit --omit=dev --json`: **`0` vulnerabilidades** (exit `0`)
  - `npm ci` aislado (`scratch/final-ci-lote3`): **`FINAL_NPM_CI_EXIT:0`**, `FINAL_NPM_LS_EXIT:0` (`527` paquetes, `0` vulnerabilidades)

---

## 22–28. Archivos, hallazgos futuros, riesgos, rollback, Git y decisión técnica

- **Archivos modificados:** [package.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/package.json), [package-lock.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/package-lock.json), [registro-hallazgos.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/registro-hallazgos.md).
- **Archivos creados:** [VisualInteractive.test.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/VisualInteractive.test.tsx), [visual-interactions.spec.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/visual-interactions.spec.ts), [02-05-03-modernizacion-tailwind-librerias-visuales.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/02-05-03-modernizacion-tailwind-librerias-visuales.md).
- **Hallazgos para futuras fases (sin modificar diseño actual):**
  1. `AOSInit.tsx` no respeta `prefers-reduced-motion: reduce` (`disable` no configurado).
  2. Typo `data-aos="fade-dowm"` (en lugar de `fade-down`) en páginas de `aimee-sabbagh` y `darinka-raquel`.
  3. Cobertura de pruebas en WebKit/Firefox y dispositivos móviles reales pendiente de ejecutar en matriz multi-navegador.
- **Rollback:** Restaurar `package.json` y `package-lock.json` desde `scratch/backup-pre-lote3/` y ejecutar `npm ci`.
- **Git:** Rama `audit...origin/audit` sin commits ni pushes en este lote.
- **Decisión técnica:** **GO** — Todos los grupos visuales quedaron actualizados a sus últimas versiones estables compatibles, con `0` errores ESLint, `0` vulnerabilidades, `126/126` Vitest, `48/48` Playwright (`ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`) y `npm ci` aislado exitoso.
