# Imagen base
FROM node:20

# Crear directorio de trabajo
WORKDIR /app

# Copiar package.json primero (mejor caché)
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar todo el proyecto
COPY . .

# Puerto de tu app (ajústalo si usas otro)
EXPOSE 3000

# Comando de inicio
CMD ["node", "server.js"]