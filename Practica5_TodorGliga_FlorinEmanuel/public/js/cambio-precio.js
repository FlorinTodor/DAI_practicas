// cambio-precio.js - Práctica 5.1: Cambiar precios usando API

const cambiar_precio = (evt) => {
	// Buscar el botón (puede ser el target o su padre si hicieron click en el icono)
	const boton = evt.target.closest('.btn-cambiar-precio');
	
	if (!boton) {
		console.error('No se encontró el botón');
		return;
	}
	
	// Identificar a qué producto pertenece usando data-attribute
	const productoId = boton.dataset.productoId;
	
	if (!productoId) {
		console.error('No se encontró el ID del producto');
		return;
	}
	
	// Identificar el <input> que le corresponde usando data-attribute
	const inputPrecio = document.querySelector(`input[data-input-producto="${productoId}"]`);
	
	if (!inputPrecio) {
		console.error('No se encontró el input de precio para el producto:', productoId);
		return;
	}
	
	// Tomar el valor de entrada del input
	const nuevoPrecio = parseFloat(inputPrecio.value);
	
	// Validar que sea un número válido
	if (isNaN(nuevoPrecio) || nuevoPrecio <= 0) {
		alert('Por favor, introduce un precio válido');
		return;
	}
	
	// Deshabilitar el botón mientras se procesa
	boton.disabled = true;
	boton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Actualizando...';
	
	// Llamada PUT al API - El backend decide si es rebaja o precio normal
	fetch(`/api/productos/${productoId}`, {
		method: "PUT",
		headers: {
			'Content-Type': 'application/json;charset=utf-8'
		},
		body: JSON.stringify({ 
			precio_euros: nuevoPrecio
		})
	})
	.then(res => {
		if (!res.ok) {
			throw new Error(`Error ${res.status}: ${res.statusText}`);
		}
		return res.json();
	})
	.then(res => {
		console.log('Precio actualizado:', res);
		
		// Actualizar el precio mostrado en la tarjeta
		const precioDisplay = document.querySelector(`[data-precio-display="${productoId}"]`);
		if (precioDisplay) {
			// Si hay rebaja, mostrar en rojo
			if (res.producto.precio_rebajado > 0) {
				precioDisplay.textContent = `${res.producto.precio_rebajado.toFixed(2)} € /ud.`;
				precioDisplay.classList.add('text-danger', 'fw-bold', 'fs-5');
			} else {
				precioDisplay.textContent = `${res.producto.precio_euros.toFixed(2)} € /ud.`;
				precioDisplay.classList.remove('text-danger', 'fs-5');
			}
		}
		
		// Mensaje de éxito
		boton.innerHTML = '<i class="bi bi-check-circle"></i> ¡Actualizado!';
		boton.classList.remove('btn-warning');
		boton.classList.add('btn-success');
		
		// Restaurar botón después de 2 segundos
		setTimeout(() => {
			boton.innerHTML = '<i class="bi bi-pencil-square"></i> Cambiar precio';
			boton.classList.remove('btn-success');
			boton.classList.add('btn-warning');
			boton.disabled = false;
		}, 2000);
	})
	.catch(err => {
		console.error('Error al actualizar precio:', err);
		
		// Mensaje de error
		alert(`Error al actualizar el precio: ${err.message}`);
		
		// Restaurar botón
		boton.innerHTML = '<i class="bi bi-pencil-square"></i> Cambiar precio';
		boton.disabled = false;
	});
};

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
	// Seleccionar todos los botones de cambiar precio usando la clase
	const botones_cambiar_precio = document.querySelectorAll('.btn-cambiar-precio');
	
	console.log(`[Cambio Precio] Se encontraron ${botones_cambiar_precio.length} botones de cambiar precio`);
	
	// Verificar los data attributes
	botones_cambiar_precio.forEach((boton, index) => {
		console.log(`[Cambio Precio] Botón ${index + 1}:`, {
			productoId: boton.dataset.productoId,
			dataset: boton.dataset
		});
	});
	
	// Añadir el event listener a cada botón
	for (const boton of botones_cambiar_precio) {
		boton.addEventListener('click', cambiar_precio);
	}
});
