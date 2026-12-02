# FASE 02.3.1 — Lote 1: Migración de Next.js, React y ESLint | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Migración controlada del núcleo tecnológico (`next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`, `eslint-config-next@16.4.6`, `eslint@9.39.5`) y adaptaciones obligatorias (`proxy.ts`, `eslint.config.mjs`, `next.config.ts`, `tsconfig.json`), preservando dependencias fuera del lote (`axios`, `js-cookie`, `zod`, `tailwindcss`).

---

## 1. Resumen ejecutivo

Se completó exitosamente la migración del núcleo tecnológico hacia **Next.js `16.4.6` (Turbopack)**, **React `19.3.1`** y **ESLint `9.39.5` / `eslint-config-next@16.4.6`**, eliminando el **100% de las vulnerabilidades críticas** del proyecto (`0` críticas en todo el árbol):

- **Vulnerabilidades en producción (`npm audit --omit=dev`):** bajaron de **8** (1 crítica, 6 altas, 1 moderada) a **5** (**0 críticas**, 4 altas, 1 moderada), quedando limpias `next`, `sharp` y `postcss`.
- **Compilación y tipos:** `npx next typegen` (`0`), `npx tsc --noEmit` (`0`) y `npm run build` con Turbopack (`0`, 12 rutas estáticas/dinámicas + `ƒ Proxy (Middleware)`).
- **Regresión funcional y visual:** **50/50** pruebas Vitest (`PASS`), **37/37** pruebas Playwright (**9/9** E2E funcionales + **28/28** comparaciones visuales reales con `0` cambios en los hashes SHA-256 de las referencias), y **7/7** defectos conocidos reproducidos.
- **ESLint:** `eslint-config-next@16.4.6` activó `eslint-plugin-react-hooks@7.1.0`, detectando **17 errores preexistentes** en archivos no modificados (`react-hooks/set-state-in-effect` y `react-hooks/purity`). No son regresiones de la migración, pero condicionan el veredicto a **CONDITIONAL GO** hasta planificar su corrección en Fase 03/04 sin deshabilitar reglas.

---

## 2. Skills utilizadas

- **Skill principal:** `code-security` — Aplicada para verificar remediación de `CVE-2025-55182`, vulnerabilidades de RSC, middleware/proxy, SSRF, `sharp` y `cross-spawn`.
- **Skill complementaria:** `webapp-testing` — Aplicada para validar flujos E2E y comparaciones visuales deterministas tras la migración.

---

## 3. Estado inicial del repositorio

- **Rama y commit:** `audit...origin/audit` (`d9407bc`), conservando cambios previos de los Lotes 0 y 0.1.
- **Respaldo no destructivo:** Copia de manifiestos, lockfile, configuraciones y `src/middleware.ts` + registro de hashes SHA-256 de las 28 referencias visuales en el directorio de trabajo temporal (`scratch/backup-pre-lote1/`).

---

## 4. Runtime utilizado

- **Sandbox:** Node.js `v24.18.0`, npm `11.16.0`.
- **Sistema (operaciones con red):** Node.js `v22.22.0`, npm `10.9.4`.
- **`engines` en `package.json`:** `"node": ">=22.22.2"` (compatible con Next.js 16 `>=20.9.0` y `jsdom@31.0.1` `>=22.22.2 || >=24.15.0`).

---

## 5. Versiones seleccionadas y justificación

- **`next@16.4.6`:** Última versión estable `latest`, corrige `CVE-2025-55182` y 37 avisos de la rama 15.x, soporte activo.
- **`react@19.3.1` y `react-dom@19.3.1`:** Rama estable 19.x compatible con Next.js 16 y React Testing Library 16.
- **`@types/react@^19.3.3` y `@types/react-dom@^19.3.0`:** Tipos alineados con React 19.3.
- **`eslint-config-next@^16.4.6` y `eslint@^9.39.5`:** Alineación con Next.js 16 mediante flat config nativa. *Nota:* Se mantuvo ESLint `9.39.5` (en lugar de `10.x`) para preservar compatibilidad con `eslint-plugin-react@7.37` y `eslint-plugin-import@2.32`, aunque npm emitió aviso de fin de soporte de ESLint 9.

---

## 6. Dependencias actualizadas (Matriz de actualización)

