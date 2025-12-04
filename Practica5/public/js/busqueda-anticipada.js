// busqueda-anticipada.js - Práctica 5.2: Búsqueda anticipada con TailwindCSS

let timeoutId = null;

// Función para realizar la búsqueda
const buscarProductos = async (query) => {
	const loadingIndicator = document.getElementById('loading-indicator');
	const resultadosContainer = document.getElementById('resultados-container');
	const mensajeInicial = document.getElementById('mensaje-inicial');
	const sinResultados = document.getElementById('sin-resultados');
	const resultadosCount = document.getElementById('resultados-count');
	const resultadosQuery = document.getElementById('resultados-query');
	
	// Limpiar query
	query = query.trim();
	
	// Si la query está vacía, mostrar mensaje inicial
	if (query.length === 0) {
		mensajeInicial.classList.remove('hidden');
		resultadosContainer.classList.add('hidden');
		sinResultados.classList.add('hidden');
		loadingIndicator.classList.add('hidden');
		return;
	}
	
	// Si tiene menos de 3 caracteres, no buscar
	if (query.length < 3) {
		mensajeInicial.classList.remove('hidden');
		resultadosContainer.classList.add('hidden');
		sinResultados.classList.add('hidden');
		loadingIndicator.classList.add('hidden');
		return;
	}
	
	// Mostrar indicador de carga
	loadingIndicator.classList.remove('hidden');
	mensajeInicial.classList.add('hidden');
	resultadosContainer.classList.add('hidden');
	sinResultados.classList.add('hidden');
	
	try {
		console.log(`[Búsqueda] Buscando: "${query}"`);
		
		// Llamada al API
		const response = await fetch(`/api/busqueda-anticipada/${encodeURIComponent(query)}`);
		
		if (!response.ok) {
			throw new Error(`Error ${response.status}: ${response.statusText}`);
		}
		
		const data = await response.json();
		console.log(`[Búsqueda] Resultados:`, data);
		
		// Ocultar indicador de carga
		loadingIndicator.classList.add('hidden');
		
		// Actualizar contador y query
		resultadosCount.textContent = data.count;
		resultadosQuery.textContent = `Buscando: "${query}"`;
		
		// Mostrar resultados o mensaje sin resultados
		if (data.count > 0) {
			resultadosContainer.classList.remove('hidden');
			sinResultados.classList.add('hidden');
		} else {
			resultadosContainer.classList.add('hidden');
			sinResultados.classList.remove('hidden');
		}
		
	} catch (error) {
		console.error('[Búsqueda] Error:', error);
		loadingIndicator.classList.add('hidden');
		
		// Mostrar mensaje de error
		alert(`Error en la búsqueda: ${error.message}`);
	}
};

// Función con debounce para evitar muchas peticiones
const buscarConDebounce = (query) => {
	// Cancelar timeout anterior si existe
	if (timeoutId) {
		clearTimeout(timeoutId);
	}
	
	// Crear nuevo timeout (espera 500ms después de que el usuario deje de escribir)
	timeoutId = setTimeout(() => {
		buscarProductos(query);
	}, 500);
};

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
	const inputBusqueda = document.getElementById('busqueda-input');
	
	if (!inputBusqueda) {
		console.error('[Búsqueda] No se encontró el input de búsqueda');
		return;
	}
	
	console.log('[Búsqueda] Sistema de búsqueda anticipada inicializado');
	
	// Event listener para el input
	inputBusqueda.addEventListener('input', (evt) => {
		const query = evt.target.value;
		console.log(`[Búsqueda] Input: "${query}"`);
		buscarConDebounce(query);
	});
	
	// Focus automático en el input
	inputBusqueda.focus();
});
