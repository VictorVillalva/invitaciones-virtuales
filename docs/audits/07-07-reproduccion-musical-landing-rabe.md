# FASE 07.4 — Reproducción Musical Real en la Landing Rabe

**Fecha:** 2026-12-03  
**Proyecto:** Invitaciones Virtuales (`c:\Users\victo\Documents\proyectos-vv\invitaciones-virtuales`)  
**Skill principal:** `webapp-testing`  
**Decisión técnica:** **GO — Reproducción musical real operativa en los componentes existentes**

---

## 1. Canciones encontradas en `public/audio/landing-page/`

Se inspeccionó el directorio real proporcionado por el propietario (`public/audio/landing-page/`), conservando sus nombres, formatos y ubicaciones originales:

| Archivo | Ruta pública del navegador | Tamaño |
|---|---|---|
| `cumple.mp3` | `/audio/landing-page/cumple.mp3` | `4 587 520` bytes |
| `boda.mp3` | `/audio/landing-page/boda.mp3` | `2 896 457` bytes |
| `bautizo.mp3` | `/audio/landing-page/bautizo.mp3` | `5 249 567` bytes |
| `evento.mp3` | `/audio/landing-page/evento.mp3` | `3 975 627` bytes |

---

## 2. Asignación a los componentes existentes

Se reutilizaron exclusivamente los **dos reproductores musicales ya existentes** en la landing, asociados a cada celebración de `CELEBRATION_FIXTURES`:

| Celebración (`src/data/demo-fixtures/celebrations.ts`) | Canción asignada | Componentes consumidores existentes |
|---|---|---|
| `xv-anos` (*Mis XV Años — Sofía Valdés*) | `/audio/landing-page/cumple.mp3` | `HeroMusicAdapter` (Hero) e `InteractiveBenefitsPreview` (Beneficio 2) |
| `boda` (*Nuestra Boda — Camila & Diego*) | `/audio/landing-page/boda.mp3` | `HeroMusicAdapter` (Hero) e `InteractiveBenefitsPreview` (Beneficio 2) |
| `bautizo` (*Mi Bautizo — Mateo Ríos*) | `/audio/landing-page/bautizo.mp3` | `HeroMusicAdapter` (Hero) e `InteractiveBenefitsPreview` (Beneficio 2) |
| `graduacion` (*Gala de Graduación — Elena & Promoción*) | `/audio/landing-page/evento.mp3` | `HeroMusicAdapter` (Hero) e `InteractiveBenefitsPreview` (Beneficio 2) |

**Confirmación expresa:** **No se crearon nuevos componentes**, ni nuevos providers, listas de reproducción, selectores de canciones, controles de volumen o barras de progreso adicionales. Se conservó íntegro el diseño visual aprobado (colores, tipografía, tarjetas, dimensiones, iconos, ondas `.rabe-eq-bar` y responsive).

---

## 3. Archivos modificados

- `src/data/demo-fixtures/celebrations.ts`: Se añadió `audioSrc` a `CelebrationFixture` apuntando a los 4 archivos locales de `/audio/landing-page/*.mp3`.
- `src/components/components-landing-page/hero-interactive-showcase.tsx`: Se pasó `audioSrc={activeCelebration.audioSrc}` a `HeroMusicAdapter`.
- `src/components/components-landing-page/demo-adapters/hero-music-adapter.tsx`: Reproducción real mediante `HTMLAudioElement`, carga bajo demanda al pulsar Play, sincronización con eventos reales (`play`, `pause`, `ended`, `error`), exclusión mutua por evento personalizado (`rabe-landing-audio-play`), limpieza al desmontar y reemplazo de textos simulados (`"Simulación local"` / `"Reproduciendo (simulado)"` -> `"Listo para reproducir"` / `"Reproduciendo"`).
- `src/components/components-landing-page/interactive-benefits-preview.tsx`: Misma lógica nativa `HTMLAudioElement` para Beneficio 2 (`"Simular audio"` / `"Pausar demo"` / `"audio simulado"` -> `"Reproducir audio"` / `"Pausar audio"` / `"reproduce la música de fondo"`), conservando las indicaciones de simulación de RSVP y copia.
- `tests/components/LandingPage.test.tsx`: Actualizado para verificar reproducción real, pausa y exclusión mutua entre ambos reproductores.

