# FASE 02.1 — Auditoría Especializada de Dependencias y Plan de Modernización | Invitaciones Virtuales

**Fecha:** 2026-11-30  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Verificación profunda de `DIAG-001` y planificación de modernización tecnológica incremental (solo lectura y diseño; sin modificaciones de código, manifiestos ni lockfile).

---

## 1. Resumen ejecutivo

La re-ejecución de auditoría sobre la rama `audit` confirma **17 paquetes vulnerables totales** (**1 crítica, 13 altas, 3 moderadas**), que agrupan **119 avisos individuales GHSA/CVE**, de los cuales **10 paquetes** (**1 crítica, 8 altas, 1 moderada**) corresponden a dependencias de producción (`npm audit --omit=dev`).

El riesgo más severo recae en **`next@15.5.5`** y **`react@19.1.0`** frente a **CVE-2025-55182 / GHSA-9qr9-h5gf-34mp ("React2Shell", CVSS 10.0)** —RCE sin autenticación en el protocolo React Flight del App Router— junto con otros 37 avisos posteriores en Next.js (incluyendo bypass de middleware, SSRF, DoS y RCE en Image Optimization). Asimismo, **`axios@1.12.2`** (32 avisos), **`js-cookie@3.0.5`** (1 aviso alto) y **`zod@4.1.5`** (1 aviso alto) presentan vulnerabilidades activas en producción.

Siguiendo los criterios de modernización tecnológica (seguridad, soporte vigente, estabilidad, compatibilidad del ecosistema y mantenibilidad), se recomienda **crear primero una línea base mínima de pruebas automatizadas (Vitest + React Testing Library + Playwright)** y ejecutar una **migración incremental en 6 lotes**, adoptando **Next.js `16.4.6` + React `19.3.1`** (con migración controlada de `middleware.ts` → `proxy.ts`, `next lint` → `eslint .`, `images.domains` → `remotePatterns` y revisión de `params` asíncronos) en lugar de permanecer en la rama de backport `15.5.x`.

---

## 2. Skill utilizada y metodología

- **Skill aplicada:** `code-security` (`C:\Users\victo\.gemini\config\skills\code-security\SKILL.md`, disponible y leída íntegramente). Reglas aplicadas para JavaScript/TypeScript: *XSS, Prototype Pollution, Code Injection, Insecure Transport, CSRF, SSRF, Secrets y Regex DoS*.
- **Metodología:**
  1. Verificación del working tree y del diff real en `package-lock.json` (`git diff -- package-lock.json`).
  2. Ejecución de `npm audit --json`, `npm audit --omit=dev --json`, `npm outdated --json`, `npm ls --all --json` y `npm explain` por paquete transitivo.
  3. Contraste de avisos CVE/GHSA y versiones objetivo contra el registro oficial de npm (`npm view`), GitHub Security Advisories y guías oficiales de migración de Next.js 16.
  4. Prueba aislada de `npm ci --ignore-scripts` en directorio temporal sin `.env` ni secretos.

---

## 3. Estado inicial del repositorio

