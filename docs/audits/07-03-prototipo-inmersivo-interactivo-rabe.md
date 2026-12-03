# FASE 07.1.2 — Prototipo Inmersivo e Interactivo de la Nueva Landing Rabe

**Fecha:** 2026-12-02  
**Estado:** **`PROPUESTA LISTA PARA REVISIÓN`** *(no sustituye la landing vigente; en espera de aprobación del propietario)*  
**Ubicación del prototipo aislado:** `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\preview-fase07-1-2`  
**URL local:** `http://127.0.0.1:3112/`  
**Comando exacto para visualizarlo:**
```powershell
cd C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\preview-fase07-1-2
npx next start -p 3112
```

---

## 1. Concepto creativo e identidad Rabe

Combina **Hero A (Escenario Nocturno Inmersivo)** + **Hero B (Estudio Interactivo Multievento)** bajo la filosofía *"no solamente explicar lo que vendemos, sino permitir experimentar lo que vendemos"*.
- **Paleta Rabe conservada al 100%:** `#131f20`, `#283939`, `#2c4343`, `#335251`, `#3c6563`, `#4d7f7b`, `#8fb9b4`, `#bad5d1`, `#dcebe9`, `#f5f8f8` + logotipo Rabe original.
- **Tipografía:** `Lexend` + `Inter` para la interfaz de estudio Rabe; `Ephesis`, `Libre Caslon Text`, `Lobster Two` y `Lexend` dentro de cada invitación de ejemplo para reflejar personalidades artísticas diferenciadas.
- **Header:** Barra `sticky top-0` oscura translúcida integrada con el Hero, navegación clara, teléfono y CTA WhatsApp (`target="_blank" rel="noopener noreferrer"`), Facebook e Instagram ocultos y menú móvil con `aria-controls` + retorno de foco en `Escape`.

---

## 2. Inventario y reutilización de componentes existentes

| Componente existente | Ruta | Clasificación | Uso en prototipo |
|---|---|---|---|
| `CountDown-Invitation3` + `useCounterDown` | `src/components/components-invitations/CountDown-Invitation3.tsx` | **A — Directo** | Importado y renderizado directamente dentro de `HeroCountdownAdapter` con fechas ficticias futuras (`2027`) |
| `SelectConfirmation-Invitation` | `src/components/components-invitations/Confirmacion/SelectConfirmation-Invitation.tsx` | **A — Directo** | Importado y renderizado directamente en `HeroRsvpAdapter` y `InteractiveBenefitsPreview` con `useState` local |
| `SobreAnimation-Invitation` | `src/components/components-invitations/SobreAnimation-Invitation.tsx` | **C — Patrón visual** | Reutilizado su patrón geométrico de 4 solapas `clip-path` dentro del teléfono (`HeroEnvelopePreview`) con abrir/cerrar interactivo |
| `BackgroundMusic-Invitation` | `src/components/components-invitations/BackgroundMusic-Invitation.tsx` | **C — Patrón visual** | Reutilizado su patrón de control `Volume2`/`VolumeOff` en `HeroMusicAdapter` con reproducción simulada y barras ecualizadoras CSS |
| `GaleriaFotos-Invitation` | `src/components/components-invitations/GaleriaFotos-Invitation.tsx` | **B — Adaptable** | Acoplado a `w-[360px]` y `h-[580px]`; reemplazada su navegación en el prototipo por controles ligeros sin fotos personales |
| `PlaylistSpotify`, `Confirmacion`, `CardConfirmacion-Invitation2` | `src/components/components-invitations/` | **D — No adecuado** | Acoplados a BFF Spotify/RSVP y backend real |

### Aislamiento de los ejemplos interactivos
- Todos los ejemplos utilizan fixtures ficticios (`src/data/demo-fixtures/celebrations.ts`: *Sofía Valdés*, *Camila & Diego*, *Mateo Ríos*, *Elena & Promoción*) y estado local en React.
- **Verificación de red en navegador:** `externalApiRequestsCount: 0` (`requests: []`) durante todas las interacciones (selector, sobre, galería, música simulada, RSVP Hero y RSVP Beneficios). Sin autoplay de audio, sin credenciales y sin llamadas a `/api/rsvp`, `/api/spotify` ni backend externo.
- Marcados visiblemente con `"Vista interactiva de ejemplo"` y `"Simulación local"`.

---

## 3. Animaciones implementadas y verificadas en navegador