| Paquete | Versión anterior | Versión final | Motivo | Compatibilidad |
|---|---|---|---|---|
| `next` | `15.5.5` | `16.4.6` | Remediación `CVE-2025-55182` y 37 avisos; soporte activo | Compatible con React 19.3.1 y Node `>=20.9.0` |
| `react` | `19.1.0` | `19.3.1` | Seguridad RSC y paridad con Next.js 16 | Compatible con Radix UI, RHF, RTL 16 |
| `react-dom` | `19.1.0` | `19.3.1` | Paridad con `react@19.3.1` | Compatible |
| `@types/react` | `19.1.0` | `19.3.3` | Paridad de tipos | `tsc --noEmit` PASS |
| `@types/react-dom` | `19.1.1` | `19.3.0` | Paridad de tipos | `tsc --noEmit` PASS |
| `eslint-config-next` | `15.2.4` | `16.4.6` | Alineación con Next.js 16 y flat config nativa | Requiere `eslint >=9.0.0` |
| `eslint` | `9.33.0` | `9.39.5` | Parches en rama 9.x y resolución transitiva limpia | Aviso de fin de soporte ESLint 9 |

---

## 7. Cambios incompatibles identificados

1. `middleware.ts` reemplazado por `proxy.ts` (`export function proxy`) en Next.js 16.
2. Comando `next lint` eliminado en Next.js 16 → requiere `eslint .` directo.
3. `eslint-config-next@16.4.6` exporta flat config nativa (`eslint-config-next/core-web-vitals`, `eslint-config-next/typescript`), provocando error circular con `FlatCompat` de `@eslint/eslintrc`.
4. `images.domains` deprecado en `next.config.ts` → `images.remotePatterns`.
5. `tsconfig.json`: `next typegen` en Next 16 requiere `"jsx": "react-jsx"` e incluye `.next/dev/types/**/*.ts`.
6. **APIs asíncronas (`params`, `searchParams`, `cookies()`, `headers()`):** Escaneo completo en `src/` confirmó 0 usos incompatibles; todas las rutas dinámicas `[code]` son `"use client"` con `useParams()`.

---

## 8. Adaptaciones implementadas (Matriz de cambios)

| Archivo | Cambio | Justificación | Riesgo | Validación |
|---|---|---|---|---|
| `src/proxy.ts` (antes `src/middleware.ts`) | Renombrado archivo y función `middleware` → `proxy` | Convención obligatoria de Next.js 16 | Bajo | `next build` (`ƒ Proxy`) + tests `known-defects` |
| `eslint.config.mjs` | Migrado de `FlatCompat` a `defineConfig` + `eslint-config-next/core-web-vitals` y `typescript` | `eslint-config-next@16.4.6` es flat config nativa | Bajo | `npm run lint` ejecutado sin crash |
| `next.config.ts` | `images.domains` → `images.remotePatterns` (`https://i.scdn.co`) | Eliminar API deprecada sin abrir comodines | Bajo | `next build` sin warnings de imágenes |
| `package.json` | `"lint": "eslint ."` y versiones objetivo | Eliminación de `next lint` | Bajo | `npm run lint` y `npm ci` |
| `tsconfig.json` | `"jsx": "react-jsx"` y `.next/dev/types/**/*.ts` (vía `next typegen`) | Requerido por Next.js 16 | Bajo | `npx tsc --noEmit` (Exit `0`) |
| `tests/known-issues/known-defects.test.ts` | Import actualizado `@/middleware` → `@/proxy` | Reflejar migración manteniendo aserciones intactas | Nulo | `npm run test:known-issues` (7/7 reproducidos) |
| `tests/setup/vitest.setup.ts`, `tests/unit/hooks/useSpotify.test.ts` | Limpieza de 2 warnings menores de lint en tests | Higiene de pruebas | Nulo | `npm run test:coverage` (50/50 PASS) |

---

## 9. Migración de Middleware a Proxy

Se migró `src/middleware.ts` → `src/proxy.ts` manteniendo intactos el `matcher: ["/gestor-invitaciones/administrador/:path*"]`, la redirección de `/dashboard` sin cookie `token` hacia `/gestor-invitaciones/login` y la separación de responsabilidades: **`DIAG-003` permanece abierto intencionalmente** y sus 3 pruebas en `known-defects.test.ts` siguen reproduciendo el fallo esperado.

---

## 10. Migración de ESLint

