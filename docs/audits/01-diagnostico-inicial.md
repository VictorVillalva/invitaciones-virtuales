# FASE 01 — Diagnóstico Técnico Inicial | Invitaciones Virtuales

**Fecha de diagnóstico:** 2026-11-30  
**Rama auditada:** `audit` (`origin/audit`)  
**Último commit registrado:** `d9407bc` (2025-12-11 22:53:23 -0600) — *Merge pull request #64 from VictorVillalva/Dev*  
**Alcance:** Inspección de solo lectura del repositorio, dependencias, configuración y línea base de calidad (sin modificaciones de código fuente ni remediaciones).

---

## 1. Resumen ejecutivo

El proyecto **Invitaciones Virtuales** es una aplicación web construida con **Next.js 15.5.5** (App Router), **React 19.1.0**, **TypeScript 5.8.3** y **Tailwind CSS 4.1.3**, orientada a la comercialización y entrega de invitaciones digitales para eventos (principalmente XV años), con un panel administrativo básico conectado a un backend externo mediante `axios`.

El repositorio lleva aproximadamente **un año sin mantenimiento activo** (último commit en diciembre de 2025). Aunque el proyecto compila en producción (`npm run build`) y pasa el linter (`npm run lint`) y el chequeo de tipos (`npx tsc --noEmit` tras generar `next-env.d.ts`), presenta **riesgos críticos de seguridad y mantenibilidad** que deben atenderse antes de operar o escalar el sistema:

- **Seguridad y dependencias:** `npm audit --omit=dev` reporta **10 vulnerabilidades en producción** (1 crítica, 8 altas, 1 moderada), destacando `next@15.5.5`, `axios@1.12.2`, `js-cookie@3.0.5` y `zod@4.1.5`. Además, se expone un token de acceso a la API en el bundle del cliente (`NEXT_PUBLIC_TOKEN_ACCESS_API`) y el middleware de protección administrativa omite la ruta `/gestor-invitaciones/administrador/lista-invitados`.
- **Calidad y pruebas:** No existe ninguna suite de pruebas automatizadas (unitarias, integración ni E2E) ni pipeline CI/CD. El manejo de errores en hooks críticos (`useConfirmacion`, `useSpotify`) presenta defectos confirmados (actualización optimista irreversible y `catch` mal implementado).
- **Arquitectura y deuda técnica:** Alta duplicidad en hooks (`useConfirmacion.ts` con 643 líneas, `useSpotify.ts` con 735 líneas), rutas de prueba o placeholder expuestas (`/misXV/ztest`, `/invitacion-core`, `/paquetes/*`), y código muerto con importaciones rotas hacia assets eliminados.

---

## 2. Alcance y metodología

Esta Fase 01 establece la línea base técnica mediante inspección directa del código fuente, manifiestos, lockfile, configuraciones y ejecución segura de comprobaciones de solo lectura:

1. **Bloque A:** Estado de Git, historial de commits y documentación existente.
2. **Bloque B:** Inventario tecnológico (versiones declaradas, resueltas en lockfile e instaladas).
3. **Bloque C:** Inventario funcional y mapa completo de rutas y consumo de endpoints.
4. **Bloque D:** Revisión preliminar de arquitectura, acoplamiento, duplicidad y código muerto.
5. **Bloque E:** Auditoría de dependencias (`npm outdated`, `npm audit`, `npm audit --omit=dev`).
6. **Bloque F:** Línea base de calidad (`tsc --noEmit`, `npm run lint`, `npm run build`).
7. **Bloque G:** Revisión preliminar de validaciones, manejo de errores y cobertura de pruebas.
8. **Bloque H:** Revisión de configuraciones, variables de entorno y superficie de despliegue.

No se modificó código fuente, configuraciones ni dependencias. No se ejecutaron pruebas contra entornos productivos ni bases de datos.

---

## 3. Estado del repositorio