| Animación | Disparador | Propiedades | Duración / Easing | Reducido / Pausa | Resultado observado |
|---|---|---|---|---|---|
| Entrada escalonada (`rabe-enter-kf`) | Carga inicial | `transform`, `opacity` | `520ms` (`0`–`280ms` stagger) / `--rabe-ease-out` | Desactivada en `prefers-reduced-motion` | Verificada vía WAAPI (`runningOnLoad: 12`) |
| Flotación teléfono (`rabe-float-main-kf`) | Ambiental | `transform: translate3d` | `6.4s` / `ease-in-out` | Pausa en `:hover`/`:focus-within`, botón `"Pausar movimiento"` y `reduced-motion` | `transform` medido: `-2.77px` -> `-8.23px` (`transformChanged: true`); `pausedPlayState: "paused"` |
| Satélites desfasados (`rabe-float-sat-{a,b,c}-kf`) | Ambiental | `transform: translate3d` | `7.6s` / `8.8s` / `8.1s` | Pausa en hover, botón pausa y `reduced-motion` | Verificadas vía WAAPI |
| Luz ambiental y anillo (`rabe-glow-breathe-kf`, `rabe-ring-spin-kf`) | Ambiental | `transform`, `opacity` | `9s` / `44s` | Pausa en botón y `reduced-motion` | Verificadas vía WAAPI (`reducedMotionRunningCount: 0`) |
| Cambio de celebración (`rabe-scene-swap-kf`) | Clic tab (`XV Años`, `Boda`, `Bautizo`, `Graduación`) | `transform`, `opacity` | `320ms` / `--rabe-ease-out` | Instantáneo en `reduced-motion` | Verificado en video `.webm` y capturas por evento |
| Sobre digital (`HeroEnvelopePreview`) | Clic `"Cerrar sobre"` / `"Abrir sobre"` | `transform`, `opacity` | `700ms` / `500ms` | Simplificado en `reduced-motion` | Verificado en `envelope-closed-1440x900.png` y video |
| Barras ecualizadoras (`rabe-eq-kf`) | Clic música simulada | `transform: scaleY` | `580ms`–`840ms` | Pausadas al detener música o movimiento | Verificado en interacción y video |

---

## 4. Resultados de validación y evidencias

| Verificación (en `preview-fase07-1-2`) | Resultado | Detalle |
|---|---|---|
| `npm run check:runtime` | **PASS** (`exit 0`) | `Node.js v24.18.0 \| npm 11.16.0` |
| `npx next typegen`, `npm run typecheck`, `npm run lint` | **PASS** (`exit 0`) | `0` errores (`1` warning preexistente en `datatable.tsx:55`) |
| `npx vitest run tests/components/LandingPage.test.tsx` | **PASS** (`exit 0`) | `3/3` pruebas PASS |
| `npm run build` | **PASS** (`exit 0`) | Build limpio; `/` estática `○ (Static)` |
| Chromium responsive (`10` viewports `320×568`–`3440×1440`) | **PASS** | `0/10` desbordamientos horizontales, `0` errores JS/hidratación |
| WebKit (`390×844` y `1440×900`) | **PASS** | `0` desbordamientos, `bodaVisible: true`, `0` errores |
| Aislamiento de red | **PASS** | `0` solicitudes a `/api/*`, Spotify ni externos |
| Video de movimiento | **GENERADO** | `scratch/evidencias-fase07-1-2/demo-prototipo-rabe-1440x900.webm` |
| Repositorio vigente e históricos | **INTACTO** | `0` cambios en `src/` del repo principal |

- **Evidencias generadas:** `C:\Users\victo\.gemini\antigravity\brain\11c0116c-59d0-44f7-9a12-5b93044c7f44\scratch\evidencias-fase07-1-2\` (`hero-{390x844,768x1024,1440x900,2560x1080,3440x1440}.png`, `mobile-menu-open-390x844.png`, `celebration-{boda,bautizo,graduacion}-1440x900.png`, `envelope-closed-1440x900.png`, `rsvp-confirmed-1440x900.png`, `benefits-experimental-1440x900.png`, `reduced-motion-1440x900.png`, `demo-prototipo-rabe-1440x900.webm`).

---

## 5. Limitaciones y recomendación técnica

- **Limitaciones:** La skill `prototype` no existe en el entorno actual (se aplicaron `frontend-design` y `animate`); Firefox excluido por decisión del propietario; los slides de galería usan composiciones CSS/SVG conceptuales (sin fotografías personales históricas) documentándose fotografía editorial opcional en [`07-04-recursos-visuales-prototipo-rabe.md`](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/07-04-recursos-visuales-prototipo-rabe.md).
- **Recomendación técnica:** **`PROPUESTA LISTA PARA REVISIÓN`**. Una vez que el propietario evalúe el prototipo en `http://127.0.0.1:3112/` y apruebe la dirección visual, se podrá extender este lenguaje inmersivo e interactivo al resto de secciones (Beneficios completos, Proceso, Paquetes, CTA y Footer) e integrarlo en el repositorio principal.
