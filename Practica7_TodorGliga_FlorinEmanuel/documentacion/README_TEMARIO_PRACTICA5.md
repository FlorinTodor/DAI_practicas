# 📚 Relación del Proyecto Práctica 5 con el Temario de DAI

Este documento relaciona todo el código implementado en la **Práctica 5** y el proyecto **my-project (React)** con los conceptos teóricos de cada tema de la asignatura.

---

## 🎯 Índice
1. [Tema 1: ES6 - JavaScript Moderno](#tema-1-es6---javascript-moderno)
2. [Tema 2: Bases de Datos](#tema-2-bases-de-datos)
3. [Tema 3: MVC - Backend (Node.js y Express)](#tema-3-mvc---backend-nodejs-y-express)
4. [Tema 4: Arquitectura Web y Protocolos](#tema-4-arquitectura-web-y-protocolos)
5. [Tema 5: Autenticación](#tema-5-autenticación)
6. [Tema 6: APIs RESTful](#tema-6-apis-restful)
7. [Tema 7: Frameworks (CSS y JS)](#tema-7-frameworks-css-y-js)
8. [Tema 8: DevOps - Despliegue](#tema-8-devops---despliegue)

---

## Tema 1: ES6 - JavaScript Moderno

### ✅ Funciones Flecha (Arrow Functions)

Las funciones flecha se usan extensivamente en todo el proyecto. Heredan el `this` del contexto donde fueron creadas.

**Archivo: `public/js/cambio-precio.js`**
```javascript
// Función flecha como manejador de evento
const cambiar_precio = (evt) => {
    const boton = evt.target.closest('.btn-cambiar-precio');
    // ...
};

// Funciones flecha en callbacks de promesas
.then(res => res.json())
.then(res => {
    console.log('Precio actualizado:', res);
})
.catch(err => {
    console.error('Error:', err);
});
```

**Archivo: `model/db.js`**
```javascript
// Callbacks con funciones flecha
dbConnection.once("open", (_) => {
    console.log(`Database connected: ${url}`);
});

dbConnection.on("error", (err) => {
    console.error(`connection error: ${err}`);
});
```

**Archivo: `my-project/src/App.jsx` (React)**
```javascript
// Función flecha para manejar eventos
const handleInput = (evt) => {
    const value = evt.target.value;
    setBusqueda(value);
};
```

---

### ✅ Igualdad Estricta (=== vs ==)

Usamos `===` para comparaciones estrictas de valor Y tipo:

**Archivo: `routes/router_api.js`**
```javascript
// Comparación estricta para verificar undefined
if (precio_euros === undefined && precio_rebajado === undefined) {
    return res.status(400).json({ error: 'Debe proporcionar precio_euros o precio_rebajado' });
}

// Comparación estricta con undefined
if (precio_rebajado !== undefined && precio_euros === undefined) {
    updateData.precio_rebajado = precio_rebajado;
}
```

---

### ✅ Asincronía: Promesas y Async/Await

JavaScript es **asíncrono y no bloqueante**. Usamos `async/await` para manejar operaciones asíncronas de forma limpia, evitando el "Callback Hell".

**Archivo: `public/js/busqueda-anticipada.js`**
```javascript
// Función asíncrona con await
async function buscarProductos(query) {
    // Llamada asíncrona a la API
    const response = await fetch(`/api/busqueda-anticipada/${encodeURIComponent(query)}`);
    const data = await response.json();
    
    // Actualizar UI con los datos
    contador.textContent = data.count;
}
```

**Archivo: `public/js/cambio-precio.js`**
```javascript
// Promesas encadenadas con .then() y .catch()
fetch(`/api/productos/${productoId}`, {
    method: "PUT",
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ precio_euros: nuevoPrecio })
})
.then(res => {
    if (!res.ok) throw new Error(`Error ${res.status}`);
    return res.json();
})
.then(res => {
    // Éxito - actualizar UI
})
.catch(err => {
    // Manejar errores
    console.error('Error:', err);
});
```

**Archivo: `routes/router_tienda.js`**
```javascript
// async/await en el servidor
router.get('/', async (req, res) => {
    try {
        const totalProductos = await Producto.countDocuments({});
        const producto = await Producto.findOne().skip(indice).limit(1);
        res.render('portada.html', { productos });
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});
```

---

### ✅ Módulos ES6 (import/export)

Usamos el sistema de módulos de ES6 en todo el proyecto:

**Archivo: `tienda.js`**
```javascript
// Importaciones ES6
import express from "express";
import session from "express-session";
import nunjucks from "nunjucks";
import jwt from "jsonwebtoken";
import TiendaRouter from "./routes/router_tienda.js";
import ApiRouter from "./routes/router_api.js";
```

**Archivo: `model/Producto.js`**
```javascript
// Export default
const Producto = mongoose.model('Producto', productoSchema);
export default Producto;
```

---

### ✅ Template Literals (Backticks)

Strings con interpolación usando backticks:

```javascript
// En cambio-precio.js
const inputPrecio = document.querySelector(`input[data-input-producto="${productoId}"]`);

// En db.js
const url = `mongodb://${process.env.USER_DB}:${process.env.PASS}@localhost:27017/DAI?authSource=admin`;

// En router_api.js
logger.info(`GET /api/productos/${id} - Producto: ${producto.texto_1}`);
```

---

### ✅ Destructuring (Desestructuración)

Extraer valores de objetos/arrays de forma elegante:

```javascript
// Destructuring de req.params
const { id } = req.params;

// Destructuring de req.body
const { precio_euros, precio_rebajado } = req.body;

// Destructuring de credenciales
const { username, password } = req.body;
```

---

## Tema 2: Bases de Datos

### ✅ Arquitectura de 3 Capas

El proyecto implementa la arquitectura clásica:

| Capa | Implementación |
|------|----------------|
| **Presentación** | `views/` (HTML), `my-project/` (React) |
| **Aplicación** | `routes/`, `tienda.js` (Express) |
| **Datos** | `model/` (Mongoose), MongoDB |

---

### ✅ NoSQL - MongoDB

Usamos MongoDB como base de datos NoSQL:

**Archivo: `docker-compose.yml`**
```yaml
services:
  mongo:
    image: mongo
    restart: unless-stopped
    volumes:
      - ./data:/data/db
    ports:
      - 27017:27017
```

**Características implementadas:**
- **Documentos BSON**: Los productos se almacenan como documentos JSON
- **Colecciones**: `productos`, `usuarios`
- **Escalabilidad horizontal**: Docker permite escalar fácilmente

---

### ✅ Mongoose - ODM para MongoDB

Mongoose nos permite definir **esquemas** aunque MongoDB sea "sin esquema":

**Archivo: `model/Producto.js`**
```javascript
import mongoose from 'mongoose';

const productoSchema = new mongoose.Schema({
    categoría: {
        type: String,
        required: true,    // Validación: campo obligatorio
        trim: true,        // Eliminar espacios
    },
    texto_1: {
        type: String,
        required: true,
        trim: true,
    },
    precio_euros: {
        type: Number,      // Tipo de dato
        required: true,
    },
    precio_rebajado: { 
        type: Number,
        required: false,
        default: 0         // Valor por defecto
    }
});

const Producto = mongoose.model('Producto', productoSchema);
export default Producto;
```

**Archivo: `model/Usuario.js`** - Con validaciones avanzadas:
```javascript
const usuarioSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,      // Índice único
        trim: true,
        minlength: 3       // Longitud mínima
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    email: {
        type: String,
        unique: true,
        lowercase: true    // Convertir a minúsculas
    }
});
```

---

### ✅ CRUD - Operaciones Básicas

| Operación | Método HTTP | Implementación |
|-----------|-------------|----------------|
| **C**reate | POST | `POST /api/productos` |
| **R**ead | GET | `GET /api/productos`, `GET /api/productos/:id` |
| **U**pdate | PUT | `PUT /api/productos/:id` |
| **D**elete | DELETE | `DELETE /api/productos/:id` |

**Archivo: `routes/router_api.js`**
```javascript
// CREATE - Crear producto
router.post('/productos', async (req, res) => {
    const nuevoProducto = new Producto(req.body);
    const productoGuardado = await nuevoProducto.save();
    res.status(201).json({ producto: productoGuardado });
});

// READ - Leer todos
router.get('/productos', async (req, res) => {
    const productos = await Producto.find();
    res.json(productos);
});

// READ - Leer uno
router.get('/productos/:id', async (req, res) => {
    const producto = await Producto.findById(id);
    res.json(producto);
});

// UPDATE - Actualizar precio
router.put('/productos/:id', async (req, res) => {
    const productoActualizado = await Producto.findByIdAndUpdate(
        id, updateData, { new: true, runValidators: true }
    );
    res.json({ producto: productoActualizado });
});

// DELETE - Eliminar
router.delete('/productos/:id', async (req, res) => {
    const productoEliminado = await Producto.findByIdAndDelete(id);
    res.json({ producto: productoEliminado });
});
```

---

## Tema 3: MVC - Backend (Node.js y Express)

### ✅ Patrón MVC Implementado

```
┌─────────────────────────────────────────────────────────────┐
│                      ARQUITECTURA MVC                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────┐    Request    ┌──────────────┐                 │
│  │ Usuario │ ──────────────▶│ CONTROLADOR  │                 │
│  │(Browser)│               │   routes/    │                 │
│  └─────────┘               │router_*.js   │                 │
│       ▲                    └──────┬───────┘                 │
│       │                          │                          │
│       │                          ▼                          │
│       │                    ┌──────────────┐                 │
│       │                    │   MODELO     │                 │
│       │                    │   model/     │                 │
│       │                    │Producto.js   │                 │
│       │                    │Usuario.js    │                 │
│       │                    └──────┬───────┘                 │
│       │                          │                          │
│       │                          ▼                          │
│       │                    ┌──────────────┐                 │
│       │    Response        │    VISTA     │                 │
│       └────────────────────│   views/     │                 │
│                            │  *.html      │                 │
│                            │(Nunjucks)    │                 │
│                            └──────────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

---

### ✅ Modelo (Model)

Los modelos interactúan con la base de datos:

```
model/
├── db.js          # Conexión a MongoDB
├── Producto.js    # Esquema de productos
└── Usuario.js     # Esquema de usuarios
```

---

### ✅ Vista (View) - Motor de Plantillas Nunjucks

Las vistas generan HTML dinámico en el servidor (SSR):

**Archivo: `tienda.js`**
```javascript
import nunjucks from "nunjucks";

nunjucks.configure('views', {
    autoescape: true,
    noCache: IN === 'development',
    watch: IN === 'development',
    express: app
});
app.set('view engine', 'html');
```

**Archivo: `views/base.html`** - Sintaxis Nunjucks:
```html
<!-- Variables con {{ }} -->
<span class="badge bg-success">{{ precioTotal }} €</span>

<!-- Condicionales con {% if %} -->
{% if usuario %}
    <span>{{ usuario }}</span>
    {% if admin %}
        <span class="badge bg-danger">ADMIN</span>
    {% endif %}
{% else %}
    <a href="/usuarios/login">Identificarse</a>
{% endif %}

<!-- Herencia de plantillas -->
{% extends "base.html" %}
{% block content %}
    <!-- Contenido específico -->
{% endblock %}
```

---

### ✅ Controlador (Controller) - Express Routing

Los routers actúan como controladores:

**Archivo: `tienda.js`** - Configuración de rutas:
```javascript
// Router de la API
app.use("/api", ApiRouter);

// Router de usuarios
app.use("/usuarios", UsuariosRouter);

// Router de la tienda (principal)
app.use("/", TiendaRouter);
```

**Archivo: `routes/router_tienda.js`** - Flujo MVC completo:
```javascript
router.get('/', async (req, res) => {
    // 1. CONTROLADOR recibe la petición
    
    // 2. Pide datos al MODELO
    const totalProductos = await Producto.countDocuments({});
    const productos = [];
    for (const indice of indicesAleatorios) {
        const producto = await Producto.findOne().skip(indice);
        productos.push(producto);
    }
    
    // 3. Envía datos a la VISTA
    res.render('portada.html', { productos });
});
```

---

### ✅ Middleware en Express

Los middlewares procesan peticiones antes de llegar al destino:

**Archivo: `tienda.js`**
```javascript
// Middleware para parsear JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de cookies
app.use(cookieParser());

// Middleware de sesiones
app.use(session({
    secret: 'my-secret',
    resave: false,
    saveUninitialized: false
}));

// Middleware de autenticación (personalizado)
const autentificacion = (req, res, next) => {
    const token = req.cookies.access_token;
    if (token) {
        try {
            const data = jwt.verify(token, process.env.SECRET_KEY);
            req.username = data.usuario;
            req.admin = data.admin || false;
            app.locals.usuario = data.usuario;  // Disponible en plantillas
        } catch (error) {
            app.locals.usuario = undefined;
        }
    }
    next();  // Continuar al siguiente middleware
};
app.use(autentificacion);

// Middleware para pasar carrito a las vistas
app.use((req, res, next) => {
    res.locals.carrito = req.session.carrito || [];
    res.locals.numProductos = req.session.carrito?.length || 0;
    res.locals.precioTotal = req.session.precioTotal || 0;
    next();
});
```

---

## Tema 4: Arquitectura Web y Protocolos

### ✅ Modelo Cliente-Servidor

```
┌──────────────────┐         HTTP Request          ┌──────────────────┐
│                  │  ──────────────────────────▶  │                  │
│     CLIENTE      │                               │     SERVIDOR     │
│    (Browser)     │                               │   (Node.js +     │
│   - HTML/CSS/JS  │  ◀──────────────────────────  │    Express)      │
│   - React (SPA)  │         HTTP Response         │   - API REST     │
│                  │                               │   - Nunjucks     │
└──────────────────┘                               └──────────────────┘
      PROACTIVO                                        REACTIVO
   (Inicia petición)                              (Espera y responde)
```

---

### ✅ Protocolo HTTP - Verbos y CRUD

| Verbo HTTP | Operación CRUD | Uso en el proyecto |
|------------|----------------|-------------------|
| **GET** | Read | Obtener productos, páginas |
| **POST** | Create | Login, registro, crear producto |
| **PUT** | Update | Actualizar precio |
| **DELETE** | Delete | Eliminar producto |

**Archivo: `routes/router_usuarios.js`**
```javascript
// GET - Mostrar formulario
router.get('/login', (req, res) => {
    res.render("login.html");
});

// POST - Procesar datos del formulario
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    // Validar credenciales...
});
```

---

### ✅ HTTP Sin Estado (Stateless) + Sesiones

HTTP es **sin estado** pero usamos **cookies de sesión** para mantener información:

**Archivo: `tienda.js`** - Configuración de sesiones:
```javascript
app.use(session({
    secret: 'my-secret',
    resave: false,
    saveUninitialized: false
}));
```

**Archivo: `routes/router_tienda.js`** - Uso del carrito en sesión:
```javascript
router.get('/al_carrito/:id', async (req, res) => {
    // Inicializar carrito en sesión si no existe
    if (!req.session.carrito) {
        req.session.carrito = [];
        req.session.precioTotal = 0;
    }
    
    // Añadir producto al carrito (persiste entre peticiones)
    req.session.carrito.push({
        _id: producto._id,
        texto_1: producto.texto_1,
        precio: producto.precio_euros
    });
    
    // Actualizar precio total
    req.session.precioTotal = parseFloat(
        (parseFloat(req.session.precioTotal) + precio).toFixed(2)
    );
});
```

---

### ✅ Cookies

Tipos de cookies implementadas:

**Archivo: `routes/router_usuarios.js`**
```javascript
// Cookie con token JWT
res.cookie("access_token", token, {
    httpOnly: true,    // NO accesible por JavaScript (seguridad XSS)
    secure: process.env.IN === 'production',  // Solo HTTPS en producción
    maxAge: 24 * 60 * 60 * 1000  // 24 horas (Persistent Cookie)
});

// Eliminar cookie (logout)
router.get('/logout', (req, res) => {
    res.clearCookie('access_token').redirect('/');
});
```

---

### ✅ Peticiones Asíncronas (AJAX/Fetch)

No recargamos la página completa, solo actualizamos partes:

**Archivo: `public/js/cambio-precio.js`**
```javascript
// Petición asíncrona con Fetch API
fetch(`/api/productos/${productoId}`, {
    method: "PUT",
    headers: {
        'Content-Type': 'application/json;charset=utf-8'
    },
    body: JSON.stringify({ precio_euros: nuevoPrecio })
})
.then(res => res.json())
.then(res => {
    // Actualizar SOLO el elemento del precio (sin recargar página)
    const precioDisplay = document.querySelector(`[data-precio-display="${productoId}"]`);
    precioDisplay.textContent = `${res.producto.precio_euros.toFixed(2)} €`;
});
```

---

## Tema 5: Autenticación

### ✅ Autenticación con Cookies + JWT

Implementamos autenticación basada en **cookies** que contienen un **token JWT**:

**Archivo: `routes/router_usuarios.js`**
```javascript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    // 1. Buscar usuario en BD
    const user = await Usuario.findOne({ username });
    
    // 2. Verificar contraseña (hasheada con bcrypt)
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
        return res.render("login.html", { error: "Credenciales incorrectas" });
    }
    
    // 3. Generar token JWT
    const token = jwt.sign(
        { 
            usuario: user.username,
            admin: user.admin || false 
        }, 
        process.env.SECRET_KEY,
        { expiresIn: '24h' }
    );
    
    // 4. Enviar token en cookie HttpOnly
    res.cookie("access_token", token, {
        httpOnly: true,  // Protección XSS
        secure: process.env.IN === 'production',
        maxAge: 24 * 60 * 60 * 1000
    }).redirect('/');
});
```

---

### ✅ Middleware de Autenticación

**Archivo: `tienda.js`**
```javascript
const autentificacion = (req, res, next) => {
    const token = req.cookies.access_token;
    
    if (token) {
        try {
            // Verificar y decodificar JWT
            const data = jwt.verify(token, process.env.SECRET_KEY);
            req.username = data.usuario;
            req.admin = data.admin || false;
            
            // Disponible en todas las plantillas Nunjucks
            app.locals.usuario = data.usuario;
            app.locals.admin = data.admin || false;
        } catch (error) {
            // Token inválido o expirado
            app.locals.usuario = undefined;
        }
    }
    next();
};

app.use(autentificacion);  // Aplicar a TODAS las rutas
```

---

### ✅ Encriptación de Contraseñas (bcrypt)

**Archivo: `model/Usuario.js`**
```javascript
import bcrypt from 'bcrypt';

// Middleware pre-save para encriptar contraseña
usuarioSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    // Generar salt y hash
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Método para comparar contraseñas
usuarioSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};
```

---

## Tema 6: APIs RESTful

### ✅ Características RESTful Implementadas

| Requisito REST | Implementación |
|----------------|----------------|
| Usa verbos HTTP | GET, POST, PUT, DELETE |
| Sin estado | Cada petición es independiente |
| URLs limpias | `/api/productos`, `/api/productos/:id` |
| Formato estándar | JSON |

---

### ✅ Endpoints de la API

**Archivo: `routes/router_api.js`**

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/productos` | GET | Lista todos los productos |
| `/api/productos/:id` | GET | Obtiene un producto |
| `/api/productos` | POST | Crea un producto |
| `/api/productos/:id` | PUT | Actualiza precio |
| `/api/productos/:id` | DELETE | Elimina producto |
| `/api/busqueda-anticipada/:query` | GET | Búsqueda en tiempo real |

---

### ✅ MPA vs SPA

El proyecto implementa **AMBOS** modelos:

#### MPA (Multi-Page Application) - Práctica 5.1, 5.2, 5.3
```
views/
├── base.html
├── portada.html
├── busqueda.html
├── busqueda-anticipada.html   ← Combina SSR + AJAX
├── login.html
└── registro.html
```

#### SPA (Single-Page Application) - my-project
```
my-project/src/
├── App.jsx          ← Componente raíz
├── main.jsx         ← Punto de entrada
└── components/
    ├── Navegacion.jsx
    └── Resultados.jsx
```

---

### ✅ DOM - Manipulación del Document Object Model

**Archivo: `public/js/busqueda-anticipada.js`**
```javascript
// SELECCIÓN de elementos del DOM
const template = document.getElementById('plantilla');
const tarjetas = document.getElementById('tarjetas');
const resultados = document.getElementById('resultados-container');
const input = document.getElementById('busqueda-input');

// MANIPULACIÓN del DOM
tarjetas.innerHTML = '';  // Limpiar contenido

// CLONAR template
const clonado = template.content.cloneNode(true);

// MODIFICAR elementos clonados
clonado.querySelector('[data-img]').src = producto.url_img;
clonado.querySelector('[data-texto1]').textContent = producto.texto_1;

// INSERTAR en el DOM
tarjetas.appendChild(clonado);

// EVENTOS del DOM
document.addEventListener('DOMContentLoaded', () => {
    input.addEventListener('input', (e) => buscarProductos(e.target.value));
});
```

**Archivo: `public/js/cambio-precio.js`**
```javascript
// querySelector con selectores CSS avanzados
const inputPrecio = document.querySelector(`input[data-input-producto="${productoId}"]`);
const precioDisplay = document.querySelector(`[data-precio-display="${productoId}"]`);

// querySelectorAll para múltiples elementos
const botones = document.querySelectorAll('.btn-cambiar-precio');

// Modificar clases CSS
precioDisplay.classList.add('text-danger', 'fw-bold');
precioDisplay.classList.remove('text-danger');
```

---

### ✅ Fetch API - Peticiones HTTP Asíncronas

**Archivo: `public/js/busqueda-anticipada.js`**
```javascript
// GET con Fetch (async/await)
const response = await fetch(`/api/busqueda-anticipada/${encodeURIComponent(query)}`);
const data = await response.json();
```

**Archivo: `public/js/cambio-precio.js`**
```javascript
// PUT con Fetch (Promesas)
fetch(`/api/productos/${productoId}`, {
    method: "PUT",
    headers: {
        'Content-Type': 'application/json;charset=utf-8'
    },
    body: JSON.stringify({ precio_euros: nuevoPrecio })
})
.then(res => res.json())
.then(data => { /* actualizar UI */ });
```

---

## Tema 7: Frameworks (CSS y JS)

### ✅ Bootstrap - Framework de Componentes

Usado en la parte MPA (views/):

**Archivo: `views/base.html`**
```html
<!-- Bootstrap CSS -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css">

<!-- Componentes Bootstrap usados -->
<nav class="navbar bg-body-tertiary">
<button class="btn btn-outline-success">
<span class="badge bg-danger">
<div class="dropdown">
<div class="spinner-border text-success">
```

---

### ✅ Tailwind CSS - Framework de Utilidades

Usado tanto en MPA como en SPA:

**Archivo: `views/busqueda-anticipada.html`**
```html
<!-- Clases de utilidad Tailwind -->
<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
<div class="bg-white rounded overflow-hidden hover:shadow-md transition-shadow">
<img class="h-28 w-28 object-contain">
<p class="text-xs text-gray-700 mb-2 h-8 line-clamp-2">
<button class="w-full border border-green-600 text-green-700 rounded-full">
```

**Archivo: `my-project/src/components/Navegacion.jsx`**
```jsx
<nav className="bg-gray-100 shadow-sm sticky top-0 z-50 border-b border-gray-200">
<input className="w-full px-4 py-2 rounded-full border-2 border-green-500 focus:border-green-600">
```

---

### ✅ Nunjucks - Motor de Plantillas (SSR/MPA)

**Características implementadas:**

```html
<!-- Variables -->
{{ producto.texto_1 }}
{{ precioTotal }}

<!-- Condicionales -->
{% if usuario %}
    Bienvenido {{ usuario }}
{% endif %}

<!-- Bucles -->
{% for producto in productos %}
    <div>{{ producto.texto_1 }}</div>
{% endfor %}

<!-- Herencia de plantillas -->
{% extends "base.html" %}
{% block content %}{% endblock %}
```

---

### ✅ React - Librería para UI (CSR/SPA)

**Características implementadas:**

**Archivo: `my-project/src/App.jsx`**
```jsx
import { useState } from "react"

function App() {
  // Hook useState para estado reactivo
  const [busqueda, setBusqueda] = useState('')

  // Función flecha para eventos
  const handleInput = (evt) => {
    setBusqueda(evt.target.value)
  }

  return (
    <>
      {/* Props para comunicación entre componentes */}
      <Navegacion onInput={handleInput}/>
      <Resultados de={busqueda} />
    </>
  )
}
```

**Archivo: `my-project/src/components/Resultados.jsx`**
```jsx
import useSWR from 'swr'

// Fetcher para SWR
const fetcher = (url) => fetch(url).then(res => res.json())

// Componente funcional con JSX
function TarjetaProducto({ producto }) {
  const tieneRebaja = producto.precio_rebajado > 0
  
  return (
    <div className="bg-white rounded">
      <img src={producto.url_img} alt={producto.texto_1} />
      <p>{producto.texto_1}</p>
      
      {/* Renderizado condicional */}
      {tieneRebaja ? (
        <span className="line-through">{producto.precio_euros} €</span>
      ) : null}
    </div>
  )
}

export default function Resultados({ de }) {
  // Hook SWR para data fetching con cache
  const { data, error, isLoading } = useSWR(
    `http://localhost:8000/api/busqueda-anticipada/${de}`,
    fetcher
  )

  return (
    <div>
      {isLoading ? <Spinner /> : null}
      {data ? ponProductos(data) : null}
      {error ? <Error message={error.message} /> : null}
    </div>
  )
}
```

---

### ✅ Virtual DOM en React

React usa un **Virtual DOM** para optimizar renderizados:

```
Estado cambia (setBusqueda)
        │
        ▼
┌───────────────────┐
│   Virtual DOM     │ ← React crea nueva representación
│   (en memoria)    │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│    Diffing        │ ← Compara VDOM antiguo vs nuevo
│   (algoritmo)     │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│   DOM Real        │ ← Solo actualiza lo que cambió
│   (navegador)     │
└───────────────────┘
```

---

### ✅ CSR vs SSR

| Aspecto | SSR (Nunjucks) | CSR (React) |
|---------|----------------|-------------|
| **Dónde se genera HTML** | Servidor | Cliente (navegador) |
| **Primera carga** | HTML completo | HTML vacío + JS |
| **SEO** | ✅ Excelente | ⚠️ Requiere configuración |
| **Interactividad** | Recarga página | Sin recarga |
| **Archivos** | `views/*.html` | `my-project/src/*.jsx` |

**SSR - `views/portada.html`:**
```
1. Usuario pide /
2. Servidor ejecuta router_tienda.js
3. Obtiene productos de MongoDB
4. Nunjucks genera HTML completo
5. Envía HTML listo al navegador
```

**CSR - `my-project/`:**
```
1. Usuario accede a React app
2. Servidor envía HTML vacío + bundle JS
3. React se ejecuta en el navegador
4. Fetch a /api/busqueda-anticipada
5. React actualiza solo los componentes necesarios
```

---

## Tema 8: DevOps - Despliegue

### ✅ Docker y Docker Compose

**Archivo: `docker-compose.yml`**
```yaml
services:
  mongo:
    image: mongo
    restart: unless-stopped      # Se reinicia automáticamente
    volumes:
      - ./data:/data/db          # Persistencia de datos
    ports:
      - 27017:27017
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${USER_DB}  # Variables de entorno
      MONGO_INITDB_ROOT_PASSWORD: ${PASS}

  mongo-express:
    image: mongo-express
    depends_on:
      - mongo                    # Dependencia entre contenedores
    ports:
      - 8081:8081
```

---

### ✅ Variables de Entorno

Usamos variables de entorno para configuración sensible:

**Archivo: `model/db.js`**
```javascript
const url = `mongodb://${process.env.USER_DB}:${process.env.PASS}@localhost:27017/DAI?authSource=admin`
```

**Archivo: `tienda.js`**
```javascript
const IN = process.env.IN || 'development';
const PORT = process.env.PORT || 8000;
```

---

### ✅ Logging

**Archivo: `config/logger.js`** (usado en `router_api.js`):
```javascript
logger.info(`GET /api/productos - ${productos.length} productos encontrados`);
logger.warn(`PUT /api/productos/${id} - Producto no encontrado`);
logger.error(`DELETE /api/productos/${id} - Error: ${error.message}`);
```

---

### ✅ CORS para desarrollo

**Archivo: `tienda.js`**
```javascript
import cors from "cors";

// Permitir peticiones desde React (Vite en puerto 5173)
app.use(cors());
```

---

## 📊 Resumen de Tecnologías Implementadas

| Categoría | Tecnología | Uso |
|-----------|------------|-----|
| **Backend** | Node.js + Express | Servidor y API |
| **Base de Datos** | MongoDB + Mongoose | Almacenamiento NoSQL |
| **Auth** | JWT + bcrypt + Cookies | Autenticación segura |
| **Frontend MPA** | Nunjucks + Bootstrap | Páginas SSR |
| **Frontend SPA** | React + Tailwind + SWR | Aplicación CSR |
| **DevOps** | Docker Compose | Contenedores |

---

## 🎓 Conclusión

Este proyecto implementa de forma práctica **todos los conceptos del temario de DAI**:

1. **ES6**: Funciones flecha, async/await, módulos, destructuring
2. **Bases de Datos**: MongoDB + Mongoose con esquemas y CRUD
3. **MVC**: Separación clara en Model, View, Controller
4. **HTTP**: Verbos, cookies, sesiones, peticiones asíncronas
5. **Autenticación**: JWT + bcrypt + cookies HttpOnly
6. **API REST**: Endpoints limpios, JSON, verbos HTTP correctos
7. **Frameworks**: Bootstrap, Tailwind, Nunjucks, React
8. **DevOps**: Docker, variables de entorno, logging

---

**Autores**: Todor Gliga, Florin Emanuel  
**Asignatura**: Desarrollo de Aplicaciones para Internet (DAI)  
**Fecha**: Diciembre 2025
