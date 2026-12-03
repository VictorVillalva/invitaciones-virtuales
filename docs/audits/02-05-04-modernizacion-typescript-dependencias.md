# FASE 02.5.4 — Lote 4: Modernización de TypeScript y Dependencias Restantes | Invitaciones Virtuales

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`) — Commit base: `cf257c7` (con trabajo acumulado de Lotes 2.2B y 3 en árbol de trabajo)  
**Alcance:** Modernización de TypeScript (`5.8.3 → 6.0.3`), formularios/resolvers (`react-hook-form@7.92.0`, `@hookform/resolvers@7.0.10`), herramientas de pruebas (`@vitejs/plugin-react@6.3.1`, `@testing-library/user-event@14.6.14`), evaluación de `@tanstack/react-table` y remediación de la infracción CSP `eval` de Zod mediante `z.config({ jitless: true })`.

---

## 1. Resumen ejecutivo

Se completó exitosamente el **Lote 4**, cerrando la etapa de modernización tecnológica del frontend:

- **TypeScript (`5.8.3 → 6.0.3`):** Validado previamente en entorno aislado (`scratch/test-ts6`) y aplicado al proyecto conservando `strict: true` en [tsconfig.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tsconfig.json) con `0` errores y `0` cambios requeridos en código fuente. TypeScript `7.0.2` queda bloqueado por `typescript-eslint@8.74.0` (`<6.1.0`).
- **Formularios y validaciones:** Actualizados `react-hook-form` (`7.62.0 → 7.92.0`) y `@hookform/resolvers` (`5.2.1 → 7.0.10`) preservando al 100% los esquemas Zod (`4.6.7`), mensajes, límites y `DIAG-004` resuelto.
- **Solución CSP `eval` en Zod (`1 → 0` infracciones):** Centralizado `z.config({ jitless: true })` en [zod-config.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/validation/zod-config.ts) e importado en todos los consumidores de Zod (`loginForm.tsx`, `session.ts`, `useSearch.ts`, `rsvp.schema.ts`, `spotify.schema.ts`), reduciendo las infracciones CSP en `/gestor-invitaciones/login` de **`1`** (`script-src` `eval`) a **`0`** (`CSP_VIOLATIONS_COUNT:0`).
- **TanStack Table y pruebas:** Se conserva `@tanstack/react-table@8.21.3` (v9.3.1 es reescritura major con cambios incompatibles) y se añaden pruebas reales de `DataTable` ([DataTable.test.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/DataTable.test.tsx)).
- **Calidad y regresión:** **`128/128`** Vitest PASS (`78.85%` Stmts V8), **`48/48`** Playwright PASS (**`20`** E2E + **`28`** visuales, `PW_CLEAN_EXIT:0`), **`7/7`** pruebas negativas ESLint PASS, **`0` errores ESLint** (`1` warning preexistente `datatable.tsx:55`), `tsc` PASS (`0`), `next build` PASS (`0`), **`H10_STATIC_SECRET_LEAKS:0`**, **`ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`**, **`0` vulnerabilidades** (`npm audit` y `npm audit --omit=dev`) y **`npm ci` aislado exitoso**.
- **Decisión técnica:** **GO** para el **Lote 4**.

---

## 2. Estado inicial y respaldo

- **Git inicial:** Rama `audit...origin/audit` (`cf257c7` + trabajo local de Lotes 2.2B y 3).
- **Runtime:** Node.js `v24.18.0` LTS, npm `11.16.0`.
- **Respaldo recuperable:** `<appDataDir>/brain/11c0116c-59d0-44f7-9a12-5b93044c7f44/scratch/backup-pre-lote4/` (`package.json`, `package-lock.json`, `tsconfig.json`, `vitest.config.ts`, `vitest.known-issues.config.ts`, `playwright.config.ts`, `eslint-before.json`, `npm-audit-*.json`, `npm-outdated-before.json`, `npm-ls-all-before.txt`, `visual-hashes-before.txt`).

---

## 3. Skills utilizadas

- **`webapp-testing`:** Reproducción y verificación post-remediación de infracciones CSP en Chromium real, pruebas funcionales E2E y regresión visual (`run-e2e-clean.mjs`).
- **`code-security`:** Evaluación de `z.config({ jitless: true })` frente a `unsafe-eval`, preservación de `SEC-004`, BFFs y ausencia de fugas estáticas.

---

## 4. Inventario completo de dependencias restantes

### Matriz de versiones

| Dependencia | Versión anterior | Versión final | Justificación | Compatibilidad | Estado |
|---|---|---|---|---|---|
| `typescript` | `5.8.3` | **`6.0.3`** | Última minor 6.0 estable dentro de `<6.1.0` | `typescript-eslint@8.74.0`, Next 16, Vitest 5 | **Actualizado** |
| `@types/node` | `24.19.4` | `24.19.4` | Última `24.x` alineada con Node 24 LTS (`26.x` descartada) | Node `24.18.0` | **Conservado** |
| `@types/react` | `19.3.3` | `19.3.3` | Ya en última versión estable | React `19.3.1` | **Conservado** |
| `@types/react-dom` | `19.3.0` | `19.3.0` | Ya en última versión estable | React DOM `19.3.1` | **Conservado** |
| `@types/js-cookie` | `3.0.6` | `3.0.6` | Ya en última versión estable | `js-cookie@3.0.8` | **Conservado** |
| `react-hook-form` | `7.62.0` | **`7.92.0`** | Última v7 estable | `react ^19`, `zod@4.6.7` | **Actualizado** |
| `@hookform/resolvers` | `5.2.1` | **`7.0.10`** | Soporte estable `zod ^4.0.0` y `react-hook-form ^7.55.0` | `loginForm.test.tsx`, `real-libraries.test.ts` | **Actualizado** |
| `@tanstack/react-table` | `8.21.3` | `8.21.3` | Última `8.x`; `9.3.1` requiere migración major de API | `datatable.tsx` | **Conservado** |
| `vitest` / `@vitest/coverage-v8` | `5.1.2` | `5.1.2` | Ya en última versión estable | Node 24, Vite 8 | **Conservado** |
| `@vitejs/plugin-react` | `6.3.0` | **`6.3.1`** | Patch estable | Vite 8 / Vitest 5 | **Actualizado** |
| `jsdom` | `31.0.1` | `31.0.1` | Ya en última versión estable | Node 24 | **Conservado** |
| `@testing-library/react` / `dom` / `jest-dom` | `16.3.3` / `10.4.2` / `8.0.0` | `16.3.3` / `10.4.2` / `8.0.0` | Ya en última versión estable | React 19, Vitest 5 | **Conservado** |
| `@testing-library/user-event` | `14.6.13` | **`14.6.14`** | Patch estable | `@testing-library/dom >=7.21.4` | **Actualizado** |
| `@playwright/test` | `1.65.1` | `1.65.1` | Conservado para preservar binario Chromium y 28 snapshots | `run-e2e-clean.mjs` | **Conservado** |

---

## 5–8. Evaluación de TypeScript, `tsconfig.json` y definiciones de tipos

- **TypeScript 5.9.3 vs 6.0.3 vs 7.0.2:** `typescript@6.0.3` pasó `next typegen`, `tsc --noEmit`, `eslint` y `vitest` (`126/126`) en prueba aislada (`scratch/test-ts6`) sin advertencias ni cambios en [tsconfig.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tsconfig.json) (`strict: true`, `target: ES2017`, `moduleResolution: bundler`, `jsx: react-jsx`). `typescript@7.0.2` queda bloqueado por `typescript-eslint@8.74.0` (`peerDependencies: >=4.8.4 <6.1.0`).
- **Definiciones y ambientales:** [src/types/aos.d.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/types/aos.d.ts) y [src/types/index.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/types/index.ts) preservados intactos. `@types/aos` no está instalado ni es necesario mientras exista `aos.d.ts`.

---

## 9–14. Formularios, TanStack Table y herramientas de pruebas

### Matriz de validaciones

| Formulario o schema | Entrada | Resultado anterior | Resultado final | Estado |
|---|---|---|---|---|
| `loginSchema` (`LoginForm` + `zodResolver`) | Usuario `<3` / válido | Error min 3 / `POST` JSON + cookie | Idéntico (`loginForm.test.tsx` 6/6) | **PASS** |
| `rsvp.schema.ts` | Payloads válidos / inválidos / estrictos | Validación estricta (`rsvp-bff.test.ts` 14/14) | Idéntico | **PASS** |
| `spotify.schema.ts` | Query / trackUri / event | Validación estricta (`spotify-bff.test.ts` 9/9) | Idéntico | **PASS** |
| `session.ts` (`userDataSchema`) | JSON válido / corrupto | `readStoredUserData` con `try/catch` (`session.test.ts` 6/6) | Idéntico | **PASS** |
| `useConfirmacion` | Confirmación / fallo 500 | Espera HTTP 200 (`DIAG-004`, `useConfirmacion.test.ts` 22/22) | Idéntico | **PASS** |

- **TanStack Table (`@tanstack/react-table@8.21.3`):** El warning `react-hooks/incompatible-library` en [datatable.tsx:55](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-admin/datatable/datatable.tsx#L55) continúa documentado sin impacto en runtime (React Compiler desactivado). Se añadió [DataTable.test.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/DataTable.test.tsx) (`2/2` PASS: renderizado, búsqueda, estado vacío, ordenamiento y paginación).

---

## 15–16. Evaluación de Zod `jitless` y estado de CSP

- **Comprobación inicial (Bloque G.1) sobre build de producción:**
  - Ruta: `/gestor-invitaciones/login`
  - Directiva CSP: `script-src` (`disposition: "report"`)
  - `blockedURI`: `"eval"`
  - `sourceFile`: `http://127.0.0.1:3000/_next/static/chunks/3nz8508-bb4vi.js` (`lineNumber: 1`, `columnNumber: 5797`)
  - Origen: `zod@4.6.7` compilando el primer esquema con `new Function("")`.
