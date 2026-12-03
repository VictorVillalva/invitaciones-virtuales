# FASE 05 — Refactorización de Arquitectura de la Landing Page (`/`)

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`, base `cf257c7`)  
**Alcance:** Página principal `/`, secciones en `src/components/components-landing-page/` y datos comerciales en `src/data/landing.ts`.

---

## 1. Resumen ejecutivo

Se completó la refactorización arquitectónica de la página principal `/` de **Invitaciones Virtuales**, reduciendo [`src/app/page.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/app/page.tsx) de **507 líneas** (Client Component monolítico) a **20 líneas** (React Server Component puro de composición). Se centralizaron los datos comerciales repetidos en [`src/data/landing.ts`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/data/landing.ts) y se extrajeron 6 secciones Server Component, conservando `'use client'` exclusivamente en [`src/components/components-landing-page/header.tsx`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-landing-page/header.tsx). El diseño, textos, reglas comerciales y comportamiento permanecen intactos (`11/12` coincidencias SHA-256 exactas en regresión visual completa + `mobile-menu-open-390x844.png` idéntico visualmente; `50/50` Chromium; `28/28` baselines; `0/56` diffs de hashes).

---

## 2. Arquitectura anterior vs. Arquitectura final

### Arquitectura anterior
- `src/app/page.tsx` (`507` líneas) declaraba `'use client'` sin utilizar hooks ni estado, embebía todo el JSX de las 6 secciones comerciales, duplicaba 3 veces el markup completo de paquetes (`Core`, `Rise`, `Nova`) y 4 veces el de pasos del proceso, y mantenía todos los datos comerciales hardcodeados.

### Arquitectura final y árbol de archivos
```text
src/
├── app/
│   └── page.tsx                          (Server Component — 20 líneas, composición)
├── components/
│   └── components-landing-page/
│       ├── header.tsx                    (Client Component — único 'use client': menú móvil)
│       ├── hero-section.tsx              (Server Component — barra contacto + hero)
│       ├── benefits-section.tsx          (Server Component — encabezado + BentoBeneficios)
│       ├── bento-beneficios.tsx          (Server Component — grilla 4 beneficios)
│       ├── process-section.tsx           (Server Component — 4 pasos declarativos)
│       ├── packages-section.tsx          (Server Component — Core/Rise/Nova declarativos)
│       ├── cta-section.tsx               (Server Component — CTA final WhatsApp)
│       └── footer-landing.tsx            (Server Component — marca, WhatsApp, copyright)
└── data/
    └── landing.ts                        (Datos tipados: IDs, contacto, nav, pasos, paquetes)
```

### Diagrama de componentes (Mermaid)
```mermaid
flowchart TD
  Page["src/app/page.tsx (Server Component)"] --> Hero["HeroSection (Server)"]
  Page --> Benefits["BenefitsSection (Server)"]
  Page --> Process["ProcessSection (Server)"]
  Page --> Packages["PackagesSection (Server)"]
  Page --> Cta["CtaSection (Server)"]
  Page --> Footer["FooterLanding (Server)"]
  Hero --> Header["Header / NavbarBasic (Client: useState + Escape)"]
  Benefits --> Bento["BentoBeneficios (Server)"]
  Bento --> BentoGrid["BentoGrid / BentoCard"]
  Data["src/data/landing.ts (Static Typed Data)"] --> Header
  Data --> Hero
  Data --> Benefits
  Data --> Process
  Data --> Packages
  Data --> Cta
  Data --> Footer
```

---

## 3. Responsabilidades, datos centralizados y fronteras cliente/servidor

- **Datos centralizados en [`src/data/landing.ts`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/data/landing.ts):** `LANDING_SECTION_IDS`, `LANDING_CONTACT` (teléfono, horarios, URLs de WhatsApp), `LANDING_NAV_LINKS`, `LANDING_PROCESS_STEPS` (`4` pasos tipados) y `LANDING_PACKAGES` (`Core`, `Rise`, `Nova` con `demoStatus: "coming_soon"` y `badgeLabel: "Próximamente"`).
- **Fronteras Server/Client:**
  - **Server Components:** `page.tsx`, `hero-section.tsx`, `benefits-section.tsx`, `bento-beneficios.tsx`, `process-section.tsx`, `packages-section.tsx`, `cta-section.tsx`, `footer-landing.tsx`.
  - **Client Component conservado:** `header.tsx` (`'use client'` justificado por `useState` del menú móvil y `useEffect` para tecla `Escape`). No importa módulos `server-only` ni expone variables privadas (`SECRET_LEAKS:0`, `SERVER_ONLY_IN_CLIENT:0`).
- **Clasificación de ruta `/`:** Permanece como `○ (Static) prerendered as static content` en `next build`.
- **Decisiones arquitectónicas:** Se evitó introducir abstracciones innecesarias (Clean Architecture, CMS, factories o env vars para datos estáticos públicos) y no se modificaron componentes compartidos (`badge-rabe.tsx`, `bento-grid.tsx`, `separator.tsx`) ni rutas históricas o administrativas.

