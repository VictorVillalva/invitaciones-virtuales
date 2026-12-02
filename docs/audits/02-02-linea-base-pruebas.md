# FASE 02.2 — Lote 0: Infraestructura y Línea Base de Pruebas de Regresión | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Instalación de herramientas de testing en `devDependencies`, configuración de Vitest + React Testing Library + Playwright, creación de suite de regresión, línea base visual, suite de defectos conocidos y verificación de integridad de dependencias de producción.

---

## 1. Resumen ejecutivo

Se ha implementado exitosamente la infraestructura de pruebas automatizadas del proyecto (**Lote 0**) sin modificar código fuente de producción ni actualizar ninguna dependencia directa de producción (`DIRECT PROD DIFFS: []`).

- **Suite normal de regresión (Vitest — Unit + Componentes):** **50/50 pruebas exitosas** (`7/7` archivos en verde en `4.73s`).
- **Suite E2E y Línea Base Visual (Playwright — Chromium):** **35/35 pruebas exitosas** en `9.0s` (**7** flujos E2E funcionales + **28** capturas visuales de referencia en 7 vistas × 4 viewports).
- **Suite de defectos preexistentes (`tests/known-issues`):** **4/4 defectos reproducidos** (`KNOWN FAILURE` para `DIAG-003`, `DIAG-004`, `DIAG-005`, `DIAG-011`).
- **Verificaciones estáticas y build:** `next typegen` (`0`), `tsc --noEmit` (`0`), `npm run lint` (`0`) y `npm run build` (`0`).

El proyecto cuenta ahora con una red de seguridad reproducible para iniciar los **Lotes 1 al 6** de actualización y modernización tecnológica.

---

## 2. Skills utilizadas

- **Skill principal:** `webapp-testing` (`C:\Users\victo\.gemini\config\skills\webapp-testing\SKILL.md`) — Aplicada para diseño de pruebas Playwright sobre servidor local (`127.0.0.1:3000`), espera determinista de carga y fuentes, y captura de trazas/screenshots en fallos.
- **Skill complementaria:** `break-ui` (`C:\Users\victo\.agents\skills\break-ui\SKILL.md`) — Aplicada para incorporar datos *worst-case* realistas (nombres largos con Unicode/acentos/emoji en `worstCaseGuest`) en pruebas de confirmación y componentes compartidos.

---

## 3. Estado inicial de Git

- **Rama:** `audit...origin/audit` (commit base `d9407bc`).
- **Cambios previos preservados:** `M package-lock.json` y `?? docs/audits/` (`01-diagnostico-inicial.md`, `02-01-auditoria-dependencias.md`).

---

## 4. Dependencias de testing instaladas (`devDependencies`)

| Paquete | Versión declarada en `package.json` | Propósito |
|---|---|---|
| `vitest` | `^5.1.2` | Runner de pruebas unitarias y de componentes |
| `@vitest/coverage-v8` | `^5.1.2` | Reporte de cobertura V8 |
| `@vitejs/plugin-react` | `^6.3.0` | Transformación JSX/TSX en Vitest |
| `jsdom` | `^31.0.1` | Entorno DOM para pruebas de React |
| `@testing-library/react` | `^16.3.3` | Pruebas de componentes y hooks React 19 |
| `@testing-library/dom` | `^10.4.2` | Consultas semánticas DOM |
| `@testing-library/jest-dom` | `^8.0.0` | Matchers DOM (`toBeInTheDocument`, etc.) |
| `@testing-library/user-event` | `^14.6.13` | Simulación realista de eventos de usuario |
| `@playwright/test` | `^1.65.1` | Pruebas E2E y capturas de regresión visual |
| `@types/node` | `^24.19.4` | Tipos de Node requeridos por Vitest 5 (`^22 \|\| >=24`) |

---

## 5. Justificación y compatibilidad de versiones

- `vitest@5.1.2` y `@testing-library/react@16.3.3` soportan `react@19.1.0` y TypeScript `5.8.3` sin `--legacy-peer-deps` ni `--force`.
- **Observación de entorno:** La instalación fuera del sandbox se ejecutó con Node del sistema `v22.22.0` (`npm 10.9.4`), por lo que `jsdom@31.0.1` emitió aviso `EBADENGINE` (espera `^22.22.2 || ^24.15.0 || >=26.0.0`); dentro del entorno sandbox con Node `v24.18.0` cumple el engine sin advertencias.