- **Rama y commit:** `audit...origin/audit`, último commit `d9407bc` (*Merge pull request #64 from VictorVillalva/Dev*, `2025-12-11`).
- **Working tree:** `M package-lock.json` (cambio previo del usuario) y `?? docs/` (`docs/audits/01-diagnostico-inicial.md`).
- **Inventario base (`npm ls --all --json`):** 482 dependencias totales en el árbol (178 de producción, 272 de desarrollo, 36 opcionales).

---

## 4. Análisis del cambio existente en el lockfile

El comando `git diff -- package-lock.json` muestra **36 líneas eliminadas** correspondientes únicamente a 3 entradas marcadas como `"optional": true`:

1. `node_modules/@img/sharp-win32-arm64` (`0.34.3`, `optional: true`, `cpu: ["arm64"]`, `os: ["win32"]`).
2. `node_modules/is-arrayish` (`0.3.4`, `optional: true`).
3. `node_modules/simple-swizzle` (`0.2.4`, `optional: true`, dependiente de `is-arrayish`).

**Impacto en reproducibilidad:**
- En entornos **x64** (Windows x64 / Linux x64), la eliminación de `@img/sharp-win32-arm64` no impide la instalación (`npm ci --ignore-scripts` completó con código `0` en prueba aislada).
- Sin embargo, en dispositivos **Windows ARM64**, `npm ci` perdería la referencia del binario nativo opcional de `sharp`, afectando la optimización de imágenes en local. Este patrón es típico de ejecutar `npm install` entre distintas arquitecturas/versiones de npm y deberá regenerarse limpiamente al actualizar dependencias.

---

## 5. Resultados actualizados de `npm audit`

| Comando | Código de salida | Interpretación | Paquetes vulnerables | Avisos GHSA individuales |
|---|---|---|---|---|
| `npm audit --omit=dev --json` | `1` | Ejecución correcta; política de seguridad fallida por vulnerabilidades en producción | **10** (1 Crítica, 8 Altas, 1 Moderada) | **83** |
| `npm audit --json` | `1` | Ejecución correcta; política de seguridad fallida en árbol completo | **17** (1 Crítica, 13 Altas, 3 Moderadas) | **119** |
| `npm outdated --json` | `1` | Ejecución correcta (exit `1` indica presencia de paquetes desactualizados) | **30** paquetes con actualización disponible | — |
| `npm ls --all --json` | `0` | Árbol de dependencias consistente con `node_modules` | — | — |

---

## 6. Inventario individual de CVE/GHSA y Matriz de vulnerabilidades

> **Estados de evidencia:** `AFFECTED` (versión instalada dentro del rango vulnerable), `APPLICABLE` (las condiciones coinciden con el uso en la app), `NOT APPLICABLE` (condición requerida ausente en el código actual), `POTENTIAL` (requiere verificación adicional), `FIX AVAILABLE` (parche verificado en npm).

### Matriz de vulnerabilidades

| Paquete | Versión | CVE/GHSA | Severidad | Aplicabilidad | Versión corregida | Fuente |
|---|---|---|---|---|---|---|
| `next` | `15.5.5` | `CVE-2025-55182` / `GHSA-9qr9-h5gf-34mp` | **Critical** | **APPLICABLE** (App Router activo; `FIX AVAILABLE`) | `15.5.7+` / `15.5.29` / `16.0.7+` (`16.4.6`) | GitHub Advisory / react.dev / npm |
| `next` | `15.5.5` | `GHSA-p293-qw3h-jr36`, `GHSA-2xp9-vwfh-vxw4`, `GHSA-2464-fhr4-w9xw` | **Critical** | **POTENTIAL** (Image Optimization / Windows host; `FIX AVAILABLE`) | `15.5.29` / `16.4.6` | npm audit / GHSA |
| `next` | `15.5.5` | `GHSA-492v-c6pp-mqqv`, `GHSA-267c-6grr-h53f`, `GHSA-26hh-7cqf-hhc6`, `GHSA-36qx-fr4f-26g5` | **High** | **APPLICABLE** (`middleware.ts` activo en App Router; `FIX AVAILABLE`) | `15.5.18+` / `15.5.29` / `16.4.6` | npm audit / GHSA |
| `next` | `15.5.5` | Resto de 30 avisos (`GHSA-mwv6-3258-q52c`, `GHSA-pc58-hwjq-p385`, etc.) | **High / Mod / Low** | **POTENTIAL / NOT APPLICABLE** (Server Actions no usadas, pero RSC/SSG/rewrites sí) | `15.5.29` / `16.4.6` | npm audit / GHSA |
| `axios` | `1.12.2` | 32 avisos (`GHSA-pmwg-cvhr-8vh7`, `GHSA-pf86-5x62-jrwf`, `GHSA-hfxv-24rg-xrqf`, etc.) | **High** | **APPLICABLE** (cliente HTTP principal en browser; SSRF aplica más a Node, Prototype Pollution/ReDoS al cliente) | `1.21.1` (`>=1.20.0`) | npm audit / npm registry |
| `js-cookie` | `3.0.5` | `GHSA-qjx8-664m-686j` | **High** | **APPLICABLE** (`Cookies.set` / `Cookies.get` en login y `api.ts`) | `3.0.8` (`>3.0.5`) | npm audit / npm registry |
| `zod` | `4.1.5` | `GHSA-mrhx-c7xc-m3w5` | **High** | **APPLICABLE** (validación en `loginForm.tsx`; riesgo bajo en inputs simples) | `4.6.7` (`>=4.6.6`) | npm audit / npm registry |
| `sharp` | `0.34.4` | `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w` | **High** | **POTENTIAL** (dependencia opcional de `next/image` en servidor) | `>=0.35.5` (vía `next`) | npm audit / GHSA |
| `postcss` | `8.4.31` / `8.5.3` | `GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-r28c-9q8g-f849` | **High** | **NOT APPLICABLE** en runtime (usado en build CSS interno de Next/Tailwind) | `>8.5.22` (vía `next` / `@tailwindcss/postcss`) | npm audit / GHSA |
| `form-data` | `4.0.4` | `GHSA-hmw2-7cc7-3qxx` | **High** | **POTENTIAL** (transitiva de `axios`; sin envíos multipart complejos observados) | `>=4.0.6` (vía `axios`) | npm audit / GHSA |
| `nanoid` | `3.3.11` | `GHSA-28wg-ghj8-5hjv`, `GHSA-2v37-7h3g-55p8`, `GHSA-xwg4-73v4-xw9w` | **High** | **NOT APPLICABLE** en runtime (transitiva de `postcss` en build) | `>=3.3.18` (vía `postcss`) | npm audit / GHSA |
| `source-map-js` | `1.2.1` | `GHSA-68fv-2mgg-jv7q` | **High** | **NOT APPLICABLE** en runtime (transitiva de `postcss` en build) | `>=1.2.2` (vía `postcss`) | npm audit / GHSA |
| `follow-redirects` | `1.15.9` | `GHSA-r4q5-vmmm-2653` | **Moderate** | **NOT APPLICABLE** en browser (afecta adaptador Node HTTP de `axios`) | `>=1.15.12` (vía `axios`) | npm audit / GHSA |
| `brace-expansion` | `1.1.12` / `2.0.2` | 14 avisos (`GHSA-3jxr-9vmj-r5cp`, etc.) | **High** | **NOT APPLICABLE** en producción (solo `devDependencies`: `eslint` / `@typescript-eslint`) | `>=1.1.21` / `>=2.1.7` | npm audit / GHSA |
| `minimatch` | `3.1.2` / `9.0.5` | 7 avisos (`GHSA-3ppc-4f35-3m26`, etc.) | **High** | **NOT APPLICABLE** en producción (solo `devDependencies`: `eslint` / `eslint-config-next`) | `>=3.1.4` / `>=9.0.7` / `>=11.0.1` | npm audit / GHSA |
| `picomatch` | `2.3.1` / `4.0.2` | `GHSA-3v7f-55p6-f55p`, `GHSA-c2c7-rcm5-vvqj` | **High** | **NOT APPLICABLE** en producción (solo `devDependencies`: `eslint-config-next` / `tinyglobby`) | `>=2.3.2` / `>=4.0.4` | npm audit / GHSA |
| `js-yaml` | `4.x` | 5 avisos (`GHSA-2883-xcg3-v3hh`, etc.) | **High** | **NOT APPLICABLE** en producción (solo `devDependencies`: `eslint`) | `>=4.3.2` | npm audit / GHSA |
| `flatted` | `<=3.4.1` | `GHSA-25h7-pfq9-p65f`, `GHSA-rf6f-7fwh-wjgh` | **High** | **NOT APPLICABLE** en producción (solo `devDependencies`: `eslint`) | `>=3.4.2` | npm audit / GHSA |
| `@humanfs/node` | `<0.16.8` | `GHSA-p498-v437-472g` | **Moderate** | **NOT APPLICABLE** en producción (solo `devDependencies`: `eslint`) | `>=0.16.8` | npm audit / GHSA |
| `ajv` | `<6.14.0` | `GHSA-2g4f-4pwh-qvx6` | **Moderate** | **NOT APPLICABLE** en producción (solo `devDependencies`: `eslint`) | `>=6.14.0` | npm audit / GHSA |

---

## 7. Evaluación de aplicabilidad

- **Riesgo real inmediato en producción:**
  1. **`next` (`15.5.5`):** El proyecto utiliza App Router y `middleware.ts` para proteger rutas administrativas. Aunque las páginas usen `"use client"`, Next.js expone el protocolo React Flight y el middleware en servidor, por lo que **CVE-2025-55182** y los avisos de bypass de middleware son **aplicables**.
  2. **`axios` (`1.12.2`) y `js-cookie` (`3.0.5`):** Ejecutan peticiones HTTP y gestión de cookies de sesión directamente en el navegador.
  3. **`zod` (`4.1.5`):** Valida el formulario de login.
- **Riesgo bajo o no aplicable en runtime:** Todas las vulnerabilidades de `eslint`, `minimatch`, `picomatch`, `brace-expansion`, `js-yaml`, `flatted`, `@humanfs/node` y `ajv` pertenecen exclusivamente a herramientas de desarrollo (`devDependencies`), y `postcss`/`nanoid`/`source-map-js` operan en tiempo de compilación CSS.

---

## 8. Evaluación específica de Next.js y React

- **Estado actual:** `next@15.5.5`, `react@19.1.0`, `react-dom@19.1.0`.
- **React (`19.1.0`):** La versión `19.1.0` coincide con las versiones vulnerables de la familia `react-server-dom-*` asociadas a `CVE-2025-55182`. La rama actual `19.3.1` (`Wanted` y `Latest` bajo `^19.0.0`) es compatible tanto con Next.js `15.5.29` como con Next.js `16.4.6`.
- **Next.js (`15.5.5`):**
  - `15.5.7` fue solo la primera corrección para `GHSA-9qr9-h5gf-34mp`, pero **es insuficiente** porque existen 37 avisos posteriores hasta `15.5.28`.
  - La etiqueta `backport` vigente en npm para Next 15 es **`15.5.29`**, mientras que la rama activa principal (`latest`) es **`16.4.6`**.

---

## 9. Comparación de estrategias de actualización

### Comparación de estrategias

| Criterio | Estrategia A: Mantener Next.js 15 (`15.5.29`) | Estrategia B: Migrar a Next.js 16 (`16.4.6`) |
|---|---|---|
| **Vulnerabilidades resueltas** | Resuelve los 38 avisos de Next 15.5.x (incl. CVE-2025-55182) | Resuelve todos los avisos de Next 15 y 16 anteriores a `16.4.6` |
| **Vulnerabilidades residuales** | Dependencia de backports de mantenimiento; `next lint` sigue deprecado | Mínimas; alineado con rama principal activa |
| **Compatibilidad React** | `react@^19.0.0` (`19.3.1`) compatible | `react@^19.0.0` (`19.3.1`) compatible |
| **Compatibilidad Node.js** | `>=20.0.0` (Node `24.18.0` OK) | `>=20.9.0` (Node `24.18.0` OK) |
| **Compatibilidad TypeScript / ESLint** | Mantiene `eslint-config-next` en 15.x | Alinea `eslint-config-next@16.4.6` con `eslint@>=9` y CLI estándar `eslint .` |
| **Cambios incompatibles** | Prácticamente nulos | 1) `middleware.ts` → `proxy.ts` (`export function proxy`); 2) eliminación de `next lint` → `eslint .`; 3) `params` async en rutas dinámicas (revisar `useParams` vs props); 4) Turbopack por defecto |
| **Configuraciones deprecadas** | Persisten `next lint` e `images.domains` si no se limpian | Obliga/facilita migrar `next lint` → `eslint .` e `images.domains` → `remotePatterns` |
| **Riesgo de regresión** | Bajo | Medio (controlable con suite de pruebas previa y codemod oficial) |
| **Estado de soporte de la rama** | Rama en mantenimiento/backport (fin de ciclo cercano) | **Rama estable principal activa** |

