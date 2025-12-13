# 🔍 Práctica 5.2: Búsqueda anticipada con TailwindCSS

## 📋 Descripción

Implementación de búsqueda anticipada similar a la de Mercadona. Al escribir 3 o más caracteres en la barra de búsqueda, se muestra el número de productos encontrados en tiempo real.

## ✨ Características Implementadas

### 🎨 Frontend con TailwindCSS
- ✅ Barra de búsqueda con diseño moderno
- ✅ Icono de lupa integrado
- ✅ Indicador de carga (spinner animado)
- ✅ Contador de resultados con diseño destacado
- ✅ Mensajes informativos (inicial, sin resultados)
- ✅ Diseño responsive y accesible
- ✅ UnoCSS Runtime para Tailwind

### ⚡ Funcionalidad JavaScript
- ✅ Búsqueda en tiempo real
- ✅ Debounce (500ms) para optimizar peticiones
- ✅ Validación de mínimo 3 caracteres
- ✅ Feedback visual durante la búsqueda
- ✅ Manejo de errores
- ✅ Auto-focus en el input

### 🚀 API RESTful
- ✅ Endpoint `GET /api/busqueda-anticipada/:query`
- ✅ Búsqueda por múltiples campos (texto_1, texto_2, categoría, subcategoria)
- ✅ Búsqueda case-insensitive con regex
- ✅ Límite de 50 resultados para rendimiento
- ✅ Validación de mínimo 3 caracteres
- ✅ Logging con Winston

## 📁 Archivos Creados/Modificados

```
Practica5/
├── tailwind.config.js                          ✨ NUEVO
├── public/
│   ├── busqueda-anticipada.html                ✨ NUEVO
│   └── js/
│       └── busqueda-anticipada.js              ✨ NUEVO
├── routes/
│   └── router_api.js                           ✏️ Modificado (nuevo endpoint)
└── tienda.js                                   ✏️ Modificado (nueva ruta)
```

## 🔧 Detalles Técnicos

### **Endpoint API**

```javascript
GET /api/busqueda-anticipada/:query

// Respuesta
{
  "productos": [...],
  "count": 15
}
```

**Campos de búsqueda:**
- `texto_1` - Nombre del producto
- `texto_2` - Descripción
- `categoría` - Categoría principal
- `subcategoria` - Subcategoría

### **Debounce**

```javascript
// Espera 500ms después de que el usuario deje de escribir
const buscarConDebounce = (query) => {
  if (timeoutId) clearTimeout(timeoutId);
  
  timeoutId = setTimeout(() => {
    buscarProductos(query);
  }, 500);
};
```

### **Validaciones**

1. ✅ Mínimo 3 caracteres para buscar
2. ✅ Trim de espacios en blanco
3. ✅ Query vacía → Mensaje inicial
4. ✅ Sin resultados → Mensaje específico

## 🎨 Clases Tailwind Utilizadas

### **Layout y Espaciado**
- `max-w-7xl`, `max-w-4xl` - Ancho máximo
- `mx-auto` - Centrado horizontal
- `px-4`, `py-6`, `py-8` - Padding
- `mb-6`, `mt-12` - Margen

### **Colores y Fondos**
- `bg-gray-50`, `bg-white` - Fondos
- `bg-blue-50`, `border-blue-500` - Mensajes destacados
- `text-gray-900`, `text-gray-600` - Texto
- `text-blue-600`, `hover:text-blue-800` - Enlaces

### **Componentes**
- `rounded-lg`, `rounded` - Bordes redondeados
- `shadow-md`, `shadow-sm` - Sombras
- `border-2`, `border-l-4` - Bordes
- `focus:outline-none`, `focus:border-blue-500` - Estados de foco

### **Iconos SVG**
- Lupa de búsqueda
- Check de resultados
- Cajas para "sin búsqueda"
- Cara triste para "sin resultados"
- Spinner animado

## 🧪 Cómo Probar

### **1. Iniciar servidor**
```bash
cd /home/florin/Escritorio/DAI_practicas/Practica5
npm run dev
```

### **2. Acceder a la página**
```
http://localhost:8000/busqueda-anticipada
```

### **3. Probar búsquedas**

**Menos de 3 caracteres:**
```
Input: "ac"
Resultado: Mensaje inicial (no busca)
```

**3 o más caracteres:**
```
Input: "aceite"
Resultado: Muestra contador "X producto(s) encontrado(s)"
```

**Sin resultados:**
```
Input: "zzzzz"
Resultado: Mensaje "No se encontraron productos"
```

**Búsquedas sugeridas:**
- `aceite` → ~143 productos
- `marisco` → ~20 productos
- `leche` → ~30 productos
- `oliva` → ~60 productos

### **4. Verificar en consola del navegador (F12)**
```javascript
[Búsqueda] Sistema de búsqueda anticipada inicializado
[Búsqueda] Input: "aceite"
[Búsqueda] Buscando: "aceite"
[Búsqueda] Resultados: {productos: Array(50), count: 143}
```

### **5. Probar el API directamente**
```bash
# Búsqueda exitosa
curl http://localhost:8000/api/busqueda-anticipada/aceite | jq

# Menos de 3 caracteres
curl http://localhost:8000/api/busqueda-anticipada/ac | jq
```

## 🎯 Funcionalidades Extra

- ✅ **Debounce inteligente** - Evita sobrecarga del servidor
- ✅ **Auto-focus** - Input enfocado al cargar
- ✅ **Indicador de carga** - Spinner animado durante búsqueda
- ✅ **Mensajes contextuales** - Diferentes estados visuales
- ✅ **Diseño responsive** - Se adapta a móviles
- ✅ **Accesibilidad** - Atributos ARIA y navegación por teclado
- ✅ **Console logs** - Para debugging y seguimiento

## 📚 Diferencias con Bootstrap

| Aspecto | Bootstrap | Tailwind |
|---------|-----------|----------|
| Enfoque | Componentes predefinidos | Utility-first |
| Clases | `btn btn-primary` | `bg-blue-500 text-white px-4 py-2` |
| Tamaño | ~200KB | Solo lo usado (~10KB) |
| Personalización | Override CSS | Directamente en HTML |
| Grid | `row`, `col-*` | `grid`, `flex` |

## 🔮 Próxima Semana (Práctica 5.3)

- 📦 Mostrar tarjetas de productos en el grid
- 🖼️ Imágenes y precios
- 🛒 Botón "Añadir al carrito"
- ♻️ Reutilizar diseño de productos actual

## 📖 Referencias

- [Tailwind CSS Basics for Beginners](https://www.youtube.com/watch?v=bxmDnn7lrnk)
- [Introducción a Tailwind CSS](https://tailwindcss.com/docs)
- [UnoCSS Runtime](https://unocss.dev/integrations/runtime)
- [Design to Tailwind with ChatGPT](https://www.youtube.com/watch?v=lv7kaJselFA)

## 💡 Notas de Implementación

### **¿Por qué UnoCSS Runtime?**
Permite usar Tailwind sin compilación, ideal para desarrollo rápido y prácticas universitarias.

### **¿Por qué Debounce?**
Sin debounce, cada tecla generaría una petición al servidor:
```
"aceite" = 6 peticiones
Con debounce = 1 petición (después de 500ms de inactividad)
```

### **Extensión VS Code recomendada**
```
Tailwind CSS IntelliSense
```
Autocompleta las clases de Tailwind en el editor.

---

**Fecha**: 4 de diciembre de 2025  
**Práctica**: 5.2 - Búsqueda anticipada con TailwindCSS  
**Asignatura**: DAI
