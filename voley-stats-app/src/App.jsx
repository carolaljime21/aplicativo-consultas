// src/App.jsx
import React, { useState } from 'react';
import HomePage from './pages/HomePage'; // <-- ¡ESTO ES CRUCIAL! Asegúrate que la ruta sea correcta
import ConsultaPage from './pages/ConsultaPage'; // <-- ¡Y ESTO TAMBIÉN! Asegúrate que la ruta sea correcta

// Puedes eliminar estas líneas si no estás usando los logos de React/Vite o App.css
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
// import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('home'); // 'home' o 'consult'

  const handleNavigate = (page) => {
    setCurrentPage(page);
    // Opcional: desplázate al inicio de la página al cambiar de vista
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    // Este div principal es crucial para los estilos base de Tailwind y para dar altura a la página
    <div className="min-h-screen bg-neutral-100 font-sans text-gray-800">
      {/* Header - Encabezado de navegación fijo */}
      <header className="bg-blue-800 text-white p-4 shadow-md flex justify-between items-center fixed w-full z-10">
        <h1 className="text-2xl font-bold text-yellow-300">VoleyStats</h1>
        <nav>
          <button
            onClick={() => handleNavigate('home')}
            className={`py-2 px-4 rounded-md mx-2 transition-colors duration-200 ${
              currentPage === 'home' ? 'bg-yellow-500 text-blue-900 font-semibold' : 'hover:bg-blue-700'
            }`}
          >
            Inicio
          </button>
          <button
            onClick={() => handleNavigate('consult')}
            className={`py-2 px-4 rounded-md mx-2 transition-colors duration-200 ${
              currentPage === 'consult' ? 'bg-yellow-500 text-blue-900 font-semibold' : 'hover:bg-blue-700'
            }`}
          >
            Consultar
          </button>
        </nav>
      </header>

      {/* Área de contenido principal, con un padding superior para el header fijo */}
      <main className="pt-20">
        {/* Renderizado condicional de las páginas */}
        {currentPage === 'home' && <HomePage onExploreClick={() => handleNavigate('consult')} />}
        {currentPage === 'consult' && <ConsultaPage />}
      </main>

      {/* Puedes añadir un footer aquí si lo deseas */}
      {/* <footer className="bg-blue-800 text-white py-4 text-center mt-auto">
        <p>&copy; 2025 VoleyStats. Todos los derechos reservados.</p>
      </footer> */}
    </div>
  );
}

export default App;
