# FASE 04.2.1 — Revisión Integral de la Landing Page (`/`)

**Fecha:** 2026-12-02  
**Rama:** `audit` (`origin/audit`, commit `cf257c7`)  
**Modalidad:** Diagnóstico, auditoría y planificación (sin cambios a código productivo).

---

## 1. Resumen ejecutivo

La página principal `/` presenta una base funcional estable en Chromium tras Fase 04.2 (cero enlaces vacíos `href=""` o `href="#"`, cero errores JS/red en `/` y 28/28 snapshots visuales intactos). Sin embargo, la revisión integral revela brechas importantes de **definición comercial** (`"Ver Invitación"` apunta al bloque de contacto; Facebook/Instagram son destinos provisionales), **arquitectura** (`src/app/page.tsx` usa `'use client'` innecesariamente en 502 líneas), **accesibilidad** (`<html lang="en">`, salto `H2 -> H4`, `focus:outline-none`, `BentoCard` oculto sin `focus-within`), **responsive/ultrawide** (footer comprimido a `120px` en `320px`, `h1` empuja CTA fuera de pantalla en `320×568`, ausencia de `max-w-*` en `2560px`/`3440px`), **rendimiento** (`headerImage` LCP sin `priority`, `CLS: 0.0998`, `1130.7 KB` en fuentes) y **SEO** (sin OpenGraph, canonical, `robots.txt` ni `sitemap.xml`).

---

## 2. Alcance

