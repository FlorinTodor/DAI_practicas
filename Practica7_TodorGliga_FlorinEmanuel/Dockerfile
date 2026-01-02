# Dockerfile para la aplicación de tienda DAI
# Usamos una imagen oficial de Node.js LTS
FROM node:20-alpine

# Establecer el directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias primero (para aprovechar cache de Docker)
COPY package*.json ./

# Instalar dependencias de producción
RUN npm ci --only=production

# Copiar el resto del código de la aplicación
COPY . .

# Exponer el puerto de la aplicación
EXPOSE 8000

# Variable de entorno por defecto
ENV NODE_ENV=production
ENV IN=production

# Comando para ejecutar la aplicación (las variables vienen de docker-compose)
CMD ["node", "tienda.js"]
