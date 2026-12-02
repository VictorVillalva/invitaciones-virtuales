# FASE 02.2.1 — Lote 0.1: Endurecimiento y Verificación de la Línea Base de Pruebas | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Endurecimiento de la suite de pruebas, implementación de comparación visual real con prueba de efectividad, remediación de `cross-spawn` en `devDependencies`, auditoría transitiva de producción, consistencia de entorno y reproducción de `DIAG-003` y `DIAG-016`.

---

## 1. Resumen ejecutivo

Se completó el endurecimiento del Lote 0 (**Lote 0.1**) sin modificar ningún archivo en `src/` ni actualizar dependencias directas de producción:

- **Regresión visual real:** `visual-baseline.spec.ts` ahora ejecuta `expect(page).toHaveScreenshot(...)` contra las **28** referencias migradas en `tests/e2e/baseline-screenshots/` (28/28 PASS), con prueba controlada de efectividad que detectó una mutación DOM de **18,642 píxeles (`6%`)** y falló con código `1`.
- **Seguridad `cross-spawn`:** Se actualizó la dependencia transitiva de desarrollo `cross-spawn` de `7.0.6` a **`7.1.2`** (dentro de `eslint@9.33.0`), eliminando por completo `CVE-2026-137199` / `GHSA-ghv9-86vm-4v8m` sin `overrides` ni `--force`.
- **Nuevas pruebas:** Se añadieron pruebas E2E de interacción real con Radix Select (`SelectConfirmation-Invitation`), resiliencia ante HTTP 401 en dashboard, y 3 nuevos casos en `tests/known-issues/known-defects.test.ts` (2 de `DIAG-003` en middleware + `DIAG-016` en `useSpotifyInvitation`).
- **Veredicto para iniciar migración:** **GO** para iniciar el **Lote 1** (`axios`, `js-cookie`, `zod`).

---

## 2. Estado inicial

- **Rama y commit:** `audit...origin/audit` (`d9407bc`).
- **Entornos detectados:** Sandbox (`Node v24.18.0`, `npm 11.16.0`) vs. Sistema (`Node v22.22.0`, `npm 10.9.4`).
- **Configuración inicial:** Vitest `5.1.2` (50 pruebas), Playwright `1.65.1` (7 E2E + 28 capturas que solo verificaban existencia de PNG en disco).

---

## 3. Problemas encontrados en la infraestructura

1. **Comparación visual simulada:** `visual-baseline.spec.ts` usaba `page.screenshot(...)` y solo comprobaba `fs.existsSync` + `size > 1000`, sin comparar píxeles.
2. **Reutilización de servidor en Playwright:** `reuseExistingServer: !process.env.CI` permitía reutilizar accidentalmente un servidor previo desactualizado en local.
3. **Mock de Radix Select sin respaldo E2E:** `CardConfirmacion.test.tsx` sustituía `SelectConfirmation-Invitation` sin contar con una prueba E2E que validara el componente Radix real.
4. **Inconsistencia de `engines`:** `package.json` carecía de campo `engines` pese a que `jsdom@31.0.1` requiere `^22.22.2 || ^24.15.0 || >=26.0.0`.
5. **Falta de cobertura de `DIAG-003` en middleware y `DIAG-016` en `useSpotifyInvitation`.**

---

## 4. Comparación visual real y evidencia de efectividad

- **Migración y configuración:**
  - En `playwright.config.ts` se configuró `snapshotPathTemplate: "{testDir}/baseline-screenshots/{arg}{ext}"` y `expect.toHaveScreenshot.maxDiffPixelRatio: 0.01` (tolerancia mínima de `1%` justificada por subpíxeles de renderizado tipográfico en Chromium/Windows).
  - Las 28 capturas originales (`*__*.png`) se conservaron intactas y se copiaron al patrón sanitizado de Playwright (`*-*.png`).
  - Se añadieron scripts separados: `npm run test:visual` (comparación estricta) y `npm run test:visual:update` (actualización explícita).
  - *Nota sobre `aimee-sabbagh-tablet-768x1024.png`:* En la primera comparación real, difirió en `11,879` píxeles (`2%`) debido a que la captura original de Lote 0 se tomó antes de completarse el *font-swap* de Google Fonts `Inter` en el overlay `"Usa un dispositivo móvil"`. Se regeneró únicamente ese snapshot con espera explícita de `document.fonts.ready` + `img.decode()`, conservando intacto el original `aimee-sabbagh__tablet-768x1024.png`.
- **Prueba de efectividad obligatoria (mutación DOM controlada):**
  - Se inyectó temporalmente en `landing__mobile-390x844` el estilo `body { background: rgb(255, 0, 0) !important; } h1, p { color: rgb(0, 255, 0) !important; }` vía `page.addStyleTag`.
  - **Resultado esperado:** Detección de regresión visual y fallo.
  - **Resultado observado:** Falló con código `1` — `Error: expect(page).toHaveScreenshot(expected) failed — 18642 pixels (ratio 0.06 of all image pixels) are different.`
  - Tras retirar la mutación temporal, las **28/28** comparaciones visuales pasaron en verde.

