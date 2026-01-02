# 📚 Documentación Práctica 2 - Tienda Online DAI

## 📋 Índice
1. [Descripción General](#descripción-general)
2. [Tecnologías Utilizadas](#tecnologías-utilizadas)
3. [Estructura del Proyecto](#estructura-del-proyecto)
4. [Ficheros y su Funcionalidad](#ficheros-y-su-funcionalidad)
5. [Relaciones entre Componentes](#relaciones-entre-componentes)
6. [Flujo de Datos](#flujo-de-datos)
7. [Instrucciones de Uso](#instrucciones-de-uso)

---

## 🎯 Descripción General

Este proyecto implementa una **tienda online** completa con las siguientes funcionalidades:
- Visualización de productos aleatorios en la portada
- Sistema de búsqueda de productos
- Carrito de compra basado en sesiones
- Interfaz responsive con Bootstrap
- Base de datos MongoDB para almacenar productos
- Scraping de datos HTML de Mercadona

---

## 💻 Tecnologías Utilizadas

### Backend
- **Node.js** v22.19.0 con módulos ES6
- **Express** v5.1.0 - Framework web
- **Mongoose** v8.19.0 - ODM para MongoDB
- **express-session** v1.18.2 - Gestión de sesiones

### Frontend
- **Nunjucks** v3.2.4 - Motor de plantillas
- **Bootstrap** v5.3.8 - Framework CSS
- **Bootstrap Icons** - Iconografía

### Base de Datos
- **MongoDB** - Base de datos NoSQL
- **Docker** - Contenedorización de MongoDB

### Herramientas
- **node-html-parser** - Scraping de HTML
- **Chokidar** v3.6.0 - File watching

---

## 📁 Estructura del Proyecto

```
Practica2/
├── 📄 tienda.js                    # Servidor Express principal
├── 📄 package.json                 # Configuración y dependencias
├── 📄 .env                         # Variables de entorno
├── 📄 docker-compose.yml           # Configuración Docker MongoDB
│
├── 📂 model/                       # Modelos de datos
│   ├── db.js                       # Conexión a MongoDB
│   └── Producto.js                 # Esquema Mongoose de productos
│
├── 📂 routes/                      # Rutas de la aplicación
│   └── router_tienda.js            # Rutas de la tienda
│
├── 📂 views/                       # Plantillas Nunjucks
│   ├── base.html                   # Plantilla base con navbar
│   ├── portada.html                # Página principal
│   ├── busqueda.html               # Resultados de búsqueda
│   └── carrito.html                # Página del carrito (no usada)
│
├── 📂 public/                      # Archivos estáticos
│   ├── css/
│   │   └── styles.css              # Estilos personalizados
│   └── images/
│       ├── logo-tienda.png         # Logo de la tienda
│       └── mercadona-logo.jpg      # Logo de Mercadona
│
├── 📂 htmls/                       # HTML fuente de Mercadona
│   ├── aceites.html
│   ├── marisco.html
│   └── Fitoterapia.html
│
├── 📄 parser_aceites.js            # Parser de HTML a JSON
├── 📄 seed.js                      # Carga inicial de datos
├── 📄 cargar_datos.js              # Script de carga de datos
├── 📄 consultas.js                 # Consultas a MongoDB
└── 📄 datos_mercadona.json         # Datos parseados
```

---

## 📄 Ficheros y su Funcionalidad

### 🔧 Configuración

#### `package.json`
```json
{
  "type": "module",  // Habilita módulos ES6
  "dependencies": { ... },
  "scripts": {
    "dev": "node --watch --env-file=.env tienda.js"
  }
}
```
**Propósito**: Define las dependencias del proyecto y scripts de ejecución.

#### `.env`
```
USER_DB=root
PASS=example
```
**Propósito**: Almacena credenciales de MongoDB y otras variables de entorno.

#### `docker-compose.yml`
```yaml
services:
  mongo:
    image: mongo
    ports: ["27017:27017"]
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: example
```
**Propósito**: Define el contenedor Docker para MongoDB y mongo-express.

---

### 🌐 Servidor y Aplicación

#### `tienda.js` ⭐ (Servidor Principal)
**Funcionalidad**:
- Inicializa el servidor Express
- Configura Nunjucks como motor de plantillas
- Configura express-session para el carrito
- Sirve archivos estáticos desde `/public`
- Middleware para pasar datos de sesión a las vistas
- Importa y usa las rutas de `router_tienda.js`

**Código clave**:
```javascript
import express from 'express';
import nunjucks from 'nunjucks';
import session from 'express-session';
import router from './routes/router_tienda.js';

const app = express();

// Configuración Nunjucks
nunjucks.configure('views', {
  autoescape: true,
  express: app,
  noCache: true,
  watch: true
});

// Configuración de sesiones
app.use(session({
  secret: 'my-secret',
  resave: false,
  saveUninitialized: false
}));

// Middleware para pasar datos de sesión a las vistas
app.use((req, res, next) => {
  res.locals.carrito = req.session.carrito || [];
  res.locals.numProductos = res.locals.carrito.length;
  res.locals.precioTotal = req.session.precioTotal || 0;
  next();
});

app.use(router);
app.listen(3000);
```

**Relaciones**:
- Importa rutas de `router_tienda.js`
- Usa plantillas de `views/`
- Sirve archivos de `public/`

---

### 🗄️ Base de Datos

#### `model/db.js`
**Funcionalidad**: Gestiona la conexión a MongoDB usando Mongoose.

**Código**:
```javascript
import mongoose from 'mongoose';

export async function connectDB() {
  await mongoose.connect(
    `mongodb://${process.env.USER_DB}:${process.env.PASS}@localhost:27017/DAI?authSource=admin`
  );
  console.log('Conectado a MongoDB');
}
```

**Relaciones**:
- Usado por `seed.js`, `consultas.js` y `router_tienda.js`
- Se conecta a la BD definida en `docker-compose.yml`

#### `model/Producto.js`
**Funcionalidad**: Define el esquema de productos en MongoDB.

**Esquema**:
```javascript
const productoSchema = new mongoose.Schema({
  categoría: { type: String, required: true },
  subcategoria: { type: String, required: true },
  url_img: { type: String, required: true },
  texto_1: { type: String, required: true },
  texto_2: { type: String, required: true },
  texto_precio: { type: String, required: true },
  precio_euros: { type: Number, required: true },
  precio_rebajado: { type: Number, default: 0 }
});
```

**Campos**:
- `categoría`: Categoría principal del producto
- `subcategoria`: Subcategoría del producto
- `url_img`: URL de la imagen del producto
- `texto_1`: Nombre/título del producto
- `texto_2`: Descripción adicional
- `texto_precio`: Precio en formato texto
- `precio_euros`: Precio en formato numérico
- `precio_rebajado`: Precio rebajado (opcional, default 0)

**Relaciones**:
- Usado por todas las operaciones de BD (seed, consultas, rutas)

---

### 🛣️ Rutas

#### `routes/router_tienda.js`
**Funcionalidad**: Define todas las rutas de la aplicación web.

**Rutas implementadas**:

##### 1. `GET /` - Página Principal
```javascript
router.get('/', async (req, res) => {
  await connectDB();
  const count = await Producto.countDocuments();
  
  // Obtener 3 productos aleatorios
  const random1 = Math.floor(Math.random() * count);
  const random2 = Math.floor(Math.random() * count);
  const random3 = Math.floor(Math.random() * count);
  
  const productos = await Promise.all([
    Producto.findOne().skip(random1),
    Producto.findOne().skip(random2),
    Producto.findOne().skip(random3)
  ]);
  
  res.render('portada.html', { productos });
});
```
**Propósito**: Muestra 3 productos aleatorios en la portada.

##### 2. `GET /buscar` - Búsqueda de Productos
```javascript
router.get('/buscar', async (req, res) => {
  await connectDB();
  const query = req.query.q || '';
  
  const productos = await Producto.find({
    $or: [
      { texto_1: { $regex: query, $options: 'i' } },
      { texto_2: { $regex: query, $options: 'i' } },
      { categoría: { $regex: query, $options: 'i' } }
    ]
  });
  
  res.render('busqueda.html', { productos, query });
});
```
**Propósito**: Busca productos por nombre, descripción o categoría.

##### 3. `GET /al_carrito/:id` - Añadir al Carrito
```javascript
router.get('/al_carrito/:id', async (req, res) => {
  await connectDB();
  const producto = await Producto.findById(req.params.id);
  
  if (!req.session.carrito) {
    req.session.carrito = [];
    req.session.precioTotal = 0;
  }
  
  req.session.carrito.push(producto);
  
  const precio = producto.precio_rebajado > 0 
    ? producto.precio_rebajado 
    : producto.precio_euros;
  
  req.session.precioTotal = parseFloat(
    (parseFloat(req.session.precioTotal) + precio).toFixed(2)
  );
  
  res.redirect(req.get('referer'));
});
```
**Propósito**: Añade un producto al carrito y redirige a la página anterior.

**Relaciones**:
- Usa `model/Producto.js` para consultas
- Usa `model/db.js` para conexión
- Renderiza plantillas de `views/`

---

### 🎨 Vistas (Templates Nunjucks)

#### `views/base.html`
**Funcionalidad**: Plantilla base con estructura HTML común.

**Elementos principales**:
- Navbar con logo y buscador
- Carrito de compra (solo visual)
- Importación de Bootstrap y Bootstrap Icons
- Bloque `{% block content %}` para contenido dinámico

**Código del carrito**:
```html
<div class="d-flex align-items-center border rounded px-3 py-2 ms-3 position-relative cart-display">
  <i class="bi bi-cart3"></i> Carrito
  {% if numProductos > 0 %}
  <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
    {{ numProductos }}
  </span>
  <span class="badge bg-success ms-2">{{ precioTotal }} €</span>
  {% endif %}
</div>
```

**Variables disponibles**:
- `numProductos`: Número de productos en el carrito
- `precioTotal`: Precio total del carrito
- `query`: Término de búsqueda actual

#### `views/portada.html`
**Funcionalidad**: Página principal con productos aleatorios.

**Código**:
```html
{% extends "base.html" %}

{% block content %}
<h1 class="text-center mb-4">Bienvenido a Tienda DAI</h1>

<div class="row">
  {% for p in productos %}
  <div class="col-md-4 mb-4">
    <div class="card {% if p.precio_rebajado > 0 %}border-danger{% endif %}">
      <img src="{{ p.url_img }}" class="card-img-top" alt="{{ p.texto_1 }}">
      <div class="card-body">
        <h5 class="card-title">{{ p.texto_1 }}</h5>
        <p class="card-text">{{ p.texto_2 }}</p>
        
        {% if p.precio_rebajado > 0 %}
          <p class="text-danger fw-bold">
            <s>{{ p.precio_euros }} €</s> {{ p.precio_rebajado }} €
          </p>
        {% else %}
          <p class="fw-bold">{{ p.precio_euros }} €</p>
        {% endif %}
        
        <button class="btn btn-primary" onclick="location.href='/al_carrito/{{ p._id }}'">
          Añadir al carrito
        </button>
      </div>
    </div>
  </div>
  {% endfor %}
</div>
{% endblock %}
```

**Variables recibidas**:
- `productos`: Array con 3 productos aleatorios

#### `views/busqueda.html`
**Funcionalidad**: Muestra resultados de búsqueda.

**Estructura similar a `portada.html`** pero con:
- Título dinámico: "Resultados para: {{ query }}"
- Mensaje si no hay resultados
- Lista de todos los productos encontrados

---

### 🎨 Estilos

#### `public/css/styles.css`
**Funcionalidad**: Estilos personalizados de la aplicación.

**Principales estilos**:

```css
/* Efecto hover en las cards */
.card {
    transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

/* Productos rebajados con borde rojo */
.card.border-danger {
    border-width: 2px !important;
}

/* Efecto hover en el carrito */
.cart-display {
    transition: all 0.3s ease;
}

.cart-display:hover {
    border-color: #198754 !important;
    background-color: #d1e7dd;
}
```

---

### 🔄 Scripts de Datos

#### `parser_aceites.js`
**Funcionalidad**: Parsea archivos HTML de Mercadona y extrae información de productos.

**Proceso**:
1. Lee archivos HTML desde la carpeta `htmls/`
2. Extrae datos usando selectores CSS
3. Genera un JSON con todos los productos

**Código clave**:
```javascript
import { parse } from 'node-html-parser';
import fs from 'fs';

function parsearHTML(archivoHTML, categoria, subcategoria) {
  const html = fs.readFileSync(archivoHTML, 'utf-8');
  const root = parse(html);
  
  const productos = root.querySelectorAll('.product-cell').map(elem => ({
    categoría: categoria,
    subcategoria: subcategoria,
    url_img: elem.querySelector('img').getAttribute('src'),
    texto_1: elem.querySelector('.subhead').text.trim(),
    texto_2: elem.querySelector('.footnote1-r').text.trim(),
    texto_precio: elem.querySelector('.product-price__unit-price').text.trim(),
    precio_euros: parseFloat(precio),
    precio_rebajado: 0
  }));
  
  return productos;
}
```

**Salida**: `datos_mercadona.json`

#### `seed.js`
**Funcionalidad**: Carga los datos del JSON a MongoDB.

**Proceso**:
1. Lee `datos_mercadona.json`
2. Se conecta a MongoDB
3. Limpia la colección de productos
4. Inserta todos los productos

**Código**:
```javascript
import { connectDB } from './model/db.js';
import Producto from './model/Producto.js';
import fs from 'fs';

await connectDB();

const datos = JSON.parse(
  fs.readFileSync('datos_mercadona.json', 'utf-8')
);

await Producto.deleteMany({});
await Producto.insertMany(datos);

console.log('Datos cargados exitosamente');
```

#### `consultas.js`
**Funcionalidad**: Realiza consultas específicas a la base de datos.

**Consultas implementadas**:
1. Productos de menos de 1€
2. Productos de menos de 1€ que no sean agua
3. Aceites ordenados por precio
4. Productos en garrafa

**Ejemplo**:
```javascript
// Productos de menos de 1€
const productosMenosDeUnEuro = await Producto.find({
  precio_euros: { $lt: 1 }
});
console.log(productosMenosDeUnEuro);

// Aceites ordenados por precio
const aceitesOrdenados = await Producto.find({
  categoría: 'Aceites'
}).sort({ precio_euros: 1 });
console.log(aceitesOrdenados);
```

---

## 🔄 Relaciones entre Componentes

### Diagrama de Dependencias

```
tienda.js (Servidor)
    ├─→ router_tienda.js (Rutas)
    │       ├─→ model/db.js (Conexión BD)
    │       ├─→ model/Producto.js (Esquema)
    │       └─→ views/*.html (Plantillas)
    │
    ├─→ express-session (Sesiones)
    │       └─→ Almacena carrito y precioTotal
    │
    ├─→ nunjucks (Motor plantillas)
    │       └─→ Renderiza views/*.html
    │
    └─→ public/* (Estáticos)
            ├─→ css/styles.css
            └─→ images/*

seed.js (Carga datos)
    ├─→ datos_mercadona.json
    ├─→ model/db.js
    └─→ model/Producto.js

parser_aceites.js (Scraping)
    ├─→ htmls/*.html
    └─→ datos_mercadona.json
```

---

## 🌊 Flujo de Datos

### 1. Inicialización de la Base de Datos

```
htmls/*.html → parser_aceites.js → datos_mercadona.json → seed.js → MongoDB
```

### 2. Flujo de una Petición HTTP

#### Ejemplo: Añadir al Carrito

```
1. Usuario hace click en "Añadir al carrito"
   ↓
2. Navegador: GET /al_carrito/:id
   ↓
3. router_tienda.js recibe la petición
   ↓
4. Busca el producto en MongoDB
   ↓
5. Añade producto a req.session.carrito
   ↓
6. Actualiza req.session.precioTotal
   ↓
7. Middleware pasa datos a res.locals
   ↓
8. Redirige a la página anterior
   ↓
9. Nunjucks renderiza la vista con datos actualizados
   ↓
10. El navbar muestra el badge con número de productos
```

### 3. Flujo de Sesión

```
req.session.carrito = []           // Almacenado en servidor
req.session.precioTotal = 0        // Almacenado en servidor
         ↓
    Middleware
         ↓
res.locals.carrito                 // Disponible en vistas
res.locals.numProductos            // Disponible en vistas
res.locals.precioTotal             // Disponible en vistas
         ↓
    base.html (Navbar)
         ↓
    Badges visibles
```

---

## 🚀 Instrucciones de Uso

### Instalación

```bash
# 1. Clonar el repositorio
cd Practica2

# 2. Instalar dependencias
npm install

# 3. Crear archivo .env
echo "USER_DB=root" > .env
echo "PASS=example" >> .env

# 4. Iniciar MongoDB con Docker
docker-compose up -d

# 5. Parsear datos HTML (si es necesario)
node parser_aceites.js

# 6. Cargar datos a MongoDB
node seed.js

# 7. Iniciar el servidor
npm run dev
```

### Uso

1. **Acceder a la tienda**: http://localhost:3000
2. **Buscar productos**: Usar el buscador en el navbar
3. **Añadir al carrito**: Click en "Añadir al carrito"
4. **Ver carrito**: El número de productos y precio total aparece en el navbar

### Scripts Disponibles

```bash
# Iniciar servidor con auto-reload
npm run dev

# Parsear HTML de Mercadona
node parser_aceites.js

# Cargar datos a MongoDB
node seed.js

# Ejecutar consultas de prueba
node consultas.js
```

---

## 📊 Datos de Sesión

### Estructura del Carrito

```javascript
req.session.carrito = [
  {
    _id: '507f1f77bcf86cd799439011',
    categoría: 'Aceites',
    subcategoria: 'Aceite de oliva',
    texto_1: 'Aceite de oliva virgen extra',
    texto_2: '1 l',
    precio_euros: 5.99,
    precio_rebajado: 4.99,
    url_img: 'https://...'
  },
  // ... más productos
];

req.session.precioTotal = 10.98; // Suma de precios
```

---

## 🔐 Seguridad

- **Variables de entorno**: Credenciales en `.env`
- **Session secret**: Clave secreta para firmar cookies
- **MongoDB auth**: Usuario y contraseña requeridos
- **Sanitización**: Nunjucks escapa HTML automáticamente

---

## 🎯 Funcionalidades Implementadas

✅ Servidor Express con Nunjucks
✅ Base de datos MongoDB con Mongoose
✅ Scraping de HTML
✅ Carga de datos (seeding)
✅ Consultas a BD
✅ Sistema de rutas
✅ Sesiones de usuario
✅ Carrito de compra
✅ Búsqueda de productos
✅ Productos aleatorios en portada
✅ Diseño responsive con Bootstrap
✅ Efectos hover y animaciones
✅ Gestión de precios rebajados
✅ Interfaz de usuario intuitiva

---

## 📝 Notas Adicionales

### Carrito de Compra
- **Persistencia**: La sesión se mantiene mientras el navegador esté abierto
- **Sin base de datos**: El carrito solo existe en la sesión del servidor
- **Visual**: El carrito en el navbar es solo informativo (no clickeable)

### Precios Rebajados
- Si `precio_rebajado > 0`, se muestra el precio original tachado
- La card del producto tiene borde rojo
- El precio rebajado se usa para calcular el total del carrito

### MongoDB
- Base de datos: `DAI`
- Colección: `productos`
- Autenticación: `authSource=admin`

---

**Fecha de documentación**: 25 de octubre de 2025
**Versión**: 1.0
**Autor**: Práctica DAI - Tienda Online
