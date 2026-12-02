# FASE 02.4.3.1 — Lote S1.2.1: Verificación Final del BFF Spotify | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Auditoría forense de evidencia del Lote S1.2, inventario real de consumidores de Spotify, endurecimiento de autorización por evento (seguro por defecto) y cabeceras de proxy, verificación de proveedor de tokens, cobertura, integridad visual y ejecución final secuencial sin cancelaciones.

---

## 1. Resumen ejecutivo

- **Inconsistencia previa identificada y corregida:** Las ejecuciones de Playwright del Lote S1.2 (`task-625` y `task-749`) imprimieron `40/40` y `42/42` líneas `ok`, pero quedaron **CANCELED** por bloqueo en el cierre del `webServer` en Windows antes de emitir código de salida. Se corrigió el ciclo de vida de cierre en `tests/mocks/mock-upstream-server.mjs` y `playwright.config.ts` (`PW_EXTERNAL_SERVERS=1`) y se re-ejecutó la suite completa obteniendo **`42 passed (18.6s)`** con **`PW_CLEAN_EXIT:0`**.
- **Endurecimiento de autorización (`Bloque C`):** Se modificó `src/lib/server/env.ts` para aplicar comportamiento **seguro por defecto (`allowWrite: false`)**: ninguna playlist admite escritura pública anónima salvo que el evento esté habilitado explícitamente en `SPOTIFY_PUBLIC_WRITE_EVENTS`.
- **Endurecimiento de rate limiting (`Bloque E`):** Tanto `src/lib/server/security/spotify-http.ts` como `src/app/api/rsvp/[code]/route.ts` ahora solo leen `x-real-ip` / `x-forwarded-for` cuando `TRUST_PROXY_HEADERS === "true"`, evitando suplantación directa desde el navegador.
- **Veredicto:** **CONDITIONAL GO** — Todas las verificaciones locales pasan con códigos de salida verificables (`94/94` Vitest, `42/42` Playwright, `4/4` `known-issues` esperados, `0` fugas de secretos, `0` errores nuevos de ESLint, `0` vulnerabilidades en producción); la aprobación productiva permanece condicionada a asegurar/rotar el proveedor externo de tokens (`SEC-003`) y confirmar modo/scopes en Spotify Developer Dashboard.

---

## 2. Evidencia recuperada de las ejecuciones anteriores

| Tarea | Contenido observado en log | ¿Finalizó antes de cancelar? | Código de salida verificable | Clasificación real |
|---|---|---|---|---|
| `task-625` | `TSC_EXIT:0`, `COV_EXIT:0` (`79/79`), `KNOWN_EXIT:1` (`6/6`), `40/40` líneas `ok` en Playwright | **No** (se colgó en teardown de `webServer` tras línea 40) | No (`Canceled`) | **CANCELED** (para Playwright) |
| `task-739` | `TYPEGEN_EXIT:0`, `TSC_EXIT:0`, `BUILD_EXIT:0`, `STATIC_SECRET_LEAKS:0`, `SRC_PUBLIC_TOKEN_REFS:0`, `COV_EXIT:0` (`92/92`), `KNOWN_EXIT:1` (`4/4`) | **Sí** | `Command exited with code 0` | **PASS** (reemplazado por `task-799`) |
| `task-745` | `ESLINT ERRORS BEFORE: 17 \| AFTER: 17 \| NEW ERRORS: 0`, `COV_EXIT:0` (`92/92`), `KNOWN_EXIT:1` (`4/4`) | **Sí** | `Command exited with code 0` | **PASS** (reemplazado por `task-799`) |
| `task-749` | `42/42` líneas `ok` en Playwright | **No** (se colgó en teardown de `webServer` tras línea 42) | No (`Canceled`) | **CANCELED** |

---

## 3. Inconsistencias encontradas

1. **Cierre de Playwright en Windows:** `task-625` y `task-749` fueron reportados como `PASS` en S1.2 basándose en las líneas `ok`, pese a haber sido cancelados en teardown sin código de salida. Resuelto y re-ejecutado limpiamente en `task-817` (`PW_CLEAN_EXIT:0`).
2. **Autorización de escritura por defecto:** `env.ts` asignaba `allowWrite: true` a toda playlist configurada. Endurecido a `allowWrite: false` salvo opt-in explícito en `SPOTIFY_PUBLIC_WRITE_EVENTS`.
3. **Confianza en cabeceras `x-forwarded-for`:** `spotify-http.ts` y `rsvp/[code]/route.ts` leían `x-forwarded-for` incondicionalmente. Restringido a `TRUST_PROXY_HEADERS === "true"`.
4. **Cobertura E2E vs. Componentes:** Los flujos E2E de Playwright (`spotify-bff.spec.ts`) verifican los Route Handlers `/api/spotify/*` desde el navegador real porque ninguna página pública actual monta `PlaylistSpotify` o `CardSpotifyInvitation`; los componentes React completos se verificaron en Vitest + RTL (`tests/components/PlaylistSpotify.test.tsx`).

