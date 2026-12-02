# FASE 02.4.4 — Lote S2: Protección Administrativa, Logout y Almacenamiento Seguro | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Protección integral de rutas administrativas en `src/proxy.ts`, centralización de sesión y cierre de sesión (`src/lib/auth/session.ts`), lectura segura con Zod de `localStorage`, manejo de HTTP 401/403 en `src/lib/api.ts`, protección contra respuestas tardías e historial tras logout, y preparación documental para BFF Auth (Lote S3).

---

## 1. Resumen ejecutivo

Se implementaron las correcciones de seguridad y robustez administrativa independientes del backend externo:

- **Protección de rutas (`src/proxy.ts`):** Cubre `/gestor-invitaciones/administrador` y todas sus subrutas (`dashboard`, `lista-invitados`, etc.), rechaza cookies ausentes, vacías o con caracteres de control, evita coincidencias de prefijo ambiguas (`/gestor-invitaciones/administrador-publico`) y añade `Cache-Control: no-store`.
- **Logout y sesión centralizada (`src/lib/auth/session.ts`):** Unifica persistencia, limpieza selectiva (`Cookies.remove("token")` + `localStorage.removeItem("userData")` sin `localStorage.clear()`), suscripción de `UserContext`, sincronización entre pestañas (`storage`) y contador de época (`sessionEpoch`) para descartar respuestas HTTP tardías tras logout.
- **Almacenamiento seguro (`DIAG-011`):** `readStoredUserData()` valida `userData` con Zod (`userDataSchema`), captura errores de JSON o `SecurityError` y limpia solo `userData` corrupto sin excepciones.
- **Cliente HTTP (`src/lib/api.ts`) y páginas admin:** HTTP `401` invalida la sesión local y redirige una sola vez a `/gestor-invitaciones/login`; HTTP `403` y errores `5xx`/red conservan la sesión y muestran estado recuperable (`Acceso denegado`).
- **Pruebas y calidad:** **112/112** Vitest PASS (`73.86%` Stmts V8), **44/44** Playwright PASS (**16/16** E2E + **28/28** visuales con `PW_CLEAN_EXIT:0`), **1/1** defecto conocido restante (`[DIAG-003]` cookie arbitraria, pendiente de validación autoritativa en S3), **0** errores nuevos de ESLint (`17` preexistentes), **0** vulnerabilidades npm en producción y `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`.
- **Veredicto:** **CONDITIONAL GO** técnico para avanzar al Lote S3 (sujeto a contratos del backend para verificación autoritativa de tokens, `HttpOnly` cookies y ownership por `uuid`).

---

## 2. Estado inicial y respaldo

- **Respaldo previo:** Copiados en `scratch/backup-pre-s2/` (sin secretos ni `.env` reales) `src/proxy.ts`, `src/lib/api.ts`, `src/context/UserContext.tsx`, `src/hooks/useProvider.ts`, `loginForm.tsx`, `nav-user-proviciona.tsx`, `layout.tsx`, `dashboard/page.tsx`, `lista-invitados/page.tsx`, `next.config.ts` y pruebas afectadas.
- **Hashes iniciales:** `ACTIVE_28:28` (`*__*.png`) y `ORIG_28:28` (`*-*.png`) registrados en `scratch/`.

---

## 3. Skills utilizadas

- `code-security` — Aplicada para protección de rutas sin falsos negativos, sanitización de almacenamiento cliente, manejo seguro de errores HTTP y preservación de datos no administrativos.
- `webapp-testing` — Aplicada para verificar en Chromium real los flujos completos de login, recarga, logout UI, historial (`goBack`), HTTP 401/403 y `localStorage` corrupto.

---

## 4. Inventario de autenticación

| Operación | Archivo | Cookie (`token`) | `localStorage` (`userData`) | Contexto React (`UserContext`) | Backend |
|---|---|---|---|---|---|
| Login | `loginForm.tsx` | `persistAdminSession` (`Cookies.set`) | `persistAdminSession` (`JSON.stringify`) | `setUser(userData)` | `POST /api/invitation/sign-in` |
| Protección de ruta | `src/proxy.ts` | `request.cookies.get("token")` | No lee | No aplica | No consulta (preliminar) |
| Lectura de datos | `useProvider.ts`, `useAdminGuests.ts` | `getAdminTokenCookie()` | `readStoredUserData()` (Zod) | `onSessionCleared()` | No aplica |
| Peticiones admin | `src/lib/api.ts` | `Authorization: <token>` | No lee | Suscrito vía `clearAdminSession` | `GET /api/guests/invitation/[uuid]` |
| Logout | `nav-user-proviciona.tsx`, `UserContext.tsx`, `api.ts` (401) | `removeAdminTokenCookie()` | `removeStoredUserData()` | `setUser(null)` + listeners | Sin revocación en backend |