---

## 6. Configuración de herramientas

- **`vitest.config.ts`:** Entorno `jsdom`, alias `@` → `./src`, `setupFiles: ["./tests/setup/vitest.setup.ts"]`, `clearMocks: true`, `restoreMocks: true`, cobertura V8 sobre hooks, `lib/`, `context/` y componentes críticos. Excluye `tests/e2e` y `tests/known-issues`.
- **`vitest.known-issues.config.ts`:** Configuración dedicada para ejecutar `tests/known-issues/**/*.test.{ts,tsx}` de forma aislada.
- **`playwright.config.ts`:** `testDir: "./tests/e2e"`, `workers: 4`, servidor local `npm run start -- -H 127.0.0.1 -p 3000`, `timezoneId: "America/Mexico_City"`, `locale: "es-MX"`, `trace: "on-first-retry"`, `screenshot: "only-on-failure"`.
- **`tests/setup/vitest.setup.ts`:** Variables de entorno sintéticas, mocks globales de `next/image` y `next/font/google` (todas las fuentes de `src/assets/fonts/fonts.ts`), limpieza de `localStorage` y cookies entre pruebas.
- **Scripts en `package.json`:** `test`, `test:unit`, `test:components`, `test:watch`, `test:coverage`, `test:known-issues`, `test:e2e`, `test:e2e:ui`.

---

## 7. Estructura de pruebas

```text
tests/
├── unit/hooks/
│   ├── useCounterdown.test.ts
│   ├── useFechaConfirmacion.test.ts
│   ├── useConfirmacion.test.ts
│   └── useSpotify.test.ts
├── components/
│   ├── loginForm.test.tsx
│   ├── CardConfirmacion.test.tsx
│   └── SharedInvitationComponents.test.tsx
├── e2e/
│   ├── landing-and-invitations.spec.ts
│   ├── admin.spec.ts
│   ├── visual-baseline.spec.ts
│   └── baseline-screenshots/ (28 PNGs)
├── known-issues/
│   └── known-defects.test.ts
├── fixtures/
│   └── synthetic-data.ts
├── mocks/
│   └── playwright-routes.ts
└── setup/
    └── vitest.setup.ts
```

---

## 8. Inventario de casos de prueba (Matriz de pruebas)

| ID | Funcionalidad | Escenario | Tipo | Resultado esperado | Resultado observado | Estado |
|---|---|---|---|---|---|---|
| TC-01..04 | `useCounterDown` | Fecha futura, cambio de día, presente/pasada sin negativos, limpieza de `clearInterval` | Unit | Cálculo exacto y limpieza al desmontar | 4/4 pasaron | **PASS** |
| TC-05..11 | `useFechaConfirmacion*` | Antes/igual/después del límite, cruce de segundo, fecha inválida, zona horaria ISO, fecha fija | Unit | Booleano esperado por reloj simulado | 7/7 pasaron | **PASS** |
| TC-12..30 | `useConfirmacion*` (3 variantes + 2 carga) | Campos requeridos, exceso de `invitationQty`, máximo exacto, normalización a 0, carga y error GET | Unit | Validaciones y llamadas HTTP correctas | 19/19 pasaron | **PASS** |
| TC-31..36 | `useSpotify*` | Carga inicial playlist, búsqueda exitosa, resultados vacíos, error token, alta exitosa y fallida | Unit | Manejo de estado y payloads esperados | 6/6 pasaron | **PASS** |
| TC-37..42 | `LoginForm` | Render, toggle password, bloqueo Zod, login exitoso + cookie/localStorage, rechazo backend, estado cargando | Component | Validación Zod real y redirección | 6/6 pasaron | **PASS** |
| TC-43..46 | `CardConfirmacion-Invitation2` | Render con Unicode/emoji (*break-ui*), sin selección, exceso de pases, confirmación y pase de entrada | Component | Flujo completo incluyendo `AlertDialog` | 4/4 pasaron | **PASS** |
| TC-47..50 | `ConfirmacionWhatsapp`, `ApartaFechaInvitation` | URL `wa.me` codificada, textos *worst-case*, títulos default y custom | Component | Render e `href` íntegros | 4/4 pasaron | **PASS** |
| TC-51..54 | Landing e Invitaciones | Carga `/` sin overflow, Darinka Raquel móvil + WhatsApp, Aimee Sabbagh y Confirmación mockeadas | E2E | Sin errores JS ni fallos de carga | 4/4 pasaron | **PASS** |
| TC-55..57 | Panel Admin | Redirección sin sesión en `/dashboard`, login + métricas + filtro tabla, error 401 | E2E | Navegación y filtrado correctos | 3/3 pasaron | **PASS** |
| TC-58..85 | Regresión visual | 7 vistas × 4 viewports (`390x844`, `768x1024`, `1440x900`, `2560x1080`) | Visual | 28 capturas PNG no vacías generadas | 28/28 generadas | **PASS** |

