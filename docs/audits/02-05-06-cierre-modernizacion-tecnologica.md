# Cierre de la Etapa 3 — Modernización Tecnológica | Invitaciones Virtuales

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`)  
**Alcance:** Consolidación final de los Lotes 1, 2, 2.2A, 2.2B, 3, 4 y 5 sobre el repositorio frontend.

---

## 1. Evolución del stack (Inicial → Final)

| Componente | Diagnóstico inicial (`01`) | Estado final (Cierre Etapa 3) |
|---|---|---|
| Next.js | `15.x` | **`16.4.6`** (App Router + Turbopack) |
| React / React DOM | `19.0.x` | **`19.3.1`** |
| TypeScript | `5.x` | **`6.0.3`** (`strict: true`) |
| Tailwind CSS / PostCSS | `4.0.x` | **`4.3.5`** / **`4.3.5`** |
| `tailwind-merge` / `tw-animate-css` | `3.x` / `1.2.5` | **`3.7.3`** / **`1.4.0`** |
| Radix UI (9 primitivas) | `1.1.x`–`2.2.x` | **Últimas estables React 19** (`1.2.0`–`2.4.1`) |
| `lucide-react` | `0.487.0` | **`1.86.0`** |
| Axios / js-cookie / Zod | `1.12.2` / `3.0.5` / `4.1.5` | **`1.21.1`** / **`3.0.8`** / **`4.6.7`** (`jitless: true`) |
| React Hook Form / Resolvers | `7.62.0` / `5.2.1` | **`7.92.0`** / **`7.0.10`** |
| ESLint / `eslint-config-next` | `8.x` | **`9.39.5`** / **`16.4.6`** |
| Vitest / `@vitest/coverage-v8` / Playwright | Inexistente | **`5.1.2`** / **`5.1.2`** / **`1.65.1`** |
| Runtime de referencia | No estandarizado | **Node.js `24.18.0` LTS** (`>=24.18.0 <25`) + **npm `11.16.0`** (`>=11.16.0 <12`) |

---

## 2. Evolución de seguridad, ESLint y pruebas

- **Vulnerabilidades npm (`DIAG-001`):** `17` totales (`1` crítica en Next.js) → **`0` en producción** (`npm audit --omit=dev`) y **`0` totales** (`npm audit`).
- **CSP `eval` (`SEC-004`):** `1` infracción `script-src` `eval` por Zod JIT en `/login` → **`0` infracciones** mediante `z.config({ jitless: true })` ([zod-config.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/validation/zod-config.ts)), validado permanentemente en [headers-csp-privacy.spec.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/headers-csp-privacy.spec.ts).
- **ESLint (`DIAG-008`, `DIAG-017`, `DIAG-018`):** `17` errores preexistentes → **`0` errores** (`1` warning preexistente documentado en `datatable.tsx:55`, `7/7` pruebas negativas PASS).
- **Cobertura y pruebas automatizadas (`DIAG-007`):**
  - Vitest: `0` → **`134/134` PASS** (`18/18` archivos, **`78.85%` Statements**, `66.21%` Branch, `80.86%` Funcs, `80.15%` Lines).
  - Playwright E2E + Visual: `0` → **`48/48` PASS** (`20` E2E + `28` comparaciones visuales, `PW_CLEAN_EXIT:0`, `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`).
  - Defectos conocidos: `7` iniciales → **`1`** restante documentado (`DIAG-003` cookie arbitraria en `known-defects.test.ts`).

---

## 3. Inventario de pendientes y riesgos fuera de alcance

1. **ESLint 10 (`10.16.0`):** Pendiente hasta que `eslint-plugin-react`, `eslint-plugin-import` y `eslint-plugin-jsx-a11y` soporten ESLint 10 sin forzar `peerDependencies`.
2. **TypeScript 7 (`7.0.2`):** Pendiente hasta que `typescript-eslint` soporte `>=7.0`.
3. **TanStack Table 9 (`9.3.1`) y warning `react-hooks/incompatible-library` (`datatable.tsx:55`):** Pendiente para refactorización administrativa.
4. **Playwright (`1.65.1`) y matriz multi-navegador (Firefox/WebKit/móviles reales):** Reservado para la Fase 03 de consolidación de pruebas.
5. **AOS y `prefers-reduced-motion: reduce` + typo `data-aos="fade-dowm"`:** Documentado para fase visual/accesibilidad.
6. **Seguridad y arquitectura fuera de alcance:** `DIAG-003` / `SEC-001` / `SEC-002` (Lote S3 y backend externo pospuestos), activación estricta completa de `script-src` CSP (`SEC-004`) y escaneo Semgrep bloqueado en entorno local.

---

## 4. Preparación para la Etapa 4 / Fase 03

El proyecto queda con instalación reproducible (`npm ci` limpio en copia aislada), validación automática de runtime (`devEngines` + `scripts/check-runtime.mjs`), runner Playwright limpio (`scripts/run-e2e-clean.mjs`), `0` errores de tipado/lint y `0` vulnerabilidades npm reportadas, listo para iniciar la **Fase 03 — Consolidación de pruebas** o la auditoría de arquitectura cuando el propietario lo indique.
