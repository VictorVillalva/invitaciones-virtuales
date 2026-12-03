# FASE 02.5.2 — Lote 2.2B: Modernización de ESLint y Remediación de Vulnerabilidades de Desarrollo | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `cf257c7`  
**Alcance:** Evaluación de migración a ESLint 10 y remediación de las 3 vulnerabilidades de desarrollo restantes (`@humanfs/node`, `brace-expansion`, `flatted`), preservando la línea base del Lote 2.2A (`0` errores ESLint, controles de seguridad, `121/121` Vitest, `47/47` Playwright).

---

## 1. Resumen ejecutivo

Se evaluó la migración a **ESLint `10.16.0`** frente a la remediación transitiva compatible sobre **ESLint `9.39.5`**. Aunque `eslint-config-next@16.4.6` declara `peerDependencies.eslint >= 9.0.0`, sus dependencias directas **`eslint-plugin-react@7.37.5`**, **`eslint-plugin-import@2.32.0`** y **`eslint-plugin-jsx-a11y@6.10.2`** (en sus últimas versiones estables) continúan declarando compatibilidad únicamente hasta **`eslint ^9`** (`npm warn ERESOLVE overriding peer dependency` al instalar `eslint@10.16.0`) y mantienen `minimatch@3.1.5` con `brace-expansion <= 1.1.20` vulnerable.

Por ello se seleccionó la **Estrategia B (Remediación compatible conservando ESLint 9.39.5)**:

- **Vulnerabilidades remediadas (`3 → 0`):** `npm audit` completo bajó de **3** (`2` altas, `1` moderada) a **0** (`total: 0`, exit **`0`**); `npm audit --omit=dev` se mantiene en **0** (exit **`0`**).
- **Sin `overrides` ni dependencias forzadas:** `package.json` no requirió modificaciones; únicamente se actualizaron en `package-lock.json` las dependencias transitivas `dev` dentro de sus rangos semver compatibles (`@humanfs/node` `0.16.6 → 0.16.8`, `brace-expansion` `1.1.12 → 1.1.22`, `flatted` `3.3.3 → 3.5.1`).
- **Reglas y calidad preservadas:** **`0` errores** ESLint (`1` warning preexistente justificado en `datatable.tsx:55`), **7/7 pruebas negativas** detectadas, **`0` diferencias** en `eslint --print-config`, **`121/121`** Vitest PASS (`78.84%` Stmts V8), **`47/47`** Playwright PASS (`PW_CLEAN_EXIT:0`), **`ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`** y **`H10_STATIC_SECRET_LEAKS:0`**.
- **Decisión técnica:** **CONDITIONAL GO** (migración major a ESLint 10 bloqueada de forma segura por `peerDependencies` upstream; remediación de seguridad 100% completada).

---

## 2. Estado inicial y respaldo

- **Git inicial:** Rama `audit...origin/audit`, commit `cf257c7`.
- **Runtime:** Node.js `v24.18.0`, npm `11.16.0`.
- **Línea base verificada:** `0` errores ESLint (`1` warning en `datatable.tsx:55`, exit `0`), `npm audit --omit=dev` = `0`, `npm audit` = `3` (`1` moderada, `2` altas), `56` PNGs en `tests/e2e/baseline-screenshots/` (`28` activas + `28` originales `__`).
- **Respaldo recuperable:** Guardado fuera del workspace en `<appDataDir>/brain/11c0116c-59d0-44f7-9a12-5b93044c7f44/scratch/backup-pre-2-2b/` (`package.json`, `package-lock.json`, `eslint.config.mjs`, `eslint-before.json`, `npm-audit-before.json`, `npm-audit-prod-before.json`, `npm-ls-all-before.txt`, `npm-outdated-before.json`, `npm-explain.txt`, `visual-hashes-before.txt` y `print-config/` de 8 archivos representativos).

---

## 3. Skills utilizadas

