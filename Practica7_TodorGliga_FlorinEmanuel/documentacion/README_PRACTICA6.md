# Práctica 6: Front End con React

**Asignatura:** Desarrollo de Aplicaciones para Internet (DAI)  
**Autor:** Todor Gliga Florin Emanuel  
**Fecha:** Diciembre 2025

---

## Índice

1. [Descripción](#descripción)
2. [Instalación](#instalación)
3. [Configuración del servidor (CORS)](#configuración-del-servidor-cors)
4. [Estructura del proyecto React](#estructura-del-proyecto-react)
5. [Componentes](#componentes)
   - [App.jsx](#appjsx---componente-principal)
   - [Navegacion.jsx](#navegacionjsx---barra-de-navegación)
   - [Resultados.jsx](#resultadosjsx---resultados-de-búsqueda)
6. [Funcionamiento](#funcionamiento)
7. [Para nota: Spinner de carga](#para-nota-spinner-de-carga)
8. [Ejecución](#ejecución)

---

## Descripción

En esta práctica se ha desarrollado un **front end con React** para la funcionalidad de búsqueda anticipada de la tienda. Se reutiliza el diseño con Tailwind CSS de la práctica anterior y se conecta con la API REST del servidor Express.

La aplicación React permite buscar productos en tiempo real, mostrando los resultados mientras el usuario escribe (a partir de 3 caracteres).

---

## Instalación

El proyecto React se creó usando **Vite** con las siguientes dependencias:

```bash
# Crear proyecto con Vite
npm create vite@latest my-project -- --template react

# Instalar dependencias
cd my-project
npm install

# Instalar Tailwind CSS y SWR
npm install tailwindcss @tailwindcss/vite swr
```

### Dependencias principales

| Paquete | Versión | Descripción |
|---------|---------|-------------|
| react | ^19.2.0 | Biblioteca principal de React |
| react-dom | ^19.2.0 | Renderizado de React en el DOM |
| swr | ^2.3.7 | Hook para fetching de datos |
| tailwindcss | ^4.1.18 | Framework CSS |
| vite | ^7.2.4 | Bundler y servidor de desarrollo |

---

## Configuración del servidor (CORS)

Para permitir que la aplicación React (puerto 5173) pueda hacer peticiones a la API del servidor Express (puerto 8000), se ha habilitado **CORS** en el servidor.

### Cambios en `tienda.js`:

```javascript
// Importar cors
import cors from "cors"

// Habilitar CORS para permitir peticiones desde React (Vite en puerto 5173)
app.use(cors())
```

Esto permite que el navegador acepte respuestas de la API desde un origen diferente.

---

## Estructura del proyecto React

```
my-project/
├── src/
│   ├── App.jsx              # Componente principal
│   ├── main.jsx             # Punto de entrada
│   ├── index.css            # Estilos globales con Tailwind
│   └── components/
│       ├── Navegacion.jsx   # Barra de navegación con búsqueda
│       └── Resultados.jsx   # Grid de productos con SWR
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

---

## Componentes

### App.jsx - Componente principal

El componente principal maneja el **estado de la búsqueda** usando el hook `useState` y lo pasa a los componentes hijos.

```jsx
import { useState } from "react"
import Navegacion from "./components/Navegacion"
import Resultados from "./components/Resultados"

function App() {
  const [busqueda, setBusqueda] = useState('')

  const handleInput = (evt) => {
    const value = evt.target.value
    console.log(value)
    setBusqueda(value)
  }

  return (
    <>
      <Navegacion onInput={handleInput}/>
      <Resultados de={busqueda} />
    </>
  )
}
export default App
```

**Conceptos clave:**
- `useState('')`: Hook para almacenar el texto de búsqueda
- `handleInput`: Función que actualiza el estado cuando el usuario escribe
- El estado se pasa como prop a `<Resultados />` para que se re-renderice

---

### Navegacion.jsx - Barra de navegación

Componente que muestra la barra superior con el logo y el campo de búsqueda.

```jsx
export default function Navegacion({ onInput }) {
  return (
    <nav className="bg-gray-100 shadow-sm sticky top-0 z-50 border-b border-gray-200">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo y nombre */}
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🛒</span>
            <span className="text-gray-800 text-xl font-medium">Tienda DAI</span>
          </div>

          {/* Barra de búsqueda */}
          <div className="flex-grow mx-8 max-w-lg">
            <input
              type="text"
              className="w-full px-4 py-2 rounded-full border-2 border-green-500..."
              placeholder="Buscar productos..."
              onInput={onInput}
            />
          </div>

          {/* Carrito */}
          <div className="flex items-center...">
            <span>🛒</span>
            <span>Carrito</span>
          </div>
        </div>
      </div>
    </nav>
  )
}
```

**Props:**
- `onInput`: Función callback que se ejecuta cuando el usuario escribe

---

### Resultados.jsx - Resultados de búsqueda

Componente que obtiene los productos de la API usando **SWR** y los muestra en un grid.

#### Hook SWR

```jsx
import useSWR from 'swr'

const fetcher = (url) => fetch(url).then(res => res.json())

// Dentro del componente:
const { data, error, isLoading } = useSWR(
  `http://localhost:8000/api/busqueda-anticipada/${de}`,
  fetcher
)
```

**Ventajas de SWR:**
- Re-renderiza automáticamente cuando cambia la URL
- Maneja estados de carga y error
- Cachea las respuestas

#### Renderizado condicional

```jsx
return (
  <div>
    {isLoading ? (
      <Spinner />
    ) : data ? (
      ponProductos(data)
    ) : error ? (
      <div>Error: {error.message}</div>
    ) : (
      <div>...</div>
    )}
  </div>
)
```

#### Componente TarjetaProducto

Cada producto se renderiza con el mismo diseño de Tailwind que en la práctica 5:

```jsx
function TarjetaProducto({ producto }) {
  const tieneRebaja = producto.precio_rebajado && producto.precio_rebajado > 0
  
  return (
    <div className="bg-white rounded overflow-hidden hover:shadow-md...">
      {/* Imagen */}
      <img src={producto.url_img} alt={producto.texto_1} />
      
      {/* Nombre */}
      <p>{producto.texto_1}</p>
      
      {/* Precio tachado (solo si hay rebaja) */}
      {tieneRebaja ? (
        <span className="line-through">{producto.precio_euros} €</span>
      ) : null}
      
      {/* Precio actual */}
      <p>{precioMostrar}</p>
      
      {/* Botón */}
      <button>Añadir</button>
    </div>
  )
}
```

---

## Funcionamiento

1. El usuario escribe en el campo de búsqueda
2. El evento `onInput` actualiza el estado `busqueda` en `App.jsx`
3. React re-renderiza `<Resultados />` con el nuevo valor
4. Si hay 3+ caracteres, SWR hace una petición a la API
5. Los productos se muestran en un grid de tarjetas

### Flujo de datos

```
Usuario escribe → onInput → setBusqueda → useState actualiza →
React re-renderiza → SWR detecta cambio de URL → fetch a API →
data actualizada → ponProductos() → Grid de tarjetas
```

---

## Para nota: Spinner de carga

Se ha implementado un **spinner animado** que se muestra mientras se cargan los productos:

```jsx
function Spinner() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      <p className="mt-4 text-gray-500">Buscando...</p>
    </div>
  )
}
```

**Clases de Tailwind utilizadas:**
- `animate-spin`: Animación de rotación continua
- `rounded-full`: Forma circular
- `border-4 border-green-600`: Borde verde
- `border-t-transparent`: Borde superior transparente (crea el efecto de spinner)

Para probar el spinner, se puede simular una conexión lenta:
1. Abrir DevTools (F12)
2. Ir a pestaña Network
3. Cambiar "No throttling" a "Slow 3G"

---

## Ejecución

### 1. Iniciar el servidor Express (API)

```bash
cd /home/florin/Escritorio/5ºAño/1ºCUATRI/DAI/DAI_practicas/Practica5_TodorGliga_FlorinEmanuel
npm run dev
```

El servidor estará en: `http://localhost:8000`

### 2. Iniciar el servidor de React (Vite)

```bash
cd my-project
npm run dev
```

La aplicación React estará en: `http://localhost:5173`

### 3. Usar la aplicación

1. Abrir `http://localhost:5173` en el navegador
2. Escribir al menos 3 caracteres en el campo de búsqueda
3. Los productos aparecerán automáticamente

---

## Referencias

- [React Documentation](https://react.dev/)
- [SWR - React Hooks for Data Fetching](https://swr.vercel.app/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React useState Hook](https://react.dev/reference/react/useState)
- [React Conditional Rendering](https://react.dev/learn/conditional-rendering)