---

## 5. Cambios en Proxy (`src/proxy.ts`)

- Matcher explícito: `["/gestor-invitaciones/administrador", "/gestor-invitaciones/administrador/:path*"]`.
- `isAdminRoute(pathname)` exige coincidencia exacta con la raíz o prefijo seguido de `/`, evitando falsos positivos como `/gestor-invitaciones/administrador-publico`.
- `hasSyntacticallyPresentToken()` rechaza ausencia, cadena vacía/espacios o caracteres de control (`\r`, `\n`, `\0`), **sin** exigir estructura JWT para respetar tokens opacos.
- Añade `Cache-Control: no-store, no-cache, must-revalidate, private` y `Pragma: no-cache` en rutas y redirecciones administrativas.
- **Limitación documentada:** Proxy es un control preliminar de navegación; la presencia de una cookie no demuestra validez ni firma ante el backend.

---

## 6. Centralización de logout y 7. Gestión de `UserContext`

- [src/lib/auth/session.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/lib/auth/session.ts) centraliza `persistAdminSession()`, `clearAdminSession()`, `onSessionCleared()` y `getSessionEpoch()`.
- `clearAdminSession()` incrementa `sessionEpoch`, elimina únicamente `Cookies.remove("token", { path: "/" })` y `localStorage.removeItem("userData")` (preservando claves de invitaciones públicas como `useSearch`), notifica a `UserContext`, `useUserData` y `useAdminGuests`, y evita redirecciones duplicadas.
- [UserContext.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/context/UserContext.tsx) hidrata desde `readAuthenticatedUserData()` (solo si existe cookie `"token"`), escucha `storage` entre pestañas y valida `popstate` / `pageshow` para bloquear restauración por botón Atrás / bfcache.
- [nav-user-proviciona.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-admin/nav-user-proviciona.tsx) delega en `useUser().logout({ navigate: router.replace })`.
- *Nota:* El cierre de sesión limpia el navegador; no revoca el token en el backend externo por ausencia de endpoint de logout/revocación.

---

## 8. Lectura segura de `localStorage`

`readStoredUserData()` valida con `userDataSchema` (Zod) requiriendo `uuid` y `username` no vacíos y rechazando `null`, arreglos, primitivos o JSON malformado. Ante datos corruptos o inválidos, captura la excepción, elimina únicamente `"userData"` y retorna `null`.

---

## 9. Configuración de cookies

- Atributos al crear (`setAdminTokenCookie`): `expires: 7`, `path: "/"`, `sameSite: "lax"`, y `secure: true` cuando `window.location.protocol === "https:"`.
- Al eliminar (`removeAdminTokenCookie`): `Cookies.remove("token", { path: "/" })` y `Cookies.remove("token")`.
- **Limitación:** Al crearse en JavaScript del navegador, la cookie **no** puede ser `HttpOnly`; la transición a `HttpOnly` corresponde al Lote S3 mediante `/api/auth/login` y `/api/auth/logout`.

---

## 10. Manejo de respuestas HTTP (`src/lib/api.ts`)

- **Interceptor de petición:** Inyecta `Authorization: ${token}` y marca `__sessionEpoch = getSessionEpoch()`.
- **Interceptor de respuesta:** Descarta respuestas tardías si `__sessionEpoch !== getSessionEpoch()`. Ante **HTTP 401**, ejecuta `clearAdminSession({ redirect: true })` sin bucle de redirección. Ante **HTTP 403**, **500**, timeout o error de red, **no** cierra la sesión y propaga el error para mostrar retroalimentación contextual.
- Clientes públicos (`useConfirmacion.ts`, `useSpotify.ts`) no fueron alterados.

---

## 11. Cambios en dashboard y lista de invitados

