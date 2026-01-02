# Práctica 7: Despliegue con Docker Compose

## Índice
1. [Introducción](#1-introducción)
2. [Arquitectura del Sistema](#2-arquitectura-del-sistema)
3. [Archivos Creados y Modificados](#3-archivos-creados-y-modificados)
4. [Configuración Detallada](#4-configuración-detallada)
5. [Diferencias entre Desarrollo y Producción](#5-diferencias-entre-desarrollo-y-producción)
6. [Guía de Uso](#6-guía-de-uso)
7. [Solución de Problemas](#7-solución-de-problemas)

---

## 1. Introducción

Esta práctica implementa el despliegue de la tienda DAI en contenedores usando **Docker Compose**, permitiendo subir la aplicación a cualquier máquina virtual en la nube de forma sencilla y reproducible.

### Objetivos cumplidos:
- ✅ Contenedor para MongoDB (base de datos)
- ✅ Contenedor para la aplicación Node.js (tienda)
- ✅ Contenedor para Caddy (proxy inverso/servidor web)
- ✅ Página de índice con enlaces a todas las secciones
- ✅ Página 404 personalizada
- ✅ Servir archivos estáticos directamente desde Caddy
- ✅ Aplicación React integrada en producción

---

## 2. Arquitectura del Sistema

### Diagrama de la arquitectura:

```
                         ┌─────────────────────────────────┐
                         │          INTERNET               │
                         │     (Usuario en navegador)      │
                         └───────────────┬─────────────────┘
                                         │
                                         ▼
                         ┌─────────────────────────────────┐
                         │      CADDY (Puerto 80/443)      │
                         │      Contenedor: caddy-dai      │
                         │                                 │
                         │  • Proxy inverso                │
                         │  • Servidor de archivos         │
                         │  • Manejo de HTTPS (opcional)   │
                         └───────────────┬─────────────────┘
                                         │
              ┌──────────────────────────┼──────────────────────────┐
              │                          │                          │
              ▼                          ▼                          ▼
    ┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
    │   /public/*     │      │   /public/react │      │      /*         │
    │                 │      │                 │      │                 │
    │ Archivos        │      │ Aplicación      │      │ Proxy a         │
    │ estáticos       │      │ React (SPA)     │      │ Node.js         │
    │ (CSS, JS, img)  │      │                 │      │                 │
    └─────────────────┘      └─────────────────┘      └────────┬────────┘
                                                               │
                                                               ▼
                                                 ┌─────────────────────────┐
                                                 │   NODE.JS (Puerto 8000) │
                                                 │   Contenedor: tienda-dai│
                                                 │                         │
                                                 │  • Express.js           │
                                                 │  • API REST             │
                                                 │  • Renderizado HTML     │
                                                 │  • Autenticación JWT    │
                                                 └────────────┬────────────┘
                                                              │
                                                              ▼
                                                 ┌─────────────────────────┐
                                                 │  MONGODB (Puerto 27017) │
                                                 │   Contenedor: mongo-dai │
                                                 │                         │
                                                 │  • Base de datos        │
                                                 │  • Productos            │
                                                 │  • Usuarios             │
                                                 └─────────────────────────┘
```

### Flujo de peticiones:

| Ruta | Manejado por | Descripción |
|------|--------------|-------------|
| `/public/*` | Caddy (file_server) | Archivos estáticos (CSS, JS, imágenes) |
| `/public/react/*` | Caddy (file_server) | Aplicación React compilada |
| `/react` | Caddy (redirect) | Redirección a `/public/react/index.html` |
| `/index` | Caddy (file_server) | Página de índice principal |
| `/api/*` | Node.js (via proxy) | API REST de la tienda |
| `/*` | Node.js (via proxy) | Todo lo demás (páginas HTML renderizadas) |

---

## 3. Archivos Creados y Modificados

### 3.1 Archivos NUEVOS creados:

#### `Dockerfile`
```dockerfile
# Dockerfile para la aplicación de tienda DAI
FROM node:20-alpine

WORKDIR /app

# Copiar dependencias primero (aprovecha cache de Docker)
COPY package*.json ./
RUN npm ci --only=production

# Copiar código de la aplicación
COPY . .

EXPOSE 8000

ENV NODE_ENV=production
ENV IN=production

# Las variables de entorno vienen de docker-compose
CMD ["node", "tienda.js"]
```

**¿Por qué este diseño?**
- **node:20-alpine**: Imagen ligera (~50MB vs ~350MB de node:20)
- **COPY package*.json primero**: Docker cachea las capas. Si no cambias dependencias, no reinstala.
- **npm ci**: Más rápido y determinista que `npm install`
- **Sin --env-file**: Las variables vienen de docker-compose para flexibilidad

---

#### `.dockerignore`
```ignore
node_modules/      # Se instalan en el contenedor
data/              # Datos de MongoDB (volumen separado)
logs/              # Se generan en tiempo de ejecución
my-project/        # React se monta como volumen
documentacion/     # No necesario en producción
*.md               # Documentación
htmls/             # Archivos de scraping
old_files/         # Archivos antiguos
```

**¿Por qué?**
- Reduce el tamaño de la imagen Docker
- Evita copiar archivos innecesarios
- Mejora tiempos de build

---

#### `docker-compose-prod.yml`
```yaml
services:
  # Base de datos
  mongo:
    image: mongo:8
    container_name: mongo-dai
    volumes:
      - ./data:/data/db        # Persistencia de datos
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${USER_DB}
      MONGO_INITDB_ROOT_PASSWORD: ${PASS}
    networks:
      - tienda-network
    # Puerto NO expuesto por seguridad

  # Mongo Express (administración de BD)
  mongo-express:
    image: mongo-express
    container_name: mongo-express-dai
    ports:
      - 8082:8081              # Puerto 8082 para no chocar con desarrollo
    environment:
      ME_CONFIG_MONGODB_URL: mongodb://${USER_DB}:${PASS}@mongo:27017/
    networks:
      - tienda-network

  # Aplicación Node.js
  tienda:
    container_name: tienda-dai
    build: .
    depends_on:
      - mongo
    environment:
      - USER_DB=${USER_DB}
      - PASS=${PASS}
      - SECRET_KEY=${SECRET_KEY}
      - MONGO_HOST=mongo       # Nombre del contenedor de MongoDB
      - PORT=8000
    networks:
      - tienda-network
    # Puerto NO expuesto - Caddy hace de proxy

  # Proxy inverso
  caddy:
    image: caddy:2-alpine
    container_name: caddy-dai
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - ./public:/usr/share/caddy/public
      - ./my-project/dist:/usr/share/caddy/public/react
    networks:
      - tienda-network

networks:
  tienda-network:
    driver: bridge
```

**¿Por qué esta configuración?**

1. **Red `tienda-network`**: Los contenedores se comunican por nombre (ej: `mongo`, `tienda-dai`)
2. **MongoDB sin puerto expuesto**: Seguridad - solo accesible dentro de la red Docker
3. **Caddy expone 80/443**: Único punto de entrada desde Internet
4. **Volúmenes de Caddy**:
   - `./public` → archivos estáticos
   - `./my-project/dist` → React compilado

---

#### `Caddyfile`
```caddyfile
:80 {
    # Redirección corta para React
    redir /react /public/react/index.html

    # Página de índice
    handle /index {
        root * /usr/share/caddy/public
        rewrite * /index.html
        file_server
    }

    # Archivos estáticos
    handle_path /public/* {
        root * /usr/share/caddy/public
        file_server
    }

    # Proxy a Node.js (todo lo demás)
    handle /* {
        reverse_proxy tienda-dai:8000
    }

    # Página 404 personalizada
    handle_errors {
        @404 {
            expression {http.error.status_code} == 404
        }
        rewrite @404 /public/404.html
        root * /usr/share/caddy
        file_server
    }

    log {
        output stdout
    }
}
```

**¿Por qué Caddy como proxy?**
1. **Archivos estáticos**: Caddy los sirve directamente sin pasar por Node.js (más eficiente)
2. **HTTPS automático**: Si configuras un dominio, Caddy obtiene certificados automáticamente
3. **Configuración simple**: Menos líneas que Nginx

---

#### `.env.prod`
```env
USER_DB=root
PASS=example
IN=production
NODE_ENV=production
SECRET_KEY=clave_secreta_jwt
PORT=8000
MONGO_HOST=mongo
```

**¿Por qué separar .env y .env.prod?**
- `.env` → Desarrollo local (MONGO_HOST=localhost)
- `.env.prod` → Producción (MONGO_HOST=mongo, el nombre del contenedor)

---

#### `public/index.html`
Página de índice con enlaces a:
- Tienda principal (`/`)
- Búsqueda anticipada (`/busqueda-anticipada`)
- Aplicación React (`/public/react/index.html`)

Diseñada con Bootstrap 5 para mantener coherencia visual con el resto de la aplicación.

---

#### `public/404.html`
Página de error 404 personalizada con:
- Animaciones CSS
- Enlaces a páginas principales
- Diseño atractivo y útil

---

### 3.2 Archivos MODIFICADOS:

#### `model/db.js`
```javascript
// ANTES:
const url = `mongodb://...@localhost:27017/DAI?authSource=admin`

// DESPUÉS:
const mongoHost = process.env.MONGO_HOST || 'localhost';
const url = `mongodb://...@${mongoHost}:27017/DAI?authSource=admin`
```

**¿Por qué?**
- En desarrollo: `MONGO_HOST` no está definido → usa `localhost`
- En producción: `MONGO_HOST=mongo` → conecta al contenedor de MongoDB

---

#### `routes/router_usuarios.js`
```javascript
// ANTES:
res.cookie("access_token", token, {
  httpOnly: true,
  secure: process.env.IN === 'production',  // ❌ Problema sin HTTPS
  maxAge: 24 * 60 * 60 * 1000
})

// DESPUÉS:
res.cookie("access_token", token, {
  httpOnly: true,
  secure: false,      // Solo true con HTTPS real
  sameSite: 'lax',    // Protección CSRF
  maxAge: 24 * 60 * 60 * 1000
})
```

**¿Por qué?**
- `secure: true` requiere HTTPS. Sin certificado SSL, las cookies no se envían.
- En desarrollo local (HTTP), debe ser `false`.
- Cambiar a `true` solo cuando tengas HTTPS con certificado real.

---

#### `my-project/src/components/Resultados.jsx`
```javascript
// ANTES:
const { data, error, isLoading } = useSWR(
  `http://localhost:8000/api/busqueda-anticipada/${de}`,
  fetcher
)

// DESPUÉS:
const apiBase = import.meta.env.PROD ? '' : 'http://localhost:8000';
const { data, error, isLoading } = useSWR(
  `${apiBase}/api/busqueda-anticipada/${de}`,
  fetcher
)
```

**¿Por qué?**
- **Desarrollo** (`npm run dev`): React en puerto 5173 → llama a `http://localhost:8000/api/...`
- **Producción** (build): React servido por Caddy → llama a `/api/...` (ruta relativa, mismo origen)

---

#### `my-project/vite.config.js`
```javascript
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/public/react/',  // ← AÑADIDO
})
```

**¿Por qué?**
- En producción, React se sirve desde `/public/react/`
- Sin `base`, los assets buscarían rutas incorrectas (`/assets/...` en vez de `/public/react/assets/...`)

---

#### `seed.js`
```javascript
// AÑADIDO antes de insertar:
console.log('Borrando productos existentes...')
await Producto.deleteMany({})
```

**¿Por qué?**
- Evita duplicados si ejecutas el script varias veces
- Garantiza datos limpios

---

#### `package.json`
```json
{
  "scripts": {
    "dev": "node --watch --env-file=.env tienda.js",
    "start": "node --env-file=.env tienda.js",
    "build:react": "cd my-project && npm run build",
    "prod:up": "docker compose -f docker-compose-prod.yml --env-file .env.prod up -d --build",
    "prod:down": "docker compose -f docker-compose-prod.yml down",
    "prod:logs": "docker compose -f docker-compose-prod.yml logs -f",
    "prod:restart": "docker compose -f docker-compose-prod.yml restart"
  }
}
```

---

## 4. Configuración Detallada

### 4.1 Variables de Entorno

| Variable | Desarrollo (.env) | Producción (.env.prod) | Descripción |
|----------|-------------------|------------------------|-------------|
| `USER_DB` | root | root | Usuario de MongoDB |
| `PASS` | example | example | Contraseña de MongoDB |
| `SECRET_KEY` | clave_secreta_jwt | clave_secreta_jwt | Clave para firmar JWT |
| `MONGO_HOST` | (no definido) | mongo | Host de MongoDB |
| `IN` | development | production | Entorno de ejecución |
| `PORT` | 8000 | 8000 | Puerto de la aplicación |

### 4.2 Puertos Utilizados

| Puerto | Servicio | Entorno | Descripción |
|--------|----------|---------|-------------|
| 80 | Caddy | Producción | HTTP - punto de entrada |
| 443 | Caddy | Producción | HTTPS (si se configura dominio) |
| 8000 | Node.js | Desarrollo | Aplicación directamente |
| 8081 | Mongo Express | Desarrollo | Admin BD de desarrollo |
| 8082 | Mongo Express | Producción | Admin BD de producción |
| 27017 | MongoDB | Desarrollo | BD expuesta para desarrollo |

---

## 5. Diferencias entre Desarrollo y Producción

### Tabla comparativa:

| Aspecto | Desarrollo | Producción |
|---------|------------|------------|
| **Comando** | `npm run dev` | `npm run prod:up` |
| **MongoDB** | `localhost:27017` | Contenedor `mongo` |
| **Puerto web** | 8000 | 80 (via Caddy) |
| **React** | `npm run dev` (puerto 5173) | Build estático en Caddy |
| **Archivos estáticos** | Node.js los sirve | Caddy los sirve |
| **Hot reload** | ✅ Sí | ❌ No |
| **HTTPS** | ❌ No | ✅ Posible con dominio |
| **Mongo Express** | Puerto 8081 | Puerto 8082 |

### Diagrama de flujo - Desarrollo:
```
Usuario → localhost:8000 → Node.js → MongoDB (localhost:27017)
                              ↓
                         Archivos estáticos
```

### Diagrama de flujo - Producción:
```
Usuario → localhost:80 → Caddy → /public/* → Archivos estáticos
                           ↓
                           /* → Node.js (tienda-dai:8000) → MongoDB (mongo:27017)
```

---

## 6. Guía de Uso

### 6.1 Requisitos Previos
- Docker y Docker Compose instalados
- Node.js (para compilar React)
- Git (opcional, para control de versiones)

### 6.2 Primer Despliegue (Producción)

```bash
# 1. Ir al directorio del proyecto
cd Practica7_TodorGliga_FlorinEmanuel

# 2. Compilar React
npm run build:react
# O manualmente:
# cd my-project && npm install && npm run build && cd ..

# 3. Levantar los contenedores
npm run prod:up
# O manualmente:
# docker compose -f docker-compose-prod.yml --env-file .env.prod up -d --build

# 4. Verificar que todo funciona
npm run prod:logs
# Ctrl+C para salir de los logs

# 5. Cargar datos iniciales (solo la primera vez)
docker exec mongo-dai mongoimport \
  --uri "mongodb://root:example@localhost:27017/DAI?authSource=admin" \
  --collection productos --jsonArray --file /tmp/datos.json

# (Primero copiar el archivo)
docker cp datos_mercadona.json mongo-dai:/tmp/datos.json
```

### 6.3 Acceder a la Aplicación

| URL | Descripción |
|-----|-------------|
| http://localhost/public/index.html | Página de índice |
| http://localhost/ | Tienda principal |
| http://localhost/busqueda-anticipada | Búsqueda en tiempo real |
| http://localhost/react | Aplicación React |
| http://localhost:8082 | Mongo Express (admin BD) |

### 6.4 Comandos Útiles

```bash
# Ver estado de contenedores
docker compose -f docker-compose-prod.yml ps

# Ver logs en tiempo real
npm run prod:logs

# Reiniciar un servicio específico
docker compose -f docker-compose-prod.yml restart tienda

# Reconstruir después de cambios en código
docker compose -f docker-compose-prod.yml up -d --build tienda

# Detener todo
npm run prod:down

# Limpiar todo (incluye volúmenes)
docker compose -f docker-compose-prod.yml down -v
```

### 6.5 Desarrollo Local

```bash
# 1. Levantar solo MongoDB (del docker-compose.yml original)
docker compose up -d mongo

# 2. Ejecutar la aplicación Node.js
npm run dev

# 3. (En otra terminal) Ejecutar React en modo desarrollo
cd my-project && npm run dev

# 4. Acceder a:
#    - Tienda: http://localhost:8000
#    - React: http://localhost:5173
```

---

## 7. Solución de Problemas

### 7.1 "Failed to fetch" en React

**Causa**: La URL de la API está mal configurada.

**Solución**:
1. Verificar que `Resultados.jsx` usa rutas relativas en producción
2. Recompilar React: `npm run build:react`
3. Reiniciar Caddy: `docker compose -f docker-compose-prod.yml restart caddy`

---

### 7.2 Cookies no funcionan / Admin no aparece

**Causa**: Cookie con `secure: true` pero sin HTTPS.

**Solución**: En `router_usuarios.js`, asegurar `secure: false` para desarrollo local.

---

### 7.3 MongoDB: "Wrong mongod version"

**Causa**: Los datos fueron creados con una versión diferente de MongoDB.

**Solución**:
```bash
# Usar la misma versión de MongoDB que los datos
# En docker-compose-prod.yml, cambiar:
image: mongo:8  # Si los datos son de MongoDB 8
```

---

### 7.4 Productos duplicados

**Causa**: Se ejecutó `seed.js` múltiples veces sin borrar datos.

**Solución**:
```bash
# Borrar y recargar
docker exec mongo-dai mongosh -u root -p example \
  --authenticationDatabase admin DAI \
  --eval "db.productos.drop()"

# Reimportar
docker cp datos_mercadona.json mongo-dai:/tmp/datos.json
docker exec mongo-dai mongoimport \
  --uri "mongodb://root:example@localhost:27017/DAI?authSource=admin" \
  --collection productos --jsonArray --file /tmp/datos.json
```

---

### 7.5 Dos MongoDB corriendo (puertos conflictivos)

**Causa**: Tienes el compose de desarrollo Y el de producción corriendo.

**Verificar**:
```bash
docker ps --format "table {{.Names}}\t{{.Ports}}"
```

**Solución**: Parar el que no necesitas:
```bash
# Parar desarrollo
docker compose down

# Parar producción
docker compose -f docker-compose-prod.yml down
```

---

### 7.6 Caddy no arranca (error en Caddyfile)

**Ver logs**:
```bash
docker logs caddy-dai
```

**Errores comunes**:
- `handle_errors` dentro de `handle_path` → Mover fuera
- Sintaxis incorrecta → Verificar llaves y espacios

---

## Resumen Final

Esta práctica demuestra cómo desplegar una aplicación web completa usando contenedores Docker:

1. **Separación de responsabilidades**: Cada servicio en su contenedor
2. **Proxy inverso**: Caddy maneja el tráfico entrante y archivos estáticos
3. **Seguridad**: MongoDB no expuesto, solo accesible internamente
4. **Reproducibilidad**: Mismo comportamiento en cualquier máquina con Docker
5. **Escalabilidad**: Fácil de subir a AWS, Google Cloud, DigitalOcean, etc.

---

**Autor**: Todor Gliga, Florin Emanuel  
**Asignatura**: Desarrollo de Aplicaciones para Internet (DAI)  
**Fecha**: Enero 2026  
**Universidad**: Universidad de Granada