---

## 4. Comportamiento implementado

1. **Sin reproducción automática ni descarga inicial:** El `HTMLAudioElement` se crea y asigna `src` únicamente al hacer clic en Play (`preload="none"`), por lo que en la carga inicial se realizan `0` descargas `.mp3`.
2. **Play / Pause / Reanudar:** Al pulsar Play se llama a `audio.play()`, al pulsar Pause se llama a `audio.pause()` conservando `audio.currentTime`, y al reanudar continúa desde esa posición.
3. **Fin de pista y errores:** `ended` reinicia `currentTime = 0` y actualiza el estado a inactivo; `error` o promesa rechazada de `play()` garantizan que nunca se muestre un estado falso de reproducción activa.
4. **Exclusión mutua:** Al iniciar reproducción en cualquiera de los dos reproductores, se emite `rabe-landing-audio-play` y el otro reproductor pausa su `HTMLAudioElement` inmediatamente.
5. **Limpieza:** Al cambiar de celebración/estilo o abandonar `/` (`unmount`), se pausa el audio, se limpia el `src` y se remueven listeners.

---

## 5. Validación real de reproducción y pruebas

### Validación real en navegador (`validate-audio-07-4.mjs` sobre `next start -p 3115`)

| Comprobación | Chromium | WebKit |
|---|---|---|
| Solicitudes `.mp3` al cargar `/` | `0` | `0` |
| Textos de música simulada visibles | `false` | `false` |
| Carga y reproducción real al pulsar Play (`cumple.mp3`) | `paused: false`, `readyState: 4`, `currentTime: 0.4577 s` | `paused: false`, `readyState: 4`, `currentTime: 0.9353 s` |
| Ondas visuales activas (`.rabe-eq-bar`) | `4` barras | `4` barras |
| Pausa conserva posición | `paused: true`, `currentTime: 0.4665 s` | `paused: true`, `currentTime: 0.9353 s` |
| Reanudar continúa desde pausa | `paused: false`, `currentTime: 1.1916 s` | `paused: false`, `currentTime: 1.6728 s` |
| Exclusión mutua Hero ↔ Beneficios | `simultaneouslyPlayingCount: 1` (`heroPaused: true`, `benefitsPlaying: true`) | `simultaneouslyPlayingCount: 1` (`heroPaused: true`, `benefitsPlaying: true`) |
| Peticiones externas / APIs | `0` | `0` |
| Errores JS / consola | `0` | `0` (`pageErrors`), solo aviso histórico `WEBKIT-001` de `CSP-Report-Only` |

### Pruebas técnicas y build
- `npm run typecheck`: **PASS** (`0` errores).
- `npm run lint`: **PASS** (`0` errores, `1` warning preexistente en `datatable.tsx:55`).
- `npx vitest run tests/components/LandingPage.test.tsx`: **PASS** (`4/4` pruebas).
- `npm run build`: **PASS** (`○ /` estática).

---

## 6. Limitaciones y diferencia visual

- **Entorno headless sin salida de audio física:** La reproducción real se verificó mediante las APIs nativas del navegador (`HTMLAudioElement.readyState === 4`, avance real de `currentTime`, `paused`, eventos `play`/`pause`, y descarga real desde `/audio/landing-page/cumple.mp3`); la comprobación auditiva directa en altavoces corresponde al propietario en su navegador (`npm run dev`).
- **Diferencia de texto esperada:** Al sustituir `"Simulación local"` -> `"Listo para reproducir"` en `HeroMusicAdapter`, existe esa única diferencia textual respecto al snapshot visual previo; no se sobrescribieron snapshots en esta fase.
- **Firefox:** Excluido expresamente.

---

## 7. Decisión técnica

**GO** — La reproducción musical real en los componentes existentes de la landing queda operativa, verificada en Chromium y WebKit, sin nuevos componentes y conservando el diseño aprobado.