**Estrategia recomendada:** **Estrategia B — Migrar a Next.js `16.4.6` + React `19.3.1`**, ejecutada de forma incremental **después** de establecer la línea base de pruebas automatizadas y aplicar primero los parches de bajo riesgo (`axios`, `js-cookie`, `zod`). Justificación: elimina deuda de deprecación (`next lint`, `middleware.ts`), alinea `next` y `eslint-config-next` en `16.4.6`, y sitúa el proyecto en la rama con soporte activo a largo plazo.

---

## 10. Análisis de dependencias transitivas y resto del stack

- **`axios` (`1.12.2` → `1.21.1`):** Padre directo de `form-data` y `follow-redirects`. Actualizar `axios` a `1.21.1` resuelve los 32 avisos de `axios` y actualiza sus transitivas sin necesidad de `overrides`.
- **`js-cookie` (`3.0.5` → `3.0.8`) y `zod` (`4.1.5` → `4.6.7`):** Actualizaciones patch/minor compatibles dentro de sus rangos semver.
- **`sharp`, `postcss`, `nanoid`, `source-map-js`:** Transitivas introducidas por `next` y `@tailwindcss/postcss`. Se resuelven actualizando los paquetes padre (`next@16.4.6` y `@tailwindcss/postcss@4.3.5` / `tailwindcss@4.3.5`).
- **`picomatch`, `minimatch`, `brace-expansion`, `js-yaml`, `flatted`, `@humanfs/node`, `ajv`:** Transitivas de desarrollo introducidas por `eslint@9.33.0` y `eslint-config-next@15.2.4`. Se resuelven actualizando `eslint` (`9.39.5` o `10.16.0` según compatibilidad de plugins) y `eslint-config-next@16.4.6`.
- **Paquetes visuales/animación sin vulnerabilidades (`aos`, `embla-carousel-*`, `lucide-react`, `@radix-ui/*`):** No se recomienda migración major innecesaria de `lucide-react` (`0.487.0` → `1.84.0`) ni `@tanstack/react-table` (`8.21.3` → `9.3.1`) en los lotes de seguridad, para evitar regresiones visuales/API sin beneficio de seguridad.
- **TypeScript (`5.8.3` → `5.9.3` vs `7.0.2`):** Se recomienda **`5.9.3`** en esta fase, evitando el salto major a `7.0.2` hasta validar compatibilidad completa con todo el ecosistema ESLint/Next.

