# FASE 02.5.5 — Lote 5: Estandarización de Node.js, npm y Reproducibilidad del Entorno | Invitaciones Virtuales

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`) — Commit base: `cf257c7` (con trabajo acumulado de Lotes 2.2B, 3 y 4)  
**Alcance:** Estandarización del runtime Node.js `24.18.0` LTS y npm `11.16.0`, validación automática (`devEngines` + `scripts/check-runtime.mjs`), consolidación de scripts y runner Playwright (`scripts/run-e2e-clean.mjs`), documentación en `README.md` y verificación limpia aislada.

---

## 1. Resumen ejecutivo

Se estandarizó el entorno de ejecución del frontend sobre **Node.js `24.18.0` LTS** (`>=24.18.0 <25`) y **npm `11.16.0`** (`>=11.16.0 <12`), eliminando toda dependencia de rutas personales o scripts temporales en `scratch/`:

- **Configuración declarativa y efectiva:** Incorporados `.nvmrc`, `.node-version`, `engines`, `devEngines` (`onFail: "error"`) y `packageManager: "npm@11.16.0"` en [package.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/package.json). Comprobado rechazo real `EBADDEVENGINES` (exit `1`) en `npm@11.16.0`.
- **Diagnóstico nativo y pruebas negativas:** Creado [scripts/check-runtime.mjs](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/scripts/check-runtime.mjs) y su suite [check-runtime.test.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/unit/scripts/check-runtime.test.ts) (`6/6` PASS).
- **Runner Playwright consolidado:** Migrado `scratch/run-e2e-clean.mjs` a [scripts/run-e2e-clean.mjs](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/scripts/run-e2e-clean.mjs) (`npm run test:e2e:clean`), con detección previa de puertos ocupados (`3000`/`4010`), uso de `process.execPath` y cierre limpio `PW_CLEAN_EXIT:0`.
- **Regresión CSP permanente:** [headers-csp-privacy.spec.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/e2e/headers-csp-privacy.spec.ts) ahora exige `expect(violations).toEqual([])` sin excepciones `eval`.
- **Reproducibilidad comprobada:** Copia limpia aislada (`scratch/final-ci-lote5`) ejecutó `npm ci`, `npm ls --all`, `npm run verify` (`134/134` Vitest) y `npm audit` con salida `0` (`529` paquetes, `0` vulnerabilidades).
- **Decisión técnica:** **GO** para el **Lote 5**.

---

## 2. Estado inicial y 3. Skills utilizadas

- **Estado inicial:** Node.js `v24.18.0`, npm `11.16.0`, `128/128` Vitest, `48/48` Playwright, `0` errores ESLint (`1` warning), `0` vulnerabilidades npm. Respaldo en `scratch/backup-pre-lote5/`.
- **Skills:** `webapp-testing` (runner limpio y validación E2E/CSP/visual) y `code-security` (configuración sintética, ausencia de secretos y preservación de BFF/CSP).

---

## 4. Diagnóstico del runtime

| Entorno | Node.js | npm | Arquitectura | Compatible | Observación |
|---|---|---|---|---|---|
| Entorno activo (Antigravity / Windows) | `v24.18.0` | `11.16.0` | `x64` (`win32`) | **Sí** | `C:\Users\victo\AppData\Roaming\npm\node.exe` |
| Gestores de versiones (`nvm`, `fnm`, `volta`, `corepack`) | N/A | N/A | N/A | N/A | No instalados en el equipo |

---

## 5. Compatibilidad de dependencias y 6. Versiones seleccionadas

La intersección de `engines.node` en `package-lock.json` (`jsdom@31.0.1` `^22.22.2 || ^24.15.0 || >=26.0.0`, `vitest@5.1.2` `^22.12.0 || ^24.0.0 || >=26.0.0`, `undici` `>=22.19.0`, `eslint@9.39.5`, `next@16.4.6`, `@playwright/test@1.65.1`) converge de forma estable en:

- **Versión exacta de referencia:** Node.js **`24.18.0`** LTS y npm **`11.16.0`**.
- **Rango soportado:** `"node": ">=24.18.0 <25"`, `"npm": ">=11.16.0 <12"`.

---

## 7. Configuraciones implementadas, 8. Validación automática y 9. Pruebas negativas

- **Archivos:** [.nvmrc](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/.nvmrc) (`24.18.0`), [.node-version](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/.node-version) (`24.18.0`), `engines`, `devEngines` (`onFail: "error"`) y `packageManager` en [package.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/package.json), y [scripts/check-runtime.mjs](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/scripts/check-runtime.mjs).
- **Prueba real `devEngines` (`npm@11.16.0`):** Con `runtime.version: ">=99.0.0"` en entorno aislado (`scratch/test-devengines`), `npm run` falló con `EBADDEVENGINES` y código de salida **`1`**.
- **Pruebas unitarias [check-runtime.test.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/unit/scripts/check-runtime.test.ts) (`6/6` PASS):** Cubren runtime de referencia (`24.18.0` / `11.16.0`), mínimo compatible, Node inferior (`24.17.9`, `22.22.2`), major no soportada (`25.0.0`, `26.0.0`), npm incompatible (`10.9.0`, `12.0.0`) y npm no identificable (`null`).

---

## 10–14. Scripts, Runner Playwright, Reproducibilidad, Entorno y Documentación

- **Scripts añadidos en [package.json](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/package.json) (conservando todos los existentes):** `check:runtime`, `typecheck`, `test:e2e:clean`, `verify`.
- **Runner [scripts/run-e2e-clean.mjs](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/scripts/run-e2e-clean.mjs):** Rutas relativas al proyecto, `process.execPath`, verificación previa de puertos `4010` y `3000` sin finalizar procesos ajenos, manejo de `SIGINT`/`SIGTERM` y salida `PW_CLEAN_EXIT:0`.
- **Entorno y secretos:** [.env.example](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/.env.example) y [.gitignore](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/.gitignore) verificados; todas las pruebas usan configuración sintética.
- **Documentación:** [README.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/README.md) actualizado con Requisitos, Instalación, Desarrollo, Calidad, Seguridad y Troubleshooting.
- **Instalación limpia aislada (`scratch/final-ci-lote5`):** `npm ci` (`529` paquetes, `0` vulnerabilidades, exit `0`), `npm ls --all` (exit `0`), `npm run verify` (`134/134` Vitest, exit `0`), `npm audit` (exit `0`).

---

## 15–21. Regresión, Seguridad, Archivos, Limitaciones, Rollback, Git y Decisión

- **Regresión integral (Bloque L):** `check:runtime` (`0`), `next typegen` (`0`), `typecheck` (`0`), `eslint` (`0` errores, `1` warning en `datatable.tsx:55`, exit `0`), `7/7` pruebas negativas ESLint PASS, `npm run test:coverage` (**`134/134` PASS**, `18/18` archivos, `78.85%` Stmts, `66.21%` Branch, `80.86%` Funcs, `80.15%` Lines), `test:known-issues` (`1/1` `DIAG-003`, exit `1`), `npm run build` (`0`), `npm run test:e2e:clean` (**`48/48` PASS**, `PW_CLEAN_EXIT:0`, con `expect(violations).toEqual([])` permanente en `headers-csp-privacy.spec.ts`), `H10_STATIC_SECRET_LEAKS:0`, `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`, `npm audit` = `0` (`--omit=dev` = `0`).
- **Limitaciones:** Ejecutado y verificado únicamente en Windows (`win32` x64); compatibilidad en Linux documentada a nivel de APIs multiplataforma de Node.js pero no ejecutada en runner Linux.
- **Rollback:** Restaurar desde `scratch/backup-pre-lote5/` y eliminar `.nvmrc`, `.node-version`, `scripts/` y `tests/unit/scripts/check-runtime.test.ts`.
- **Git:** Rama `audit...origin/audit` sin commits ni pushes nuevos en este lote.
- **Decisión técnica:** **GO** para el **Lote 5**.
