# 🎴 Práctica 5.3: DOM, tarjetas de productos

## 📋 Descripción

Completamos la búsqueda anticipada mostrando tarjetas de productos con diseño similar a Mercadona. Las tarjetas se generan dinámicamente usando templates HTML y se clonan para cada producto.

## ✨ Nuevas Características Implementadas

### 🎨 Tarjetas de Productos
- ✅ Template HTML reutilizable (`<template>`)
- ✅ Clonación de nodos con `cloneNode(true)`
- ✅ Grid responsive (1-4 columnas según pantalla)
- ✅ Imagen centrada con aspect ratio
- ✅ Nombre con límite de 2 líneas
- ✅ Precio normal o rebajado (en rojo)
- ✅ Precio tachado si hay rebaja
- ✅ Botón "Añadir al carro" funcional
- ✅ Hover effects (sombra, botón)

### 🔄 Gestión de Estado
- ✅ **Limpieza de tarjetas anteriores** antes de mostrar nuevas
- ✅ Contador de resultados siempre visible
- ✅ Manejo correcto de búsquedas consecutivas
- ✅ Performance optimizada (límite 50 productos)

## 📁 Archivos Modificados

```
Practica5/
├── public/
│   ├── busqueda-anticipada.html        ✏️ Modificado (template + grid)
│   └── js/
│       └── busqueda-anticipada.js      ✏️ Modificado (función muestraProducto)
```

## 🔧 Implementación Técnica

### **1. Template HTML**

```html
<template id="plantilla">
  <div class="bg-white rounded-lg overflow-hidden shadow hover:shadow-lg">
    <div class="flex justify-center items-center bg-gray-50 p-4">
      <img class="h-48 w-48 object-contain" data-img>
    </div>
    
    <div class="px-4 py-3">
      <h3 class="text-sm font-medium h-12 line-clamp-2" data-texto1></h3>
      <p class="text-xs text-gray-500" data-texto2></p>
      
      <div class="mb-3">
        <span class="text-xs line-through" data-precio-tachado></span>
        <p class="text-lg font-bold" data-precio></p>
      </div>
    </div>
    
    <div class="px-4 pb-4">
      <button class="w-full bg-yellow-50 border-yellow-600 rounded-full" data-btn>
        Añadir al carro
      </button>
    </div>
  </div>
</template>
```

### **2. Función para Mostrar Productos**

```javascript
const muestraProducto = (p) => {
  // 1. Obtener el template
  const template = document.getElementById('plantilla');
  
  // 2. Clonar el template
  const clonado = template.content.cloneNode(true);
  
  // 3. Seleccionar elementos con data attributes
  const img = clonado.querySelector('[data-img]');
  const texto1 = clonado.querySelector('[data-texto1]');
  const precio = clonado.querySelector('[data-precio]');
  
  // 4. Asignar valores del producto
  img.src = p.url_img;
  texto1.textContent = p.texto_1;
  precio.textContent = `${p.precio_euros.toFixed(2)} € /ud.`;
  
  // 5. Retornar el nodo clonado
  return clonado;
};
```

### **3. Limpieza de Tarjetas Anteriores**

```javascript
const buscarProductos = async (query) => {
  // ... código de búsqueda ...
  
  const tarjetas = document.getElementById('tarjetas');
  
  // CRÍTICO: Limpiar tarjetas anteriores
  tarjetas.innerHTML = '';
  
  // Añadir nuevas tarjetas
  data.productos.forEach((producto) => {
    const tarjeta = muestraProducto(producto);
    tarjetas.appendChild(tarjeta);
  });
};
```

### **4. Grid Responsive**

```html
<!-- Grid que se adapta al tamaño de pantalla -->
<div id="tarjetas" class="grid 
  grid-cols-1       /* Móvil: 1 columna */
  md:grid-cols-2    /* Tablet: 2 columnas */
  lg:grid-cols-3    /* Desktop: 3 columnas */
  xl:grid-cols-4    /* Large: 4 columnas */
  gap-6">
</div>
```

## 🎯 Clases Tailwind Clave

### **Tarjeta**
- `bg-white` - Fondo blanco
- `rounded-lg` - Bordes redondeados
- `shadow` - Sombra base
- `hover:shadow-lg` - Sombra grande al hover
- `transition-shadow duration-300` - Animación suave

### **Imagen**
- `h-48 w-48` - Tamaño fijo 192px
- `object-contain` - Mantener aspecto sin recortar
- `bg-gray-50` - Fondo gris claro

### **Texto**
- `text-sm` - Texto pequeño (14px)
- `font-medium` - Peso medio
- `h-12` - Altura fija para alinear
- `line-clamp-2` - Limitar a 2 líneas (custom CSS)