---

## 5. Análisis y remediación de `cross-spawn`

- **Cadena de dependencias (`npm explain cross-spawn`):** `eslint@9.33.0` (`devDependencies`) → `cross-spawn@"^7.0.6"` (instalada `7.0.6`).
- **Origen:** Preexistente en `eslint@9.33.0`, expuesta al ejecutarse `npm audit` tras el Lote 0.
- **Aviso:** **CVE-2026-137199 / GHSA-ghv9-86vm-4v8m** (CVSS 9.2 Crítica, Windows-only): inyección de comandos en `cmd.exe` al invocar archivos `.bat`/`.cmd` fuera de `node_modules/.bin` con argumentos no confiables (`<7.1.0` afectada en rama 7.x; parcheada en `7.1.0+`).
- **Aplicabilidad:** No afecta al runtime de producción ni al navegador; solo aplica en entorno de desarrollo Windows si `eslint` procesara argumentos externos maliciosos.
- **Remediación aplicada:** Se ejecutó `npm update cross-spawn` (Exit `0`), actualizando la resolución en `package-lock.json` a **`cross-spawn@7.1.2`** (compatible con `"^7.0.6"` de `eslint@9.33.0`).
- **Verificación posterior:** `npm ls cross-spawn --all` muestra únicamente `cross-spawn@7.1.2`, y `npm audit --json` ya no reporta `cross-spawn` (`HAS cross-spawn IN AUDIT: false`).

---

## 6. Cambios transitivos de producción

Comparando `prod-before.json` (previo a Lote 0) vs. `prod-after.json` (`npm ls --omit=dev --all --json`):

| Paquete | Antes | Después | Causa y efecto |
|---|---|---|---|
| `nanoid` | `3.3.11` | `3.3.20` | Deduplicación/actualización dentro de rango `^` al regenerar lockfile; resolvió 3 avisos altos (`GHSA-28wg-ghj8-5hjv`, `GHSA-2v37-7h3g-55p8`, `GHSA-xwg4-73v4-xw9w`). |
| `source-map-js` | `1.2.1` | `1.3.0` | Actualización dentro de rango `^1.0.2` / `^1.2.1`; resolvió 1 aviso alto (`GHSA-68fv-2mgg-jv7q`). |
| `@playwright/test` (`playwright`, `playwright-core`) | `NONE` | `1.65.1` | `next@15.5.5` declara `"@playwright/test": "^1.51.1"` como `peerDependency` opcional; al instalarse en `devDependencies`, `npm ls --omit=dev` lo lista como peer resuelto (no incluido en bundle). |

Esto explica por qué las vulnerabilidades de producción bajaron de **10** a **8** sin cambiar ninguna dependencia directa de producción (`DIRECT PROD DIFFS: []`).

---

## 7. Compatibilidad del entorno

| Herramienta | Requisito / Engine | Sistema (`v22.22.0`) | Sandbox (`v24.18.0`) |
|---|---|---|---|
| `next@15.5.5` | `^18.18.0 \|\| ^19.8.0 \|\| >=20.0.0` | Compatible | Compatible |
| `next@16.4.6` (objetivo) | `>=20.9.0` | Compatible | Compatible |
| `vitest@5.1.2` | `@types/node: ^22 \|\| >=24` | Compatible | Compatible |
| `jsdom@31.0.1` | `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0` | Aviso `EBADENGINE` (`22.22.0 < 22.22.2`) | Compatible |
| `@playwright/test@1.65.1` | Node `>=18` | Compatible | Compatible |

Se declaró `"engines": { "node": ">=22.22.2" }` en `package.json`. *Limitación:* No se modificó el Node global del sistema (`v22.22.0`); para eliminar el aviso `EBADENGINE` fuera del sandbox se recomienda actualizar el Node del sistema a `22.22.2+` o `24 LTS`.

---

## 8. Nuevas pruebas de autenticación

- **En E2E (`tests/e2e/admin.spec.ts`):**
  - Manejo de respuesta HTTP `401` en `/gestor-invitaciones/administrador/dashboard` con token expirado simulado: verifica que el panel no cae en pantalla en blanco ni lanza errores JS.
- **En defectos conocidos (`tests/known-issues/known-defects.test.ts`):**
  - `[DIAG-003]` Acceso sin sesión a `/gestor-invitaciones/administrador/lista-invitados` vía `middleware(NextRequest)` -> espera `307` hacia `/gestor-invitaciones/login`; observado `200`.
  - `[DIAG-003]` Acceso con cookie `token=cookie-arbitraria-sin-firma` a `/dashboard` -> espera `307` al no tener firma/sesión válida; observado `200`.

