# FASE 07.1 — Inventario de Recursos Visuales Pendientes y Recomendados (`/`)

**Fecha:** 2026-12-02  
**Contexto:** La propuesta navegable en `preview-fase07-1` funciona completamente con los recursos gráficos existentes del repositorio (`rabe-logo.png`, `image-header-1.png`, `image-beneficios-{1,2,3,4}.png`, `image-proceso-1.png`, `image-paquetes-{1,2,3}.png`), por lo que **no requiere fotografías adicionales bloqueantes para su aprobación ni despliegue inicial**.

No obstante, para elevar aún más la calidad visual y ampliar la versatilidad de marca más allá de XV años (bodas, bautizos, graduaciones, cumpleaños) y reducir el peso de activos actuales, se documentan los siguientes recursos **opcionales / recomendados**:

---

## 1. Inventario de recursos recomendados (opcionales)

| Recurso sugerido | Sección | Archivo sugerido | Dimensiones | Formato | Estilo visual | Prioridad |
|---|---|---|---|---|---|---|
| Composición editorial multievento (teléfono + papelería/celebración sin nombres reales) | Hero | `src/assets/images/landing/hero-multievento.webp` | `1200 × 900 px` | WebP (fallback PNG) | Fotografía editorial luz natural, paleta alabastro y verde botánico | **Opcional (Recomendado)** |
| Mockup conceptual Core (evento informal / cumpleaños / bautizo) | Paquetes (Core) | `src/assets/images/landing/paquete-core-v2.webp` | `1200 × 900 px` (`4:3`) | WebP | Minimalista luminoso, tono porcelana y piedra | **Opcional** |
| Mockup conceptual Rise (evento semi-formal / graduación / boda civil) | Paquetes (Rise) | `src/assets/images/landing/paquete-rise-v2.webp` | `1200 × 900 px` (`4:3`) | WebP | Elegante contemporáneo, luz cálida suave y tono salvia | **Opcional** |
| Mockup conceptual Nova (evento formal nocturno / gala) | Paquetes (Nova) | `src/assets/images/landing/paquete-nova-v2.webp` | `1200 × 900 px` (`4:3`) | WebP | Editorial nocturno en verde pino profundo y acento dorado | **Opcional** |
| Logotipo Rabe en SVG vectorial nítido | Header y Footer | `src/assets/images/landing/rabe-logo.svg` | Vectorial (`3:2`) | SVG | Trazado limpio monocromo `#2b4c4b` | **Opcional (Recomendado)** |

---

## 2. Cómo incorporar las imágenes definitivas sin cambios de layout

Todos los contenedores de `preview-fase07-1` usan `next/image` con `aspect-[4/3]` (paquetes) o `max-w` con `h-auto` (hero y proceso). Para sustituir cualquier imagen:
1. Colocar el archivo optimizado en `src/assets/images/landing/` respetando la relación de aspecto `4:3` (paquetes) o `4:3` / `5:4` (hero).
2. Actualizar únicamente el import en `src/data/landing.ts` (o `hero-section.tsx`). No requiere modificar clases ni layout.

---

## 3. Prompts sugeridos para generación posterior

- **Hero (`hero-multievento.webp`):**
  > *Editorial overhead studio photograph of a modern smartphone displaying a clean digital event invitation (no personal names, minimalist typography) resting on pale alabaster stone linen beside a single subtle eucalyptus sprig and soft diffused daylight, calm botanical slate and warm champagne-gold accents, high-craft studio photography, 4:3 composition, no watermarks.*
- **Paquete Core (`paquete-core-v2.webp`):**
  > *Clean minimal product photograph of a sleek smartphone showing a bright, modern digital invitation for an intimate celebration on a crisp off-white stone surface with soft natural shadows, airy editorial lighting, 4:3 framing, no watermarks.*
- **Paquete Rise (`paquete-rise-v2.webp`):**
  > *Contemporary editorial product shot of a smartphone displaying an elegant semi-formal digital invitation with subtle botanical accents on a soft sage-tinted matte surface, balanced studio light, 4:3 composition, no watermarks.*
- **Paquete Nova (`paquete-nova-v2.webp`):**
  > *Refined luxury product photograph of a smartphone displaying a formal evening digital invitation on a deep dark pine-slate textured surface with subtle warm champagne-gold rim lighting, dramatic yet restrained editorial mood, 4:3 composition, no watermarks.*
