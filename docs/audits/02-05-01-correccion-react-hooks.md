# FASE 02.5.1 — Lote 2.2A: Corrección de React Hooks y Pureza de Componentes | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Remediación real de los 17 errores preexistentes de ESLint (`DIAG-017`: `react-hooks/set-state-in-effect` y `DIAG-018`: `react-hooks/purity`) sin silenciar reglas, sin modificar `eslint.config.mjs`, sin actualizar dependencias y conservando todos los controles de seguridad y diseños visuales.

---

## 1. Resumen ejecutivo

Se eliminaron por completo los **17 errores preexistentes de ESLint** (`17 → 0`, código de salida **`0`**) resolviendo su causa raíz en los 10 archivos afectados:

- **`DIAG-017` (RESUELTO — 16/16 errores):** Eliminadas las llamadas síncronas a `setState` dentro de `useEffect` mediante `useSyncExternalStore` (`use-mobile.ts`, `useIsMobile.ts`, `carousel.tsx`, `useProvider.ts`), cálculo de estado derivado en render (`useConfirmacion.ts`), inicialización directa de estado y manejo en event handlers (`useBackgroundMusic.ts`), manejo asíncrono con `AbortController` (`useSpotify.ts`) y timer de debounce (`useSearch.ts`).
- **`DIAG-018` (RESUELTO — 1/1 error):** Reemplazado `Math.random()` durante el renderizado en `SidebarMenuSkeleton` (`src/components/ui/sidebar.tsx`) por un hash determinista SSR-safe derivado de `React.useId()`.
- **Regresión y calidad:** **121/121** Vitest PASS (`78.84%` Stmts V8), **47/47** Playwright PASS (**19/19** E2E + **28/28** comparaciones visuales con `PW_CLEAN_EXIT:0`), **1/1** defecto conocido restante (`DIAG-003` cookie arbitraria), `tsc` PASS (`0`), `next build` PASS (`0`), `H10_STATIC_SECRET_LEAKS:0`, `0` vulnerabilidades npm en producción y `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`.
- **Decisión técnica:** **GO** para el **Lote 2.2A** (dentro del alcance frontend).

---

## 2. Estado inicial y 3. Skills utilizadas

- **Estado inicial:** Rama `audit...origin/audit` (`d9407bc`), Node `v24.18.0`, npm `11.16.0`, `17` errores ESLint (`1` warning), `116/116` Vitest, `47/47` Playwright, `ACTIVE_28:28`, `ORIG_28:28`. Respaldo guardado en `scratch/backup-pre-2-2a/`.
- **Skills:** `webapp-testing` y `code-security`.

---

## 4. Inventario exacto, 5. Causas raíz, 6. Soluciones y 7. Justificación por archivo

### Matriz de errores (`17 → 0`)