- **Solución aplicada (Bloque G.2/G.3):** Creación de [zod-config.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/validation/zod-config.ts) con `z.config({ jitless: true })` importado antes de cualquier esquema en `loginForm.tsx`, `session.ts`, `useSearch.ts`, `rsvp.schema.ts` y `spotify.schema.ts`.
- **Resultado verificado en Chromium sobre build fresco:** **`CSP_VIOLATIONS_COUNT:0`** (`CSP_VIOLATIONS:[]` en `/`, `/misXV/darinka-raquel`, `/misXV/aimee-sabbagh/INV-SYNTH-001` y `/gestor-invitaciones/login`), sin añadir `unsafe-eval` y manteniendo intactas la CSP aplicada y Report-Only (`SEC-004`).

---

## 17–23. Pruebas, regresión integral, cobertura, auditoría npm e instalación limpia

### Matriz de regresión

| Comprobación | Línea base (Lote 3) | Resultado final (Lote 4) | Código de salida | Evidencia |
|---|---|---|---|---|
| `npx next typegen` | PASS | **PASS** | `0` | `.next/types` generado |
| `npx tsc --noEmit` | PASS | **PASS** (`TypeScript 6.0.3`) | `0` | `0` errores |
| `npx eslint . --format json` | `0` errores (`1` warning) | **`0` errores (`1` warning)** | `0` | `eslint-after.json` |
| Pruebas negativas ESLint | `7/7` PASS | **`7/7` PASS** | `1` esperado/caso | Hooks, TS, a11y, Next |
| `npm run test:coverage` (Vitest) | `126/126` (`78.84%`) | **`128/128` (`78.85%` Stmts, `17/17`, `12.02s`)** | `0` | `66.21%` Branch, `80.86%` Funcs, `80.15%` Lines |
| `npm run test:known-issues` | `1/1` (`DIAG-003`) | **`1/1` KNOWN FAILURE (`DIAG-003`)** | `1` | Conservado |
| `npm run build` (sintético) | PASS | **PASS** (`H10_STATIC_SECRET_LEAKS:0`) | `0` | Turbopack `16.4.6` |
| `run-e2e-clean.mjs` (Playwright) | `48/48` | **`48/48` (`20` E2E + `28` visuales, `PW_CLEAN_EXIT:0`)** | `0` | `1.6m` |
| Hashes SHA-256 snapshots | `ACTIVE:0 \| ORIG:0` | **`ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0`** | `0` | Snapshots intactos |
| CSP `eval` probe (`/login`) | `1` infracción (`eval`) | **`0` infracciones (`CSP_VIOLATIONS_COUNT:0`)** | `0` | Chromium real |
| `npm audit` / `npm audit --omit=dev` | `0` / `0` | **`0` / `0`** | `0` / `0` | `npm-audit-after.json` |
| `npm ci` aislado (`scratch/final-ci-lote4`) | PASS | **PASS** (`529` paquetes, `0` vulns) | `0` | `FINAL_NPM_LS_EXIT:0` |