Ambos consumen el hook compartido [src/hooks/useAdminGuests.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/hooks/useAdminGuests.ts): valida `getAdminTokenCookie()` y `readAuthenticatedUserData()?.uuid` antes de llamar a `api.get`, limpia datos en memoria ante `onSessionCleared` y muestra alerta accesible ante `403` (`"Acceso denegado..."`) o fallo de red.

---

## 12. Caché y navegación posterior a logout

`next.config.ts` y `src/proxy.ts` aplican `Cache-Control: no-store, no-cache, must-revalidate, private` y `Pragma: no-cache` únicamente a `/gestor-invitaciones/administrador/:path*` (sin afectar invitaciones públicas). `UserContext` verifica `popstate`/`pageshow` al navegar con Atrás, y `admin.spec.ts` comprueba que `page.goBack()` tras logout mantiene al usuario en `/gestor-invitaciones/login`.

---

## 13. Estado de `DIAG-003`, 14. `DIAG-011` y 15. `SEC-001` / `SEC-002`

| Hallazgo | Control anterior | Control implementado | Evidencia | Riesgo residual |
|---|---|---|---|---|
| `DIAG-003` (sin sesión + logout) | `proxy.ts` solo revisaba `/dashboard`; `UserContext.logout` no borraba cookie/storage | `proxy.ts` protege raíz y todas las subrutas; `clearAdminSession()` unifica logout | `proxy.test.ts`, `session.test.ts`, `admin.spec.ts` PASS | **PARCIAL:** Cookie arbitraria (`known-defects.test.ts` 1 caso) sigue pendiente de validación autoritativa en S3. |
| `DIAG-011` | `JSON.parse` sin `try/catch` en `useProvider.ts`, `dashboard` y `lista-invitados` | `readStoredUserData()` con `try/catch` + Zod + limpieza de `"userData"` | `session.test.ts`, `admin.spec.ts` PASS | Resuelto en cliente |
| `SEC-001` | `uuid` leído desde `localStorage` | Lectura validada y rechazo si falta contexto; sin verificación server-side de ownership | `useAdminGuests.ts`, `admin.spec.ts` | **PENDIENTE (S3):** `uuid` sigue siendo controlable por cliente hasta validar sesión/ownership en servidor. |
| `SEC-002` | Cookie `token` JS sin `sameSite`/`path` explícitos | `sameSite: "lax"`, `path: "/"`, `secure` en HTTPS | `session.ts`, `session.test.ts` | **PENDIENTE (S3):** Cookie sigue accesible desde JS (`HttpOnly` requiere BFF Auth). |

---

## 16. Pruebas nuevas y 17. Resultados de regresión

| Caso de prueba / Suite | Resultado esperado | Resultado observado | Estado |
|---|---|---|---|
| `tests/unit/auth/proxy.test.ts` (12 tests) | Bloqueo sin cookie/vacía en raíz, dashboard, lista-invitados y subrutas; rutas públicas libres | 12/12 PASS | **PASS** |
| `tests/unit/auth/session.test.ts` (6 tests) | Logout completo e idempotente, `DIAG-011`, `SecurityError`, `401/403/500`, respuestas tardías, `storage` cross-tab | 6/6 PASS | **PASS** |
| `tests/e2e/admin.spec.ts` (6 tests, 13 escenarios) | Sin sesión, login, recargas, logout UI, `goBack()`, `401`, `403`, `localStorage` corrupto | 6/6 PASS | **PASS** |

| Comprobación | Línea base (S1.2.1) | Resultado final (S2) | Código de salida | Evidencia |
|---|---|---|---|---|
| `next typegen` | PASS | PASS (`1.93s`) | `0` | `task-914` |
| `tsc --noEmit` | PASS | PASS (`4.80s`) | `0` | `task-914` |
| ESLint JSON | 17 errores (0 nuevos) | **17 errores (0 nuevos)** (`10.56s`) | `1` (preexistentes) | `task-914` |
| `npm run test:coverage` | 94/94 PASS (`74.34%`) | **112/112 PASS** (`73.86%` Stmts, `5.95s`) | `0` | `task-914` |
| `npm run test:known-issues` | 4/4 reproducidos | **1/1 KNOWN FAILURE** (`DIAG-003` cookie arbitraria) | `1` | `task-914` |
| `npm run build` (sintético) | PASS (`0` fugas) | PASS (`0` fugas, `9.56s`) | `0` | `task-914` |
| Playwright E2E + Visual | 42/42 PASS | **44/44 PASS** (`16` E2E + `28` visual, `22.95s`) | `0` (`PW_CLEAN_EXIT:0`) | `task-918` |
| Hashes snapshots | `ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0` | **`ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0`** | `0` | `Compare-Object` |
| `npm audit --omit=dev` | `0` | **`0`** | `0` | `task-919` |
| `npm audit` | `3` | **`3`** (dev ESLint) | `1` | `task-919` |