---

## 4. Inventario real de consumidores de Spotify

| Componente / Hook | Hook utilizado | Ruta consumidora | Estado | Evidencia |
|---|---|---|---|---|
| `Playlist.tsx` → `PlaylistSpotify.tsx` | `useSpotify()` | Ninguna en `src/app/` | **Sin consumidor activo (preparado)** | `git grep` sobre `src/app/` y `src/components/` |
| `Playlist-Invitation.tsx` → `CardSpotify-Invitation.tsx` | `useSpotifyPamela()` | Ninguna en `src/app/` | **Sin consumidor activo (preparado)** | `git grep` sobre `src/app/` y `src/components/` |
| `useSpotifyInvitation` | Export propio en `useSpotify.ts` | Ninguna en `src/` | **Sin consumidor activo** | `git grep` en `src/` |
| `InputSearch.tsx` → `useSearch.ts` | Props desde `PlaylistSpotify` / `CardSpotify-Invitation` | Indirecto (solo vía componentes anteriores) | **Preparado** | `src/components/ui/InputSearch.tsx` |
| `src/app/page.tsx:369` | Ninguno | `/` | **Solo texto comercial** (`"Playlist de spotify"`) | Inspección de `src/app/page.tsx` |

No existen rutas artificiales de prueba incorporadas al build de producción (`src/app/misXV/ztest/page.tsx` no importa Spotify).

---

## 5. Modelo de autorización por evento y 6. Pruebas entre eventos

### Clasificación del modelo de acceso

- **Invitaciones públicas con música (futuras/preparadas):** Diseñadas para sugerencias públicas anónimas sin login administrativo; por ello se aplica **opt-in explícito por evento** mediante `SPOTIFY_PUBLIC_WRITE_EVENTS` (seguro por defecto: `allowWrite: false` si no está listado) + rate limiting estricto.
- **Invitaciones con código RSVP (`/misXV/aimee-sabbagh/[code]`):** No integran Spotify actualmente y el DTO `Guest` del backend no incluye `eventId` ni `playlistId`.
- **Invitaciones sin Spotify (`/misXV/darinka-raquel`, `/invitacion-core`, `/paquetes/*`):** No tienen endpoints ni UI de Spotify.
- **Operaciones administrativas:** No modificadas en este lote.

### Matriz de escenarios obligatorios (Eventos sintéticos A y B en `spotify-bff.test.ts` y `spotify-bff.spec.ts`)

| Escenario | Resultado observado | Escrituras upstream |
|---|---|---|
| 1. Solicitud legítima evento A (`SPOTIFY_PUBLIC_WRITE_EVENTS` incluye A) | `200 OK` | `1` (solo playlist A) |
| 2. Solicitud legítima evento B (cuando B habilitado) | `200 OK` | `1` (solo playlist B) |
| 3. Evento inexistente (`evento-ajeno`) | `403 Forbidden` | `0` |
| 4. Evento vacío (`""`) | `400 Bad Request` | `0` |
| 5. Evento manipulado (`"../pamela"`) | `400 Bad Request` | `0` |
| 6. Campo `playlistId` arbitrario | `400 Bad Request` (`.strict()`) | `0` |
| 7. Campos adicionales inesperados | `400 Bad Request` (`.strict()`) | `0` |
| 8. Contexto A intentando escribir en clave B (cuando B no habilitado para escritura) | `403 Forbidden` | `0` |
| 9. Solicitud sin contexto (`event` ausente) | `400 Bad Request` | `0` |
| 10. Escritura no autorizada (evento solo lectura, fuera de `SPOTIFY_PUBLIC_WRITE_EVENTS`) | `403 Forbidden` | `0` |

*Nota documentada:* Sin sesión o código firmado por evento en el navegador, si dos eventos públicos tienen escritura pública habilitada simultáneamente en `SPOTIFY_PUBLIC_WRITE_EVENTS`, una clave pública no demuestra pertenencia al evento; la mitigación se apoya en opt-in explícito por evento, allowlist cerrada en servidor y rate limiting.

---

## 7. Seguridad del proveedor de tokens