---

## 9. Resultados de ejecución

| Comprobación | Comando | Código de salida | Duración | Resultado |
|---|---|---|---|---|
| Suite normal + Cobertura V8 | `npm run test:coverage` | `0` | `4.73s` | **50/50 PASS** (`7/7` archivos) |
| Suite E2E + Capturas visuales | `npm run test:e2e` | `0` | `9.0s` | **35/35 PASS** |
| Defectos conocidos | `npm run test:known-issues` | `1` | `1.60s` | **4/4 KNOWN FAILURE** (reproducidos) |
| Generación tipos Next | `npx next typegen` | `0` | — | **PASS** |
| Verificación de tipos | `npx tsc --noEmit` | `0` | — | **PASS** |
| Linter | `npm run lint` | `0` | — | **PASS** (aviso deprecación `next lint`) |
| Build de producción | `npm run build` | `0` | `~14s` | **PASS** (`13` rutas compiladas) |

---

## 10. Defectos preexistentes reproducidos (Matriz de defectos conocidos)

| Prueba | Hallazgo DIAG | Comportamiento esperado | Comportamiento observado | Evidencia |
|---|---|---|---|---|
| `[DIAG-003] logout()` | `DIAG-003` | Eliminar cookie `token` y `localStorage.userData` | `Cookies.get("token")` conserva `"synthetic.jwt.token"` | `tests/known-issues/known-defects.test.ts` (falló en línea 39) |
| `[DIAG-004] useConfirmacion` | `DIAG-004` | Revertir `isSubmitted` a `false` si `POST` falla | `isSubmitted` permanece `true` tras rechazo HTTP 500 | `tests/known-issues/known-defects.test.ts` (falló en línea 66) |
| `[DIAG-005] useSpotify.searchSong` | `DIAG-005` | Asignar mensaje en `error` ante HTTP 429/500 | `result.current.error` permanece `null` (`catch` sin parámetro) | `tests/known-issues/known-defects.test.ts` (falló en línea 91) |
| `[DIAG-011] useUserData` | `DIAG-011` | Manejar JSON corrupto en `localStorage` sin excepción | Lanza `SyntaxError` no capturada al montar | `tests/known-issues/known-defects.test.ts` (falló en línea 99) |

> **Hallazgo adicional observado durante las pruebas:** En `src/hooks/useSpotify.ts` (líneas 616 y 645), `useSpotifyInvitation` construye `const playlistId = { spotifyPlaylistId }` (un objeto en lugar de string), provocando que la URL solicite `/playlists/[object Object]/tracks`. Queda registrado para remediación en la fase funcional.

---

## 11. Cobertura de código

Reporte V8 sobre los módulos configurados (`npm run test:coverage`):

- **Global configurado:** `46.3%` Statements | `45.41%` Branches | `38.41%` Functions | `46.87%` Lines.
- **Módulos críticos cubiertos:**
  - `loginForm.tsx`: `100%` Stmts / `100%` Branches / `100%` Funcs / `100%` Lines.
  - `CardConfirmacion-Invitation2.tsx`: `100%` Stmts / `85.71%` Branches / `100%` Funcs / `100%` Lines.
  - `Confirmacion-Whatsapp.tsx`: `100%` Stmts / `100%` Branches / `100%` Funcs / `100%` Lines.
  - `useCounterdown.ts` y `useFechaConfirmacion.ts`: `100%` en todas las métricas.
  - `useConfirmacion.ts`: `85.2%` Stmts / `81.81%` Branches.
  - `useSpotify.ts`: `32.45%` Stmts (las ramas `useSpotifyPamela` y `useSpotifyInvitation` duplicadas tienen cobertura parcial; se consolidarán en Fase 04).