Al migrar a `eslint .` con `eslint-config-next@16.4.6`, `eslint-plugin-react-hooks` pasó de `5.2.0` a `7.1.0`, reportando **17 errores preexistentes** en archivos fuente no modificados:
- `react-hooks/set-state-in-effect`: `carousel.tsx`, `use-mobile.ts`, `useBackgroundMusic.ts`, `useConfirmacion.ts`, `useFechaConfirmacion.ts`, `useIsMobile.ts`, `useProvider.ts`, `useSearch.ts`, `useSpotify.ts`.
- `react-hooks/purity`: `Math.random()` en `useMemo` dentro de `sidebar.tsx:611`.

**Clasificación:** Defectos/patrones preexistentes detectados por reglas nuevas de React 19 / React Compiler (`eslint-plugin-react-hooks@7.1.0`), no regresiones de la migración. Conforme a las restricciones del lote, **no se deshabilitaron reglas ni se refactorizaron los hooks**.

---

## 11. Configuración de Next.js y Turbopack

`next build` (Next.js `16.4.6` con **Turbopack** como bundler por defecto) compiló las 12 rutas + `_not-found` en `17.1s` sin recurrir a `--webpack`, preservando Tailwind CSS 4, PostCSS, AOS, Radix UI, fuentes de Google y assets locales.

---

## 12. Compatibilidad de React

React `19.3.1` y React DOM `19.3.1` operan sin errores de hidratación ni incompatibilidades en Radix UI, React Hook Form, Embla Carousel ni en los 50 tests de Vitest / 9 flujos E2E de Playwright.

---

## 13. Resultados de pruebas antes y después (Matriz de regresión)

| Comprobación | Línea base (Lote 0.1) | Resultado posterior (Lote 1) | Estado | Evidencia |
|---|---|---|---|---|
| `npx next typegen` | Exit `0` | Exit `0` | **PASS** | `✓ Types generated successfully` |
| `npx tsc --noEmit` | Exit `0` | Exit `0` | **PASS** | 0 errores en modo estricto |
| `npm run lint` | Exit `0` (`next lint`) | Exit `1` (`eslint .` — 17 errores preexistentes `react-hooks@7.1.0`) | **FAIL (preexistente)** | Reglas nuevas sobre código sin refactorizar |
| `npm run build` | Exit `0` (Webpack) | Exit `0` (Turbopack) | **PASS** | 13 entradas compiladas + `ƒ Proxy` |
| `npm run test:coverage` (Vitest) | 50/50 PASS | **50/50 PASS** (`46.3%` Stmts V8) | **PASS** | 7/7 archivos en verde |
| `npm run test:e2e` (Playwright) | 37/37 PASS | **37/37 PASS** (`16.7s`) | **PASS** | 9 E2E + 28 visuales |
| `npm run test:known-issues` | 7/7 reproducidos | **7/7 reproducidos** | **KNOWN FAILURE** | `DIAG-003`×3, `004`, `005`, `011`, `016` |

---

## 14. Regresión visual

Las **28/28** comparaciones `toHaveScreenshot` pasaron contra las referencias del Lote 0.1 sin usar `--update-snapshots`. La verificación SHA-256 de los 28 archivos PNG confirmó **`SNAPSHOT_HASH_DIFFS:0`**.

---

## 15. Smoke tests adicionales

Verificados en Playwright sobre `next start` (Next.js 16.4.6):
- Carga sin errores JS ni de hidratación en `/`, `/misXV/darinka-raquel`, `/misXV/aimee-sabbagh/[code]`, `/misXV/aimee-sabbagh/confirmacion/[code]`, `/gestor-invitaciones/login`, `/dashboard` y `/lista-invitados`.
- Funcionamiento de enlaces `wa.me`, Radix Select, DataTable y redirección de `Proxy` en `/dashboard` sin sesión.
- *Pendiente de entorno real:* Respuestas reales del backend propietario y API real de Spotify (aislados mediante mocks).

---

## 16. Vulnerabilidades antes y después (Matriz de seguridad)