---

## 9. Reproducción de `DIAG-016`

- **Identificador:** `DIAG-016 — Construcción incorrecta de URL de playlist de Spotify` (**Prioridad:** P1 — Alta | **Evidencia:** CONFIRMED).
- **Archivo:** `src/hooks/useSpotify.ts` (líneas 616 y 645 en `useSpotifyInvitation`).
- **Causa:** `const playlistId = { spotifyPlaylistId }` crea un objeto en lugar de usar el string `spotifyPlaylistId`, interpolando `[object Object]` en la URL.
- **Evidencia en prueba (`tests/known-issues/known-defects.test.ts`):**
  - Esperado: `http://mock-spotify.test/v1/playlists/playlist-real-123/tracks`
  - Observado: `http://mock-spotify.test/v1/playlists/[object Object]/tracks`

---

## 10. Correcciones de calidad en las pruebas

- `playwright.config.ts`: `reuseExistingServer: false` y `webServer.url: "http://127.0.0.1:3000"` garantizan que siempre se levante un servidor fresco sobre `next start` con el build actual en `localhost`.
- `tests/e2e/landing-and-invitations.spec.ts`: Se añadió prueba E2E real sobre los `<Select>` de Radix UI (`SelectConfirmation-Invitation` y `SelectConfirmationKids-Static-Invitation`) seleccionando `"2 adultos"` y `"1 niño"` hasta llegar a `"Pase de entrada"`.
- `tests/e2e/visual-baseline.spec.ts`: Espera explícita de `document.fonts.ready` + `img.decode()`.

---

## 11. Resultados antes y después (Lote 0 vs Lote 0.1)

| Suite / Comprobación | Lote 0 | Lote 0.1 | Estado |
|---|---|---|---|
| Vitest (Unit + Componentes) | 50/50 PASS | **50/50 PASS** (`46.3%` Stmts V8) | **PASS** |
| Playwright E2E funcionales | 7/7 PASS | **9/9 PASS** | **PASS** |
| Comparación visual real (`toHaveScreenshot`) | No comparaba | **28/28 PASS** (+ prueba mutación detectada) | **PASS** |
| Defectos conocidos (`test:known-issues`) | 4/4 reproducidos | **7/7 reproducidos** (`DIAG-003`×3, `004`, `005`, `011`, `016`) | **KNOWN FAILURE** |
| `next typegen` / `tsc --noEmit` / `npm run lint` / `npm run build` | Exit `0` | Exit `0` | **PASS** |
| `npm audit` (total) | 16 (2 críticas) | **15** (1 crítica; `cross-spawn` resuelto) | **PASS (dev)** |

---

## 12. Vulnerabilidades residuales

- **Producción (`npm audit --omit=dev`):** **8** vulnerabilidades (**1 crítica, 6 altas, 1 moderada**) en `next`, `axios`, `js-cookie`, `zod`, `postcss`, `sharp`, `form-data`, `follow-redirects` (pendientes para los Lotes 1–5).
- **Desarrollo (`npm audit`):** 7 vulnerabilidades adicionales solo en tooling (`eslint`, `minimatch`, `picomatch`, `brace-expansion`, `js-yaml`, `flatted`, `@humanfs/node`, `ajv`), pendientes para el Lote 4.

---

## 13. Archivos modificados

- `package.json`, `package-lock.json` (`engines`, scripts visuales, `cross-spawn@7.1.2`).
- `playwright.config.ts` (`snapshotPathTemplate`, `toHaveScreenshot`, `reuseExistingServer: false`).
- `tests/e2e/visual-baseline.spec.ts`, `tests/e2e/landing-and-invitations.spec.ts`, `tests/e2e/admin.spec.ts`.
- `tests/known-issues/known-defects.test.ts`.
- `tests/e2e/baseline-screenshots/*-*.png` (28 snapshots migrados al formato Playwright).
- `docs/audits/02-02-01-endurecimiento-pruebas.md`.
- **`src/`:** 0 archivos modificados.

---

## 14. Limitaciones

- La diferencia menor de Node entre el sistema (`22.22.0`) y el sandbox (`24.18.0`) persiste mientras no se actualice el runtime global del sistema.
- La autorización real del backend sigue fuera del alcance de mocks en esta fase.

---

## 15. Estado final de Git

Rama `audit...origin/audit` sin cambios en `src/` ni en dependencias directas de producción. Solo archivos de configuración de testing, `tests/`, `package.json`, `package-lock.json` y `docs/` modificados/creados.

---

## 16. Decisión para la migración

**GO** — Se autoriza iniciar el **Lote 1** (`axios`, `js-cookie`, `zod`). Todas las suites de regresión (unitarias, componentes, E2E y comparaciones visuales reales) operan en verde y los defectos preexistentes están aislados y reproducidos.
