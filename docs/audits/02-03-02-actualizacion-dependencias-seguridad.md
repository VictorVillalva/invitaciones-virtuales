# FASE 02.3.2 — Lote 2: Actualización de Axios, js-cookie y Zod | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Actualización controlada en 3 pasos de `axios@1.21.1`, `js-cookie@3.0.8` y `zod@4.6.7` (y sus transitivas `follow-redirects@1.16.3` y `form-data@4.0.6`), más pruebas reales de integración sin mocks.

---

## 1. Resumen ejecutivo

Se completó exitosamente la actualización de **Axios (`1.21.1`)**, **js-cookie (`3.0.8`)** y **Zod (`4.6.7`)**, alcanzando **0 vulnerabilidades reportadas en dependencias de producción** (`npm audit --omit=dev`):

- **Vulnerabilidades en producción:** bajaron de **5** (4 altas, 1 moderada) a **0** (`{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`).
- **Vulnerabilidades totales:** bajaron de **8** a **3** (únicamente en `devDependencies` de ESLint 9: `@humanfs/node`, `brace-expansion`, `flatted`).
- **Pruebas reales de integración:** Se incorporaron **12 pruebas reales en Vitest** (servidor HTTP local con adaptador XHR real de Axios, `js-cookie` real, `zod` + `@hookform/resolvers` + `react-hook-form` reales) y **1 prueba E2E real en Chromium** (`real-browser-libs.spec.ts`), alcanzando **62/62 Vitest PASS** y **38/38 Playwright PASS** (incluyendo **28/28 comparaciones visuales** con `0` cambios en hashes SHA-256).
- **ESLint:** Se mantienen exactamente los **17 errores preexistentes** (`0` nuevos, `0` eliminados), documentados como `DIAG-017` y `DIAG-018`. Veredicto: **CONDITIONAL GO**.

---

## 2. Estado inicial y mecanismo de recuperación

- **Respaldo previo al Lote 2:** Copia de `package.json`, `package-lock.json`, salida JSON completa de ESLint (`eslint-before.json`) y hashes SHA-256 de las 28 referencias visuales (`visual-hashes-before.json`) en `scratch/backup-pre-lote2/`.

---

## 3. Skills utilizadas

- `code-security` — Revisión de avisos de SSRF, Prototype Pollution, CRLF injection, ReDoS, gestión de cookies en cliente y validación de esquemas.
- `webapp-testing` — Validación real del adaptador de navegador de Axios y persistencia de cookies en Chromium mediante Playwright.

---

## 4. Versiones objetivo y justificación (Matriz de actualización)

| Paquete | Versión anterior | Versión final | Motivo | Compatibilidad |
|---|---|---|---|---|
| `axios` | `1.12.2` | **`1.21.1`** | Resuelve 32 avisos altos/moderados y actualiza `form-data` y `follow-redirects` | `62/62` Vitest + navegador real PASS |
| `js-cookie` | `3.0.5` | **`3.0.8`** | Resuelve `GHSA-qjx8-664m-686j` (prototype hijack en `assign()`) | `Cookies.set/get/remove` PASS |
| `zod` | `4.1.5` | **`4.6.7`** | Resuelve `GHSA-mrhx-c7xc-m3w5` (exhaustion en colecciones) | Compatible con `@hookform/resolvers@5.2.1` |
| `follow-redirects` *(transitiva)* | `1.15.9` | **`1.16.3`** | Resuelve `GHSA-r4q5-vmmm-2653` vía `axios@1.21.1` | Automática en lockfile |
| `form-data` *(transitiva)* | `4.0.4` | **`4.0.6`** | Resuelve `GHSA-hmw2-7cc7-3qxx` vía `axios@1.21.1` | Automática en lockfile |

---

## 5. Cambios de Axios

- **Usos inspeccionados:** `src/lib/api.ts` (instancia con `baseURL` e interceptor `Authorization`), `loginForm.tsx`, `useConfirmacion.ts`, `useSpotify.ts`, `dashboard/page.tsx`, `lista-invitados/page.tsx`.
- **Compatibilidad:** Se preservaron sin cambios los contratos HTTP, cabeceras `Authorization` e interceptores. No se requirieron adaptaciones en `src/`.

---

## 6. Cambios de js-cookie

- **Usos inspeccionados:** `loginForm.tsx` (`Cookies.set("token", ..., { expires: 7 })`), `src/lib/api.ts` (`Cookies.get("token")`).
- **Compatibilidad:** Sin cambios de API entre `3.0.5` y `3.0.8`. Los hallazgos de `DIAG-003` (ausencia de `Cookies.remove` en `logout()` y validación de cookie en `src/proxy.ts`) permanecen abiertos intencionalmente para la fase de remediación de seguridad.

---

## 7. Cambios de Zod