| Aspecto | Evidencia observada |
|---|---|
| **Rama actual** | `audit` (sincronizada con `origin/audit`) |
| **Estado del working tree** | `M package-lock.json` (36 líneas eliminadas pendientes de commit; cambio previo del usuario respetado) |
| **Archivos sin seguimiento** | Ninguno al inicio de la fase (`.next/` y `next-env.d.ts` generados por `next build` están ignorados en `.gitignore`) |
| **Último commit** | `d9407bc` — `2025-12-11 22:53:23 -0600` — Victor Villalva — *Merge pull request #64 from VictorVillalva/Dev* |
| **Commits recientes relevantes** | `8ebf1a3` (PR #63 AimeeSabbagh), `d67028a` (estilos Aimee Sabbagh), `d9c9e67` (limpieza Pamela Castillo), `342ff48` / `c88c916` (eliminación de archivos no utilizados de Daniela Medel) |
| **Ramas remotas activas** | `main`, `Dev`, `audit`, `admin`, `premium`, `test`, `Paquetes-Invitaciones`, `Landing-Page-Invitaciones-Virtuales`, ramas por cliente (`AimeeSabbagh`, `DanielaMedel`, `DarinkaRaquel`, `LauraFlores`, `PamelaCastillo`) |
| **Documentación existente** | Únicamente `README.md` (plantilla genérica de `create-next-app`, 36 líneas). No existen `AGENTS.md`, `CONTRIBUTING.md`, diagramas de arquitectura ni `.env.example`. |

---

## 4. Inventario tecnológico

### 4.1 Runtime y herramientas base

| Componente | Versión instalada / observada | Notas |
|---|---|---|
| **Node.js** | `v24.18.0` | Entorno de ejecución local |
| **npm** | `11.16.0` | Gestor de paquetes; lockfile `package-lock.json` |
| **Lenguaje** | TypeScript `5.8.3` (declarado `^5`) | `strict: true` en `tsconfig.json` |

### 4.2 Stack principal (Declarado vs. Instalado)

| Categoría | Paquete | Declarado (`package.json`) | Instalado (`node_modules`) |
|---|---|---|---|
| **Framework** | `next` | `^15.5.5` | `15.5.5` |
| **UI Core** | `react` / `react-dom` | `^19.0.0` | `19.1.0` |
| **Estilos** | `tailwindcss` / `@tailwindcss/postcss` | `^4` | `4.1.3` |
| **Animaciones CSS / Scroll** | `tw-animate-css` / `aos` | `^1.2.5` / `^2.3.4` | `1.2.5` / `2.3.4` |
| **Componentes UI** | `@radix-ui/react-*` (10 paquetes) + shadcn/ui (`new-york`) | `^1.1.x` – `^2.2.x` | `1.1.6` – `2.2.5` |
| **Iconos** | `lucide-react` / `@radix-ui/react-icons` | `^0.487.0` / `^1.3.2` | `0.487.0` / `1.3.2` |
| **Carrusel** | `embla-carousel-react` / `embla-carousel-autoplay` | `^8.6.0` | `8.6.0` |
| **Tablas** | `@tanstack/react-table` | `^8.21.3` | `8.21.3` |
| **Formularios y validación** | `react-hook-form` / `@hookform/resolvers` / `zod` | `^7.62.0` / `^5.2.1` / `^4.1.5` | `7.62.0` / `5.2.1` / `4.1.5` |
| **Cliente HTTP** | `axios` | `^1.8.4` | `1.12.2` |
| **Cookies / Sesión cliente** | `js-cookie` | `^3.0.5` | `3.0.5` |
| **Utilidades CSS** | `clsx`, `tailwind-merge`, `class-variance-authority` | `^2.1.1`, `^3.1.0`, `^0.7.1` | `2.1.1`, `3.1.0`, `0.7.1` |
| **Linter** | `eslint` / `eslint-config-next` / `@eslint/eslintrc` | `^9` / `15.2.4` / `^3` | `9.33.0` / `15.2.4` / `3.3.1` |
| **Pruebas** | Ninguna | — | No configurado |

> **Servicios externos identificados en código:** Backend propietario vía `NEXT_PUBLIC_BACKEND_URL`, API de Spotify (`NEXT_PUBLIC_SPOTIFY_BASE_URL`, `NEXT_PUBLIC_SPOTIFY_BASE_URL_SEARCH`, `NEXT_PUBLIC_API_REFRESH_TOKEN`), enlaces a WhatsApp (`https://wa.me/...`), y Google Fonts vía `next/font/google`.

---

## 5. Inventario funcional

| Funcionalidad | Estado | Evidencia en código | Observaciones |
|---|---|---|---|
| **Landing page comercial** | Implementada | `src/app/page.tsx`, `src/components/components-landing-page/` | Contiene botón `"Pedir información"` con `href={""}` (enlace vacío). |
| **Autenticación (Login)** | Implementada | `src/app/gestor-invitaciones/login/page.tsx`, `src/components/components-admin/loginForm.tsx` | Consume `POST /api/invitation/sign-in`, guarda `token` en cookie y `userData` en `localStorage`. Funcionamiento no probado contra backend real. |
| **Panel administrativo (Dashboard)** | Implementada | `src/app/gestor-invitaciones/administrador/dashboard/page.tsx` | Muestra métricas de adultos, menores y total confirmados + tabla de invitados. |
| **Gestión de invitados (Lista)** | Implementada (solo lectura) | `src/app/gestor-invitaciones/administrador/lista-invitados/page.tsx`, `datatable/` | Lista y filtra por nombre; no se observan acciones de creación/edición/eliminación de invitados en el frontend. |
| **Gestión de usuarios / Logout** | Parcialmente implementada | `src/context/UserContext.tsx`, `src/components/components-admin/nav-user.tsx` | `logout()` limpia estado en memoria pero no borra cookie `token` ni `localStorage`; `NavUser` tiene `UserInfo` y `UserMenuContent` comentados. |
| **Creación y edición de invitaciones** | No implementada | — | Las invitaciones se crean como rutas estáticas/hardcodeadas por cliente en `src/app/misXV/`. |
| **Publicación de invitaciones** | Implementada (por código/deploy) | `src/app/misXV/aimee-sabbagh/`, `src/app/misXV/darinka-raquel/` | Cada invitación vive como ruta dedicada en el repositorio. |
| **Plantillas y variantes** | Parcialmente implementada | `src/app/invitacion-core/`, `src/app/paquetes/{core,nova,rise}/` | `/invitacion-core` es un prototipo con `"hola mundo"`; `/paquetes/*` son páginas placeholder de 7 líneas. |
| **Componentes reutilizables** | Implementada | `src/components/components-invitations/`, `src/components/ui/` | Existen variantes duplicadas (`*-Invitation.tsx`, `*-Invitation2.tsx`, `*-Invitation3.tsx`). |
| **Confirmación de asistencia (RSVP)** | Implementada | `src/hooks/useConfirmacion.ts`, `src/app/misXV/aimee-sabbagh/confirmacion/[code]/page.tsx` | Consulta por código y envía confirmación al backend; presenta bugs de actualización optimista y token público. |
| **Integración con WhatsApp** | Implementada | `src/components/components-invitations/Confirmacion/Confirmacion-Whatsapp.tsx` | Genera enlace `https://wa.me/${phone}?text=...`. |
| **Galerías de imágenes** | Implementada | `src/components/components-invitations/GaleriaFotos*.tsx` | Usa `embla-carousel-react`. |
| **Música y reproducción multimedia** | Implementada | `src/hooks/useBackgroundMusic.ts`, `BackgroundMusic*.tsx`, `public/audio/` | Audio HTML5 con manejo de interacción móvil. |
| **Integración con Spotify (Playlist)** | Implementada | `src/hooks/useSpotify.ts`, `PlaylistSpotify.tsx`, `CardSpotify-Invitation.tsx` | Busca canciones y agrega a playlist; manejo de errores de Axios roto en `catch`. |
| **Contadores regresivos** | Implementada | `src/hooks/useCounterdown.ts`, `CountDown*.tsx` | Múltiples variantes visuales. |
| **Ubicaciones de eventos y mesas de regalo** | Implementada | `LugarEvento-Invitation.tsx`, `CardLugarEvento*.tsx`, `Liverpool.tsx`, `LluviaSobres.tsx` | Datos estáticos por evento. |

---

## 6. Inventario de rutas y endpoints

### 6.1 Rutas de la aplicación (`src/app/`)

| Ruta | Tipo | Acceso | Archivo |
|---|---|---|---|
| `/` | Estática | Pública | `src/app/page.tsx` |
| `/_not-found` | Estática | Pública | `src/app/not-found.tsx` |
| `/gestor-invitaciones/login` | Estática (Client) | Pública | `src/app/gestor-invitaciones/login/page.tsx` |
| `/gestor-invitaciones/administrador/dashboard` | Estática (Client) | Protegida por Middleware (cookie `token`) | `src/app/gestor-invitaciones/administrador/dashboard/page.tsx` |
| `/gestor-invitaciones/administrador/lista-invitados` | Estática (Client) | **Sin protección efectiva en Middleware** | `src/app/gestor-invitaciones/administrador/lista-invitados/page.tsx` |
| `/invitacion-core` | Estática (Client) | Pública (prototipo) | `src/app/invitacion-core/page.tsx` |
| `/misXV/aimee-sabbagh/[code]` | Dinámica | Pública (por código de pase) | `src/app/misXV/aimee-sabbagh/[code]/page.tsx` |
| `/misXV/aimee-sabbagh/confirmacion/[code]` | Dinámica | Pública (por código de pase) | `src/app/misXV/aimee-sabbagh/confirmacion/[code]/page.tsx` |
| `/misXV/darinka-raquel` | Estática (Client) | Pública | `src/app/misXV/darinka-raquel/page.tsx` |
| `/misXV/ztest` | Estática | Pública (página de prueba) | `src/app/misXV/ztest/page.tsx` |
| `/paquetes/core`, `/paquetes/nova`, `/paquetes/rise` | Estáticas | Públicas (placeholders) | `src/app/paquetes/*/page.tsx` |

> No existen Route Handlers (`src/app/api/`) ni Server Actions declaradas en el repositorio; toda la comunicación con APIs ocurre desde el cliente.

### 6.2 Endpoints externos consumidos

| Servicio | Método y Endpoint | Origen en código |
|---|---|---|
| Backend propio | `POST ${NEXT_PUBLIC_BACKEND_URL}/api/invitation/sign-in` | `src/components/components-admin/loginForm.tsx:44` |
| Backend propio | `GET ${NEXT_PUBLIC_BACKEND_URL}/api/guests/invitation/${uuid}` | `dashboard/page.tsx:47`, `lista-invitados/page.tsx:46` |
| Backend propio | `GET ${NEXT_PUBLIC_BACKEND_URL}/api/guests/...` y `POST .../api/guests/confirm-assistance/${params}` | `src/hooks/useConfirmacion.ts` |
| Spotify / Auth | `GET ${NEXT_PUBLIC_API_REFRESH_TOKEN}` | `src/hooks/useSpotify.ts:27,279,521` |
| Spotify API | `GET ${NEXT_PUBLIC_SPOTIFY_BASE_URL_SEARCH}`, `GET/POST ${NEXT_PUBLIC_SPOTIFY_BASE_URL}/playlists/${id}/tracks` | `src/hooks/useSpotify.ts` |

---

## 7. Arquitectura y estructura actual

- **Estructura de carpetas (`src/`):**
  - `src/app/`: Rutas App Router (landing, gestor admin, invitaciones por cliente, paquetes).
  - `src/components/`: Dividido en `ui/` (componentes base shadcn/Radix), `components-admin/`, `components-invitations/`, `components-landing-page/` y `magicui/`.
  - `src/hooks/`: Lógica de negocio, llamadas HTTP, música, countdown y estado UI.
  - `src/context/`: `UserContext.tsx` para estado de usuario autenticado.
  - `src/lib/`: Cliente Axios (`api.ts`) y utilidades (`utils.ts`).
  - `src/assets/`: Imágenes, iconos, fuentes (`fonts.ts`) y datos estáticos (`data/`).
  - `src/types/`: Interfaces compartidas (`index.ts`) y declaración `aos.d.ts`.
- **Límites cliente/servidor:** Prácticamente todas las páginas y hooks utilizan `"use client"`, desperdiciando las capacidades de Server Components de Next.js App Router y exponiendo tokens y lógica de API al navegador.
- **Archivos excesivamente grandes y duplicidad:**
  - `src/hooks/useSpotify.ts` (735 líneas): contiene 3 implementaciones casi idénticas copiadas y pegadas.
  - `src/hooks/useConfirmacion.ts` (643 líneas): contiene 3 implementaciones casi idénticas para distintos clientes.
  - `src/app/page.tsx` (493 líneas) y `src/components/ui/sidebar.tsx` (726 líneas).
- **Código posiblemente abandonado:** `BlockMobile.tsx`, `Hoteles.tsx` e `Invitacion.tsx` importan imágenes de `@/assets/images/DanielaMedelXV/...` que ya no existen en el repositorio; los datos e imágenes de `PamelaCastillo` siguen presentes sin ruta activa.

---

## 8. Estado de las dependencias

- **Consistencia manifiesto vs. lockfile:** `npm ls --all --depth=0` completó con código `0` (árbol consistente respecto a `node_modules` instalados).
- **Dependencias desactualizadas (`npm outdated`, exit code 1 por existencia de actualizaciones):**
  - **Actualizaciones Major pendientes:** `@hookform/resolvers` (`5.2.1` → `7.0.10`), `@tanstack/react-table` (`8.21.3` → `9.3.1`), `@types/node` (`20.17.30` → `26.6.11`), `eslint` (`9.33.0` → `10.16.0`), `eslint-config-next` (`15.2.4` → `16.4.6`), `lucide-react` (`0.487.0` → `1.84.0`), `next` (`15.5.5` → `16.4.6`), `typescript` (`5.8.3` → `7.0.2`).
  - **Actualizaciones Minor/Patch compatibles (`Wanted`):** `axios` (`1.12.2` → `1.21.1`), `next` (`15.5.5` → `15.5.29`), `react` / `react-dom` (`19.1.0` → `19.3.1`), `react-hook-form` (`7.62.0` → `7.92.0`), `tailwindcss` (`4.1.3` → `4.3.5`), `zod` (`4.1.5` → `4.6.7`), `js-cookie` (`3.0.5` → `3.0.8`), `@radix-ui/*`.
  - **Inconsistencia menor:** `next` está en `15.5.5` mientras `eslint-config-next` está fijado exactamente a `15.2.4`.

---

## 9. Vulnerabilidades reportadas

### 9.1 Producción (`npm audit --omit=dev`)
Total: **10 vulnerabilidades** (**1 crítica, 8 altas, 1 moderada**).

| Paquete | Tipo | Severidad | Rango / Detalle principal |
|---|---|---|---|
| `next` | Directa | **Critical** | `<=16.3.0-preview.10` — RCE en React flight protocol (`GHSA-9qr9-h5gf-34mp`), bypass de Middleware, SSRF, DoS, cache poisoning, Image Optimization. |
| `axios` | Directa | **High** | `1.0.0 - 1.19.0` — Múltiples avisos de SSRF (`NO_PROXY` bypass), Prototype Pollution, DoS, CRLF injection. |
| `js-cookie` | Directa | **High** | `<=3.0.5` — Prototype hijack en `assign()` (`GHSA-qjx8-664m-686j`). |
| `zod` | Directa | **High** | `<4.6.6` — Agotamiento de memoria en colecciones restringidas (`GHSA-mrhx-c7xc-m3w5`). |
| `postcss` | Transitiva (`next`) | **High** | `<=8.5.22` — XSS / Path traversal en `sourceMappingURL`. |
| `sharp` | Transitiva (`next`) | **High** | `<=0.35.5-rc.1` — Vulnerabilidades heredadas en `libvips`, `libheif`, `librsvg`. |
| `form-data` | Transitiva (`axios`) | **High** | `4.0.0 - 4.0.5` — CRLF injection (`GHSA-hmw2-7cc7-3qxx`). |
| `nanoid` | Transitiva | **High** | `<=3.3.17` — Bucle infinito / overflow. |
| `source-map-js` | Transitiva | **High** | `1.0.0 - 1.2.1` — Event-loop DoS. |
| `follow-redirects` | Transitiva (`axios`) | **Moderate** | `<=1.15.11` — Fuga de cabeceras Auth en redirecciones cross-domain. |

### 9.2 Total incluyendo desarrollo (`npm audit`)
Total: **17 vulnerabilidades** (**1 crítica, 13 altas, 3 moderadas**). Adicionalmente a las de producción, en desarrollo se reportan `picomatch` (High), `@humanfs/node` (Moderate) y `ajv` (Moderate).

> *Nota:* La presencia de un aviso en `npm audit` no implica explotación automática en el código actual (por ejemplo, `next` reporta avisos de Server Actions que el proyecto no utiliza actualmente), pero la severidad crítica y el uso activo de `next`, `axios` y `js-cookie` requieren evaluación prioritaria en la fase de seguridad.

---

## 10. Línea base de calidad

| Comprobación | Comando | Estado | Resultado | Observaciones |
|---|---|---|---|---|
| **Verificación de tipos (inicial)** | `npx tsc --noEmit` | **FAIL** | Exit code `1` | Falló por ausencia inicial de `next-env.d.ts` (TS2307 en imports de imágenes). |
| **Verificación de tipos (post-build)** | `npx tsc --noEmit` | **PASS** | Exit code `0` | Tras generarse `next-env.d.ts` con `next build`, pasó sin errores. No detecta imports de imágenes eliminadas (`DanielaMedelXV`) por wildcard `*.jpg`. |
| **Linter** | `npm run lint` | **PASS** | Exit code `0` | `✔ No ESLint warnings or errors`. Advierte que `next lint` está deprecado para Next.js 16. |
| **Pruebas unitarias** | — | **NOT CONFIGURED** | — | No existe framework ni script de pruebas unitarias. |
| **Pruebas de integración** | — | **NOT CONFIGURED** | — | No existe configuración ni suite de integración. |
| **Pruebas E2E** | — | **NOT CONFIGURED** | — | No existe Playwright/Cypress ni suite E2E. |
| **Build de producción (sandbox offline)** | `npm run build` | **FAIL / BLOCKED** | Exit code `1` | Falló al descargar fuentes desde `fonts.googleapis.com` (`ENOTFOUND`). |
| **Build de producción (con red)** | `npm run build` | **PASS** | Exit code `0` | Compiló las 13 rutas y middleware (`33.9 kB`) correctamente. |

---

## 11. Revisión preliminar de pruebas y validaciones

- **Cobertura de pruebas:** Nula (`0` archivos de test). Todo el comportamiento depende de pruebas manuales.
- **Validaciones únicamente en frontend:**
  - `useFechaConfirmacionInvitation` (`src/hooks/useFechaConfirmacion.ts`) evalúa `Date.now() <= limite` en el cliente; si el backend no valida la fecha límite, puede eludirse.
  - `useConfirmacion` (`src/hooks/useConfirmacion.ts:72`) valida en cliente `total > datos.invitationQty` y selecciona pases con `Number(selectedOption) || 0`.
- **Manejo de errores y estado:**
  - `useConfirmacion` activa `setIsSubmitted(true)` y abre el modal de confirmación antes de recibir respuesta del `POST`, y el `catch` no revierte el estado.
  - `useSpotify` tiene `catch { if (axios.isAxiosError(error)) ... }` en tres funciones, evaluando el estado React `error` (`string | null`) en lugar de la excepción capturada.
  - `JSON.parse(saved)` en `useProvider.ts:11`, `dashboard/page.tsx:39` y `lista-invitados/page.tsx:38` carece de `try/catch` ante datos corruptos en `localStorage`.

---

## 12. Configuración y entornos

- **`next.config.ts`:** Configura `images.domains: ['i.scdn.co']` (opción deprecada; se recomienda `remotePatterns`).
- **`tsconfig.json`:** `strict: true`, `noEmit: true`, alias `@/*` → `./src/*`, incluye `next-env.d.ts` y `.next/types/**/*.ts`.
- **`eslint.config.mjs`:** Flat config con `FlatCompat` extendiendo `next/core-web-vitals` y `next/typescript`.
- **`.gitignore`:** Ignora `/node_modules`, `/.next/`, `.env*`, `next-env.d.ts`, `*.tsbuildinfo`.
- **Docker / CI/CD:** No existen `Dockerfile`, `docker-compose.yml` ni `.github/workflows/`.
- **Variables de entorno requeridas (solo nombres, extraídas del código):**
  - `NEXT_PUBLIC_BACKEND_URL` — URL base del backend de invitaciones/invitados.
  - `NEXT_PUBLIC_TOKEN_ACCESS_API` — Token de autorización enviado desde el cliente para confirmar asistencia (**riesgo de exposición**).
  - `NEXT_PUBLIC_API_REFRESH_TOKEN` — Endpoint para obtener/refrescar el token de Spotify.
  - `NEXT_PUBLIC_SPOTIFY_BASE_URL` — URL base de la API de Spotify para playlists.
  - `NEXT_PUBLIC_SPOTIFY_BASE_URL_SEARCH` — Endpoint de búsqueda de canciones en Spotify.
  - `NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID` / `NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID_PAMELA` — IDs de playlists de Spotify.
  - `NEXT_PUBLIC_WHATSAPP_NUMBER_DARINKA_RAQUEL` — Teléfono de contacto WhatsApp para la invitación de Darinka Raquel.

---

## 13. Hallazgos detallados

### DIAG-001 — Vulnerabilidades críticas y altas en dependencias de producción
- **Categoría:** Seguridad / Dependencias
- **Prioridad:** P0 | **Evidencia:** CONFIRMED
- **Archivo:** `package.json`, `package-lock.json`
- **Evidencia técnica:** `npm audit --omit=dev` reporta 10 vulnerabilidades (1 crítica en `next@15.5.5`, 8 altas en `axios`, `js-cookie`, `zod`, `postcss`, `sharp`, `form-data`, `nanoid`, `source-map-js`, y 1 moderada en `follow-redirects`).
- **Comportamiento actual:** La aplicación ejecuta versiones con CVEs públicos críticos/altos en producción.
- **Comportamiento esperado:** Dependencias en ramas parcheadas sin vulnerabilidades críticas/altas explotables.
- **Impacto:** Posible RCE, bypass de middleware, SSRF, DoS o prototype pollution según superficie expuesta.
- **Recomendación preliminar:** Evaluar actualización controlada de `next` (dentro de 15.5.x o 16.x), `axios`, `js-cookie` y `zod` tras verificar compatibilidad.
- **Fase recomendada:** Fase 02 (Seguridad y Dependencias).

### DIAG-002 — Token de acceso a API expuesto en bundle del cliente
- **Categoría:** Seguridad / Secretos
- **Prioridad:** P0 | **Evidencia:** CONFIRMED
- **Archivo:** `src/hooks/useConfirmacion.ts` (líneas 89, 263, 435, 540, 577, 614)
- **Evidencia técnica:** Uso de `process.env.NEXT_PUBLIC_TOKEN_ACCESS_API` como cabecera `Authorization` directamente en peticiones `axios` ejecutadas en el navegador.
- **Comportamiento actual:** El token queda embebido en texto plano en el JavaScript descargado por cualquier visitante.
- **Comportamiento esperado:** Las credenciales de acceso a APIs deben residir exclusivamente en el servidor (Route Handlers / BFF) y nunca usar el prefijo `NEXT_PUBLIC_`.
- **Impacto:** Cualquier usuario puede extraer el token y consultar/modificar confirmaciones de invitados directamente contra el backend.
- **Recomendación preliminar:** Mover las llamadas autenticadas con token de servicio a Route Handlers (`/api/...`) en el servidor.
- **Fase recomendada:** Fase 02 (Seguridad y Dependencias).

### DIAG-003 — Bypass en middleware de autenticación y logout incompleto
- **Categoría:** Seguridad / Autenticación
- **Prioridad:** P1 | **Evidencia:** CONFIRMED
- **Archivo:** `src/middleware.ts` (líneas 3–16), `src/context/UserContext.tsx` (líneas 26–29)
- **Evidencia técnica:** El `matcher` incluye `/gestor-invitaciones/administrador/:path*`, pero el `if` solo comprueba `pathname.startsWith("/gestor-invitaciones/administrador/dashboard") && !token`. Además solo verifica existencia de cookie `token` sin validar firma/expiración, y `logout()` no limpia cookies ni `localStorage`.
- **Comportamiento actual:** `/gestor-invitaciones/administrador/lista-invitados` es accesible sin cookie `token`; una cookie `token` arbitraria pasa el middleware.
- **Comportamiento esperado:** Todas las subrutas administrativas deben exigir sesión válida verificada y `logout` debe limpiar cookie y almacenamiento local.
- **Impacto:** Acceso no autorizado a la vista administrativa y persistencia de sesión tras cerrar sesión.
- **Recomendación preliminar:** Unificar la verificación sobre `/gestor-invitaciones/administrador` y validar el token adecuadamente.
- **Fase recomendada:** Fase 02 (Seguridad y Dependencias).

### DIAG-004 — Actualización optimista irreversible en confirmación de asistencia
- **Categoría:** Funcionalidad / Manejo de errores
- **Prioridad:** P1 | **Evidencia:** CONFIRMED
- **Archivo:** `src/hooks/useConfirmacion.ts` (líneas 92–134; replicado en las variantes del archivo)
- **Evidencia técnica:** `setIsSubmitted(true)` y `setIsModalConfirmationOpen(true)` se ejecutan antes de `await axios.post(...)`. El bloque `catch` muestra un modal de error pero deja `isSubmitted` en `true` y `localDatos` modificado.
- **Comportamiento actual:** Ante un fallo de red o del backend, el usuario recibe primero confirmación visual de éxito y el formulario queda bloqueado como enviado.
- **Comportamiento esperado:** Confirmar el estado solo tras respuesta exitosa del servidor, o revertir el estado optimista si falla la petición.
- **Impacto:** Pérdida silenciosa de confirmaciones de asistencia (RSVP) de invitados.
- **Recomendación preliminar:** Esperar la respuesta del `POST` antes de marcar `isSubmitted` o implementar rollback completo en `catch`.
- **Fase recomendada:** Fase 03 (Corrección Funcional y Validaciones).

### DIAG-005 — Bloques `catch` defectuosos silencian errores HTTP en `useSpotify`
- **Categoría:** Funcionalidad / Manejo de errores
- **Prioridad:** P1 | **Evidencia:** CONFIRMED
- **Archivo:** `src/hooks/useSpotify.ts` (líneas 75–76, 327–328, 567–568)
- **Evidencia técnica:** `catch { if (axios.isAxiosError(error)) { ... } }` referencia el estado `error` (`string | null`) en lugar de capturar el error lanzado (`catch (err)`).
- **Comportamiento actual:** `axios.isAxiosError(error)` siempre evalúa a `false`, impidiendo reportar fallos de red o respuestas de error de Spotify.
- **Comportamiento esperado:** Capturar la excepción en el `catch` y manejar errores de Axios y genéricos de forma consistente.
- **Impacto:** Fallos invisibles al buscar o agregar canciones a la playlist.
- **Recomendación preliminar:** Corregir el parámetro del `catch` y consolidar la lógica de Spotify en un único hook.
- **Fase recomendada:** Fase 03 (Corrección Funcional y Validaciones).

### DIAG-006 — Ausencia total de pruebas automatizadas y CI/CD
- **Categoría:** Calidad / QA
- **Prioridad:** P2 | **Evidencia:** CONFIRMED
- **Archivo:** `package.json`, raíz del repositorio
- **Evidencia técnica:** No hay scripts `test`, dependencias de testing (Vitest, Jest, Playwright) ni flujos en `.github/workflows/`.
- **Comportamiento actual:** No hay regresión automatizada para flujos críticos (login, RSVP, dashboard).
- **Comportamiento esperado:** Cobertura mínima de pruebas unitarias/integración y E2E sobre flujos críticos y ejecución automática en CI.
- **Impacto:** Alto riesgo de regresiones al corregir vulnerabilidades o actualizar dependencias.
- **Recomendación preliminar:** Incorporar suite de pruebas antes de realizar refactorizaciones mayores.
- **Fase recomendada:** Fase 04 (Arquitectura, Testing y CI/CD).

### DIAG-007 — Rutas de prueba, prototipos y enlaces rotos expuestos en producción
- **Categoría:** Funcionalidad / Deuda técnica
- **Prioridad:** P2 | **Evidencia:** CONFIRMED
- **Archivo:** `src/app/misXV/ztest/page.tsx`, `src/app/invitacion-core/page.tsx`, `src/app/paquetes/{core,nova,rise}/page.tsx`, `src/app/page.tsx:59`, `src/components/components-admin/nav-user.tsx:23,34`
- **Evidencia técnica:** Páginas accesibles en producción con texto `"Bienvenido a la Página de Prueba"`, `"hola mundo"`, placeholders de 7 líneas, botón CTA con `href={""}`, y menú de usuario comentado.
- **Comportamiento actual:** Rutas sin terminar y controles inactivos forman parte del build de producción.
- **Comportamiento esperado:** Solo rutas productivas completas deben estar expuestas; los enlaces CTA deben apuntar a destinos válidos.
- **Impacto:** Mala experiencia de usuario e imagen comercial inconsistente.
- **Recomendación preliminar:** Retirar rutas de prueba/prototipo o completarlas según roadmap del negocio.
- **Fase recomendada:** Fase 03 (Corrección Funcional y Validaciones).

### DIAG-008 — Duplicidad severa en hooks de negocio y vistas administrativas
- **Categoría:** Arquitectura / Mantenibilidad
- **Prioridad:** P2 | **Evidencia:** CONFIRMED
- **Archivo:** `src/hooks/useSpotify.ts` (735 líneas), `src/hooks/useConfirmacion.ts` (643 líneas), `src/app/gestor-invitaciones/administrador/dashboard/page.tsx`, `lista-invitados/page.tsx`
- **Evidencia técnica:** Tres copias casi idénticas de lógica de confirmación y de Spotify parametrizadas solo por cliente; duplicación del fetch de invitados y tipo `Invitado` en ambas vistas admin.
- **Comportamiento actual:** Cualquier corrección debe replicarse manualmente en múltiples bloques/archivos.
- **Comportamiento esperado:** Hooks parametrizados reutilizables y capa de servicios centralizada.
- **Impacto:** Incremento de bugs (como los detectados en DIAG-004 y DIAG-005) y alto costo de mantenimiento.
- **Recomendación preliminar:** Unificar hooks mediante parámetros de configuración y extraer servicio de invitados.
- **Fase recomendada:** Fase 04 (Arquitectura y Refactorización).

### DIAG-009 — Código muerto con importaciones rotas hacia assets eliminados
- **Categoría:** Arquitectura / Código abandonado
- **Prioridad:** P2 | **Evidencia:** CONFIRMED
- **Archivo:** `src/components/components-invitations/BlockMobile.tsx:4`, `Hoteles.tsx:2`, `Invitacion.tsx:1,3,4`
- **Evidencia técnica:** Importan archivos bajo `@/assets/images/DanielaMedelXV/...`, carpeta eliminada en el commit `c88c916`.
- **Comportamiento actual:** No fallan en `tsc --noEmit` por la declaración wildcard de imágenes de Next.js, pero provocarían error de compilación si algún componente los importa.
- **Comportamiento esperado:** Eliminar componentes huérfanos o restaurar referencias válidas.
- **Impacto:** Riesgo de fallos inesperados y confusión al navegar el código.
- **Recomendación preliminar:** Auditar y depurar componentes no referenciados.
- **Fase recomendada:** Fase 04 (Arquitectura y Refactorización).

### DIAG-010 — Validación de fecha límite de confirmación solo en cliente
- **Categoría:** Validación / Seguridad
- **Prioridad:** P2 | **Evidencia:** CONFIRMED
- **Archivo:** `src/hooks/useFechaConfirmacion.ts` (líneas 1–46)
- **Evidencia técnica:** Evalúa `Date.now() <= new Date(FECHA_LIMITE).getTime()` en el navegador del invitado (y `useFechaConfirmacion` tiene fecha fija `"2025-08-19T00:00:00"`).
- **Comportamiento actual:** Depende del reloj del dispositivo del usuario.
- **Comportamiento esperado:** El backend debe validar la fecha límite de forma autoritativa y el frontend reflejar ese estado.
- **Impacto:** Posible confirmación fuera de plazo si el backend no impone la restricción.
- **Recomendación preliminar:** Verificar validación en backend durante la fase funcional/seguridad.
- **Fase recomendada:** Fase 03 (Corrección Funcional y Validaciones).

### DIAG-011 — Parseo inseguro de `localStorage` y falta de validación de entorno/API
- **Categoría:** Robustez / Validaciones
- **Prioridad:** P2 | **Evidencia:** POTENTIAL
- **Archivo:** `src/hooks/useProvider.ts:11`, `dashboard/page.tsx:39`, `lista-invitados/page.tsx:38`, `src/lib/api.ts:6`
- **Evidencia técnica:** `JSON.parse(saved)` sin `try/catch`; `NEXT_PUBLIC_BACKEND_URL` puede ser `undefined` silenciosamente; lectura directa de `res.data.data.guestList` sin validación de estructura.
- **Comportamiento actual:** Datos corruptos en `localStorage` o respuestas inesperadas del backend pueden lanzar excepciones no controladas en runtime.
- **Comportamiento esperado:** Validación defensiva (p. ej. con Zod) y manejo seguro de fallos de parseo o configuración faltante.
- **Impacto:** Pantallas en blanco o caídas en el panel administrativo.
- **Recomendación preliminar:** Encapsular lectura de `localStorage` y validar respuestas de API.
- **Fase recomendada:** Fase 03 (Corrección Funcional y Validaciones).

### DIAG-012 — Configuraciones deprecadas y desfase menor de versiones Next/ESLint
- **Categoría:** Configuración / Mantenibilidad
- **Prioridad:** P3 | **Evidencia:** CONFIRMED
- **Archivo:** `next.config.ts:5`, `package.json:9,48`
- **Evidencia técnica:** `images.domains` está deprecado en Next.js 15; `next lint` muestra aviso de deprecación para Next.js 16; `eslint-config-next` (`15.2.4`) está desfasado frente a `next` (`15.5.5`).
- **Comportamiento actual:** Advertencias durante lint y uso de APIs próximas a retirarse.
- **Comportamiento esperado:** Uso de `images.remotePatterns`, CLI de ESLint y versiones alineadas.
- **Impacto:** Fricción al actualizar a Next.js 16.
- **Recomendación preliminar:** Actualizar configuración al planificar el upgrade de framework.
- **Fase recomendada:** Fase 04 (Arquitectura y Mantenibilidad).

### DIAG-013 — Restos de copy-paste entre invitaciones de clientes y typos en atributos
- **Categoría:** Deuda técnica / Calidad
- **Prioridad:** P3 | **Evidencia:** CONFIRMED
- **Archivo:** `src/app/misXV/aimee-sabbagh/confirmacion/[code]/page.tsx:14,19`, `src/app/misXV/aimee-sabbagh/[code]/page.tsx:62-63`, `src/app/misXV/darinka-raquel/page.tsx:59-60`
- **Evidencia técnica:** Función llamada `PamelaConfirmacion`, hook `useConfirmacionAsistenciaPamela`, clase `invitacion-pamela-castillo`, atributo `data-aos="fade-dowm"` (en lugar de `fade-down`), y carpeta `PamelaCastillo` aún en `src/assets/`.
- **Comportamiento actual:** Animaciones AOS mal escritas (`fade-dowm`) y nomenclatura cruzada entre clientes.
- **Comportamiento esperado:** Nombres limpios y atributos AOS válidos.
- **Impacto:** Animaciones de entrada que no se disparan como se espera y confusión al mantener rutas.
- **Recomendación preliminar:** Limpiar nomenclatura y corregir atributos AOS.
- **Fase recomendada:** Fase 04 (Arquitectura y Refactorización).

### DIAG-014 — Acoplamiento de build a red externa (`fonts.googleapis.com`) y dependencia de `next-env.d.ts`
- **Categoría:** Build / Entornos
- **Prioridad:** P3 | **Evidencia:** CONFIRMED
- **Archivo:** `src/assets/fonts/fonts.ts`, `tsconfig.json:25`
- **Evidencia técnica:** `npm run build` falla con `ENOTFOUND fonts.googleapis.com` en entornos sin salida a internet; `npx tsc --noEmit` falla en un checkout limpio si no se ha ejecutado `next build` o `next typegen` previamente para generar `next-env.d.ts`.
- **Comportamiento actual:** El entorno aislado/offline bloquea tanto el build como el typecheck inicial.
- **Comportamiento esperado:** Flujo documentado (`next typegen` antes de `tsc`) y consideración de fuentes locales si se requieren builds offline.
- **Impacto:** Bloqueo en pipelines CI restringidos o entornos sandbox.
- **Recomendación preliminar:** Documentar paso de preparación de tipos en scripts/CI.
- **Fase recomendada:** Fase 04 (Arquitectura y CI/CD).

### DIAG-015 — Falta de documentación técnica, plantilla `.env.example` y cambio pendiente en lockfile
- **Categoría:** Documentación / Repositorio
- **Prioridad:** P4 | **Evidencia:** CONFIRMED
- **Archivo:** `README.md`, `package-lock.json`
- **Evidencia técnica:** `README.md` es la plantilla default de `create-next-app`; no existe `.env.example` para las 8 variables `NEXT_PUBLIC_*` requeridas; `package-lock.json` tiene 36 líneas eliminadas sin commitear.
- **Comportamiento actual:** Difícil onboarding y riesgo de olvidar variables de entorno al desplegar.
- **Comportamiento esperado:** `README.md` técnico, `.env.example` actualizado y working tree limpio.
- **Impacto:** Tiempo de arranque elevado para nuevos desarrolladores o despliegues.
- **Recomendación preliminar:** Crear `.env.example` y actualizar `README.md` tras estabilizar dependencias.
- **Fase recomendada:** Fase 04 (Documentación y Cierre).

---

## 14. Resumen consolidado de hallazgos

| ID | Categoría | Hallazgo | Prioridad | Evidencia | Fase recomendada |
|---|---|---|---|---|---|
| DIAG-001 | Seguridad / Dependencias | Vulnerabilidades críticas y altas en dependencias de producción | P0 | CONFIRMED | Fase 02 |
| DIAG-002 | Seguridad / Secretos | Token de acceso a API expuesto en bundle del cliente (`NEXT_PUBLIC_TOKEN_ACCESS_API`) | P0 | CONFIRMED | Fase 02 |
| DIAG-003 | Seguridad / Autenticación | Bypass en middleware para `lista-invitados` y logout incompleto | P1 | CONFIRMED | Fase 02 |
| DIAG-004 | Funcionalidad / Errores | Actualización optimista irreversible en confirmación de asistencia | P1 | CONFIRMED | Fase 03 |
| DIAG-005 | Funcionalidad / Errores | Bloques `catch` defectuosos silencian errores HTTP en `useSpotify` | P1 | CONFIRMED | Fase 03 |
| DIAG-006 | Calidad / QA | Ausencia total de pruebas automatizadas y CI/CD | P2 | CONFIRMED | Fase 04 |
| DIAG-007 | Funcionalidad / Deuda | Rutas de prueba/prototipo y enlaces rotos expuestos en producción | P2 | CONFIRMED | Fase 03 |
| DIAG-008 | Arquitectura / Mantenibilidad | Duplicidad severa en hooks (`useSpotify`, `useConfirmacion`) y vistas admin | P2 | CONFIRMED | Fase 04 |
| DIAG-009 | Arquitectura / Código muerto | Componentes huérfanos con importaciones rotas a `DanielaMedelXV` | P2 | CONFIRMED | Fase 04 |
| DIAG-010 | Validación / Seguridad | Validación de fecha límite de confirmación solo en cliente | P2 | CONFIRMED | Fase 03 |
| DIAG-011 | Robustez / Validaciones | Parseo inseguro de `localStorage` y falta de validación de entorno/API | P2 | POTENTIAL | Fase 03 |
| DIAG-012 | Configuración | Configuraciones deprecadas (`images.domains`, `next lint`) y desfase menor | P3 | CONFIRMED | Fase 04 |
| DIAG-013 | Deuda técnica | Restos de copy-paste entre clientes y typos en atributos (`fade-dowm`) | P3 | CONFIRMED | Fase 04 |
| DIAG-014 | Build / Entornos | Build acoplado a `fonts.googleapis.com` y `tsc` dependiente de `next-env.d.ts` | P3 | CONFIRMED | Fase 04 |
| DIAG-015 | Documentación / Repo | Falta de README técnico, `.env.example` y cambio pendiente en lockfile | P4 | CONFIRMED | Fase 04 |

**Totales:** 15 hallazgos — **P0:** 2 | **P1:** 3 | **P2:** 6 | **P3:** 3 | **P4:** 1 (14 `CONFIRMED`, 1 `POTENTIAL`).

---

## 15. Limitaciones y comprobaciones pendientes

- **Backend externo:** El repositorio del backend no forma parte de este workspace; no se pudo verificar la validación server-side de tokens, fechas límite, límites de pases ni CORS.
- **Pruebas funcionales en ejecución:** Al no existir variables de entorno (`.env`) ni pruebas automatizadas configuradas, el flujo real de login, dashboard, confirmación RSVP y Spotify queda pendiente de verificación en entorno de pruebas controlado.
- **Ramas remotas:** Existen múltiples ramas remotas (`Dev`, `admin`, `premium`, clientes); esta auditoría se limitó estrictamente a la rama `audit`.

---

## 16. Recomendaciones preliminares

1. **No ejecutar actualizaciones masivas automáticas (`npm audit fix --force`):** Planificar la actualización de `next`, `axios`, `js-cookie` y `zod` validando cambios incompatibles.
2. **Eliminar secretos del cliente:** Migrar las llamadas que requieren `NEXT_PUBLIC_TOKEN_ACCESS_API` a Route Handlers del lado servidor.
3. **Cerrar brechas de autorización:** Corregir `src/middleware.ts` para proteger toda la ruta `/gestor-invitaciones/administrador/*` y completar `logout()`.
4. **Corregir bugs funcionales confirmados** en `useConfirmacion` y `useSpotify` antes de consolidar la arquitectura.

---

## 17. Propuesta de orden para las siguientes fases

1. **Fase 02 — Auditoría de Seguridad y Remediación de Dependencias:** Resolver `DIAG-001`, `DIAG-002` y `DIAG-003` (secretos, middleware/autenticación y actualización segura de paquetes vulnerables).
2. **Fase 03 — Corrección Funcional, Validaciones y Manejo de Errores:** Resolver `DIAG-004`, `DIAG-005`, `DIAG-007`, `DIAG-010` y `DIAG-011`.
3. **Fase 04 — Refactorización Arquitectónica, Testing, CI/CD y Documentación:** Resolver `DIAG-006`, `DIAG-008`, `DIAG-009`, `DIAG-012`, `DIAG-013`, `DIAG-014` y `DIAG-015`.
