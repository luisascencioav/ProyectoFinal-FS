# 1. Usar una versión ligera de Node.js oficial
FROM node:18-alpine

# 2. Crear una carpeta dentro del contenedor donde vivirá la app
WORKDIR /app

# 3. Copiar solo los archivos de dependencias primero
COPY package*.json ./

# 4. Instalar las dependencias dentro del contenedor
RUN npm install

# 5. Copiar el resto del código del backend
COPY . .

# 6. Exponer el puerto por el que se comunica el servidor
EXPOSE 3000

# 7. Comando para arrancar la aplicación
CMD ["npm", "start"]