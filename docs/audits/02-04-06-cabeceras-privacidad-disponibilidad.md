# FASE 02.4.6 — Lote S4: Cabeceras HTTP, Privacidad y Disponibilidad del Frontend | Invitaciones Virtuales

**Fecha:** 2026-12-01  
**Rama:** `audit` (`origin/audit`) — Commit base: `d9407bc`  
**Alcance:** Exclusivamente sobre el repositorio frontend (Lote S3 de BFF Auth pospuesto). Implementación de cabeceras HTTP de seguridad (`next.config.ts`), estrategia CSP gradual (`Content-Security-Policy` + `Content-Security-Policy-Report-Only`), privacidad de códigos (`Referrer-Policy: no-referrer`, `Cache-Control: no-store`), `X-Robots-Tag: noindex` en rutas privadas, endurecimiento de enlaces WhatsApp (`Confirmacion-Whatsapp.tsx`), timeouts Axios (`10_000 ms`) y caché acotada en `useSearch.ts`.

---

## 1. Resumen ejecutivo y 2. Alcance frontend autorizado

Trabajando exclusivamente en el repositorio frontend sin modificar el backend externo:

- **`SEC-004` (PARCIALMENTE RESUELTO):** Configuradas en `next.config.ts` las cabeceras `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`, `Content-Security-Policy` aplicada (`frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`) y `Content-Security-Policy-Report-Only` candidata. Queda pendiente HSTS en infraestructura HTTPS y eliminar el uso de `eval` detectado por Report-Only antes de promover `script-src` sin `'unsafe-eval'`.
- **`SEC-005` (PARCIALMENTE RESUELTO):** Timeouts explícitos (`10_000 ms`) en `useConfirmacion.ts`, `useSpotify.ts` y `loginForm.tsx` (sumados a `api.ts` y los `8_000 ms` de `rsvp.service.ts` / `spotify.service.ts`), sin reintentos automáticos en escrituras ni login. El rate limiting en memoria sigue siendo por instancia.
- **`SEC-006` (RESUELTO EN FRONTEND):** `X-Robots-Tag: noindex, nofollow, noarchive` en `/misXV/aimee-sabbagh/:path*`, `/gestor-invitaciones/:path*`, `/misXV/ztest/:path*` y `/api/:path*` (conservando indexación de `/` y `/misXV/darinka-raquel`); `Cache-Control: no-store` en rutas con códigos/datos admin; `rel="noopener noreferrer"` + sanitización numérica en `Confirmacion-Whatsapp.tsx`; caché acotada en `useSearch.ts` (`MAX_CACHE_ENTRIES = 20`, `TTL = 10 min`, `MAX_ENTRY_BYTES = 32 KB`).
- **Veredicto:** **CONDITIONAL GO** (aprobación técnica limitada al frontend; `116/116` Vitest, `47/47` Playwright con `PW_CLEAN_EXIT:0`, `0` errores nuevos de ESLint, `0` vulnerabilidades npm en producción y `ACTIVE_28_DIFFS:0 | ORIG_28_DIFFS:0`).

---

## 3. Skills utilizadas y 4. Estado inicial y respaldo

- **Skills:** `code-security` y `webapp-testing` (Semgrep no declarado por ausencia de CLI).
- **Respaldo previo:** Guardado en `scratch/backup-pre-s4/` junto con hashes SHA-256 (`ACTIVE:28`, `ORIG:28`).

---

## 5. Inventario de recursos y orígenes

- **Scripts/estilos:** Next.js 16 App Router (`'self'` + inline de hidratación/estilos Tailwind/AOS; `eval` detectado en Report-Only por librería en runtime).
- **Fuentes:** `next/font/google` autoalojadas en `/_next/static/media` (`'self'`, `data:`).
- **Imágenes:** Locales (`'self'`, `data:`) y portadas Spotify (`https://i.scdn.co`).
- **Audio/multimedia:** Locales (`'self'`).
- **Conexiones navegador (`connect-src`):** `'self'` (`/api/rsvp/*`, `/api/spotify/*`) y `NEXT_PUBLIC_BACKEND_URL` (solo login/admin hasta S3). Los orígenes upstream de RSVP/Spotify solo se consumen desde el servidor BFF.
- **Iframes/enlaces externos:** `0` `<iframe>` en `src/`. Enlaces externos mediante `<Link>` (`wa.me` con `target="_blank"`, `maps.app.goo.gl`).