- `SPOTIFY_TOKEN_ENDPOINT` y `SPOTIFY_TOKEN_API_KEY` son privados (`server-only`), sin fallback a `NEXT_PUBLIC_API_REFRESH_TOKEN`.
- **Contrato real de `SPOTIFY_TOKEN_API_KEY`:** No existe contrato verificado en el repositorio que exija `x-api-key` en el servicio externo; omitir `SPOTIFY_TOKEN_API_KEY` sigue permitiendo consultar `SPOTIFY_TOKEN_ENDPOINT`. Se mantiene como capacidad opcional servidor-a-servidor para cuando el proveedor externo se proteja.
- **Verificado con servidor local simulado:** Token nunca devuelto en JSON/HTML/cabeceras; respuestas inválidas rechazadas con `502`; errores `500` del proveedor no filtran detalles; caché respeta `expiresIn` y renueva tras `401` en lecturas; `POST` nunca reintenta automáticamente.
- **Estado de `SEC-003`:** **PARCIALMENTE RESUELTO (CONDICIONADO)** hasta asegurar/restringir el servicio externo de tokens.

---

## 8. Controles de disponibilidad y rate limiting

- **Límites verificados:** Lectura (`45`/min cliente, `120`/min scope, `600`/min global) vs. Escritura (`10`/min cliente, `30`/min evento, `180`/min global + cooldown de `15s` por `(cliente, evento, songId)`).
- **Aclaración técnica:** El cooldown de `15s` es un control anti-spam, **no** garantiza idempotencia.
- **Identificación de cliente (`spotify-http.ts` y `rsvp/[code]/route.ts`):** Solo usa `x-real-ip` / `x-forwarded-for` cuando `TRUST_PROXY_HEADERS === "true"`; probado en `spotify-bff.test.ts` (11 solicitudes con `x-forwarded-for` falsificado comparten bucket `client:direct` y disparan `429`).
- **Tamaño real de cuerpo JSON:** Tanto `POST /api/spotify/tracks` como `POST /api/rsvp/[code]` leen `await req.text()` y validan `Buffer.byteLength(rawText, "utf8") > 16_384` (`413`), sin depender solo de `Content-Length` (verificado en test con payload > 20KB → `413`).
- **Limitación distribuida:** Los stores en memoria (`MAX_STORE_ENTRIES = 5000`) aplican por instancia de servidor.

---

## 9. Estado de `DIAG-004`, `DIAG-005` y `DIAG-016`

- **`DIAG-004` (RSVP):** Resuelto y verificado en `useConfirmacion.test.ts` (22 tests) y `rsvp-bff.spec.ts` (E2E real con fallo 500 y reintento).
- **`DIAG-005` (Spotify):** Resuelto en las 3 variantes (`useSpotify`, `useSpotifyPamela`, `useSpotifyInvitation`) en `useSpotify.test.ts` y `PlaylistSpotify.test.tsx`.
- **`DIAG-016` (URL playlist):** Resuelto; `spotify-bff.test.ts` verifica que la URL upstream real es `/v1/playlists/{playlistId}/items` y nunca `[object Object]`.
- **`tests/known-issues/known-defects.test.ts`:** Conserva exactamente **4 casos** (`DIAG-003` x3, `DIAG-011` x1), todos reproduciendo el fallo esperado (`4/4`).

---

## 10. Comparación de cobertura (`vitest.config.ts`)

- **Configuración:** Sin cambios entre S1.1 y S1.2 (`include: ["src/hooks/**", "src/lib/**", "src/context/**", 3 componentes]`; `src/app/api/**` no incluido).
- **Incremento (`52.29%` → `74.34%` Stmts):** Explicado por la combinación de: (a) nuevas pruebas (`useSpotify.test.ts`, `PlaylistSpotify.test.tsx`, `spotify-bff.test.ts`) que cubren `useSearch.ts` (`0%` → `82.35%`) y los nuevos módulos de `src/lib/` (`env.ts` `86.84%`, `spotify.service.ts` `87.69%`, `spotify.schema.ts` `95%`, `spotify-http.ts` `87.5%`, `spotify-rate-limit.ts` `79.03%`), y (b) consolidación interna de `useSpotify.ts` (`735` → `285` líneas, `32.45%` → `73.83%`).

---

## 11. Verificación de snapshots

- **Archivos bajo `tests/e2e/baseline-screenshots/`:** `56` PNGs totales = `28` capturas originales (`*-*.png`) + `28` referencias activas de Playwright (`*__*.png`).
- **Comparación visual real:** **28/28 PASS** dentro de `task-817` (`npx playwright test`) sin modificar tolerancias ni ejecutar `test:visual:update`.
- **Integridad SHA-256:** `SNAPSHOT_HASH_DIFFS:0 | TOTAL_CHECKED:56`.
- **Alcance Spotify:** Los componentes `PlaylistSpotify` y `CardSpotifyInvitation` no aparecen en las 28 capturas porque no están montados en ninguna ruta pública activa; su renderizado se verificó en `tests/components/PlaylistSpotify.test.tsx`.