- **Incluido:** `/`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/components-landing-page/*`, `src/components/magicui/bento-grid.tsx`, `src/components/ui/badge-rabe.tsx`, `src/components/ui/button.tsx`, recursos multimedia en `/`, responsive (`320×568` a `3440×1440`), accesibilidad, animaciones, rendimiento preliminar, SEO preliminar e investigación Chromium/Firefox/WebKit.
- **Excluido:** Backend externo, Lote S3, invitaciones históricas (`/misXV/*`), RSVP/Spotify, modificación de código productivo, actualizaciones de dependencias o snapshots.

---

## 3. Skills utilizadas

- **`impeccable`** (`C:\Users\victo\.gemini\config\skills\impeccable\SKILL.md`): Aplicada en modo diagnóstico (`audit.md`, `critique.md`). *Nota:* El binario CLI `impeccable.cmd` no pudo descargar su motor `0.1.27` en el entorno sin red; siguiendo la regla de respaldo de la skill, se realizó la inspección directa de código, estilos y capturas renderizadas.
- **`webapp-testing`** (`C:\Users\victo\.gemini\config\skills\webapp-testing\SKILL.md`): Utilizada para ejecutar Playwright sobre build de producción local (`next start -p 3105`) con espera de `networkidle`, capturas diagnósticas y extracción de métricas DOM/rendimiento/SEO.
- **`emil-design-eng`** (`C:\Users\victo\.agents\skills\emil-design-eng\SKILL.md`): Aplicada para auditar estados interactivos (`hover`, `active`, `focus`), transiciones, curvas de easing y menú móvil.

---

## 4. Estado inicial

- **Rama y commit:** `audit...origin/audit` (`cf257c7`).
- **Runtime:** `Node.js v24.18.0`, `npm 11.16.0` (`npm run check:runtime` -> `exit 0`).
- **Baselines visuales:** 56 PNGs inventariados (`28` en `tests/e2e/baseline-screenshots/` y `28` en `tests/e2e/visual-baseline.spec.ts-snapshots/`), hashes SHA-256 respaldados en `scratch/visual-hashes-04-2-1.json`.
- **Respaldos y evidencias:** Capturas y reporte JSON guardados en directorio independiente (`scratch/diag-04-2-1/`).

---

## 5. Revisión de Fase 04.2

### B.1. CTA de WhatsApp
- **Número y fuente:** `5219613744444`, derivado directamente del teléfono visible en `src/app/page.tsx:28` (`+52 1 961 374 4444`).
- **Formato y codificación:** `https://wa.me/5219613744444?text=...` con codificación URI válida.
- **Diferencias entre mensajes:**
  - Hero `"Pedir información"` (`page.tsx:59`): `"Hola, quisiera pedir información sobre las invitaciones virtuales"`.
  - CTA final `"Diseñar mi invitación"` (`page.tsx:440`): `"Hola, quiero diseñar mi invitación virtual"`.
  - Footer icono WhatsApp (`page.tsx:483`): sin parámetro `?text=` (`https://wa.me/5219613744444`).
- **Atributos:** Los tres usan `target="_blank"` y `rel="noopener noreferrer"`. *Nota:* No se realizaron envíos reales ni se declara verificada la cuenta activa de WhatsApp en servidor externo.

### B.2. Botones `"Ver Invitación"` (Core, Rise, Nova)
- **Contradicción:** El texto visible promete ver una demostración de invitación (`"Ver Invitación"`), pero los tres enlazan a `#CTO-Section-landing-page` (`page.tsx:245,331,409`).
- **Estado de rutas existentes:** `/paquetes/core`, `/paquetes/rise`, `/paquetes/nova` devuelven únicamente `<div>Core|Rise|Nova</div>`, e `/invitacion-core` muestra contenido demo (`"Nuestro Bautizo"`, `"Leslie Alexander & Marvin McKinney"`, `"hola mundo"`). No sirven como demostraciones comerciales reales.
- **Alternativas:**
  1. Mantener el texto `"Ver Invitación"` y desarrollar demos reales por paquete en una fase posterior.
  2. Cambiar el texto a una acción comercial honesta (ej. `"Cotizar Core"` / `"Solicitar paquete"`) apuntando a WhatsApp con el nombre del paquete prellenado.
  3. Reemplazar el enlace por un modal/vista previa ligera cuando el propietario apruebe demos visuales.

### B.3. Facebook e Instagram
- Ambos iconos en el footer (`page.tsx:476-480`) enlazan provisionalmente a `#CTO-Section-landing-page` con `aria-label="Facebook"` y `"Instagram"`.
- **Impacto:** Rompe expectativa del usuario (espera abrir un perfil social externo y se desplaza arriba en la misma página), reduce usabilidad y afecta confianza comercial.
- **Búsqueda en repositorio:** Búsqueda exhaustiva de `facebook.com` / `instagram.com` devolvió `0` coincidencias. Requisito pendiente del propietario.

### B.4. Tarjetas `"Conocer mas"` (`bento-beneficios.tsx`)
- Las 4 tarjetas enlazan a `#paquetes-landing-page`. Cumplen parcialmente la navegación hacia la oferta comercial, aunque las 4 repiten el mismo texto (`"Conocer mas"`, sin tilde) y mismo destino, generando redundancia; en desktop además permanecen ocultas (`opacity-0`) hasta hacer hover.

### B.5. Estado real de `FUNC-002`
- Aunque no quedan `href=""` ni `href="#"` en `/`, **`FUNC-002` no puede considerarse cerrado semánticamente** en `/` hasta resolver `"Ver Invitación"` y Facebook/Instagram, además de los 2 `href="#"` pendientes en `login/page.tsx` (Fase 04.3).

---

## 6. Estado de enlaces y CTA

| Elemento | Destino actual | Clasificación |
|---|---|---|
| Nav: Paquetes / Beneficios / Proceso | `#paquetes-landing-page`, `#beneficios-landing-page`, `#proceso-landing-page` | **Correcto** |
| Hero: `"Pedir información"` | `https://wa.me/5219613744444?text=...` | **Correcto** |
| CTO final: `"Diseñar mi invitación"` | `https://wa.me/5219613744444?text=...` | **Correcto** |
| Footer: WhatsApp | `https://wa.me/5219613744444` | **Correcto** |
| Beneficios: 4× `"Conocer mas"` | `#paquetes-landing-page` | **Parcialmente resuelto** |
| Paquetes: 3× `"Ver Invitación"` | `#CTO-Section-landing-page` | **Pendiente de definición comercial** |
| Footer: Facebook e Instagram | `#CTO-Section-landing-page` | **Destino provisional** |

---

## 7. Inventario de componentes

| Archivo | Responsabilidad | Consumidores | Líneas | Dependencias | Problema observado |
|---|---|---|---|---|---|
| `src/app/layout.tsx` | HTML raíz, fuente `inter`, metadata base | Toda la app | 21 | `next`, `@/assets/fonts/fonts`, `globals.css` | `lang="en"`, metadata sin OG/canonical |
| `src/app/page.tsx` | Página comercial `/` completa | Ruta `/` | 502 | `Header`, `BentoBeneficios`, `BadgeRabe`, `Separator`, `lucide-react`, 6 PNGs, 3 SVGs | `'use client'` innecesario; JSX repetido; `h4` salta `h3` |
| `src/components/components-landing-page/header.tsx` | Navbar y menú móvil | `page.tsx` | 123 | `next/image`, `next/link`, `rabe-logo.png` | `focus:outline-none`, `role="menubar"`, falta `aria-controls` |
| `src/components/components-landing-page/bento-beneficios.tsx` | Datos y grilla de 4 beneficios | `page.tsx` | 87 | `BentoGrid`, `BentoCard`, `next/image`, 4 PNGs | Texto `"Conocer mas"` sin tilde; 4 links redundantes |
| `src/components/magicui/bento-grid.tsx` | Layout Bento reutilizable | `bento-beneficios.tsx` | 108 | `Button`, `ArrowRightIcon`, `cn` | Botón desktop `opacity-0` sin `group-focus-within` |
| `src/components/ui/badge-rabe.tsx` | Badge de sección | `page.tsx` y otros | 46 | `@radix-ui/react-slot`, `cva`, `cn` | Ninguno crítico |
| `src/components/ui/button.tsx` | Botón base UI | `bento-grid.tsx` y app | 59 | `@radix-ui/react-slot`, `cva`, `cn` | Sin estado `:active` táctil (`scale`) |

---

## 8. Arquitectura actual

```text
RootLayout (Server, lang="en")
 └── Home (src/app/page.tsx - 'use client', 502 líneas, 0 hooks/estados)
      ├── section.contact-information (inline JSX)
      ├── section.header-landing-page
      │    ├── Header (src/components/components-landing-page/header.tsx - 'use client')
      │    └── Hero + CTA WhatsApp + headerImage
      ├── section#beneficios-landing-page
      │    └── BentoBeneficios -> BentoGrid / BentoCard + 4 PNGs
      ├── section#proceso-landing-page (4 pasos inline JSX + processImage)
      ├── section#paquetes-landing-page (Core/Rise/Nova inline JSX + 3 PNGs)
      ├── section#CTO-Section-landing-page (CTA WhatsApp)
      └── footer.footer-landing-page (Logo, 3 SVGs sociales, Separator, Copyright)
```

**Evaluación de `src/app/page.tsx`:** El archivo tiene 502 líneas no por lógica compleja (tiene 0 estados, 0 efectos y 0 hooks), sino por mantener `'use client'` heredado, repetir 3 veces el bloque completo de especificaciones de paquete y hardcodear todos los textos/características comerciales en JSX. Separar datos comerciales y subsecciones sí aporta valor concreto: permite devolver `page.tsx` a **Server Component** (reduciendo JS en cliente y habilitando `export const metadata`), elimina duplicación de listas de paquetes y facilita pruebas unitarias aisladas.

---

## 9. Problemas de calidad de código

1. Directiva `'use client'` innecesaria en `src/app/page.tsx:1`.
2. Desajuste tipográfico en `src/app/globals.css:17` (`--font-sans: var(--font-geist-sans)` cuando `layout.tsx` usa `inter`).
3. Duplicación estructural de las 3 tarjetas de paquetes y sus viñetas circulares (`div.contenido`) en `page.tsx:187-425`.
4. Erratas de texto en español (`"Télefono"`, `"Mexico"`, `"2 mes"`, `"3 mes"`, `"Conocer mas"`, `"Papas"`, `"Envio"`, `"Fecha limite"`, `"Invitacion Virtual"`).

---

## 10. Arquitectura propuesta

- **Árbol propuesto:**
  - `src/app/page.tsx` (**Server Component**, exporta `metadata` específico de `/`, ensambla secciones).
  - `src/data/landing.ts` (datos tipados de contacto, pasos, paquetes Core/Rise/Nova, beneficios, enlaces sociales/WhatsApp).
  - `src/components/components-landing-page/`: conservar `header.tsx` (`'use client'`), `bento-beneficios.tsx` (Server Component), y extraer `hero-section.tsx`, `process-section.tsx`, `packages-section.tsx`, `cta-section.tsx`, `footer-landing.tsx` (todos Server Components).
- **Dependencias y orden:** Confirmar primero destinos comerciales (`04.2.2`), luego ejecutar refactor estructural (`Fase 05`) antes de tocar estilos/responsive (`Fase 06`). Riesgo de regresión: bajo si se mantiene el DOM/clases equivalentes en Fase 05 y se validan `LandingPage.test.tsx` + `28` visuales.

---

## 11. Auditoría UI/UX (`impeccable`)

| Sección | Problema visual | Evidencia | Impacto | Propuesta | Prioridad |
|---|---|---|---|---|---|
| Top bar + Hero (`320px`) | `h1 text-[64px]` ocupa 6 líneas y empuja CTA e imagen hero fuera del primer pantallazo | `chromium-320x568.png` | Pérdida de conversión inicial en móvil estrecho | Escala fluida `text-4xl sm:text-5xl lg:text-[64px]` *(defecto objetivo)* | **P1** |
| Beneficios / Paquetes (`3440px`) | Sin `max-w-*`, `BentoGrid` se estira >3100px y paquetes se separan en exceso | `chromium-3440x1440.png` | Pérdida de jerarquía y líneas demasiado anchas | Contenedor `max-w-7xl mx-auto` en secciones *(defecto objetivo)* | **P1** |
| Footer (`320px`–`430px`) | `px-[134px]` comprime el bloque de marca a `120px` (`320px`) / `122px` (`390px`) | `diag-report` (`footerBrandW`) | Lectura estrecha e incómoda en móvil | `px-6 md:px-16 lg:px-[134px]` *(defecto objetivo)* | **P1** |
| Paquetes (`#paquetes-landing-page`) | `"Ver Invitación"` no lleva a una demo; Core/Rise/Nova no muestran precio ni indicador visual de destacado | `page.tsx:187-425` | Fricción en comparación comercial | Alinear CTA y diferenciación visual *(recomendación UX)* | **P1** |
| Tipografía global (`/`) | `tracking-[-0.07em]` / `[-0.08em]` en `text-xs` (12px) comprime letras en párrafos | `chromium-1440x900.png` | Fatiga de lectura en descripciones | Reservar tracking negativo para titulares `h1/h2` *(recomendación subjetiva)* | **P2** |
| Header | Barra `relative` desaparece al hacer scroll | `header.tsx:27` | Usuario debe subir manualmente para navegar | Evaluar `sticky top-0` *(recomendación UX)* | **P2** |

---

## 12. Interacciones (`emil-design-eng`)

| Before | After | Why |
|---|---|---|
| Enlaces CTA en `page.tsx` sin estado `:active` (`scale`) | Añadir `active:scale-[0.97] transition-transform duration-150 ease-out` | Los botones y CTAs deben confirmar físicamente la pulsación |
| `ArrowUpRight` usa `group-hover:animate-pulse` infinito | Desplazamiento sutil `group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150` | `animate-pulse` continuo distrae; un micro-desplazamiento refuerza la dirección del enlace externo |
| `BentoCard` CTA desktop en `opacity-0 translate-y-10` solo con `group-hover` | Añadir `group-focus-within:translate-y-0 group-focus-within:opacity-100` o mantenerlo visible | Evita que el foco por teclado caiga en un botón invisible |
| `header.tsx` usa `transition-[opacity,visibility] duration-300` sin easing custom | Usar `duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]` y devolver foco al trigger al cerrar con `Escape` | Respuesta más ágil (<300ms) y cierre accesible predecible |
| Iconos sociales `24×24px` sin feedback hover/active | Área táctil `min-w-11 min-h-11` (`44×44px`) con `hover:opacity-80 active:scale-95` | Mejora ergonomía móvil y feedback de interacción |

---

## 13. Responsive

Comprobado en Chromium en las 10 resoluciones (`overflowX: false` en todas):
- **Móvil (`320×568`, `390×844`, `430×932`):** Sin scroll horizontal, pero `footerBrandW` queda comprimido (`120px`, `122px`, `162px`) por `px-[134px]`, `h1 text-[64px]` desplaza el CTA hero fuera de `320×568`, y `processImage` declara `w-[400px]` fijo.
- **Tablet y Laptop (`768×1024`, `844×390`, `1366×768`, `1440×900`):** Distribución equilibrada (`footerBrandW: 281px`), `heroH: 1025px`.
- **Escritorio grande y Ultrawide (`1920×1080`, `2560×1080`, `3440×1440`):** Al carecer de `max-w-*` en las secciones de contenido, `BentoGrid` se extiende a >3100px en `3440×1440` mientras el `Header` está acotado a `2xl:max-w-[96rem]` (`1536px`), rompiendo la alineación vertical entre navbar y cuerpo.

---

## 14. Accesibilidad (referencia WCAG 2.2 AA)

*(Nota: Un escaneo automatizado no acredita conformidad WCAG completa; se combina inspección de DOM, teclado y código.)*
- **Idioma (`WCAG 3.1.1 A`):** `<html lang="en">` en `layout.tsx:12` cuando el contenido está en español.
- **Jerarquía de encabezados:** `H1` -> `H2` -> `H3` en Beneficios y Proceso, pero `#paquetes-landing-page` salta de `H2` a `H4` (`Invitación Core`, `Rise`, `Nova`).
- **Foco visible (`WCAG 2.4.7 AA`):** Los 3 enlaces de `header.tsx` tienen `focus:outline-none` sin `focus-visible:ring-*`. En `BentoCard`, el botón desktop tiene `opacity-0` sin `group-focus-within`.
- **Semántica ARIA:** `header.tsx` usa `role="menubar"` y `role="menuitem"` para navegación estándar sin soporte de flechas, y omite `aria-controls` en el botón móvil y retorno de foco al cerrar con `Escape`.
- **Objetivos táctiles:** `4` enlaces `"Conocer mas"` (`139×32px`) y `3` enlaces sociales (`24×24px`) están por debajo de `44×44px` (cumplen el mínimo de `24px` con espaciado de WCAG 2.5.8).
- **Textos alternativos:** `alt="Foto"` (`headerImage`) y `alt="Beneficio 1..4"` son genéricos; `alt="Rabe Innovation"` en `processImage` no describe el flujo mostrado.

---

## 15. Animaciones

| Elemento | Disparador | Propiedades | Duración / Easing / Delay | Dependencia | Propósito | Móvil / Reduced motion |
|---|---|---|---|---|---|---|
| Menú móvil (`header.tsx:80`) | Clic botón / `Escape` | `opacity`, `visibility` | `300ms` / default / `0ms` | Tailwind CSS | Mostrar/ocultar menú | Sin `motion-reduce:` |
| Barras hamburguesa (`header.tsx:64-72`) | `isToggleOpen` | `transform`, `width` | `300ms` / default / `0ms` | Tailwind CSS | Morphing a `X` | Anima `width` (layout) en lugar de solo `transform` |
| Icono `ArrowUpRight` (`page.tsx`) | `:hover` (`group-hover`) | `opacity` (`animate-pulse`) | `2s` infinito / `ease-in-out` | Tailwind CSS | Énfasis en CTA | Sin `motion-reduce:animate-none` |
| Imagen `BentoCard` (`bento-beneficios.tsx`) | `:hover` (`group-hover`) | `transform` (`scale`) | `300ms` / `ease-out` | Tailwind CSS | Zoom decorativo | Innecesario en táctil; sin `motion-reduce:` |
| CTA `BentoCard` (`bento-grid.tsx:88`) | `:hover` (`group-hover`) | `transform`, `opacity` | `300ms` / default | Tailwind CSS | Revelar CTA en desktop | Solo visible en móvil (`lg:hidden`); oculto a teclado |

Ninguna animación de `/` usa AOS ni Embla (esas dependencias solo se usan en invitaciones históricas).

---

## 16. Rendimiento preliminar

Medición reproducible en laboratorio local (`next start -p 3105`, Chromium `1440×900`, `networkidle`; **no representa CrUX/CWV de usuarios reales**):
- **Nodos DOM:** `374` | **Requests:** `70` (`11` JS).
- **Transferencia:** JS `556.3 KB`, CSS `175.9 KB`, Imágenes `530.5 KB`, Fuentes `1130.7 KB`.
- **Tiempos locales:** `TTFB: 5ms`, `DCL: 51ms`, `Load: 88ms`, `FCP: 152ms`, `LCP: 172ms`, `CLS: 0.0998`.
- **Observaciones:** `headerImage` (LCP) carga con `loading="lazy"` y `fetchPriority="auto"` por falta de `priority`; varias imágenes PNG tienen resolución fuente muy superior al render (`image-proceso-1.png` `2123×1208`, `image-beneficios-3.png` `1993×1566`, `paquete1/2/3` `1920×1440`); el peso de fuentes (`1130.7 KB`) requiere auditoría en `src/assets/fonts/fonts.ts`.

---

## 17. SEO preliminar

- `title`: `"Invitacion Virtual"` (sin tilde, genérico).
- `description`: `"Esta es una invitacion virtual para eventos especiales"`.
- `canonical`: `null` | `OpenGraph`: `0` etiquetas | `robots` meta: `null` | `JSON-LD`: `0`.
- Ausencia de `robots.txt` / `sitemap.xml` en `public/` o `src/app/`.
- **Controles preservados:** Las cabeceras `X-Robots-Tag: noindex, nofollow, noarchive` en `/gestor-invitaciones/*`, `/misXV/aimee-sabbagh/*` y `/misXV/ztest/*` permanecen intactas en `next.config.ts`.

---

## 18. Compatibilidad multinavegador

- **Chromium:** `50/50` PASS (incluye `landing-functional.spec.ts` y `28/28` baselines visuales).
- **Firefox:** `landing-functional.spec.ts` y `landing-and-invitations.spec.ts` PASS; `responsive-matrix.spec.ts` falla por timeout (`30000ms`) en `run-e2e-clean.mjs`.
- **WebKit:** `landing-functional.spec.ts`, `landing-and-invitations.spec.ts` y `diag-landing.mjs` (`390×844` y `1440×900`, `0` errores JS, `overflowX: false`) PASS; `3` fallos en rutas ajenas/específicas (`admin.spec.ts`, `headers-csp-privacy.spec.ts`, `visual-interactions.spec.ts`). *Nota:* WebKit de escritorio no equivale a Safari físico en iPhone.

---

## 19. Estado de Firefox

- **Nota de alcance local:** Por indicación explícita del propietario (*"No pruebes firefox por que no lo tengo"*), se detuvo y excluyó la re-ejecución completa de Firefox en esta sesión.
- **Análisis de evidencia previa (Fase 04.2, `21/22` PASS):** El único fallo previo en `responsive-matrix.spec.ts:23` (`Test timeout of 30000ms exceeded` en `page.setViewportSize`) se debe a que la prueba ejecuta secuencialmente `4` rutas × `8` viewports (`32` cambios de viewport + `evaluate`) dentro de un único `test(...)` de `30000ms` bajo `4` workers paralelos; corresponde a **infraestructura/estructura de la prueba**, no a un defecto funcional de `/`.

---

## 20. Estado de WebKit

En la ejecución actual (`npm run test:e2e:webkit`), WebKit obtuvo **20/22 PASS** (`2` fallos externos a `/` / conocidos de motor):
1. `tests/e2e/visual-interactions.spec.ts:4`: Aviso de consola WebKit por `Content-Security-Policy-Report-Only` sin directiva `report-to` (`WEBKIT-001` conocido; no se elimina la cabecera de seguridad).
2. `tests/e2e/admin.spec.ts:18`: Falla en el flujo del panel administrativo (`/gestor-invitaciones/administrador/*` en WebKit), fuera del alcance de `/`.
- `landing-functional.spec.ts` y `landing-and-invitations.spec.ts` **pasaron** en WebKit.

---

## 21. Hallazgos confirmados y 22. Recomendaciones

Consolidados con IDs únicos (`LAND-COM-01..03`, `LAND-A11Y-04..08`, `LAND-RESP-01..04`, `LAND-ARCH-01`, `LAND-QUAL-01`, `LAND-COPY-01`, `LAND-UI-04`, `LAND-MOT-01`, `LAND-PERF-01`, `LAND-SEO-01`, `LAND-QA-01`) en [`04-06-roadmap-optimizado-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-06-roadmap-optimizado-landing-page.md).

---

## 23. Decisiones comerciales pendientes

1. Definición de `"Ver Invitación"` (Core/Rise/Nova) y destino/futuro de `/paquetes/*` e `/invitacion-core`.
2. URLs oficiales de Facebook e Instagram.
3. Dominio oficial de producción para SEO/OpenGraph/canonical.
4. Confirmación de posponer temporalmente Fase 04.3 (Admin).

---

## 24. Resultados de pruebas

| Verificación | Resultado | Detalle |
|---|---|---|
| `npm run check:runtime` | **PASS** (`exit 0`) | `Node.js v24.18.0 \| npm 11.16.0` |
| `npm run typecheck` | **PASS** (`exit 0`) | `0` errores TypeScript |
| `npm run lint` | **PASS** (`exit 0`) | `0` errores, `1` warning preexistente en `datatable.tsx:55` |
| `npm run test:coverage` (Vitest) | **PASS** (`exit 0`) | **23 archivos, 147 pruebas passed**; cobertura histórica `82.76%` Stmts, `69.06%` Branches, `85.16%` Funcs, `84.12%` Lines *(no incluye `src/app/page.tsx` en el universo histórico)* |
| `npm run test:e2e:clean` (Chromium) | **PASS** (`exit 0`) | **50 passed (50)** (`22` funcionales + `28` visuales) |
| `npm run test:e2e:webkit` (WebKit) | **PARCIAL** (`exit 1`) | **20 passed, 2 failed** (`admin.spec.ts:18`, `visual-interactions.spec.ts:4`; `landing-functional.spec.ts` **PASS**) |
| `npm run test:e2e:firefox` | **EXCLUIDO** | Omitido por indicación del propietario (Firefox no instalado localmente) |
| Hashes de snapshots (`56` PNGs) | **PASS** (`0/56` diffs) | `SNAPSHOT_HASH_DIFFS:0/56` |

---

## 25. Evidencias visuales

Capturas diagnósticas independientes generadas en `C:/Users/victo/.gemini/antigravity/brain/11c0116c-59d0-44f7-9a12-5b93044c7f44/scratch/diag-04-2-1/`:
- Chromium: `chromium-{320x568,390x844,430x932,768x1024,844x390,1366x768,1440x900,1920x1080,2560x1080,3440x1440}.png`
- WebKit: `webkit-{390x844,1440x900}.png`
- Baselines aprobadas (`56` PNGs en `tests/e2e/`): intactas.

---

## 26. Limitaciones

- CLI de `impeccable` sin descarga de motor por falta de red en sandbox.
- `npm audit` en sandbox sin red no completa consulta al registro remoto (última verificación previa en Fase 04.2: `0` vulnerabilidades).
- Mediciones de rendimiento tomadas en servidor local (`localhost`), no equivalentes a Core Web Vitals reales en producción.
- WebKit en Windows no sustituye pruebas en Safari físico de iOS.

---

## 27. Estado final de Git y 28. Decisión técnica

- **Decisión técnica del diagnóstico:** **`CONDITIONAL GO`** — El diagnóstico, inventario, auditoría multi-resolución y replanificación quedan aprobados sin haber modificado código productivo ni snapshots; la ejecución de las siguientes fases queda sujeta a las definiciones comerciales pendientes del propietario y a seguir el orden optimizado en [`04-06-roadmap-optimizado-landing-page.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-06-roadmap-optimizado-landing-page.md).
