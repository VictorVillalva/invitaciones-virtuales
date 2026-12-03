# Backlog de Mejoras — Página Principal (`/`)

**Fecha:** 2026-12-02  
**Fase de origen:** FASE 04.2 — Auditoría y corrección funcional de `/`  
**Nota:** Este backlog recopila mejoras visuales, de UX, accesibilidad, responsive, contenido comercial, arquitectura, rendimiento y SEO que quedaron fuera de la corrección funcional estricta de Fase 04.2 para preservar el diseño y las 28 capturas base sin modificaciones visuales.

---

## 1. Diseño y UI/UX

| ID | Mejora propuesta | Ubicación | Prioridad | Impacto | Complejidad | Fase responsable |
|---|---|---|---|---|---|---|
| `LAND-UI-01` | Hacer sticky o fijo el `Header` (`header.tsx:14`) con fondo translúcido al hacer scroll para mantener navegación accesible | `header.tsx` | P2 | Medio | Baja | Etapa 5 (UI/UX) |
| `LAND-UI-02` | Definir si los 3 paquetes (`Core`, `Rise`, `Nova`) deben enlazar a páginas dedicadas `/paquetes/*` o abrir vista previa real de invitación | `page.tsx`, `/paquetes/*` | P1 | Alto | Media | Definición comercial / Fase 05 |
| `LAND-UI-03` | Conectar URLs reales de Facebook e Instagram en footer en lugar de `#CTO-Section-landing-page` | `page.tsx:475,478` | P1 | Medio | Muy baja | Definición comercial |

## 2. Accesibilidad

| ID | Mejora propuesta | Ubicación | Prioridad | Impacto | Complejidad | Fase responsable |
|---|---|---|---|---|---|---|
| `LAND-A11Y-01` | Reemplazar `focus:outline-none` sin anillo por `focus-visible:ring-2` visible en enlaces del header y botones | `header.tsx` | P1 | Alto | Baja | Etapa 5 (UI/A11y) |
| `LAND-A11Y-02` | Vincular botón hamburguesa con `aria-controls` hacia el menú desplegable y devolver foco al botón al cerrar con `Escape` | `header.tsx` | P2 | Medio | Baja | Etapa 5 (UI/A11y) |
| `LAND-A11Y-03` | Revisar textos alternativos (`alt`) genéricos en imágenes de beneficios y paquetes para hacerlos descriptivos del producto | `page.tsx`, `bento-beneficios.tsx` | P2 | Medio | Baja | Etapa 5 (UI/A11y) |

## 3. Responsive

| ID | Mejora propuesta | Ubicación | Prioridad | Impacto | Complejidad | Fase responsable |
|---|---|---|---|---|---|---|
| `LAND-RESP-01` | Cambiar padding fijo del footer `px-[134px]` (`page.tsx:449`) a `px-6 md:px-16 lg:px-[134px]` para evitar compresión en `320px`/`390px` | `page.tsx:449` | P1 | Alto | Baja | Etapa 5 (Responsive) |
| `LAND-RESP-02` | Hacer fluida la imagen de proceso (`w-[400px]` -> `w-full max-w-[400px]`) para evitar riesgo de recorte en viewports `<400px` | `page.tsx:163` | P1 | Alto | Baja | Etapa 5 (Responsive) |
| `LAND-RESP-03` | Escalar el título hero `text-[64px]` (`text-4xl sm:text-5xl lg:text-[64px]`) y revisar `max-h-[1025px]` en móvil estrecho | `page.tsx:39-48` | P2 | Medio | Baja | Etapa 5 (Responsive) |

## 4. Animaciones y microinteracciones

| ID | Mejora propuesta | Ubicación | Prioridad | Impacto | Complejidad | Fase responsable |
|---|---|---|---|---|---|---|
| `LAND-MOT-01` | Añadir soporte explícito `prefers-reduced-motion` en transiciones de `Header` y `BentoCard` | `header.tsx`, `bento-grid.tsx` | P3 | Bajo | Baja | Etapa 5 (UI/Motion) |

## 5. Contenido comercial

| ID | Mejora propuesta | Ubicación | Prioridad | Impacto | Complejidad | Fase responsable |
|---|---|---|---|---|---|---|
| `LAND-COPY-01` | Corregir erratas tipográficas: `"Télefono de Contacto"` → `"Teléfono de Contacto"`, `"2 mes"` → `"2 meses"`, `"3 mes"` → `"3 meses"`, `"Conocer mas"` → `"Conocer más"` | `page.tsx:27,324,402`, `bento-beneficios.tsx:15` | P1 | Alto | Muy baja | Etapa 5 (UI/Copy) |
| `LAND-COPY-02` | Actualizar año legal `© 2024 Invitaciones Virtuales` o hacerlo dinámico y definir política de precios/vigencia visible | `page.tsx:464` | P3 | Bajo | Muy baja | Definición comercial |

## 6. Arquitectura y limpieza

| ID | Mejora propuesta | Ubicación | Prioridad | Impacto | Complejidad | Fase responsable |
|---|---|---|---|---|---|---|
| `LAND-ARCH-01` | Extraer `Home` como Server Component en `src/app/page.tsx` moviendo interacciones menores a componentes cliente hijos | `src/app/page.tsx` | P2 | Medio | Media | Fase 05 (Arquitectura) |
| `LAND-ARCH-02` | Retirar o implementar las rutas placeholder `/paquetes/core`, `/paquetes/rise`, `/paquetes/nova` y `/invitacion-core` (`FUNC-003`) | `src/app/paquetes/*`, `src/app/invitacion-core` | P2 | Medio | Media | Fase 05 (Arquitectura) |

## 7. Rendimiento y SEO

| ID | Mejora propuesta | Ubicación | Prioridad | Impacto | Complejidad | Fase responsable |
|---|---|---|---|---|---|---|
| `LAND-SEO-01` | Agregar `metadata` completo (title, description, OpenGraph, Twitter Card, canonical) para `/` una vez que `page.tsx` sea Server Component o mediante `layout.tsx` | `src/app/layout.tsx`, `src/app/page.tsx` | P1 | Alto | Baja | Fase 05 (SEO/Arquitectura) |
| `LAND-PERF-01` | Revisar `priority` en imagen hero LCP (`image-header-1.png`) y `sizes` responsivos en imágenes `next/image` de paquetes y beneficios | `src/app/page.tsx` | P2 | Medio | Baja | Fase 05 (Rendimiento) |