- **Usos inspeccionados:** `loginSchema` en `src/components/components-admin/loginForm.tsx` (`username` min 3, `password` min 4) integrado con `react-hook-form@7.62.0` y `@hookform/resolvers@5.2.1`.
- **Compatibilidad:** `zod@4.6.7` es 100% compatible con `@hookform/resolvers@5.2.1` y dedupeado también bajo `eslint-plugin-react-hooks@7.1.1`.

---

## 8. Dependencias transitivas modificadas

- `axios@1.21.1` actualizó directamente en `package-lock.json` a `follow-redirects@1.16.3` y `form-data@4.0.6`, sin necesidad de `overrides`.
- `cross-spawn@7.1.2` y las dependencias de `next@16.4.6` / `react@19.3.1` permanecieron intactas.

---

## 9. Adaptaciones de compatibilidad

No se requirió ninguna modificación en `src/`. Únicamente se agregaron las nuevas pruebas de integración real.

---

## 10. Nuevas pruebas de integración

- **`tests/integration/real-libraries.test.ts` (12 pruebas reales en Vitest, sin mocks de las librerías):**
  - **Axios real (9 pruebas)** contra servidor HTTP local `127.0.0.1:0`: `GET` con `Authorization`, `POST` JSON, errores HTTP `400`, `401`, `403`, `429`, `500` verificados con `axios.isAxiosError`, fallo de conexión real y timeout (`ECONNABORTED`).
  - **js-cookie real (1 prueba):** creación, lectura, actualización con caracteres especiales (`=`, `;`, `%`, Unicode) y eliminación.
  - **Zod real + React Hook Form (2 pruebas):** casos válidos, límites exactos (`2` vs `3` chars), vacíos, nulos/tipos incorrectos y disparo real de `zodResolver` en `useForm`.
- **`tests/e2e/real-browser-libs.spec.ts` (1 prueba E2E real en Chromium):** verifica el adaptador de navegador de Axios (`POST` JSON en login, `Authorization` en dashboard) y persistencia real de la cookie `token` en el contexto del navegador.

---

## 11. Resultados antes y después (Matriz de regresión)

| Prueba | Resultado anterior (Lote 1) | Resultado posterior (Lote 2) | Estado | Evidencia |
|---|---|---|---|---|
| `npx next typegen` | Exit `0` | Exit `0` | **PASS** | `✓ Types generated successfully` |
| `npx tsc --noEmit` | Exit `0` | Exit `0` | **PASS** | 0 errores |
| `npm run build` | Exit `0` | Exit `0` | **PASS** | Next.js 16.4.6 Turbopack (`BUILD:0`) |
| `npm run lint` | Exit `1` (17 errores preexistentes) | Exit `1` (17 errores idénticos) | **FAIL PREEXISTENTE** | `NEW ERRORS: 0 \| REMOVED ERRORS: 0` |
| `npm run test:coverage` | 50/50 PASS | **62/62 PASS** (`8/8` archivos) | **PASS** | `46.3%` Stmts V8 |
| `npm run test:e2e` | 37/37 PASS | **38/38 PASS** (`13.7s`) | **PASS** | 10 E2E + 28 visuales |
| `npm run test:known-issues` | 7/7 reproducidos | **7/7 reproducidos** | **KNOWN FAILURE** | `KNOWN_EXIT:1` |

---

## 12. Estado de los defectos conocidos

Los **7 casos** de `tests/known-issues/known-defects.test.ts` (`DIAG-003`×3, `DIAG-004`, `DIAG-005`, `DIAG-011`, `DIAG-016`) continúan reproduciéndose de forma idéntica, confirmando que ninguna actualización de librería ocultó o alteró su comportamiento esperado.

---

## 13. Estado individual de los 17 errores de ESLint (`DIAG-017` y `DIAG-018`)

Comparación exacta entre `eslint-before.json` y `eslint-after.json`: **`0` errores nuevos, `0` eliminados**.

| Error ESLint | Archivo | Regla | Estado anterior | Estado posterior |
|---|---|---|---|---|
| SetState síncrono en `useEffect` (L98) | `src/components/ui/carousel.tsx` | `react-hooks/set-state-in-effect` | Preexistente | **Igual** (`DIAG-017`) |
| `Math.random()` en `useMemo` (L611) | `src/components/ui/sidebar.tsx` | `react-hooks/purity` | Preexistente | **Igual** (`DIAG-018`) |
| SetState síncrono en `useEffect` (L14) | `src/hooks/use-mobile.ts` | `react-hooks/set-state-in-effect` | Preexistente | **Igual** (`DIAG-017`) |
| SetState síncrono en `useEffect` (L98, L110, L158) | `src/hooks/useBackgroundMusic.ts` | `react-hooks/set-state-in-effect` | Preexistente (3) | **Igual** (`DIAG-017`) |
| SetState síncrono en `useEffect` (L144, L152, L318, L326, L334, L490, L498) | `src/hooks/useConfirmacion.ts` | `react-hooks/set-state-in-effect` | Preexistente (7) | **Igual** (`DIAG-017`) |
| SetState síncrono en `useEffect` (L12) | `src/hooks/useIsMobile.ts` | `react-hooks/set-state-in-effect` | Preexistente | **Igual** (`DIAG-017`) |
| SetState síncrono en `useEffect` (L11) | `src/hooks/useProvider.ts` | `react-hooks/set-state-in-effect` | Preexistente | **Igual** (`DIAG-017`) |
| SetState síncrono en `useEffect` (L49) | `src/hooks/useSearch.ts` | `react-hooks/set-state-in-effect` | Preexistente | **Igual** (`DIAG-017`) |
| SetState síncrono en `useEffect` (L684) | `src/hooks/useSpotify.ts` | `react-hooks/set-state-in-effect` | Preexistente | **Igual** (`DIAG-017`) |