---

## 24–30. Archivos, dependencias pendientes, riesgos, rollback, Git y decisión técnica

### Inventario de dependencias pendientes

| Paquete | Versión actual | Versión candidata | Bloqueo | Acción futura |
|---|---|---|---|---|
| `eslint` | `9.39.5` | `10.16.0` | `peerDependencies` de plugins de `eslint-config-next` (Lote 2.2B) | Migrar al publicar soporte upstream |
| `typescript` | `6.0.3` | `7.0.2` | `typescript-eslint@8.74.0` (`<6.1.0`) | Migrar cuando `typescript-eslint` soporte TS 7 |
| `@tanstack/react-table` | `8.21.3` | `9.3.1` | Cambio major de API y warning React Compiler | Evaluar en refactorización administrativa |
| `@types/node` | `24.19.4` | `26.6.11` | Runtime actual es Node `24.18.0` LTS | Alinear al migrar runtime a Node 26+ |
| `@playwright/test` | `1.65.1` | `1.65.2` | Evitar cambio de binario/rasterizado en 28 snapshots | Actualizar en Fase 03 (multi-navegador) |

- **Archivos modificados/creados en Lote 4:** [package.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/package.json), [package-lock.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/package-lock.json), [zod-config.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/validation/zod-config.ts), [loginForm.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-admin/loginForm.tsx), [session.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/auth/session.ts), [useSearch.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/hooks/useSearch.ts), [rsvp.schema.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/validation/rsvp.schema.ts), [spotify.schema.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/validation/spotify.schema.ts), [DataTable.test.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/components/DataTable.test.tsx), [registro-hallazgos.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/registro-hallazgos.md), [02-05-04-modernizacion-typescript-dependencias.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/02-05-04-modernizacion-typescript-dependencias.md).
- **Rollback:** Restaurar desde `scratch/backup-pre-lote4/`, revertir `zod-config.ts` / imports de `zod` y ejecutar `npm ci`.
- **Git:** Rama `audit...origin/audit` (sin commits ni pushes nuevos en este lote).
- **Decisión técnica:** **GO** — TypeScript `6.0.3` y dependencias restantes actualizadas con `0` errores, `0` vulnerabilidades, `0` infracciones CSP `eval`, `128/128` Vitest, `48/48` Playwright y `npm ci` aislado exitoso.
