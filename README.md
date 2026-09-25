# Full-stack online shop

**English** · [Español](#tienda-online-full-stack)

An online shop with Express and MongoDB, a REST API, JWT login and a React front end,
deployed with Docker Compose behind Caddy. The products come from the Mercadona catalogue,
extracted from its HTML with a custom parser.

[![Demo: a walkthrough of the running shop](https://florintodor.dev/media/poster/tienda-online.jpg)](https://florintodor.dev/en/proyectos/tienda-online/)

**Demo video and project page:** [florintodor.dev/en/proyectos/tienda-online](https://florintodor.dev/en/proyectos/tienda-online/)

**The code is in [`Practica7_TodorGliga_FlorinEmanuel/`](Practica7_TodorGliga_FlorinEmanuel/)**, the final version.
`Practica2/` is the first iteration (Express, MongoDB and templates, no API or users).

## What's in it

- **Server:** Express 5 with three routers: the shop (`router_tienda.js`), users
  (`router_usuarios.js`) and the REST API (`router_api.js`: product CRUD and search-as-you-type).
- **Users:** bcrypt-hashed passwords and the session in a JWT inside a cookie; the admin
  role travels in the token and the templates use it to show product editing.
- **Data:** MongoDB with Mongoose (`model/`), loaded by `seed.js` from
  `datos_mercadona.json`.
- **Front end** in two layers: Nunjucks templates with Bootstrap, and a React + Vite +
  Tailwind app (`my-project/`) that consumes the API.
- **Deployment** with `docker-compose-prod.yml`: MongoDB, mongo-express, the shop and Caddy
  as a reverse proxy, which also serves the static files and the 404 page.
- **Logging** with Winston (`config/logger.js`).

## Running it

```bash
cd Practica7_TodorGliga_FlorinEmanuel
cp .env.example .env.prod      # fill in credentials and SECRET_KEY; MONGO_HOST=mongo
npm run build:react
npm run prod:up                # http://localhost
```

The documentation for each assignment (in Spanish) is in
[`Practica7_TodorGliga_FlorinEmanuel/documentacion/`](Practica7_TodorGliga_FlorinEmanuel/documentacion/).

Coursework for Web Application Development (DAI), University of Granada, 2025-26.

---

# Tienda online full-stack

[English](#full-stack-online-shop) · **Español**

Tienda online con Express y MongoDB, API REST, login con JWT y un frontend en React,
desplegada con Docker Compose detrás de Caddy. Los productos salen del catálogo de
Mercadona, extraído de su HTML con un parser propio.

**Vídeo de la demo y ficha del proyecto:** [florintodor.dev/proyectos/tienda-online](https://florintodor.dev/proyectos/tienda-online/)

**El código está en [`Practica7_TodorGliga_FlorinEmanuel/`](Practica7_TodorGliga_FlorinEmanuel/)**, que es la versión final.
`Practica2/` es la primera iteración (Express, MongoDB y plantillas, sin API ni usuarios).

## Qué hay montado

- **Servidor:** Express 5 con tres routers: la tienda (`router_tienda.js`), usuarios
  (`router_usuarios.js`) y la API REST (`router_api.js`: CRUD de productos y búsqueda
  anticipada).
- **Usuarios:** contraseña en bcrypt y sesión en un JWT dentro de una cookie; el rol de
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

Prácticas de Desarrollo de Aplicaciones para Internet (DAI), Universidad de Granada, 2025-26.