- **`code-security`:** Análisis de advisories (CWE-22, CWE-400, CWE-407, CWE-674, CWE-770, CWE-915, CWE-1321), impacto en entorno de desarrollo/CI y preservación de controles de seguridad existentes.
- **`webapp-testing`:** Validación E2E y regresión visual en Chromium mediante `run-e2e-clean.mjs` sobre build de producción sintético.

---

## 4. Inventario de vulnerabilidades y 5. Advisories verificados

### Diagnóstico inicial (`npm audit --json` / `npm ls`)

| Paquete | Versión actual | Advisory / GHSA | Severidad | Dependencia padre | Primera versión corregida | Remediación |
|---|---|---|---|---|---|---|
| `@humanfs/node` | `0.16.6` | `1158499` / `GHSA-p498-v437-472g` (CWE-22, `<0.16.8`) | Moderada | `eslint@9.39.5` (`^0.16.6`) | `0.16.8` | `npm update @humanfs/node` → **`0.16.8`** |
| `brace-expansion` | `1.1.12` *(5.1.2 ya sano)* | `1115540` (`GHSA-f886-m6hf-6m8v`), `1123897` (`GHSA-3jxr-9vmj-r5cp`), `1130588` (`GHSA-mh99-v99m-4gvg`), `1130737` (`GHSA-rgw5-rvv9-x895`), `1240100` (`GHSA-q2hr-2g5m-vwhr`), `1240104` (`GHSA-qhr7-859c-m2p7`), `1240108` (`GHSA-6j4f-fj2g-mc7p`) (`<=1.1.20`) | Alta | `minimatch@3.1.5` (`^1.1.7`) bajo `@eslint/eslintrc`, `eslint@9.39.5`, `@eslint/config-array`, `eslint-plugin-import`, `eslint-plugin-jsx-a11y`, `eslint-plugin-react` | `1.1.21` | `npm update brace-expansion` → **`1.1.22`** |
| `flatted` | `3.3.3` | `1114526` (`GHSA-25h7-pfq9-p65f`, `<3.4.0`), `1241196` (`GHSA-rf6f-7fwh-wjgh`, `<=3.4.1`) | Alta | `flat-cache@4.0.1` (`^3.2.9`) ← `file-entry-cache@8.0.0` ← `eslint@9.39.5` | `3.4.2` | `npm update flatted` → **`3.5.1`** |

- **`cross-spawn`:** Permanece en `7.1.2` (sin vulnerabilidades).
- **Condiciones de explotación e impacto en dev/CI:** Entradas maliciosas en globs/archivos de caché/copias recursivas de ESLint pueden provocar DoS por agotamiento de memoria/pila (`brace-expansion`, `flatted`), prototype pollution en deserialización de caché (`flatted`) o seguimiento de symlinks en copia recursiva (`@humanfs/node`).

---

## 6. Compatibilidad de ESLint 10 y 7. Compatibilidad de plugins

| Paquete | Instalado | Candidato estable | Peer dependencies (`eslint`) | Compatible ESLint 10 | Evidencia |
|---|---|---|---|---|---|
| `eslint` | `9.39.5` | `10.16.0` | N/A | N/A | `npm view eslint@latest` |
| `eslint-config-next` | `16.4.6` | `16.4.6` | `>=9.0.0` | Declarado, pero arrastra plugins v9 | `npm view eslint-config-next@16.4.6` |
| `@next/eslint-plugin-next` | `16.4.6` | `16.4.6` | Sin restricción bloqueante | Sí | `npm view @next/eslint-plugin-next@latest` |
| `eslint-plugin-react-hooks` | `7.1.1` | `7.1.1` | `^3..^9 \|\| ^10.0.0` | Sí | `npm view eslint-plugin-react-hooks@latest` |
| `typescript-eslint` | `8.74.0` | `8.74.0` | `^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0` | Sí | `npm view typescript-eslint@latest` |
| `eslint-import-resolver-typescript` | `3.10.0` | `4.4.5` | `*` | Sí | `npm view` |
| `eslint-plugin-react` | `7.37.5` | `7.37.5` | `^3..^8 \|\| ^9.7` | **NO** | `npm warn ERESOLVE` al instalar ESLint 10; usa APIs legacy en reglas |
| `eslint-plugin-import` | `2.32.0` | `2.32.0` | `^2..^8 \|\| ^9` | **NO** | `npm warn ERESOLVE` al instalar ESLint 10 |
| `eslint-plugin-jsx-a11y` | `6.10.2` | `6.10.2` | `^3..^8 \|\| ^9` | **NO** | `npm warn ERESOLVE` al instalar ESLint 10 |

