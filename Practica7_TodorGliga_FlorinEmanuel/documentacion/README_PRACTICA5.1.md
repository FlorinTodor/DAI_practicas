# 🎨 Práctica 5.1: DOM, botón para cambiar precios

## 📋 Descripción

Implementación del botón "Cambiar precio" usando el API RESTful de la Práctica 4. Los usuarios administradores pueden modificar los precios de los productos directamente desde la interfaz web.

## ✨ Características Implementadas

### 1️⃣ **Campo de entrada de precio**
- ✅ Input type="number" con valor actual del producto
- ✅ Validación de precio mínimo (0.01€)
- ✅ Paso de 0.01 para decimales
- ✅ Símbolo de euro (€) integrado

### 2️⃣ **Identificación de elementos**
- ✅ Clase `.btn-cambiar-precio` para todos los botones
- ✅ Data attribute `data-producto-id` en cada botón
- ✅ Data attribute `data-input-producto` en cada input
- ✅ Data attribute `data-precio-display` en el span del precio

### 3️⃣ **Funcionalidad JavaScript**
- ✅ Event listener en cada botón de cambiar precio
- ✅ Llamada PUT al API con fetch
- ✅ Actualización del precio en tiempo real
- ✅ Feedback visual (spinner, mensajes de éxito/error)
- ✅ Validación de entrada

### 4️⃣ **Manejo de errores**
- ✅ Validación de precio válido
- ✅ Mensajes de error descriptivos
- ✅ Restauración del botón en caso de fallo

## 📁 Archivos Modificados/Creados

```
Practica5/
├── public/
│   └── js/
│       └── cambio-precio.js       ✨ NUEVO
├── views/
│   ├── base.html                  ✏️ Modificado (añadido script)
│   ├── portada.html               ✏️ Modificado (añadido input + data attributes)
│   └── busqueda.html              ✏️ Modificado (añadido input + data attributes)
```

## 🔍 Detalles Técnicos

### **Data Attributes Utilizados**

```html
<!-- Botón -->
<button 
    class="btn-cambiar-precio"
    data-producto-id="691ef4d9ea15ee3d53455cd5"
>

<!-- Input -->
<input 
    data-input-producto="691ef4d9ea15ee3d53455cd5"
    value="9.99"
>

<!-- Span del precio -->
<span data-precio-display="691ef4d9ea15ee3d53455cd5">
    9.99 € /ud.
</span>
```

### **Flujo de la funcionalidad**

1. **Usuario admin hace click** en "Cambiar precio"
2. **JavaScript captura el evento** y obtiene:
   - ID del producto desde `boton.dataset.productoId`
   - Valor del input usando `document.querySelector()`
3. **Valida el precio** (número válido, mayor que 0)
4. **Deshabilita el botón** y muestra spinner
5. **Envía PUT al API** `/api/productos/:id` con el nuevo precio
6. **Si tiene éxito**:
   - Actualiza el precio mostrado en la tarjeta
   - Muestra mensaje de éxito (botón verde con ✓)
   - Restaura el botón después de 2 segundos
7. **Si falla**:
   - Muestra alerta con el error
   - Restaura el botón inmediatamente

### **Código JavaScript clave**

```javascript
// Seleccionar todos los botones
const botones_cambiar_precio = document.querySelectorAll('.btn-cambiar-precio');

// Añadir event listener
for (const boton of botones_cambiar_precio) {
    boton.addEventListener('click', cambiar_precio);
}

// Función manejadora
const cambiar_precio = (evt) => {
    const boton = evt.target;
    const productoId = boton.dataset.productoId;
    const inputPrecio = document.querySelector(`input[data-input-producto="${productoId}"]`);
    const nuevoPrecio = parseFloat(inputPrecio.value);
    
    // PUT al API
    fetch(`/api/productos/${productoId}`, {
        method: "PUT",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ precio_euros: nuevoPrecio })
    })
    .then(res => res.json())
    .then(res => {
        // Actualizar precio mostrado
        const precioDisplay = document.querySelector(`[data-precio-display="${productoId}"]`);
        precioDisplay.textContent = `${nuevoPrecio.toFixed(2)} € /ud.`;
    });
};
```

## 🧪 Cómo Probar

### **Requisitos previos:**
1. Servidor corriendo: `npm run dev`
2. Usuario admin autenticado
3. API RESTful funcionando (Práctica 4)

### **Pasos:**

1. **Iniciar sesión como admin**
   - Ir a `/usuarios/login`
   - Usuario: admin
   - Debe tener `admin: true` en la BD

2. **Ver productos en portada o buscar**
   - Ir a `/` o `/buscar?q=aceite`
   - Verás el input de precio y el botón amarillo

3. **Cambiar un precio**
   - Modificar el valor en el input
   - Click en "Cambiar precio"
   - Ver el spinner
   - Ver mensaje de éxito (botón verde)
   - Ver precio actualizado en la tarjeta

4. **Probar validaciones**
   - Intentar precio 0 o negativo → Alerta
   - Intentar texto → Alerta
   - Dejar vacío → Alerta

5. **Verificar en API**
   ```bash
   curl http://localhost:8000/api/productos/ID_DEL_PRODUCTO | jq
   ```

6. **Ver logs**
   ```bash
   tail -f logs/combined.log
   ```

## 🎯 Funcionalidades Extra Implementadas

- ✅ **Spinner de carga** mientras se procesa la petición
- ✅ **Feedback visual** con cambio de color del botón
- ✅ **Restauración automática** del botón después de 2 segundos
- ✅ **Console logs** para debugging
- ✅ **Input con diseño Bootstrap** (input-group, tamaño small)
- ✅ **Validación antes de enviar** para evitar peticiones innecesarias
- ✅ **Mensajes de error descriptivos** con el código de estado

## 📚 Referencias Utilizadas

- [Add JavaScript to your web page](https://developer.mozilla.org/en-US/docs/Learn/HTML/Howto/Use_JavaScript_within_a_webpage)
- [fetch() API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [Searching the DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector)
- [Using data attributes](https://developer.mozilla.org/en-US/docs/Learn/HTML/Howto/Use_data_attributes)
- [innerHTML](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML)
- [addEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)

## 🎨 Captura de Pantalla

El resultado visual incluye:
- 📦 Tarjeta de producto
- 💰 Precio actual mostrado
- 🛒 Botón "Añadir al carrito"
- 📝 **Input de nuevo precio** (solo admin)
- ✏️ **Botón "Cambiar precio"** amarillo (solo admin)
- ✅ Feedback visual cuando se actualiza

---

**Fecha**: 21 de noviembre de 2025  
**Práctica**: 5.1 - DOM, botón para cambiar precios  
**Asignatura**: DAI