---

## 12. Cobertura funcional

Quedan cubiertos de extremo a extremo con mocks aislados: landing page (`/`), invitaciones públicas (`/misXV/darinka-raquel`, `/misXV/aimee-sabbagh/[code]`), confirmación RSVP (`/misXV/aimee-sabbagh/confirmacion/[code]`), cálculo de countdown y fecha límite, búsqueda y alta en Spotify (nivel hook), login administrativo con Zod, protección del dashboard y filtrado de lista de invitados.

---

## 13. Evidencia de regresión visual

Se generaron **28 capturas PNG deterministas** (`tests/e2e/baseline-screenshots/<vista>__<viewport>.png`) usando reloj congelado (`2026-06-01T12:00:00Z`), `animations: "disabled"`, espera de `document.fonts.ready` y datos sintéticos en los 4 viewports requeridos (`390x844`, `768x1024`, `1440x900`, `2560x1080`).

---

## 14. Calidad de las pruebas

- Selectores semánticos (`getByRole`, `getByLabel`, `getByText`) sin selectores CSS frágiles.
- Sin `test.skip`, sin `catch` silenciosos y sin esperas arbitrarias (`waitForTimeout`).
- Aislamiento total de red mediante `vi.mock("axios")` en Vitest y `page.route` en Playwright.
- **Limitación conocida en componente:** En `CardConfirmacion.test.tsx`, el selector `SelectConfirmation-Invitation` (basado en Radix Select) se sustituyó por un `<select>` nativo ligero en el test unitario para evitar limitaciones de `pointer-capture` en `jsdom`.

---

## 15. Comparación de dependencias de producción

La comparación automatizada entre `prod-before.json` y `prod-after.json` (`npm ls --omit=dev --all --json`) confirmó:
- **`DIRECT PROD DIFFS: []`** — Ninguna dependencia directa de producción (`next`, `react`, `react-dom`, `axios`, `zod`, `js-cookie`, `tailwindcss`, etc.) fue modificada.

---

## 16. Vulnerabilidades nuevas o preexistentes

- **`npm audit --omit=dev` (producción):** **8** vulnerabilidades (**1 crítica, 6 altas, 1 moderada**; disminuyó de 10 a 8 por deduplicación transitiva al regenerar el lockfile, manteniendo intactas las directas `next`, `axios`, `js-cookie`, `zod`).
- **`npm audit` (total):** **16** vulnerabilidades (**2 críticas, 11 altas, 3 moderadas**). Se introdujo **1 vulnerabilidad crítica transitiva nueva exclusivamente en `devDependencies`**: `cross-spawn` (`7.0.0 - 7.0.6`), sin impacto en el bundle ni runtime de producción.

---

## 17. Limitaciones y bloqueos

- **Bloqueos:** Ninguno en la ejecución local de Vitest ni Playwright.
- **Limitaciones:** Las pruebas E2E requieren `npm run build` previo (para `next start`) y acceso a red únicamente en build por `next/font/google`.

---

## 18. Archivos creados y modificados

- **Modificados (autorizados):** `package.json`, `package-lock.json`, `.gitignore`.
- **Creados:** `vitest.config.ts`, `vitest.known-issues.config.ts`, `playwright.config.ts`, `tests/setup/vitest.setup.ts`, `tests/fixtures/synthetic-data.ts`, `tests/mocks/playwright-routes.ts`, `tests/unit/hooks/*.test.ts` (4 archivos), `tests/components/*.test.tsx` (3 archivos), `tests/e2e/*.spec.ts` (3 archivos + 28 screenshots PNG), `tests/known-issues/known-defects.test.ts` y `docs/audits/02-02-linea-base-pruebas.md`.
- **Código fuente `src/`:** Sin modificaciones (`0` archivos modificados).

---

## 19. Estado final de Git

Rama `audit...origin/audit`. Únicamente aparecen modificados `.gitignore`, `package.json`, `package-lock.json`, y como archivos nuevos la configuración de testing, `tests/` y `docs/`.

---

## 20. Recomendación para iniciar la migración

**Aprobado para iniciar el Lote 1.** La línea base de pruebas unitarias, de componentes, E2E y regresión visual es estable y reproducible, permitiendo detectar regresiones antes y después de cada lote de actualización de dependencias.
