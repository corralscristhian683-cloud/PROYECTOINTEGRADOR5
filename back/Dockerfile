FROM node:20-alpine

# Establecer directorio de trabajo
WORKDIR /app

# Copiar package.json
COPY package*.json ./

# Instalar dependencias
RUN npm install --only=production

# Copiar el código del backend
COPY server.js ./
COPY config/ ./config/
COPY routes/ ./routes/
# Copiar otros archivos necesarios si existen (por ejemplo .env si se necesita en build, aunque mejor en runtime)

# Exponer puerto
EXPOSE 3000

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=3000

# Comando de inicio
CMD ["node", "server.js"]