---

## 11. Compatibilidad y reproducibilidad

- **Engines:** Node.js `v24.18.0` cumple `>=20.9.0` (Next 16) y `>=22.0.0 || >=24.0.0` (Vitest 5).
- **Desfase actual:** `@types/node@20.17.30` está desfasado frente a Node 24 y frente a `vitest@5.1.2` (que requiere `@types/node` `^22 || >=24`); deberá actualizarse a `^24` (o `^22`).
- **Prueba aislada de `npm ci`:** Ejecutada en directorio temporal con copia de `package.json` y `package-lock.json` sin `.env`: `npm ci --ignore-scripts` completó con código `0` (`453` paquetes añadidos en 26s). Reproducibilidad base confirmada en Windows x64.

---

## 12. Plan de actualización por lotes (Matriz y detalle)

### Matriz de actualización

| Paquete | Actual | Objetivo | Tipo de actualización | Motivo | Riesgo | Lote |
|---|---|---|---|---|---|---|
| `vitest`, `@testing-library/react`, `@playwright/test`, `@types/node` | No inst. / `20.17.30` | `5.1.2` / `16.3.3` / `1.65.1` / `^24` | Incorporación QA + Major types | Crear línea base de pruebas antes de migrar | Bajo | **Lote 0** |
| `axios` | `1.12.2` | `1.21.1` | Minor (Seguridad) | Resuelve 32 avisos + `form-data` / `follow-redirects` | Bajo | **Lote 1** |
| `js-cookie` | `3.0.5` | `3.0.8` | Patch (Seguridad) | Resuelve `GHSA-qjx8-664m-686j` | Bajo | **Lote 1** |
| `zod` | `4.1.5` | `4.6.7` | Minor (Seguridad) | Resuelve `GHSA-mrhx-c7xc-m3w5` | Bajo | **Lote 1** |
| `react`, `react-dom`, `@types/react`, `@types/react-dom` | `19.1.0` / `19.1.1` | `19.3.1` / `19.3.3` / `19.3.0` | Minor (Seguridad/Compat) | Mitiga React 19.1.0 RSC y prepara Next 16 | Bajo | **Lote 2** |
| `next` | `15.5.5` | `16.4.6` | **Major (Seguridad + Modernización)** | Resuelve CVE-2025-55182 y 37 avisos; soporte activo | **Medio** | **Lote 3** |
| `eslint-config-next`, `eslint`, `@eslint/eslintrc` | `15.2.4` / `9.33.0` / `3.3.1` | `16.4.6` / `9.39.5` / `3.3.7` | Major (`config-next`) + Patch | Alinear linter con Next 16 y corregir transitivas dev | Medio | **Lote 4** |
| `tailwindcss`, `@tailwindcss/postcss`, `tailwind-merge`, `tw-animate-css` | `4.1.3` / `3.1.0` / `1.2.5` | `4.3.5` / `3.7.2` / `1.4.0` | Minor | Actualizar `postcss` transitivo y soporte CSS | Bajo | **Lote 5** |
| `typescript`, `react-hook-form`, `@hookform/resolvers` | `5.8.3` / `7.62.0` / `5.2.1` | `5.9.3` / `7.92.0` / `5.9.2` | Minor | Estabilidad de tipos y formularios | Bajo | **Lote 6** |

