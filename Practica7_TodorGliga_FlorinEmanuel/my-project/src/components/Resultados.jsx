// ./components/Resultados.jsx
import useSWR from 'swr'

// Fetcher para SWR - función que obtiene los datos
// Añadido delay de 1 segundo para ver el spinner (creado para nota, realmente no es necesario)
const fetcher = (url) => 
  new Promise(resolve => setTimeout(resolve, 100))
    .then(() => fetch(url))
    .then(res => res.json())

// Componente Spinner para mostrar durante la carga (PARA NOTA)
function Spinner() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      <p className="mt-4 text-gray-500">Buscando...</p>
    </div>
  )
}

// Componente para una tarjeta de producto (reutilizando el diseño de la práctica anterior)
function TarjetaProducto({ producto }) {
  // Determinar si hay rebaja real (precio_rebajado > 0)
  const tieneRebaja = producto.precio_rebajado && producto.precio_rebajado > 0
  
  // Determinar el precio a mostrar
  const precioMostrar = tieneRebaja 
    ? `${producto.precio_rebajado.toFixed(2)} € /ud.`
    : producto.texto_precio || `${producto.precio_euros} €`

  return (
    <div className="bg-white rounded overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
      {/* Imagen */}
      <div className="flex justify-center items-center p-3 bg-white">
        <img 
          className="h-28 w-28 object-contain" 
          src={producto.url_img || ''} 
          alt={producto.texto_1}
        />
      </div>
      
      {/* Contenido */}
      <div className="px-3 pb-3">
        {/* Nombre del producto */}
        <p className="text-xs text-gray-700 mb-2 h-8 line-clamp-2">
          {producto.texto_1 || ''}
        </p>
        
        {/* Precio tachado (solo si hay rebaja) */}
        {tieneRebaja ? (
          <span className="text-xs text-gray-400 line-through block">
            {producto.precio_euros?.toFixed(2)} €
          </span>
        ) : null}
        
        {/* Precio actual */}
        <p className="text-sm font-bold text-gray-900">
          {precioMostrar}
        </p>
      </div>
      
      {/* Botón añadir */}
      <div className="px-3 pb-3">
        <button className="w-full border border-green-600 text-green-700 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-green-50 transition-colors">
          Añadir
        </button>
      </div>
    </div>
  )
}

export default function Resultados({ de }) {
  // Si hay menos de 3 caracteres, mostrar mensaje inicial
  if (de.length < 3) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl text-gray-300 mb-4">🔍</div>
        <p className="text-gray-500 text-lg">Busca productos en Tienda DAI</p>
        <p className="text-gray-400">Escribe al menos 3 caracteres para comenzar</p>
      </div>
    )
  }

  // Función para renderizar los productos (están en un array)
  const ponProductos = (data) => {
    const productos = data.productos || []
    
    if (productos.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl text-gray-300 mb-4">😕</div>
          <p className="text-gray-500 text-lg">No se encontraron productos</p>
          <p className="text-gray-400">Intenta con otros términos de búsqueda</p>
        </div>
      )
    }

    return (
      <div className="container mx-auto px-4 py-6">
        {/* Contador de resultados */}
        <h4 className="mb-4 text-lg">
          Encontrados <span className="text-green-600 font-bold">{productos.length}</span> productos
        </h4>

        {/* Grid de tarjetas de productos (mismo diseño que la práctica anterior) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {productos.map((producto) => (
            <TarjetaProducto key={producto._id} producto={producto} />
          ))}
        </div>
      </div>
    )
  }

  // Hook de SWR - re-renderiza cuando cambia la búsqueda
  // En producción usa rutas relativas (el proxy de Caddy redirige a la API)
  // En desarrollo usa localhost:8000
  const apiBase = import.meta.env.PROD ? '' : 'http://localhost:8000';
  const { data, error, isLoading } = useSWR(
    `${apiBase}/api/busqueda-anticipada/${de}`,
    fetcher
  )

  return (
    <div className="min-h-screen bg-gray-100">
      {
        isLoading ? (
          <Spinner />
        ) : data ? (
          ponProductos(data)
        ) : error ? (
          <div className="text-center py-12 text-red-500">Error: {error.message}</div>
        ) : (
          <div className="text-center py-12">...</div>
        )
      }
    </div>
  )
}