---

## 8. Requisitos de Node.js

- **Runtime utilizado en todas las comprobaciones:** Node.js **`v24.18.0`** LTS y npm **`11.16.0`**.
- **Compatibilidad:** `package.json` declara `engines.node >= 22.22.2`. ESLint `9.39.5`, `@humanfs/node@0.16.8` (`>=18.18.0`), Next.js `16.4.6`, Vitest `5.1.2` y Playwright `1.65.1` son totalmente compatibles con Node.js `24.18.0` LTS.

---

## 9. Estrategias evaluadas y 10. Estrategia seleccionada

- **Estrategia A (`eslint@10.16.0`) — Rechazada por bloqueo de `peerDependencies`:** En prueba aislada (`scratch/test-eslint10`), `npm install --save-dev eslint@10.16.0` generó **3 advertencias `npm warn ERESOLVE overriding peer dependency`** (por `eslint-plugin-react@7.37.5`, `eslint-plugin-import@2.32.0` y `eslint-plugin-jsx-a11y@6.10.2`) y dejó **1 vulnerabilidad alta pendiente** (`brace-expansion <=1.1.20` en `minimatch@3.1.5`).
- **Estrategia B (Conservar `eslint@9.39.5` + actualización transitiva compatible) — SELECCIONADA:** `npm update @humanfs/node brace-expansion flatted` actualiza los 3 paquetes vulnerables dentro de los rangos semver existentes, sin `overrides`, sin `ERESOLVE`, con **`0` vulnerabilidades** y **`npm ci` limpio**.

---

## 11. Dependencias actualizadas, 12. Transitivas modificadas y 13. Overrides

### Matriz de dependencias

| Paquete | Versión anterior | Versión final | Tipo de actualización | Justificación |
|---|---|---|---|---|
| `eslint` | `9.39.5` | `9.39.5` | Sin cambio | Bloqueo `peerDependencies` de `eslint-plugin-{react,import,jsx-a11y}` para v10 |
| `@humanfs/node` *(transitiva dev)* | `0.16.6` | **`0.16.8`** | Patch compatible (`^0.16.6`) | Remedia `GHSA-p498-v437-472g` |
| `@humanfs/core` *(transitiva dev)* | `0.19.1` | **`0.19.2`** | Patch automático | Requerido por `@humanfs/node@0.16.8` |
| `@humanfs/types` *(transitiva dev)* | *(no listado)* | **`0.15.0`** | Transitiva nueva dev | Requerida por `@humanfs/node@0.16.8` / `@humanfs/core@0.19.2` |
| `brace-expansion` *(transitiva dev)* | `1.1.12` *(y `5.1.2`)* | **`1.1.22`** *(y `5.1.2`)* | Patch compatible (`^1.1.7`) | Remedia 7 advisories en `brace-expansion <= 1.1.20` |
| `flatted` *(transitiva dev)* | `3.3.3` | **`3.5.1`** | Minor compatible (`^3.2.9`) | Remedia `GHSA-25h7-pfq9-p65f` y `GHSA-rf6f-7fwh-wjgh` |

- **Overrides incorporados:** Ninguno (`0`).
- **Dependencias de producción:** `0` cambios en `package.json` y `0` cambios en paquetes de producción en `package-lock.json`. `cross-spawn@7.1.2` preservado.

