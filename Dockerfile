# Etapa 1: Build de la aplicación Angular
FROM node:20-alpine AS build

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de configuración para instalar dependencias
COPY package*.json ./
RUN npm install

# Copiar el resto del código y compilar
COPY . .
RUN npm run build --prod

# Etapa 2: Servir la aplicación con Nginx
FROM nginx:alpine

# Copiar los archivos compilados desde la etapa anterior
# Ajusta 'dist/nombre-de-tu-app/browser' si tu carpeta de salida tiene otro nombre
COPY --from=build /app/dist/frontend-mediciones/browser/ /usr/share/nginx/html

# Copiar configuración opcional de Nginx si la tienes (recomendado para rutas SPA)
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer el puerto 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]