| Archivo | Regla | Causa raíz | Corrección | Prueba | Estado final |
|---|---|---|---|---|---|
| `src/components/ui/carousel.tsx:98` | `react-hooks/set-state-in-effect` | `onSelect(api)` síncrono en `useEffect` al montar Embla + faltaba `off("reInit")` | `React.useSyncExternalStore` suscrito a `"reInit"` y `"select"` con cleanup completo | `visual-baseline.spec.ts` | **RESUELTO** |
| `src/components/ui/sidebar.tsx:611` | `react-hooks/purity` | `Math.random()` dentro de `useMemo` en renderizado | Hash determinista SSR-safe basado en `React.useId()` (`50%..89%`) | `react-hooks-2-2a.test.tsx`, `visual-baseline.spec.ts` | **RESUELTO** |
| `src/hooks/use-mobile.ts:14` | `react-hooks/set-state-in-effect` | `setIsMobile(...)` síncrono en `useEffect` | `React.useSyncExternalStore` sobre `window.matchMedia` con `getServerSnapshot: () => false` | `react-hooks-2-2a.test.tsx` (StrictMode) | **RESUELTO** |
| `src/hooks/useIsMobile.ts:12` | `react-hooks/set-state-in-effect` | `handleResize()` síncrono en `useEffect` | `useSyncExternalStore` sobre evento `resize` con `getServerSnapshot: () => true` | `react-hooks-2-2a.test.tsx` (StrictMode) | **RESUELTO** |
| `src/hooks/useBackgroundMusic.ts:98,110,158` | `react-hooks/set-state-in-effect` | 3 efectos sincronizando alerta inicial, auto-apertura y cierre tras interacción | Estado inicial directo en `useState`, timer solo en `error` y limpieza en handlers `handle`/`togglePlay` | `react-hooks-2-2a.test.tsx` | **RESUELTO** |
| `src/hooks/useConfirmacion.ts:120,128,261,269,277,403,411` | `react-hooks/set-state-in-effect` | 7 efectos copiando `datos.hasKids`, `datos.adultsNo` y `datos.hasConfirmed` | Derivación directa en render (`hasKids`, `hasAdults`, `submittedForCode === normalizedCode`) + `AbortController` en consultas GET | `useConfirmacion.test.ts` (22), `react-hooks-2-2a.test.tsx`, `rsvp-bff.spec.ts` | **RESUELTO** |
| `src/hooks/useProvider.ts:13` | `react-hooks/set-state-in-effect` | `setUser(readStoredUserData())` síncrono en `useEffect` | `useSyncExternalStore` conectado a `getCachedStoredUserDataSnapshot()` en `session.ts` + `storage` | `session.test.ts`, `admin.spec.ts` | **RESUELTO** |
| `src/hooks/useSearch.ts:152` | `react-hooks/set-state-in-effect` | `setShowResults(true)` síncrono en `useEffect` al leer caché | Apertura de caché movida al callback asíncrono del debounce (`setTimeout`) + cleanup `active` | `PlaylistSpotify.test.tsx`, `headers-storage-links.test.tsx` | **RESUELTO** |
| `src/hooks/useSpotify.ts:124` | `react-hooks/set-state-in-effect` | `getPlaylistSongs()` llamado en `useEffect` ejecutaba `setIsLoading(true)` síncrono | `isLoading` inicial `true`, fetch directo con `AbortController` en `useEffect` y secuencia `searchSeqRef` contra respuestas fuera de orden | `useSpotify.test.ts` (10), `react-hooks-2-2a.test.tsx` | **RESUELTO** |

---

## 8. Estado de `DIAG-017` y 9. Estado de `DIAG-018`

- **`DIAG-017` (`react-hooks/set-state-in-effect`):** **RESUELTO** (`16 → 0` errores).
- **`DIAG-018` (`react-hooks/purity`):** **RESUELTO** (`1 → 0` errores).

---

## 10. Pruebas nuevas y 11. Resultados incrementales

Se añadió [tests/unit/hooks/react-hooks-2-2a.test.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/tests/unit/hooks/react-hooks-2-2a.test.tsx) (`5` pruebas nuevas bajo `React.StrictMode` cuando aplica: responsive `use-mobile`/`useIsMobile`, `SidebarMenuSkeleton`, `useBackgroundMusic`, respuestas tardías en `useConfirmacionAsistencia` y respuestas fuera de orden en `useSpotify.searchSong`).

| Grupo | Errores anteriores | Errores corregidos | Errores nuevos | Pruebas | Estado |
|---|---|---|---|---|---|
| D.1 Responsive (`use-mobile.ts`, `useIsMobile.ts`) + D.2 (`carousel.tsx`, `sidebar.tsx`) | `4` | `4` | `0` | ESLint (`0`), `tsc` (`0`), `react-hooks-2-2a.test.tsx` | **PASS** |
| D.3 Música y fechas (`useBackgroundMusic.ts`, `useFechaConfirmacion.ts`) | `3` | `3` | `0` | ESLint (`0`), `tsc` (`0`), `react-hooks-2-2a.test.tsx` | **PASS** |
| D.4 RSVP (`useConfirmacion.ts`) | `7` | `7` | `0` | ESLint (`0`), `useConfirmacion.test.ts` (22/22) | **PASS** |
| D.5 Spotify/Búsqueda (`useSpotify.ts`, `useSearch.ts`) + D.6 (`useProvider.ts`) | `3` | `3` | `0` | ESLint (`0`), `tsc` (`0`), `useSpotify.test.ts` (10/10), `session.test.ts` (6/6) | **PASS** |