---

## 14. Comparación de configuraciones efectivas (`eslint --print-config`)

Se comparó la salida de `npx eslint --print-config` sobre los 8 archivos representativos (componente React, hook, route handler, servicio `server-only`, página Next.js, librería TS, prueba unitaria y prueba Playwright) antes y después de la actualización: **`PRINT_CONFIG_DIFFS:0`** (identidad exacta de reglas, plugins, parsers, globals e ignores).

---

## 15. Pruebas negativas del linter

### Matriz de reglas

| Regla | Configuración anterior | Configuración final | Prueba negativa (`--stdin`) | Estado |
|---|---|---|---|---|
| `react-hooks/rules-of-hooks` | Error (`2`) | Error (`2`) | `useState` condicional → detectada (`severity: 2`) | **PASS** |
| `react-hooks/exhaustive-deps` | Warning (`1`) | Warning (`1`) | Dependencia faltante en `useEffect` → detectada (`severity: 1`) | **PASS** |
| `react-hooks/set-state-in-effect` | Error (`2`) | Error (`2`) | `setX(1)` síncrono en `useEffect` → detectada (`severity: 2`) | **PASS** |
| `react-hooks/purity` | Error (`2`) | Error (`2`) | `Math.random()` en render → detectada (`severity: 2`) | **PASS** |
| `@typescript-eslint/no-explicit-any` | Error (`2`) | Error (`2`) | Parámetro `x: any` → detectada (`severity: 2`) | **PASS** |
| `jsx-a11y/alt-text` | Warning (`1`) | Warning (`1`) | `<img src="/a.png" />` sin `alt` → detectada (`severity: 1`) | **PASS** |
| `@next/next/no-img-element` | Warning (`1`) | Warning (`1`) | `<img src="/a.png" alt="ok" />` → detectada (`severity: 1`) | **PASS** |

---

## 16. Advertencia de `datatable.tsx`