---

## 14. Regresión visual

**28/28 PASS** en `toHaveScreenshot` sin modificar tolerancias ni usar `--update-snapshots`. Verificación SHA-256: **`SNAPSHOT_HASH_DIFFS:0 | TOTAL_CHECKED:28`**.

---

## 15. Vulnerabilidades remediadas (Matriz de seguridad)

| Paquete | CVE/GHSA | Estado anterior | Estado posterior | Evidencia |
|---|---|---|---|---|
| `axios` | 32 avisos (`GHSA-pmwg-cvhr-8vh7`, `GHSA-pf86-5x62-jrwf`, etc.) | Vulnerable (`1.12.2`, Alta) | **RESUELTA (`1.21.1`)** | `npm audit --omit=dev` = 0 |
| `follow-redirects` | `GHSA-r4q5-vmmm-2653` | Vulnerable (`1.15.9`, Mod) | **RESUELTA (`1.16.3`)** | `npm audit --omit=dev` = 0 |
| `form-data` | `GHSA-hmw2-7cc7-3qxx` | Vulnerable (`4.0.4`, Alta) | **RESUELTA (`4.0.6`)** | `npm audit --omit=dev` = 0 |
| `js-cookie` | `GHSA-qjx8-664m-686j` | Vulnerable (`3.0.5`, Alta) | **RESUELTA (`3.0.8`)** | `npm audit --omit=dev` = 0 |
| `zod` | `GHSA-mrhx-c7xc-m3w5` | Vulnerable (`4.1.5`, Alta) | **RESUELTA (`4.6.7`)** | `npm audit --omit=dev` = 0 |

---

## 16. Vulnerabilidades residuales y nuevas

- **Producción (`npm audit --omit=dev`):** **0 vulnerabilidades** (`0` críticas, `0` altas, `0` moderadas, `0` bajas).
- **Desarrollo (`npm audit`):** **3 vulnerabilidades** (`1 moderada, 2 altas`: `@humanfs/node`, `brace-expansion`, `flatted`, todas bajo ESLint 9). **`cross-spawn@7.1.2`** sigue limpia. **0 vulnerabilidades nuevas.**

---

## 17. Reproducibilidad

`npm ci` completo en copia temporal aislada finalizó con **`NPM_CI_EXIT:0`** (`added 587 packages, and audited 588 packages in 2m`).

---

## 18. Archivos modificados

- `package.json`, `package-lock.json` (`axios@^1.21.1`, `js-cookie@^3.0.8`, `zod@^4.6.7` y transitivas).
- `tests/integration/real-libraries.test.ts` (nuevo).
- `tests/e2e/real-browser-libs.spec.ts` (nuevo).
- `docs/audits/02-03-02-actualizacion-dependencias-seguridad.md` (nuevo).
- **`src/`:** 0 archivos modificados.

---

## 19. Limitaciones

- Diferencia de runtime entre sistema (`v22.22.0`) y sandbox (`v24.18.0`), ambos compatibles con `engines` (`>=22.22.2`).
- Integración real probada contra servidores locales simulados, sin peticiones a producción.

---

## 20. Estado final de Git

Rama `audit...origin/audit` sin commits ni pushes, preservando el respaldo en `scratch/backup-pre-lote2/`.

---

## 21. Estrategia de rollback

Restaurar `package.json` y `package-lock.json` desde `scratch/backup-pre-lote2/`, eliminar los dos archivos de prueba nuevos si se requiere y ejecutar `npm ci`.

---

## 22. Decisión para el siguiente lote

**CONDITIONAL GO** — El **Lote 2** logra **0 vulnerabilidades en producción**, **62/62 Vitest PASS**, **38/38 Playwright PASS** y **28/28 comparaciones visuales PASS**. La condición permanece exclusivamente por los **17 errores preexistentes de ESLint (`DIAG-017`, `DIAG-018`)**, cuya remediación corresponde a la fase de refactorización. Se autoriza avanzar a la siguiente fase planificada.
