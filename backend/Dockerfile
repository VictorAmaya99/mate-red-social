# ---- Etapa 1: compilar el backend (necesita devDependencies) ----
FROM node:24-bookworm-slim AS build
WORKDIR /app
# Se copian primero los manifiestos para aprovechar la cache de capas.
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# nest build deja el resultado en dist/
RUN npm run build

# ---- Etapa 2: imagen final, solo con lo necesario para correr ----
FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
# Solo dependencias de produccion: la imagen queda mas chica.
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# No correr como root.
USER node
# El backend escucha process.env.PORT (Render lo define); 3000 es el valor por defecto.
EXPOSE 3000
CMD ["node", "dist/main"]
