# Frontend - Mate

Aplicación web de **Mate**, la red social del TP #2 de Programación IV (UTN Avellaneda). Está hecha con Angular 22 (componentes standalone, Signal Forms, Chart.js y PWA). La descripción general del proyecto y de cada sprint está en el [README de la raíz](../README.md).

## Despliegue

- Producción: https://mate-red-social.vercel.app (Vercel, con Root Directory `frontend` y salida en `dist/frontend/browser`).
- Se comunica con el backend en https://mate-api-7qvy.onrender.com. Está en el plan gratuito de Render: si estuvo inactivo, la primera petición puede tardar entre 30 y 50 segundos.
- `vercel.json` redirige todas las rutas a `index.html`, para que las rutas de Angular (por ejemplo Guardados o Compartidos) funcionen al recargar la página.

## Entornos

- `src/environments/environment.ts`: producción. `apiUrl` apunta al backend de Render.
- `src/environments/environment.development.ts`: desarrollo. `apiUrl` apunta a `http://localhost:3000`.

## Comandos

```bash
npm install

# Servidor de desarrollo en http://localhost:4200 (necesita el backend corriendo en el puerto 3000)
npx ng serve --configuration development

# Tests (Vitest)
npm test -- --watch=false

# Build de producción
npx ng build
```
