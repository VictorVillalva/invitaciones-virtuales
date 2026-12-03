# Invitaciones Virtuales

Aplicación web construida con [Next.js](https://nextjs.org) 16 (App Router + Turbopack), React 19, TypeScript 6 y Tailwind CSS 4.

## Requisitos de entorno

- **Node.js recomendado:** `24.18.0` LTS (rango soportado: `>=24.18.0 <25`). Definido en `.nvmrc`, `.node-version` y `package.json` (`engines` + `devEngines`).
- **npm recomendado:** `11.16.0` (rango soportado: `>=11.16.0 <12`).
- **Gestor de versiones (opcional):** `nvm-windows`, `fnm`, `nvm` o `Volta` pueden leer `.nvmrc` / `.node-version`, pero no instalan el runtime automáticamente si no están instalados.

## Instalación desde cero

1. Verifica que estés usando Node.js `24.18.0` LTS y npm `11.16.0`:

   ```powershell
   node scripts/check-runtime.mjs
   ```

2. Instala dependencias de forma reproducible con `npm ci` (sin `--force` ni `--legacy-peer-deps`):

   ```powershell
   npm ci
   ```

3. Copia `.env.example` a `.env.local` y configura las variables necesarias para tu entorno (nunca subas `.env.local` ni credenciales reales al repositorio):

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. *(Opcional, primera vez para pruebas E2E)* Instala Chromium para Playwright:

   ```powershell
   npx playwright install chromium
   ```

## Desarrollo

```powershell
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

Para compilar e iniciar en modo producción local:

```powershell
npm run build
npm run start
```

## Calidad y pruebas

- **Verificar runtime:** `npm run check:runtime`
- **Typecheck (TypeScript):** `npm run typecheck`
- **Lint (ESLint):** `npm run lint`
- **Pruebas unitarias e integración (Vitest):** `npm test`
- **Cobertura V8:** `npm run test:coverage`
- **Suite de defectos conocidos:** `npm run test:known-issues`
- **Verificación rápida integral:** `npm run verify`
- **Pruebas E2E y regresión visual con cierre limpio (PowerShell y Linux):**

  ```powershell
  npm run build
  npm run test:e2e:clean
  ```

- **Solo comparaciones visuales (requiere build previo):** `npm run test:visual` *(no usar `test:visual:update` salvo aprobación explícita de cambios de diseño)*.

> **Nota sobre Linux:** Los scripts `check-runtime.mjs` y `run-e2e-clean.mjs` están escritos con APIs multiplataforma de Node.js, aunque la verificación ejecutada en esta auditoría se realizó en Windows (`win32` x64).

## Seguridad y variables de entorno

- Las variables privadas (`BACKEND_URL`, `TOKEN_ACCESS_API`, `SPOTIFY_*`) se consumen exclusivamente en el servidor mediante `server-only` y los BFF (`/api/rsvp/*`, `/api/spotify/*`); nunca deben llevar prefijo `NEXT_PUBLIC_`.
- Las suites `npm test` y `npm run test:e2e:clean` utilizan configuración **100% sintética** y un servidor mock local (`127.0.0.1:4010`), sin realizar peticiones a producción.

## Troubleshooting

- **`EBADDEVENGINES` o error en `check-runtime.mjs`:** Verifica `node --version` y `npm --version`. Cambia a Node `24.18.0` LTS / npm `11.16.0` antes de ejecutar `npm ci` o `npm run`.
- **`ERESOLVE` en instalaciones:** No uses `--force` ni `--legacy-peer-deps`; usa `npm ci` para respetar exactamente `package-lock.json`.
- **Puertos `3000` o `4010` ocupados al correr `test:e2e:clean`:** `scripts/run-e2e-clean.mjs` detecta puertos en uso y aborta de forma segura sin finalizar procesos ajenos; detén manualmente tu servidor local previo y vuelve a ejecutar.
- **Falta navegador Chromium de Playwright:** Ejecuta `npx playwright install chromium`.
- **Cierre de procesos en Windows:** Usa `npm run test:e2e:clean` en lugar de `npm run test:e2e` si el `webServer` de Playwright deja procesos colgados en Windows.
