export default function Header({ currentPage, setCurrentPage }) {
  return (
    <header className="bg-blue-800 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-white">
                Voley<span className="text-yellow-400">Stats</span>
              </h1>
            </div>
          </div>
          <nav className="flex space-x-8">
            <button
              onClick={() => setCurrentPage("inicio")}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                currentPage === "inicio"
                  ? "bg-yellow-400 text-blue-900 shadow-md"
                  : "text-white hover:text-yellow-400 hover:bg-blue-700"
              }`}
            >
              Inicio
            </button>
            <button
              onClick={() => setCurrentPage("consultar")}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                currentPage === "consultar"
                  ? "bg-yellow-400 text-blue-900 shadow-md"
                  : "text-white hover:text-yellow-400 hover:bg-blue-700"
              }`}
            >
              Consultar
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