---

## 18. Integridad visual, 19. ESLint, 20. Dependencias y 21. Archivos modificados

- **Visual:** **28/28** comparaciones visuales PASS sin alterar tolerancias ni snapshots (`ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`).
- **ESLint:** `BEFORE: 17 | AFTER: 17 | NEW ERRORS: 0`.
- **Dependencias:** Sin cambios.
- **Creados:** `src/lib/auth/session.ts`, `src/hooks/useAdminGuests.ts`, `tests/unit/auth/proxy.test.ts`, `tests/unit/auth/session.test.ts`, `docs/audits/02-04-04-proteccion-administrativa-logout.md`.
- **Modificados:** `src/proxy.ts`, `src/lib/api.ts`, `src/context/UserContext.tsx`, `src/hooks/useProvider.ts`, `src/components/components-admin/loginForm.tsx`, `src/components/components-admin/nav-user-proviciona.tsx`, `src/app/gestor-invitaciones/administrador/dashboard/page.tsx`, `src/app/gestor-invitaciones/administrador/lista-invitados/page.tsx`, `next.config.ts`, `tests/known-issues/known-defects.test.ts`, `tests/e2e/admin.spec.ts`.

---

## 22. Contratos pendientes del backend y 23. Preparación para BFF Auth (Lote S3)

Los módulos `userDataSchema`, `clearAdminSession()`, `getSessionEpoch()` y la separación de `api.ts` son reutilizables directamente al migrar a `/api/auth/login`, `/api/auth/logout` y `/api/auth/me` con cookies `HttpOnly` en el Lote S3.

| Contrato | Información conocida | Información faltante | Impacto |
|---|---|---|---|
| Formato del token | Se envía en `Authorization: ${token}` | Si es JWT o token opaco y estructura de claims | Impide validar autenticidad en `proxy.ts` |
| Validación / `/api/auth/me` | `POST /api/invitation/sign-in` devuelve `{ data: UserData }` | Endpoint de introspección o perfil autenticado | Requerido para verificar sesión en servidor (S3) |
| TTL y renovación | Cookie cliente actual usa `expires: 7` días | Expiración real del token y existencia de refresh token | Define duración de cookie `HttpOnly` y flujo de refresh |
| Revocación / Logout | Solo se elimina cookie/storage en cliente | Endpoint de revocación/logout en backend | Un token robado sigue válido hasta expirar |
| Autorización por `uuid` | `GET /api/guests/invitation/${uuid}` | Si el backend valida ownership del `uuid` contra el token | Requerido para cerrar `SEC-001` |
| Semántica `401` y `403` | `401` observado como sesión inválida | Confirmar si `403` siempre indica falta de permiso y nunca sesión expirada | Evita cierres de sesión erróneos o sesiones zombi |

---

## 24. Riesgos residuales, 25. Rollback, 26. Git y 27. Decisión técnica

- **Riesgos residuales:** `DIAG-003` (cookie arbitraria no verificable en `proxy.ts`), `SEC-001` (ownership por `uuid` dependiente del backend), `SEC-002` (cookie aún accesible por JS hasta `HttpOnly` en S3).
- **Rollback:** Restaurar archivos desde `scratch/backup-pre-s2/` y retirar `src/lib/auth/session.ts`, `src/hooks/useAdminGuests.ts` y pruebas nuevas de S2.
- **Git:** Rama `audit...origin/audit` sin commits ni pushes.
- **Decisión técnica:** **CONDITIONAL GO** — El **Lote S2** cumple todos los objetivos y criterios técnicos verificables del repositorio (`112/112` Vitest, `44/44` Playwright, `28/28` visuales intactas, `0` errores nuevos de ESLint, `0` vulnerabilidades en producción). La aprobación definitiva de seguridad administrativa queda condicionada al Lote S3 (BFF Auth + `HttpOnly` + validación server-side de sesión y ownership).