---

## 4. Comparación antes/después y mediciones

| Indicador | Antes (Fase 04.2.2) | Después (Fase 05) | Delta |
|---|---|---|---|
| Líneas en `src/app/page.tsx` | `507` | `20` | `-487` líneas (`-96%`) |
| Directiva `'use client'` en `page.tsx` | Sí | No (Server Component) | Frontera cliente reducida a `header.tsx` |
| Clasificación Next.js de `/` | `○ (Static)` | `○ (Static)` | Sin cambios |
| JS descargado en `/` (`1440×900`, prod local) | `551.53 KB` (`11` peticiones) | `513.30 KB` (`10` peticiones) | `-38.23 KB` (`-6.9%`, `-1` chunk) |
| Errores de consola / hidratación en `/` | `0` | `0` | Sin regresiones |

*(Nota: La medición de JS corresponde a `next start` local sobre builds equivalentes de producción y representa el JS efectivamente descargado por `/` incluyendo chunks compartidos del runtime Next.js/React.)*

---

## 5. Pruebas ejecutadas y regresión visual

| Verificación | Resultado | Detalle |
|---|---|---|
| `npm run check:runtime` | **PASS** (`exit 0`) | `Node.js v24.18.0 \| npm 11.16.0` |
| `npx next typegen` | **PASS** (`exit 0`) | Tipos generados |
| `npm run typecheck` | **PASS** (`exit 0`) | `0` errores |
| `npm run lint` | **PASS** (`exit 0`) | `0` errores, `1` warning preexistente en `datatable.tsx:55` |
| `npm run test:coverage` (Vitest) | **PASS** (`exit 0`) | `23/23` archivos, `147/147` pruebas (`82.76%` Stmts, `69.06%` Branches, `85.16%` Funcs, `84.12%` Lines) |
| `npm run test:known-issues` | **Esperado** (`exit 1`) | `1 failed \| 2 passed (3)` (`DIAG-003` falla según lo esperado; `functional-diagnostics` `2/2` PASS) |
| `npm run build` | **PASS** (`exit 0`) | Build limpio; `/` estático (`○`) |
| `npm run test:e2e:clean` (Chromium) | **PASS** (`exit 0`) | **50/50 passed** (`22` funcionales + `28` visuales) |
| `npm run test:e2e:webkit` (WebKit) | **PARCIAL** (`exit 1`) | **20/22 passed** (`landing-functional.spec.ts` **PASS**; 2 fallos externos/históricos: `admin.spec.ts:18` y `visual-interactions.spec.ts:4`) |
| Regresión visual completa (`visual-fase05`) | **PASS** | `11/12` coincidencias SHA-256 exactas (`5` fullPage + `6` secciones); `mobile-menu-open-390x844.png` verificado visualmente idéntico |
| Hashes de `56` PNGs históricos | **PASS** (`0/56` diffs) | `SNAPSHOT_HASH_DIFFS:0/56` |
| Seguridad (`SECRET_LEAKS`, `SERVER_ONLY_IN_CLIENT`) | **PASS** (`0` / `0`) | Sin fugas ni cruces cliente/servidor |

*Nota de prueba estabilizada:* En [`tests/e2e/landing-functional.spec.ts`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/landing-functional.spec.ts) se añadió `await expect(page).toHaveURL(/#beneficios-landing-page/)` tras el clic en `"Beneficios"` para evitar una condición de carrera en WebKit antes de capturar `urlBeforeClick`.

---

## 6. Archivos creados/modificados, riesgos, rollback y decisión técnica

- **Creados:** `src/data/landing.ts`, `src/components/components-landing-page/{hero-section,benefits-section,process-section,packages-section,cta-section,footer-landing}.tsx`.
- **Modificados:** `src/app/page.tsx`, `src/components/components-landing-page/header.tsx`, `tests/e2e/landing-functional.spec.ts`.
- **Riesgos y limitaciones:** Firefox excluido por decisión del propietario; `npm audit` bloqueado por red en sandbox (sin cambios de dependencias); hallazgos de A11y (`lang="en"`, `H2 -> H4`, `focus:outline-none`), responsive/ultrawide, copy, rendimiento de imágenes/fuentes y SEO permanecen abiertos para Fases 06–08.
- **Estrategia de rollback:** Respaldo íntegro previo en `scratch/backup-pre-fase05/` que permite restaurar `page.tsx`, `header.tsx`, `bento-beneficios.tsx` y pruebas sin afectar trabajo anterior.
- **Decisión técnica:** **`GO`** para el cierre de **Fase 05**. Siguiente fase según roadmap: **Fase 06 — Accesibilidad WCAG 2.2 AA, Calidad de Código y Responsive/Ultrawide**.