### Detalle operativo de lotes (propuestas — NO ejecutadas)

- **Lote 0 (Línea base de QA):** Instalar `vitest`, `@testing-library/react`, `@testing-library/dom`, `jsdom`, `@playwright/test` y actualizar `@types/node` a `^24`. *Aceptación:* Pruebas unitarias, de componentes y E2E corriendo en verde sobre el stack actual.
- **Lote 1 (Parches críticos/altos compatibles en cliente):** `npm install axios@^1.21.1 js-cookie@^3.0.8 zod@^4.6.7`. *Impacto:* Bajo; sin cambios de API esperados. *Validación:* Tests de `loginForm`, `useConfirmacion`, `useSpotify` y `api.ts`.
- **Lote 2 (Actualización de React 19.3.x):** `npm install react@^19.3.1 react-dom@^19.3.1 && npm install -D @types/react@^19.3.3 @types/react-dom@^19.3.0`. *Impacto:* Bajo.
- **Lote 3 (Migración Major Next.js 16.4.6):**
  - *Cambios requeridos:* Renombrar `src/middleware.ts` → `src/proxy.ts` y función `middleware` → `proxy`; actualizar `next.config.ts` (`images.domains` → `remotePatterns`); revisar rutas dinámicas `[code]`; ejecutar `npx @next/codemod@canary upgrade 16.4.6` como apoyo.
  - *Riesgo:* Medio. *Validación:* `next typegen`, `tsc --noEmit`, `npm run build` y suite E2E completa.