- **Archivo y línea:** [datatable.tsx:55](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-admin/datatable/datatable.tsx#L55)
- **Regla y mensaje:** `react-hooks/incompatible-library` — *"Compilation Skipped: Use of incompatible library — TanStack Table's `useReactTable()` API returns functions that cannot be memoized safely"*.
- **Causa raíz e impacto:** Diagnóstico estático de compatibilidad con React Compiler emitido por `eslint-plugin-react-hooks@7.1.1` sobre `@tanstack/react-table@8.21.3`. React Compiler **no** está habilitado en `next.config.ts`, por lo que no afecta al comportamiento actual en producción ni en desarrollo. Se mantiene documentado sin añadir `eslint-disable` ni sustituir TanStack Table.

---

## 17. Estado de `DIAG-001` y 18. Estado de `DIAG-017` y `DIAG-018`

- **`DIAG-001`:** **PARCIALMENTE RESUELTO (0 vulnerabilidades npm activas)** — `npm audit` = `0` y `npm audit --omit=dev` = `0`; queda únicamente como deuda técnica de mantenimiento futuro la actualización de ESLint `9.39.5` (EOL ordinario) a ESLint 10 cuando `eslint-plugin-react`, `eslint-plugin-import` y `eslint-plugin-jsx-a11y` publiquen soporte oficial.
- **`DIAG-017` y `DIAG-018`:** **RESUELTOS** (`0` errores en `eslint-after.json`).

---

## 19. Resultados de regresión y 20. Regresión visual

### Matriz de regresión

| Comprobación | Línea base (2.2A) | Resultado final (2.2B) | Código de salida | Estado |
|---|---|---|---|---|
| `npx next typegen` | PASS | PASS | `0` | **PASS** |
| `npx tsc --noEmit` | PASS | PASS | `0` | **PASS** |
| `npx eslint . --format json` | `0` errores (`1` warning) | **`0` errores (`1` warning)** | `0` | **PASS** |
| Pruebas negativas ESLint (7 casos) | N/A | **7/7 detectadas** | `1` por caso (esperado) | **PASS** |
| `npm run test:coverage` (Vitest) | `121/121` (`78.84%`) | **`121/121` (`78.84%` Stmts, `15/15`, `6.74s`)** | `0` | **PASS** |
| `npm run test:known-issues` | `1/1` (`DIAG-003`) | **`1/1` KNOWN FAILURE (`DIAG-003`)** | `1` | **KNOWN FAILURE** |
| `npm run build` (sintético) | PASS | PASS (`9.3s` + `2.8s` TS) | `0` | **PASS** |
| `run-e2e-clean.mjs` (Playwright) | `47/47` (`PW_CLEAN_EXIT:0`) | **`47/47` (`19` E2E + `28` visuales, `17.88s`, `PW_CLEAN_EXIT:0`)** | `0` | **PASS** |
| Secret scan `.next/static` | `H10_STATIC_SECRET_LEAKS:0` | **`H10_STATIC_SECRET_LEAKS:0`** | `0` | **PASS** |
| Hashes SHA-256 snapshots | `ACTIVE:0 \| ORIG:0` | **`ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0`** | `0` | **PASS** |

---

## 21. Auditoría npm final y 22. Instalación limpia y reproducibilidad

### Matriz de vulnerabilidades

| Paquete | Advisory | Severidad | Estado anterior | Estado final | Evidencia |
|---|---|---|---|---|---|
| `@humanfs/node` | `GHSA-p498-v437-472g` | Moderada | Vulnerable (`0.16.6`) | **RESUELTO (`0.16.8`)** | `npm audit --json` = `0` |
| `brace-expansion` | 7 advisories (`<=1.1.20`) | Alta | Vulnerable (`1.1.12`) | **RESUELTO (`1.1.22`)** | `npm audit --json` = `0` |
| `flatted` | `GHSA-25h7-pfq9-p65f`, `GHSA-rf6f-7fwh-wjgh` | Alta | Vulnerable (`3.3.3`) | **RESUELTO (`3.5.1`)** | `npm audit --json` = `0` |

- **`npm audit --omit=dev --json`:** `0` vulnerabilidades (exit `0`).
- **`npm audit --json`:** `0` vulnerabilidades (exit `0`).
- **`npm ci` aislado (`scratch/final-ci-check`):** Ejecutado con scripts normales sobre copia exacta de `package.json` y `package-lock.json` finales (verificado tras finalizar).

---

## 23–28. Archivos modificados, riesgos, bloqueos, rollback, Git y decisión técnica

- **Archivos modificados:** `package-lock.json`, [registro-hallazgos.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/registro-hallazgos.md).
- **Archivos creados:** [02-05-02-modernizacion-eslint.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/02-05-02-modernizacion-eslint.md).
- **Riesgos residuales y bloqueos:** ESLint `9.39.5` fuera de soporte ordinario hasta que `eslint-plugin-react`, `eslint-plugin-import` y `eslint-plugin-jsx-a11y` (o `eslint-config-next`) actualicen soporte peer/API a ESLint 10. Warning `react-hooks/incompatible-library` en `datatable.tsx:55` mantenido documentado.
- **Rollback:** Restaurar `package-lock.json` desde `scratch/backup-pre-2-2b/package-lock.json` y ejecutar `npm ci`.
- **Git:** Rama `audit...origin/audit` (sin commits ni pushes nuevos en este lote).
- **Decisión técnica:** **CONDITIONAL GO** — Todas las vulnerabilidades npm (`dev` y `prod`) están remediadas a **`0`** sin forzar `peerDependencies` ni añadir `overrides`, manteniendo `0` errores ESLint y el 100% de las pruebas y comparaciones visuales en verde; la migración major a ESLint 10 queda condicionada a la publicación de soporte oficial en los 3 plugins bloqueantes.