| Paquete | CVE/GHSA | Estado anterior | Estado posterior | Evidencia |
|---|---|---|---|---|
| `next` | `CVE-2025-55182` / `GHSA-9qr9-h5gf-34mp` + 37 avisos | Vulnerable (`15.5.5`, Crítica) | **RESUELTA (`16.4.6`)** | Ausente en `npm audit` |
| `sharp` | `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w` | Vulnerable (`0.34.4`, Alta) | **RESUELTA** (vía Next 16) | Ausente en `npm audit` |
| `postcss` | `GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, etc. | Vulnerable (Alta) | **RESUELTA** | Ausente en `npm audit` |
| `picomatch`, `minimatch`, `js-yaml`, `ajv` | Múltiples avisos dev | Vulnerable (Altas/Mod) | **RESUELTA** (vía ESLint `9.39.5`/`16.4.6`) | Ausentes en `npm audit` |
| `cross-spawn` | `CVE-2026-137199` / `GHSA-ghv9-86vm-4v8m` | Resuelta (`7.1.2`) | **PRESERVADA (`7.1.2`)** | `npm ls cross-spawn --all` |
| `axios`, `form-data`, `follow-redirects`, `js-cookie`, `zod` | 35 avisos combinados | Vulnerable (Altas/Mod) | **PENDIENTE (fuera de alcance Lote 1)** | Objetivo del Lote 2 |
| `@humanfs/node`, `brace-expansion`, `flatted` | Avisos dev bajo ESLint 9 | Vulnerable (Altas/Mod) | **PENDIENTE (ESLint 9.x)** | Solo `devDependencies` |

**Totales `npm audit`:**
- Producción (`--omit=dev`): **8 → 5** (**0 críticas**, 4 altas, 1 moderada).
- Total: **15 → 8** (**0 críticas**, 6 altas, 2 moderadas). **0 vulnerabilidades nuevas introducidas.**

---

## 17. Cambios transitivos

La actualización de `next@16.4.6` y `eslint-config-next@16.4.6` actualizó las cadenas transitivas de `sharp`, `postcss`, `picomatch`, `minimatch`, `js-yaml` y `ajv`, manteniendo `cross-spawn@7.1.2`. No se tocaron `axios`, `js-cookie`, `zod`, `tailwindcss` ni `react-hook-form`.

---

## 18. Reproducibilidad

Prueba completa de `npm ci` (sin `--ignore-scripts`) en directorio temporal aislado con `package.json` y `package-lock.json` actualizados: **`NPM_CI_EXIT:0`** (`added 585 packages, and audited 586 packages in 1m`).

---

## 19. Archivos modificados

- Dependencias/configuración: `package.json`, `package-lock.json`, `next.config.ts`, `eslint.config.mjs`, `tsconfig.json`.
- Migración Next 16: `src/proxy.ts` (reemplazando `src/middleware.ts`).
- Pruebas/documentación: `tests/known-issues/known-defects.test.ts`, `tests/setup/vitest.setup.ts`, `tests/unit/hooks/useSpotify.test.ts`, `docs/audits/02-03-01-migracion-next-react.md`.

---

## 20. Riesgos residuales

- Persisten 5 paquetes vulnerables en producción fuera del alcance de este lote (`axios`, `js-cookie`, `zod`, `form-data`, `follow-redirects`), a remediar en el siguiente lote.
- `eslint@9.39.5` está marcado como sin soporte activo; la migración a ESLint 10 y la corrección de los 17 errores de `eslint-plugin-react-hooks@7.1.0` quedan pendientes para la fase de calidad/refactorización.

---

## 21. Limitaciones

- Diferencia de Node entre sistema (`v22.22.0`) y sandbox (`v24.18.0`), ambos compatibles con Next 16 (`>=20.9.0`).
- Validación E2E realizada contra respuestas simuladas de backend y Spotify.

---

## 22. Estado final de Git

Rama `audit...origin/audit` sin commits ni pushes, preservando todos los archivos de auditoría y referencias visuales.

---

## 23. Estrategia de rollback

En caso de requerir reversión al estado exacto previo al Lote 1, restaurar los archivos respaldados desde `scratch/backup-pre-lote1/` (incluyendo `src/middleware.ts` y eliminando `src/proxy.ts`) y ejecutar `npm ci` para recomponer `node_modules`.

---

## 24. Decisión para continuar la modernización

**CONDITIONAL GO** — La migración a **Next.js `16.4.6` + React `19.3.1`** es funcionalmente estable, elimina las vulnerabilidades críticas del núcleo y supera todas las pruebas de compilación, tipos, Vitest (`50/50`), E2E (`9/9`) y regresión visual (`28/28`). La condición registrada corresponde exclusivamente a los **17 errores preexistentes de `eslint-plugin-react-hooks@7.1.0`** revelados por `eslint-config-next@16.4.6`, los cuales deberán atenderse en la fase de refactorización sin deshabilitar reglas. Se autoriza continuar con el siguiente lote (`axios`, `js-cookie`, `zod`).