- **Lote 4 (Alineación ESLint & transitivas dev):** Actualizar `eslint-config-next@^16.4.6`, `eslint@^9.39.5`, `@eslint/eslintrc@^3.3.7` y cambiar script `"lint": "eslint ."` en `package.json`.
- **Lote 5 (Estilos Tailwind 4.3.x):** Actualizar `tailwindcss@^4.3.5`, `@tailwindcss/postcss@^4.3.5`, `tailwind-merge@^3.7.2`, `tw-animate-css@^1.4.0`. Validar regresión visual en landing, admin e invitaciones.
- **Lote 6 (Tooling TS y Formularios):** Actualizar `typescript@^5.9.3`, `react-hook-form@^7.92.0`, `@hookform/resolvers@^5.9.2`.

---

## 13. Plan de pruebas de regresión

Antes de ejecutar el Lote 1 y Lote 3, implementar la línea base mínima con **Vitest + React Testing Library** (unitarias/componentes) y **Playwright** (E2E):

1. **Verificaciones estáticas:** `npx next typegen && npx tsc --noEmit`, `npm run lint`, `npm run build`.
2. **Pruebas unitarias y de componentes (Vitest + RTL con mocks HTTP):**
   - `loginForm.tsx`: validación Zod (campos cortos/vacíos), login exitoso (seteo de cookie y `localStorage`), credenciales inválidas (mensaje de error).
   - `useConfirmacion.ts`: selección de adultos/niños, validación de límite de pases (`invitationQty`), manejo de error del servidor.
   - `useSpotify.ts`: búsqueda exitosa, respuesta vacía y manejo de fallo de red.
   - `useCounterdown.ts` y `useFechaConfirmacion.ts`: cálculo de tiempo y fecha límite.