---

## 6. Auditoría de cabeceras y 7. Cabeceras implementadas

| Cabecera | Ruta | Valor anterior | Valor final | Evidencia |
|---|---|---|---|---|
| `X-Powered-By` | Global | `Next.js` | **Eliminada** (`poweredByHeader: false`) | `headers-csp-privacy.spec.ts` PASS |
| `X-Content-Type-Options` | `/:path*` | Ausente en páginas | `nosniff` | `headers-csp-privacy.spec.ts` PASS |
| `X-Frame-Options` | `/:path*` | Ausente | `DENY` | `headers-csp-privacy.spec.ts` PASS |
| `Permissions-Policy` | `/:path*` | Ausente | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()` | `headers-csp-privacy.spec.ts` PASS |
| `Referrer-Policy` | `/` / `/misXV/:path*` / `/gestor-invitaciones/:path*` | Solo en `/misXV` y APIs | `strict-origin-when-cross-origin` global; `no-referrer` en `/misXV`, `/gestor-invitaciones` y `/api` | `headers-csp-privacy.spec.ts` PASS |
| `Cache-Control` | `/misXV/aimee-sabbagh/:path*`, `/gestor-invitaciones/administrador/:path*`, `/api/:path*` | Solo en APIs y admin (en `proxy.ts`) | `no-store, no-cache, must-revalidate, private` (conservando caché estática en `/`, `/_next/static/*`) | `headers-csp-privacy.spec.ts` PASS |
| `X-Robots-Tag` | `/misXV/aimee-sabbagh/:path*`, `/gestor-invitaciones/:path*`, `/misXV/ztest/:path*`, `/api/:path*` | Ausente | `noindex, nofollow, noarchive` (ausente en `/` y `/misXV/darinka-raquel`) | `headers-csp-privacy.spec.ts` PASS |

*Nota sobre HSTS:* No habilitado en `next.config.ts` para no afectar HTTP local; debe configurarse en el proxy inverso/CDN HTTPS de producción (sin `preload` ni `includeSubDomains` automáticos sin validar subdominios).

---

## 8. Estrategia CSP, 9. Política aplicada, 10. Report-Only y 11. Infracciones detectadas

Se adoptó una estrategia en dos capas que **preserva el renderizado estático (`○ (Static)`)** de Next.js 16:

1. **`Content-Security-Policy` (aplicada):** `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`. Bloquea activamente framing, `<object>`/`<embed>`, secuestro de `<base>` y envío de formularios externos (probado con `<object data="data:text/plain,blocked">` en `headers-csp-privacy.spec.ts`).
2. **`Content-Security-Policy-Report-Only` (candidata, sin `report-uri` externo):**

| Directiva | Valor | Recurso permitido | Justificación | Estado |
|---|---|---|---|---|
| `default-src` | `'self'` | Origen propio | Mínimo privilegio base | Report-Only |
| `script-src` | `'self' 'unsafe-inline'` | Scripts propios + hidratación estática | Sin `'unsafe-eval'`; `'unsafe-inline'` requerido sin nonces dinámicos | Report-Only (`eval` detectado) |
| `style-src` | `'self' 'unsafe-inline'` | Tailwind / AOS / estilos inline | Requerido por estilos dinámicos de componentes | Report-Only (0 violaciones) |
| `img-src` | `'self' data: https://i.scdn.co` | Imágenes locales y portadas Spotify | Requerido por `next/image` y Spotify | Report-Only (0 violaciones) |
| `font-src` | `'self' data:` | Fuentes autoalojadas `next/font/google` | Sin peticiones externas a `fonts.gstatic.com` | Report-Only (0 violaciones) |
| `media-src` | `'self'` | Audio local | Música de fondo de invitaciones | Report-Only (0 violaciones) |
| `connect-src` | `'self' <NEXT_PUBLIC_BACKEND_URL>` | BFF `/api/*` y backend admin heredado | Sin exponer Spotify ni upstream RSVP | Report-Only (0 violaciones) |
| `frame-src` | `'none'` | Ninguno | Sin `<iframe>` en `src/` | Report-Only (0 violaciones) |
| `frame-ancestors` / `object-src` / `base-uri` / `form-action` | `'none'` / `'none'` / `'self'` / `'self'` | Anti-clickjacking y bloqueo de plugins | Compatibles 100% con Next.js estático | **Aplicada (Enforced)** |

- **Infracción detectada en Report-Only:** Durante `headers-csp-privacy.spec.ts`, el listener `securitypolicyviolation` detectó **`{ directive: "script-src", blockedURI: "eval" }`** en runtime (sin violaciones en imágenes, fuentes, estilos, audio, conexiones ni frames). Por ello no se promovió `script-src` a la política aplicada ni se añadió `'unsafe-eval'`; queda documentado como condición previa investigar/reemplazar el origen de `eval` antes de aplicar `script-src` estricto.

---

## 12. Clickjacking, 13. Privacidad de códigos, 14. Caché y 15. Indexación

- **Clickjacking:** Bloqueado mediante `X-Frame-Options: DENY` y `Content-Security-Policy: frame-ancestors 'none'`.
- **Códigos de invitación:** `Referrer-Policy: no-referrer` en `/misXV/:path*` y `/api/:path*`, más `Cache-Control: no-store` en `/misXV/aimee-sabbagh/:path*` (verificado en `headers-csp-privacy.spec.ts`).
- **Indexación:** `X-Robots-Tag: noindex, nofollow, noarchive` aplicado por cabecera HTTP (sin bloquear en `robots.txt` para permitir que los buscadores lean `noindex`). *Nota:* `noindex` no convierte una URL en privada ni elimina resultados ya indexados.

---

## 16. Enlaces externos, 17. Timeouts, 18. Rate limiting, 19. Almacenamiento y 20. Logs

- **Enlaces externos ([Confirmacion-Whatsapp.tsx](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/components/components-invitations/Confirmacion/Confirmacion-Whatsapp.tsx)):** Añadido `rel="noopener noreferrer"` y sanitización numérica de `phone` (`replace(/[^0-9]/g, "")`) preservando el origen `https://wa.me/`.
- **Timeouts:** Añadido `timeout: 10_000` en `useConfirmacion.ts`, `useSpotify.ts` y `loginForm.tsx`, manteniendo `10_000 ms` en `api.ts` y `8_000 ms` en `rsvp.service.ts` / `spotify.service.ts`. Sin reintentos automáticos en escrituras ni login.
- **Rate limiting:** Verificados `rate-limit.ts` y `spotify-rate-limit.ts`; `TRUST_PROXY_HEADERS` permanece deshabilitado por defecto; límites de cuerpo de `16,384` bytes verificados sobre bytes reales recibidos. Sigue limitado a memoria por instancia.
- **Almacenamiento local ([useSearch.ts](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/src/hooks/useSearch.ts)):** Migrado a claves prefijadas `spotify_search_cache:*`, `MAX_CACHE_ENTRIES = 20`, `TTL = 10 min`, `MAX_ENTRY_BYTES = 32_768`, validación Zod y manejo seguro de JSON corrupto, `QuotaExceededError` y `SecurityError` sin afectar otras claves (`userData`).
- **Privacidad de logs:** `useSearch.ts` registra mensajes genéricos sin volcar objetos `AxiosError` completos; las rutas `/api/*` no registran tokens ni códigos de invitación.

---

## 21–23. Estado de `SEC-004`, `SEC-005` y `SEC-006`

| Hallazgo | Control implementado | Evidencia | Riesgo residual | Estado |
|---|---|---|---|---|
| `SEC-004` | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP aplicada (`frame-ancestors`, `object-src`, `base-uri`, `form-action`) + Report-Only, sin `X-Powered-By` | `headers-storage-links.test.tsx`, `headers-csp-privacy.spec.ts` PASS | HSTS pendiente en proxy HTTPS; `script-src` en Report-Only por detección de `eval` | **PARCIALMENTE RESUELTO** |
| `SEC-005` | Timeouts `10_000 ms` en hooks/login/api y `8_000 ms` en servicios BFF; rate limiters existentes acotados sin `TRUST_PROXY_HEADERS` automático | `useConfirmacion.test.ts`, `useSpotify.test.ts`, `rsvp-bff.test.ts`, `spotify-bff.test.ts` | Rate limiting en memoria aplica por instancia; bucket `client:direct` compartido si no hay proxy confiable | **PARCIALMENTE RESUELTO** |
| `SEC-006` | `X-Robots-Tag: noindex`, `no-store` en rutas con código, `no-referrer`, `rel="noopener noreferrer"` en WhatsApp, caché acotada en `useSearch.ts` | `headers-storage-links.test.tsx`, `headers-csp-privacy.spec.ts` PASS | Caché HTTP de CDN/backend externo no verificable desde este repo | **RESUELTO EN FRONTEND** |

---

## 24–27. Pruebas, regresión, integridad visual y rendimiento

| Comprobación | Línea base (S2) | Resultado final (S4) | Código de salida | Estado |
|---|---|---|---|---|
| `next typegen` | PASS | PASS (`4.16s`) | `0` | **PASS** |
| `tsc --noEmit` | PASS | PASS (`7.96s`) | `0` | **PASS** |
| ESLint JSON | 17 errores (0 nuevos) | **17 errores (0 nuevos)** (`14.32s`) | `1` (preexistentes) | **PASS (0 nuevos)** |
| `npm run test:coverage` (Vitest) | 112/112 PASS (`73.86%`) | **116/116 PASS** (`74.27%` Stmts, `14/14` archivos, `12.25s`) | `0` | **PASS** |
| `npm run test:known-issues` | 1/1 reproducido | **1/1 KNOWN FAILURE** (`DIAG-003` cookie arbitraria, `2.30s`) | `1` | **KNOWN FAILURE** |
| `npm run build` (sintético) | PASS (`0` fugas) | PASS (`0` fugas, `26.26s`, rutas estáticas intactas) | `0` | **PASS** |
| Playwright E2E + Visual | 44/44 PASS | **47/47 PASS** (`19` E2E + `28` visual, `23.06s`) | `0` (`PW_CLEAN_EXIT:0`) | **PASS** |
| Hashes snapshots | `ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0` | **`ACTIVE_28_DIFFS:0 \| ORIG_28_DIFFS:0`** | `0` | **PASS** |
| `npm audit --omit=dev` | `0` | **`0`** | `0` | **PASS** |
| `npm audit` | `3` | **`3`** (dev ESLint) | `1` | **PASS (sin cambios)** |

- **Impacto sobre renderizado:** La tabla de rutas de `next build` conserva exactamente las mismas rutas estáticas (`○`) y dinámicas (`ƒ`); no se introdujeron advertencias nuevas.

---

## 28–35. ESLint, dependencias, archivos, riesgos, rollback, Git y decisión técnica

- **ESLint y dependencias:** `17` preexistentes (`0` nuevos); `0` vulnerabilidades prod (`3` dev).
- **Creados en S4:** `tests/unit/security/headers-storage-links.test.tsx`, `tests/e2e/headers-csp-privacy.spec.ts`, `docs/audits/02-04-06-cabeceras-privacidad-disponibilidad.md`.
- **Modificados en S4:** `next.config.ts`, `src/components/components-invitations/Confirmacion/Confirmacion-Whatsapp.tsx`, `src/hooks/useSearch.ts`, `src/hooks/useConfirmacion.ts`, `src/hooks/useSpotify.ts`, `src/components/components-admin/loginForm.tsx`, `tests/unit/hooks/useConfirmacion.test.ts`, `tests/unit/hooks/useSpotify.test.ts`, `tests/components/loginForm.test.tsx`.
- **Limitaciones y riesgos residuales:** HSTS en infraestructura HTTPS; origen de `eval` pendiente antes de activar `script-src` estricto sin `'unsafe-eval'`; rate limiter en memoria por instancia; caché del backend/CDN externo fuera del alcance frontend.
- **Rollback:** Restaurar desde `scratch/backup-pre-s4/` y retirar los dos archivos de prueba nuevos.
- **Git:** Rama `audit...origin/audit` sin commits ni pushes.
- **Decisión técnica:** **CONDITIONAL GO** — El **Lote S4** cumple todos los criterios de aceptación del repositorio frontend (`116/116` Vitest, `47/47` Playwright con `PW_CLEAN_EXIT:0`, `28/28` visuales intactas, `0` errores nuevos de ESLint, `0` vulnerabilidades en producción). La aprobación productiva queda condicionada a configurar HSTS en infraestructura HTTPS y resolver el uso de `eval` antes de aplicar `script-src` estricto.