---

## 12–16. Resultado final ESLint, regresión, cobertura, integridad visual y seguridad

| Comprobación | Línea base (S5) | Resultado final (2.2A) | Código de salida | Estado |
|---|---|---|---|---|
| `npx next typegen` | PASS | PASS (`1.79s`) | `0` | **PASS** |
| `npx tsc --noEmit` | PASS | PASS (`3.43s`) | `0` | **PASS** |
| `npx eslint . --format json` | `17` errores (`1` warning) | **`0` errores (`1` warning)** (`7.70s`) | **`0`** | **PASS** |
| `npm run test:coverage` (Vitest) | `116/116` (`74.39%`) | **`121/121` PASS (`78.84%` Stmts, `15/15` archivos, `7.67s`)** | `0` | **PASS** |
| `npm run test:known-issues` | `1/1` | **`1/1` KNOWN FAILURE (`DIAG-003` cookie arbitraria, `2.05s`)** | `1` | **KNOWN FAILURE** |
| `npm run build` (sintético) | PASS (`0` fugas) | **PASS (`0` fugas, `9.16s`)** | `0` | **PASS** |
| Playwright E2E + Visual (`run-e2e-clean.mjs`) | `47/47` | **`47/47` PASS (`19` E2E + `28` visual, `28.13s`)** | `0` (`PW_CLEAN_EXIT:0`) | **PASS** |
| Hashes snapshots | `ACTIVE:0 \| ORIG:0` | **`ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0`** | `0` | **PASS** |
| `npm audit --omit=dev` | `0` | **`0`** | `0` | **PASS** |
| `npm audit` | `3` | **`3`** (dev ESLint) | `1` | **PASS (sin cambios)** |

- **Advertencia restante (`1` warning):** `src/components/components-admin/datatable/datatable.tsx:55` (`react-hooks/incompatible-library` de `@tanstack/react-table`), ya preexistente.
- **Seguridad preservada:** BFF RSVP y Spotify intactos (`H10_STATIC_SECRET_LEAKS:0`), `DIAG-004`, `DIAG-005`, `DIAG-011`, `DIAG-016` resueltos, `sessionEpoch` y Zod preservados.

---

## 17–22. Dependencias, archivos, riesgos, rollback, Git y decisión técnica

- **Dependencias:** Sin cambios en `package.json` ni `package-lock.json`.
- **Modificados:** `src/components/ui/carousel.tsx`, `src/components/ui/sidebar.tsx`, `src/hooks/use-mobile.ts`, `src/hooks/useIsMobile.ts`, `src/hooks/useBackgroundMusic.ts`, `src/hooks/useConfirmacion.ts`, `src/hooks/useProvider.ts`, `src/hooks/useSearch.ts`, `src/hooks/useSpotify.ts`, `src/lib/auth/session.ts`, `tests/unit/hooks/useSpotify.test.ts`, `docs/audits/registro-hallazgos.md`.
- **Creados:** `tests/unit/hooks/react-hooks-2-2a.test.tsx`, `docs/audits/02-05-01-correccion-react-hooks.md`.
- **Rollback:** Restaurar archivos desde `scratch/backup-pre-2-2a/` y retirar `tests/unit/hooks/react-hooks-2-2a.test.tsx`.
- **Git:** Rama `audit...origin/audit` sin commits ni pushes.
- **Decisión técnica:** **GO** para el **Lote 2.2A** (`0` errores de ESLint con código de salida `0`, `121/121` Vitest, `47/47` Playwright, `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`).