3. **Pruebas E2E y regresión visual (Playwright contra servidor local con APIs mockeadas):**
   - Carga de Landing Page (`/`), navegación y responsividad móvil/desktop.
   - Carga de invitaciones activas (`/misXV/darinka-raquel`, `/misXV/aimee-sabbagh/[code]`, `/misXV/aimee-sabbagh/confirmacion/[code]`), sobre animado, galería Embla, música de fondo y animaciones AOS.
   - Flujo administrativo: redirección en `/gestor-invitaciones/administrador/*` sin sesión, login simulado, carga de `dashboard` y `lista-invitados`.

---

## 14. Estrategia de rollback

1. **Aislamiento por ramas/commits:** Ejecutar cada lote en una rama dedicada (`chore/deps-lote-X`) con un commit atómico por lote tras pasar toda la suite de regresión.
2. **Reversión inmediata:** Ante fallos en build, runtime o regresión visual tras un lote, revertir el commit del lote (`git revert <sha>`) y restaurar `node_modules` con `npm ci` usando el `package-lock.json` previo.
3. **Nota de seguridad post-parche:** Al completar el Lote 3 en producción, rotar credenciales/tokens del backend y de Spotify que hayan estado expuestos durante el periodo vulnerable a `CVE-2025-55182`.

---

## 15. Riesgos residuales

- **Secretos y autorización en código (`DIAG-002`, `DIAG-003`):** Actualizar dependencias **no** corrige la exposición de `NEXT_PUBLIC_TOKEN_ACCESS_API` ni el bypass de `lista-invitados` en el middleware/proxy; deben remediarse en la subfase de código de Seguridad (Fase 02.2).
- **Dependencia de red en build:** `next/font/google` seguirá requiriendo acceso a `fonts.googleapis.com` durante `next build` salvo que se migre a fuentes locales.

---

## 16. Limitaciones

- No se modificó el repositorio ni se ejecutaron instalaciones de prueba de las versiones objetivo (únicamente consultas al registro oficial de npm y `npm ci --ignore-scripts` sobre el estado actual en copia temporal aislada).
- El backend externo no es accesible desde este workspace; la compatibilidad de contratos API se asume estable siempre que los endpoints y formatos JSON del backend no cambien.

---

## 17. Recomendación final

Aprobar la **Estrategia B (migración incremental hacia Next.js `16.4.6` + React `19.3.1` y parches `axios`/`js-cookie`/`zod`)**, comenzando por el **Lote 0 (creación de pruebas base)** seguido de los **Lotes 1 al 6** en commits separados y verificados, y coordinar inmediatamente la **Fase 02.2** para eliminar el token expuesto en cliente (`DIAG-002`) y corregir el middleware de autenticación (`DIAG-003`).
