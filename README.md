# Tienda online full-stack (DAI, UGR)

Tienda online con Express y MongoDB, API REST, login con JWT y un frontend en React,
desplegada con Docker Compose detrás de Caddy. Los productos salen del catálogo de
Mercadona, extraído de su HTML con un parser propio.

[![Demo: recorrido por la tienda en funcionamiento](https://florintodor.dev/media/poster/tienda-online.jpg)](https://florintodor.dev/proyectos/tienda-online/)

**Vídeo de la demo y ficha del proyecto:** [florintodor.dev/proyectos/tienda-online](https://florintodor.dev/proyectos/tienda-online/)

**El código está en [`Practica7_TodorGliga_FlorinEmanuel/`](Practica7_TodorGliga_FlorinEmanuel/)**, que es la versión final.
`Practica2/` es la primera iteración (Express, MongoDB y plantillas, sin API ni usuarios).

## Qué hay montado

- **Servidor** Express 5 con tres routers: la tienda (`router_tienda.js`), usuarios
  (`router_usuarios.js`) y la API REST (`router_api.js`: CRUD de productos y búsqueda
  anticipada).
- **Usuarios** con contraseña en bcrypt y sesión en un JWT dentro de una cookie; el rol de
  administrador viaja en el token y las plantillas lo usan para enseñar la edición de
  productos.
- **Datos** en MongoDB con Mongoose (`model/`), cargados con `seed.js` a partir de
  `datos_mercadona.json`.
- **Frontend** en dos capas: plantillas Nunjucks con Bootstrap y una aplicación React +
  Vite + Tailwind (`my-project/`) que consume la API.
- **Despliegue** con `docker-compose-prod.yml`: MongoDB, mongo-express, la tienda y Caddy
  como proxy inverso, que sirve también los estáticos y la página 404.
- **Logs** con Winston (`config/logger.js`).

## Arrancarlo

```bash
cd Practica7_TodorGliga_FlorinEmanuel
cp .env.example .env.prod      # rellenar credenciales y SECRET_KEY; MONGO_HOST=mongo
npm run build:react
npm run prod:up                # http://localhost
```

La documentación de cada entrega está en
[`Practica7_TodorGliga_FlorinEmanuel/documentacion/`](Practica7_TodorGliga_FlorinEmanuel/documentacion/).

---

Prácticas de Desarrollo de Aplicaciones para Internet, Universidad de Granada, 2025-26.
