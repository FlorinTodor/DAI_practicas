// ./components/Navegacion.jsx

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

          {/* Barra de búsqueda centrada - estilo verde como en práctica 5 */}
          <div className="flex-grow mx-8 max-w-lg">
            <input
              type="text"
              className="w-full px-4 py-2 rounded-full border-2 border-green-500 focus:border-green-600 focus:outline-none text-gray-700 bg-white"
              placeholder="Buscar productos..."
              autoComplete="off"
              autoFocus
              onInput={onInput}
            />
          </div>

          {/* Carrito */}
          <div className="flex items-center text-gray-700 border border-gray-300 rounded px-3 py-2 bg-white">
            <span className="mr-2">🛒</span>
            <span>Carrito</span>
          </div>
        </div>
      </div>
    </nav>
  )
}