---

## 12. Resultados reales de todas las suites (Ejecución final secuencial)

| Comprobación | Resultado reportado anteriormente | Resultado verificado | Evidencia (comando / exit / duración / casos) | Estado |
|---|---|---|---|---|
| `next typegen` | PASS | PASS | `npx next typegen` · Exit `0` · `5.19s` (`task-799`) | **PASS** |
| `tsc --noEmit` | PASS | PASS | `npx tsc --noEmit` · Exit `0` · `10.69s` (`task-799`) | **PASS** |
| ESLint JSON | 17 errores (0 nuevos) | 17 errores (0 nuevos) | `npx eslint . --format json` · Exit `1` (preexistentes) · `89.62s` (`task-799`) | **PASS (0 nuevos)** |
| Vitest + cobertura | 92/92 PASS (`73.44%`) | **94/94 PASS** (`74.34%` Stmts) | `npm run test:coverage` · Exit `0` · `7.64s` · `11/11` archivos (`task-799`) | **PASS** |
| Defectos conocidos | 4/4 reproducidos | **4/4 KNOWN FAILURE** | `npm run test:known-issues` · Exit `1` · `2.25s` · `4/4` (`task-799`) | **KNOWN FAILURE** |
| Build producción sintético | PASS (`0` fugas) | PASS (`0` fugas) | `npm run build` · Exit `0` · `28.31s` · `STATIC_SECRET_LEAKS:0`, `SRC_PUBLIC_TOKEN_REFS:0` (`task-799`) | **PASS** |
| Playwright E2E + Visual | 42/42 PASS (CANCELED en teardown) | **42/42 PASS** (`14` E2E + `28` visual) | `PW_EXTERNAL_SERVERS=1 npx playwright test` · `PW_CLEAN_EXIT:0` · `21.08s` (`task-817`) | **PASS** |
| Hashes SHA-256 snapshots | `0` diffs (`56` PNGs) | `0` diffs (`56` PNGs) | `Compare-Object` vs `snapshots-pre-s1-2.sha256` · Exit `0` | **PASS** |
| `npm audit --omit=dev` | `0` | `0` | `npm audit --omit=dev --json` · Exit `0` (`0` vuln.) | **PASS** |
| `npm audit` | `3` | `3` (dev ESLint) | `npm audit --json` · Exit `1` (`1` mod, `2` high en dev) | **PASS (sin cambios)** |

---

## 13. Estado de ESLint, 14. Dependencias y 15. Archivos modificados

- **ESLint:** `BEFORE: 17 | AFTER: 17 | NEW ERRORS: 0`.
- **Dependencias:** Sin cambios (`0` prod, `3` dev).
- **Archivos modificados en S1.2.1:** `src/lib/server/env.ts`, `src/lib/server/security/spotify-http.ts`, `src/app/api/rsvp/[code]/route.ts`, `.env.example`, `playwright.config.ts`, `tests/setup/vitest.setup.ts`, `tests/mocks/mock-upstream-server.mjs`, `tests/integration/spotify-bff.test.ts`, `tests/e2e/spotify-bff.spec.ts`, `docs/audits/02-04-03-01-verificacion-bff-spotify.md`.

---

## 16. Riesgos residuales y 17. Contratos pendientes

1. **Proveedor externo de tokens (`SEC-003`):** Pendiente restringir/autenticar `SPOTIFY_TOKEN_ENDPOINT` y rotar credenciales expuestas previamente.
2. **Spotify Web API 2026:** Pendiente confirmar Development Mode vs. Extended Quota Mode, cuenta Premium activa, propiedad/colaboración de playlists y scopes OAuth emitidos por el servicio real.
3. **Rate limiter en memoria:** Aplica por instancia; en despliegues multi-instancia se requiere store compartido y configurar `TRUST_PROXY_HEADERS=true` solo tras proxy confiable.

---

## 18. Estado final de Git

Rama `audit...origin/audit` sin commits ni pushes (`debug.log` generado por ejecución previa de Chromium sin seguimiento).

---

## 19. Decisión técnica

**CONDITIONAL GO** — Todas las suites locales, pruebas entre eventos, controles seguro-por-defecto (`SPOTIFY_PUBLIC_WRITE_EVENTS`), verificaciones visuales reales (`28/28`) y escaneos de secretos concluyeron con códigos de salida verificables y `0` regresiones en RSVP. El despliegue productivo queda condicionado a asegurar/rotar el proveedor externo de tokens (`SEC-003`) y confirmar los contratos vigentes en Spotify Developer Dashboard.
