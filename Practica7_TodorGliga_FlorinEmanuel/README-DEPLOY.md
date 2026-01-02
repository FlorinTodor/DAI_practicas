# Práctica 7: Despliegue con Docker Compose

## Descripción
Despliegue de la tienda DAI en contenedores usando Docker Compose, con:
- **MongoDB**: Base de datos
- **Node.js (Express)**: Aplicación de la tienda
- **Caddy**: Proxy inverso / servidor web

## Estructura de Archivos

```
├── Dockerfile              # Imagen de la aplicación Node.js
├── docker-compose-prod.yml # Configuración de producción
├── Caddyfile              # Configuración del proxy inverso
├── .dockerignore          # Archivos ignorados en el build
├── .env.prod              # Variables de entorno de producción
├── public/
│   ├── index.html         # Página de índice principal
│   └── 404.html           # Página de error 404
└── my-project/
    └── dist/              # Build de React (generado)
```

## Requisitos Previos
- Docker y Docker Compose instalados
- Node.js (para compilar React)

## Instrucciones de Despliegue

### 1. Compilar la aplicación React

```bash
cd my-project
npm install
npm run build
cd ..
```

O desde el directorio raíz:
```bash
npm run build:react
```

### 2. Iniciar los contenedores

```bash
# Usando docker compose directamente
docker compose -f docker-compose-prod.yml --env-file .env.prod up -d --build

# O usando el script npm
npm run prod:up
```

### 3. Verificar que todo funciona

```bash
# Ver logs
docker compose -f docker-compose-prod.yml logs -f

# O usando el script npm
npm run prod:logs
```

### 4. Acceder a la aplicación

- **Página de índice**: http://localhost/public/index.html
- **Tienda principal**: http://localhost/
- **Búsqueda anticipada**: http://localhost/busqueda-anticipada
- **Aplicación React**: http://localhost/public/react/index.html (o http://localhost/react)

### 5. Detener los contenedores

```bash
# Usando docker compose
docker compose -f docker-compose-prod.yml down

# O usando el script npm
npm run prod:down
```

## Comandos npm disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia la app en modo desarrollo |
| `npm run start` | Inicia la app en modo producción |
| `npm run build:react` | Compila la aplicación React |
| `npm run prod:up` | Levanta los contenedores de producción |
| `npm run prod:down` | Detiene los contenedores |
| `npm run prod:logs` | Muestra los logs de los contenedores |
| `npm run prod:restart` | Reinicia los contenedores |

## Arquitectura

```
                    ┌─────────────────┐
                    │    Internet     │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  Puerto 80/443  │
                    │     (Caddy)     │
                    └────────┬────────┘
                             │
           ┌─────────────────┼─────────────────┐
           │                 │                 │
    ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐
    │   /public   │   │   /react    │   │     /*      │
    │  (estático) │   │  (estático) │   │   (proxy)   │
    └─────────────┘   └─────────────┘   └──────┬──────┘
                                               │
                                        ┌──────▼──────┐
                                        │  tienda-dai │
                                        │  (Node.js)  │
                                        │  Puerto 8000│
                                        └──────┬──────┘
                                               │
                                        ┌──────▼──────┐
                                        │  mongo-dai  │
                                        │  (MongoDB)  │
                                        │  Puerto 27017│
                                        └─────────────┘
```

## Notas

- Los archivos estáticos (`/public/*`) son servidos directamente por Caddy
- La aplicación React se sirve desde `/public/react/`
- Todo el tráfico dinámico se redirige a la aplicación Node.js
- MongoDB NO está expuesto externamente por seguridad
- La página 404 personalizada se muestra cuando un archivo estático no existe

## Variables de Entorno (.env.prod)

| Variable | Descripción |
|----------|-------------|
| `USER_DB` | Usuario de MongoDB |
| `PASS` | Contraseña de MongoDB |
| `SECRET_KEY` | Clave secreta para JWT |
| `MONGO_HOST` | Host de MongoDB (nombre del contenedor) |
| `PORT` | Puerto de la aplicación Node.js |

## Autor
Todor Gliga, Florin Emanuel - DAI 2025/2026
