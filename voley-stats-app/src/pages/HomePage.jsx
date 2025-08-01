// src/pages/HomePage.jsx
import React from 'react';

function HomePage({ onExploreClick }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center">
      {/* Sección Hero */}
      <section
        className="w-full bg-blue-900 text-white py-20 px-4 flex flex-col items-center justify-center"
        style={{ backgroundImage: "url('https://images.pexels.com/photos/6203521/pexels-photo-6203521.jpeg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <h2 className="text-4xl md:text-6xl font-extrabold text-yellow-300 mb-4 drop-shadow-lg">
          VoleyStats: El Voleibol al Alcance de tu Mano
        </h2>
        <p className="text-xl md:text-2xl mb-8 max-w-3xl">
          Descubre, Conecta y Profundiza en el Mundo del Voleibol como Nunca Antes.
        </p>
        <button
          onClick={onExploreClick}
          className="bg-yellow-500 text-blue-900 font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-yellow-400 transform hover:scale-105 transition-all duration-300"
        >
          Explorar VoleyStats
        </button>
      </section>

      {/* Sección 'El Problema' */}
      <section className="py-16 px-4 bg-neutral-100 w-full">
        <h3 className="text-3xl font-bold text-blue-800 mb-8">El Desafío Actual del Aficionado al Voleibol</h3>
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 max-w-5xl mx-auto">
          <p className="text-lg text-gray-700 leading-relaxed md:w-1/2">
            En el apasionante mundo del voleibol, la información clave suele estar dispersa. Datos de jugadores, estadísticas de equipos, historial de torneos, y hasta las reglas específicas, se encuentran fragmentados en diversas fuentes. Esto dificulta que aficionados, entrenadores y analistas accedan rápidamente a una visión completa y profunda.
          </p>
          <img
            src="https://cdn.pixabay.com/photo/2021/07/20/14/06/sport-6480825_1280.jpg"
            alt=""
            className="w-full md:w-1/2 rounded-lg shadow-md"
          />
        </div>
      </section>

      {/* Sección 'Propuesta de Valor' */}
      <section className="py-16 px-4 bg-blue-50 w-full">
        <h3 className="text-3xl font-bold text-blue-800 mb-8">Nuestra Propuesta de Valor: VoleyStats Transforma tu Experiencia</h3>
        <p className="text-lg text-gray-700 leading-relaxed mb-10 max-w-4xl mx-auto">
          VoleyStats centraliza y organiza esta vasta cantidad de información, conectando datos de **Linked Open Data (LOD)** como Wikidata y DBpedia con contenido curado de manera semántica. Transformamos datos aislados en una red de conocimiento interconectado, accesible a través de una interfaz intuitiva.
        </p>
        <div className="flex justify-center gap-6 md:gap-12">
          <div className="flex flex-col items-center">
            <img src="https://upload.wikimedia.org/wikipedia/commons/f/ff/Wikidata-logo.svg" alt="" className="h-20 w-20 mb-2" />
            <span className="text-blue-700 font-semibold text-lg">Wikidata</span>
          </div>
          <div className="flex flex-col items-center">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/DBpedia_logo.svg/945px-DBpedia_logo.svg.png?20240915143501" alt="" className="h-20 w-20 mb-2" />
            <span className="text-blue-700 font-semibold text-lg">DBpedia</span>
          </div>
        </div>
      </section>

      {/* Sección 'Funcionalidades Clave' */}
      <section className="py-16 px-4 bg-neutral-100 w-full">
        <h3 className="text-3xl font-bold text-blue-800 mb-10">Funcionalidades Clave que te Encantarán</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            { title: "Perfiles de Jugadores y Equipos", desc: "Explora biografías, estadísticas y trayectorias.", img: "https://cdn.pixabay.com/photo/2014/11/07/00/00/volleyball-520093_1280.jpg" },
            { title: "Historial de Torneos", desc: "Accede a resultados, campeones y momentos icónicos.", img: "https://cdn.pixabay.com/photo/2018/07/10/21/53/tournament-3529744_1280.jpg" },
            { title: "Explicación de Reglas y Tácticas", desc: "Comprende cada detalle del juego con claridad.", img: "https://cdn.pixabay.com/photo/2017/07/04/10/05/checklist-2470549_1280.jpg" },
            { title: "Exploración de Conceptos", desc: "Define términos técnicos y conceptos complejos.", img: "https://cdn.pixabay.com/photo/2020/03/16/14/58/family-4937226_1280.jpg" },
            { title: "Público Objetivo", desc: "Diseñado para aficionados, entrenadores, analistas y estudiantes.", img: "https://cdn.pixabay.com/photo/2017/08/19/08/29/beach-volleyball-2657680_1280.jpg" },
          ].map((func, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center text-center transform hover:scale-105 transition-transform duration-300 border border-blue-100"
            >
              <img src={func.img} alt={``} className="w-24 h-24 rounded-full mb-4 object-cover" />
              <h4 className="text-xl font-semibold text-blue-700 mb-2">{func.title}</h4>
              <p className="text-gray-600">{func.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sección 'Impacto Esperado' */}
      <section className="py-16 px-4 bg-yellow-50 w-full">
        <h3 className="text-3xl font-bold text-blue-800 mb-8">Nuestro Impacto Social</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto text-gray-700">
          <div className="flex items-start gap-4">
            <span className="text-blue-700 text-3xl">💡</span>
            <div>
              <h4 className="font-semibold text-xl mb-1 text-blue-700">Democratización del Conocimiento</h4>
              <p>Hacemos que la información compleja sea accesible para todos, fomentando el aprendizaje y la pasión por el deporte.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-blue-700 text-3xl">🌐</span>
            <div>
              <h4 className="font-semibold text-xl mb-1 text-blue-700">Conexión Global</h4>
              <p>Creamos un punto de encuentro para la comunidad del voleibol, facilitando el intercambio y la colaboración.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-blue-700 text-3xl">📈</span>
            <div>
              <h4 className="font-semibold text-xl mb-1 text-blue-700">Análisis Profundo</h4>
              <p>Proporcionamos herramientas para que entrenadores y analistas puedan mejorar sus estrategias con datos fiables.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-blue-700 text-3xl">🌱</span>
            <div>
              <h4 className="font-semibold text-xl mb-1 text-blue-700">Fomento del Deporte</h4>
              <p>Inspiramos a nuevas generaciones a involucrarse en el voleibol a través de información atractiva y accesible.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