### **Precio**
- `text-lg` - Grande (18px)
- `font-bold` - Negrita
- `text-red-600` - Rojo para rebajas
- `line-through` - Tachado para precio original

### **Botón**
- `bg-yellow-50` - Fondo amarillo claro
- `border-yellow-600` - Borde amarillo
- `rounded-full` - Totalmente redondeado
- `hover:bg-yellow-100` - Amarillo más intenso al hover

## 🧪 Cómo Probar

### **1. Iniciar servidor**
```bash
npm run dev
```

### **2. Ir a búsqueda anticipada**
```
http://localhost:8000/busqueda-anticipada
```

### **3. Buscar productos**

**Búsqueda con resultados:**
```
Input: "aceite"
→ Muestra ~50 tarjetas con productos de aceite
→ Contador: "50 producto(s) encontrado(s)"
```

**Búsqueda con rebajas:**
```
Input: "oliva"
→ Algunos productos mostrarán precio en rojo
→ Precio original tachado arriba
```

**Búsqueda nueva:**
```
1. Buscar: "aceite" (50 tarjetas)
2. Buscar: "marisco" (20 tarjetas)
→ Las tarjetas de aceite desaparecen
→ Se muestran solo las de marisco ✅
```

### **4. Probar responsividad**
- Redimensionar ventana del navegador
- Móvil: 1 columna
- Tablet: 2 columnas
- Desktop: 3-4 columnas

### **5. Probar funcionalidad**
- Hacer click en "Añadir al carro"
- Debe redirigir a `/al_carrito/:id`
- El producto se añade al carrito

## 🐛 Debugging

### **Ver en consola:**
```javascript
[Búsqueda] Buscando: "aceite"
[Búsqueda] Resultados: {productos: Array(50), count: 143}
[Búsqueda] Mostrando 50 tarjetas
```

### **Verificar limpieza:**
```javascript
// Antes de buscar "marisco"
console.log(tarjetas.children.length); // 50 (tarjetas de aceite)

// Después de buscar "marisco"
console.log(tarjetas.children.length); // 20 (tarjetas de marisco)
```

## 📊 Comparación con Bootstrap

| Aspecto | Bootstrap Cards | Tailwind Cards |
|---------|----------------|----------------|
| HTML | `<div class="card">` | `<div class="bg-white rounded-lg">` |
| Grid | `row`, `col-md-4` | `grid grid-cols-3` |
| Spacing | `mb-3`, `p-3` | `mb-3`, `px-4 py-3` |
| Shadows | `shadow-sm` | `shadow hover:shadow-lg` |
| Buttons | `btn btn-warning` | `bg-yellow-50 border-yellow-600` |

## 🔍 Métodos del DOM Utilizados

### **Template API**
```javascript
// Obtener template
const template = document.getElementById('plantilla');

// Acceder al contenido
template.content

// Clonar profundamente (true)
template.content.cloneNode(true);
```

### **Query Selectors**
```javascript
// Seleccionar con data attribute
clonado.querySelector('[data-img]')
clonado.querySelector('[data-precio]')
```

### **Manipulación del DOM**
```javascript
// Limpiar contenedor
tarjetas.innerHTML = '';

// Añadir al final
tarjetas.appendChild(tarjeta);

// Eliminar elemento
precioTachado.remove();
```

## 💡 Optimizaciones Implementadas

1. **Límite de resultados**: Máximo 50 productos del API
2. **Debounce**: 500ms para evitar búsquedas excesivas
3. **innerHTML = ''**: Más rápido que removeChild en bucle
4. **Clonación profunda**: `cloneNode(true)` clona todo el subárbol
5. **Event delegation**: Un solo onclick por botón (no por card)

## 📚 Referencias

- [HTML templates with vanilla JavaScript](https://gomakethings.com/html-templates-with-vanilla-javascript/)
- [How to empty the DOM element](https://www.geeksforgeeks.org/how-to-empty-the-dom-element-in-javascript/)
- [Event: input](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/input_event)
- [Tailwind CSS Basics](https://www.youtube.com/watch?v=bxmDnn7lrnk)
- [Node.cloneNode()](https://developer.mozilla.org/en-US/docs/Web/API/Node/cloneNode)

## ✅ Checklist de Funcionalidades

- [x] Template HTML definido
- [x] Función `muestraProducto()` implementada
- [x] Clonación de tarjetas funcional
- [x] Datos del producto correctamente asignados
- [x] Grid responsive
- [x] Limpieza de tarjetas anteriores
- [x] Contador de resultados visible
- [x] Precios normales y rebajados
- [x] Botón "Añadir al carro" funcional
- [x] Hover effects
- [x] Console logs para debugging

---

**Fecha**: 5 de diciembre de 2025  
**Práctica**: 5.3 - DOM, tarjetas de productos  
**Asignatura**: DAI  
**Entrega**: 15 de Diciembre de 2025
