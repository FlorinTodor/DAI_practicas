// busqueda-anticipada.js - Práctica 5.3

// Mostrar un producto usando el template
function muestraProducto(p) {
	const template = document.getElementById('plantilla');
	const clonado = template.content.cloneNode(true);
	
	// Determinar el precio a mostrar (rebajado tiene prioridad)
	let precioMostrar;
	if (p.precio_rebajado && p.precio_rebajado > 0) {
		precioMostrar = `${p.precio_rebajado.toFixed(2)} € /ud.`;
	} else {
		precioMostrar = p.texto_precio || `${p.precio_euros} €`;
	}
	
	// Rellenar datos
	clonado.querySelector('[data-img]').src = p.url_img || '';
	clonado.querySelector('[data-texto1]').textContent = p.texto_1 || '';
	clonado.querySelector('[data-precio]').textContent = precioMostrar;
	
	// Botón añadir al carrito
	clonado.querySelector('[data-btn]').onclick = () => {
		window.location.href = `/al_carrito/${p._id}`;
	};
	
	return clonado;
}

// Realizar la búsqueda
async function buscarProductos(query) {
	query = query.trim();
	
	const tarjetas = document.getElementById('tarjetas');
	const resultados = document.getElementById('resultados-container');
	const mensajeInicial = document.getElementById('mensaje-inicial');
	const sinResultados = document.getElementById('sin-resultados');
	const contador = document.getElementById('resultados-count');
	
	// Menos de 3 caracteres: mostrar mensaje inicial
	if (query.length < 3) {
		mensajeInicial.classList.remove('d-none');
		resultados.classList.add('d-none');
		sinResultados.classList.add('d-none');
		return;
	}
	
	// Limpiar tarjetas anteriores
	tarjetas.innerHTML = '';
	
	// Llamar al API
	const response = await fetch(`/api/busqueda-anticipada/${encodeURIComponent(query)}`);
	const data = await response.json();
	
	// Actualizar contador
	contador.textContent = data.count;
	
	if (data.count > 0) {
		// Mostrar tarjetas
		mensajeInicial.classList.add('d-none');
		sinResultados.classList.add('d-none');
		resultados.classList.remove('d-none');
		
		data.productos.forEach(p => {
			tarjetas.appendChild(muestraProducto(p));
		});
	} else {
		// Sin resultados
		mensajeInicial.classList.add('d-none');
		resultados.classList.add('d-none');
		sinResultados.classList.remove('d-none');
	}
}

// Inicializar cuando carga la página
document.addEventListener('DOMContentLoaded', () => {
	const input = document.getElementById('busqueda-input');
	input.addEventListener('input', (e) => buscarProductos(e.target.value));
});
