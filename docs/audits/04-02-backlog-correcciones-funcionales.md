# FASE 04.2 / 04.3 — Backlog Priorizado de Correcciones Funcionales | Invitaciones Virtuales

**Fecha:** 2026-12-02  
**Origen:** [04-01-auditoria-funcional-integral.md](file:///c:/Users/victo/Documents/proyectos-vv/invitaciones-virtuales/docs/audits/04-01-auditoria-funcional-integral.md)

---

## 1. Fase 04.2 — Correcciones de invitaciones digitales y páginas públicas

| ID | Severidad | Prioridad | Causa raíz | Solución propuesta | Archivos | Riesgo | Prueba requerida | Fase |
|---|---|---|---|---|---|---|---|---|
| `FUNC-004` | Media | **P2** | Reutilización de hook `useConfirmacionAsistenciaPamela` y fecha countdown hardcodeada | Renombrar/parametrizar alias específico de Aimee Sabbagh y validar fecha oficial | `src/app/misXV/aimee-sabbagh/*`, `src/hooks/useConfirmacion.ts` | Bajo (complejidad baja) | `useConfirmacion.test.ts` + `rsvp-bff.spec.ts` | **04.2** |
| `FUNC-005` | Media | **P2** | `useBackgroundMusic.ts` remueve listeners globales tras primer intento fallido | Mantener listener hasta reproducción exitosa o desmontaje | `src/hooks/useBackgroundMusic.ts` | Bajo (complejidad baja) | `useBackgroundMusic.test.ts` | **04.2** |
| `FUNC-002` | Media | **P2** | 5 CTAs `href={""}` y 3 links `href="#"` en landing | Conectar CTAs a anclas `#paquetes-landing-page` / contacto o confirmar destino con propietario | `src/app/page.tsx` | Bajo (complejidad baja) | `landing-and-invitations.spec.ts` | **04.2** |
| `RESP-001` | Media | **P2** | `className="w-[360px]"` en `GaleriaFotos-Invitation.tsx:34` desborda `320px` | Sustituir por `w-full max-w-[360px]` (confirmar sin alterar `390px`+) | `src/components/components-invitations/GaleriaFotos-Invitation.tsx` | Bajo (complejidad baja) | `responsive-matrix.spec.ts` (`320×568`) + `28` visuales | **04.2 / 08** |

---

## 2. Fase 04.3 — Correcciones del gestor administrativo

| ID | Severidad | Prioridad | Causa raíz | Solución propuesta | Archivos | Riesgo | Prueba requerida | Fase |
|---|---|---|---|---|---|---|---|---|
| `FUNC-001` | Alta | **P1** | Rutas en sidebar y breadcrumbs omiten prefijo `/gestor-invitaciones` o usan `href="#"` | Corregir `href` a `/gestor-invitaciones/administrador/{dashboard,lista-invitados}` y resolver acción en `columns.tsx:220` | `app-sidebar.tsx`, `dashboard/page.tsx`, `lista-invitados/page.tsx`, `columns.tsx` | Bajo (complejidad baja) | `admin.spec.ts` + actualizar `functional-diagnostics.test.ts` | **04.3** |
| `FUNC-002` *(login)* | Baja | **P3** | 2 enlaces `href="#"` en `login/page.tsx` | Asignar destino real o retirar enlaces placeholder | `src/app/gestor-invitaciones/login/page.tsx` | Bajo (complejidad baja) | `admin.spec.ts` | **04.3** |

---

## 3. Hallazgos asignados a fases posteriores (`05`–`11`)

| ID | Severidad | Prioridad | Causa raíz | Solución propuesta | Archivos | Riesgo | Prueba requerida | Fase |
|---|---|---|---|---|---|---|---|---|
| `FUNC-003` | Media | **P2** | Páginas stub `/paquetes/*`, `/invitacion-core`, `/misXV/ztest` expuestas | Definir si se implementan, protegen o retiran | `src/app/paquetes/*`, `invitacion-core`, `misXV/ztest` | Medio | E2E rutas públicas | **Fase 05** |
| `FUNC-006` | Baja | **P3** | `useItinerario` / `Itinerario-Invitation` sin montaje activo; legacy JSX huérfano | Inventario y limpieza en auditoría de arquitectura | `src/hooks/useItinerario.ts`, `BlockMobile.tsx`, etc. | Bajo | Coverage ampliado | **Fase 05** |
| `WEBKIT-001` | Baja | **P3** | `CSP-Report-Only` sin directiva `report-to` genera aviso en consola WebKit | Añadir endpoint/directiva `report-to` al consolidar CSP estricta o documentar filtro en spec | `next.config.ts`, `visual-interactions.spec.ts` | Bajo | `test:e2e:webkit` (`21/21`) | **Fase 11** |
