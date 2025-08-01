import React, { useState, useEffect } from 'react';
import { Radar } from 'react-chartjs-2';
import { Parser } from 'n3'; // Importar el parser N3
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';

// Registrar los componentes necesarios para Chart.js
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

// --- 1. Definición de Endpoints SPARQL ---
const WIKIDATA_ENDPOINT = 'https://query.wikidata.org/sparql';
const DBPEDIA_ENDPOINT = 'http://dbpedia.org/sparql';

// --- 2. Definición de Consultas SPARQL (Cadenas de Texto) ---

// Funciones para construir queries dinámicos según el término de búsqueda
function buildWikidataPlayersQuery(searchTerm) {
  const safeTerm = searchTerm.replace(/"/g, '\\"').toLowerCase();
  return `
SELECT DISTINCT ?player ?playerLabel ?countryLabel ?description ?image ?dateOfBirth ?height ?positionPlayedLabel ?teamLabel
WHERE {
  ?player wdt:P31 wd:Q5 ;
          wdt:P106 wd:Q15117302 .
  OPTIONAL { ?player rdfs:label ?playerLabel_es . FILTER (lang(?playerLabel_es) = 'es') }
  OPTIONAL { ?player rdfs:label ?playerLabel_en . FILTER (lang(?playerLabel_en) = 'en') }
  BIND(COALESCE(?playerLabel_es, ?playerLabel_en) AS ?playerLabel) .
  OPTIONAL { ?player schema:description ?description_es . FILTER (lang(?description_es) = "es") }
  OPTIONAL { ?player schema:description ?description_en . FILTER (lang(?description_en) = "en") }
  BIND(COALESCE(?description_es, ?description_en) AS ?description) .
  OPTIONAL {
    ?player wdt:P27 ?country .
    OPTIONAL { ?country rdfs:label ?countryLabel_es . FILTER (lang(?countryLabel_es) = 'es') }
    OPTIONAL { ?country rdfs:label ?countryLabel_en . FILTER (lang(?countryLabel_en) = 'en') }
    BIND(COALESCE(?countryLabel_es, ?countryLabel_en) AS ?countryLabel) .
  }
  OPTIONAL { ?player wdt:P18 ?image . }
  OPTIONAL { ?player wdt:P569 ?dateOfBirth . }
  OPTIONAL { ?player wdt:P2048 ?height . }
  OPTIONAL {
    ?player wdt:P413 ?positionPlayed .
    OPTIONAL { ?positionPlayed rdfs:label ?positionPlayedLabel_es . FILTER (lang(?positionPlayedLabel_es) = 'es') }
    OPTIONAL { ?positionPlayed rdfs:label ?positionPlayedLabel_en . FILTER (lang(?positionPlayedLabel_en) = 'en') }
    BIND(COALESCE(?positionPlayedLabel_es, ?positionPlayedLabel_en) AS ?positionPlayedLabel) .
  }
  OPTIONAL {
    ?player wdt:P54 ?team .
    OPTIONAL { ?team rdfs:label ?teamLabel_es . FILTER (lang(?teamLabel_es) = 'es') }
    OPTIONAL { ?team rdfs:label ?teamLabel_en . FILTER (lang(?teamLabel_en) = 'en') }
    BIND(COALESCE(?teamLabel_es, ?teamLabel_en) AS ?teamLabel) .
  }
  FILTER (BOUND(?playerLabel))
  ${safeTerm ? `
    FILTER (
      CONTAINS(LCASE(?playerLabel), "${safeTerm}") ||
      (BOUND(?description) && CONTAINS(LCASE(?description), "${safeTerm}"))
    )
  ` : ''}
}
LIMIT 50
  `;
}

function buildWikidataNationalTeamsQuery(searchTerm) {
  const safeTerm = searchTerm.replace(/"/g, '\\"').toLowerCase();
  return `
SELECT DISTINCT ?team ?teamLabel ?countryLabel ?description
WHERE {
  ?team wdt:P31 wd:Q12973014 ;
        wdt:P641 wd:Q1734 .
  OPTIONAL { ?team wdt:P17 ?country . }
  OPTIONAL { ?team schema:description ?description. FILTER (lang(?description) = "es") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es". }
  ${safeTerm ? `
    FILTER (
      CONTAINS(LCASE(?teamLabel), "${safeTerm}") ||
      (BOUND(?description) && CONTAINS(LCASE(?description), "${safeTerm}"))
    )
  ` : ''}
}
LIMIT 50
  `;
}

function buildWikidataClubsQuery(searchTerm) {
  const safeTerm = searchTerm.replace(/"/g, '\\"').toLowerCase();
  return `
SELECT DISTINCT ?club ?clubLabel ?foundingDate ?description
WHERE {
  ?club wdt:P31 wd:Q847017 ;
        wdt:P641 wd:Q1734  .
  OPTIONAL { ?club wdt:P571 ?foundingDate . }
  OPTIONAL { ?club schema:description ?description. FILTER (lang(?description) = "es") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es". }
  ${safeTerm ? `
    FILTER (
      CONTAINS(LCASE(?clubLabel), "${safeTerm}") ||
      (BOUND(?description) && CONTAINS(LCASE(?description), "${safeTerm}"))
    )
  ` : ''}
}
LIMIT 50
  `;
}

function buildWikidataTournamentsQuery(searchTerm) {
  const safeTerm = searchTerm.replace(/"/g, '\\"').toLowerCase();
  return `
SELECT DISTINCT ?tournament ?tournamentLabel ?startDate ?locationLabel ?description
WHERE {
  ?tournament wdt:P31 wd:Q500834 .
  OPTIONAL {
    ?tournament rdfs:label ?tournamentLabel_es .
    FILTER (lang(?tournamentLabel_es) = 'es')
  }
  OPTIONAL {
    ?tournament rdfs:label ?tournamentLabel_en .
    FILTER (lang(?tournamentLabel_en) = 'en')
  }
  BIND(COALESCE(?tournamentLabel_es, ?tournamentLabel_en) AS ?tournamentLabel) .
  OPTIONAL {
    ?tournament schema:description ?description_es .
    FILTER (lang(?description_es) = 'es')
  }
  OPTIONAL {
    ?tournament schema:description ?description_en .
    FILTER (lang(?description_en) = 'en')
  }
  BIND(COALESCE(?description_es, ?description_en) AS ?description) .
  FILTER (
    EXISTS { ?tournament wdt:P641 wd:Q7727 } ||
    (BOUND(?tournamentLabel) && (regex(?tournamentLabel, "voleibol", "i") || regex(?tournamentLabel, "volleyball", "i"))) ||
    (BOUND(?description) && (regex(?description, "voleibol", "i") || regex(?description, "volleyball", "i")))
  )
  OPTIONAL { ?tournament wdt:P580 ?startDate . }
  OPTIONAL {
    ?tournament wdt:P276 ?location .
    OPTIONAL { ?location rdfs:label ?locationLabel_es . FILTER (lang(?locationLabel_es) = 'es') }
    OPTIONAL { ?location rdfs:label ?locationLabel_en . FILTER (lang(?locationLabel_en) = 'en') }
    BIND(COALESCE(?locationLabel_es, ?locationLabel_en) AS ?locationLabel) .
  }
  FILTER (BOUND(?tournamentLabel))
  ${safeTerm ? `
    FILTER (
      CONTAINS(LCASE(?tournamentLabel), "${safeTerm}") ||
      (BOUND(?description) && CONTAINS(LCASE(?description), "${safeTerm}"))
    )
  ` : ''}
}
ORDER BY DESC(?startDate)
LIMIT 50
  `;
}

function buildWikidataPositionsQuery(searchTerm) {
  const safeTerm = searchTerm.replace(/"/g, '\\"').toLowerCase();
  return `
SELECT DISTINCT ?position ?positionLabel ?description
WHERE {
  ?position wdt:P31 wd:Q18533990 .
  OPTIONAL { ?position rdfs:label ?positionLabel_es . FILTER (lang(?positionLabel_es) = 'es') }
  OPTIONAL { ?position rdfs:label ?positionLabel_en . FILTER (lang(?positionLabel_en) = 'en') }
  BIND(COALESCE(?positionLabel_es, ?positionLabel_en) AS ?positionLabel) .
  OPTIONAL { ?position schema:description ?description_es . FILTER (lang(?description_es) = 'es') }
  OPTIONAL { ?position schema:description ?description_en . FILTER (lang(?description_en) = 'en') }
  BIND(COALESCE(?description_es, ?description_en) AS ?description) .
  FILTER (BOUND(?positionLabel))
  ${safeTerm ? `
    FILTER (
      CONTAINS(LCASE(?positionLabel), "${safeTerm}") ||
      (BOUND(?description) && CONTAINS(LCASE(?description), "${safeTerm}"))
    )
  ` : ''}
}
LIMIT 50
  `;
}

function buildDbpediaPlayersQuery(searchTerm) {
  const safeTerm = searchTerm.replace(/"/g, '\\"').toLowerCase();
  return `
PREFIX dbo: <http://dbpedia.org/ontology/>
PREFIX dbr: <http://dbpedia.org/resource/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT DISTINCT ?player ?label ?comment ?countryLabel ?thumbnail ?birthDate ?height ?position ?team
WHERE {
  {
    ?player a dbo:VolleyballPlayer .
  } UNION {
    ?player a dbo:Athlete .
    ?player dbo:sport dbr:Volleyball .
  }

  # Etiqueta del jugador
  OPTIONAL { ?player rdfs:label ?label_es . FILTER (lang(?label_es) = 'es') }
  OPTIONAL { ?player rdfs:label ?label_en . FILTER (lang(?label_en) = 'en') }
  BIND(COALESCE(?label_es, ?label_en) AS ?label) .

  # Descripción del jugador
  OPTIONAL { ?player rdfs:comment ?comment_es . FILTER (lang(?comment_es) = 'es') }
  OPTIONAL { ?player rdfs:comment ?comment_en . FILTER (lang(?comment_en) = 'en') }
  BIND(COALESCE(?comment_es, ?comment_en) AS ?comment) .

  # País
  OPTIONAL {
    ?player dbo:country ?country .
    OPTIONAL { ?country rdfs:label ?countryLabel_es . FILTER (lang(?countryLabel_es) = 'es') }
    OPTIONAL { ?country rdfs:label ?countryLabel_en . FILTER (lang(?countryLabel_en) = 'en') }
    BIND(COALESCE(?countryLabel_es, ?countryLabel_en) AS ?countryLabel) .
  }
  
  # Otros campos
  OPTIONAL { ?player dbo:thumbnail ?thumbnail . }
  OPTIONAL { ?player dbo:birthDate ?birthDate . }
  OPTIONAL { ?player dbo:height ?height . }
  OPTIONAL { ?player dbo:position ?position . }
  OPTIONAL { ?player dbo:team ?team . }

  FILTER (BOUND(?label))
  
  ${safeTerm ? `
    FILTER (
      CONTAINS(LCASE(?label), "${safeTerm}") ||
      (BOUND(?comment) && CONTAINS(LCASE(?comment), "${safeTerm}"))
    )
  ` : ''}
}
LIMIT 50
  `;
}

function buildDbpediaTeamsQuery(searchTerm) {
  const safeTerm = searchTerm.replace(/"/g, '\\"').toLowerCase();
  return `
PREFIX dbo: <http://dbpedia.org/ontology/>
PREFIX dbr: <http://dbpedia.org/resource/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT DISTINCT ?team ?label ?comment ?countryLabel ?thumbnail ?foundingYear
WHERE {
  ?team a dbo:SportsTeam .
  ?team dbo:sport dbr:Volleyball .

  # Etiqueta del equipo
  OPTIONAL { ?team rdfs:label ?label_es . FILTER (lang(?label_es) = 'es') }
  OPTIONAL { ?team rdfs:label ?label_en . FILTER (lang(?label_en) = 'en') }
  BIND(COALESCE(?label_es, ?label_en) AS ?label) .

  # Descripción del equipo
  OPTIONAL { ?team rdfs:comment ?comment_es . FILTER (lang(?comment_es) = 'es') }
  OPTIONAL { ?team rdfs:comment ?comment_en . FILTER (lang(?comment_en) = 'en') }
  BIND(COALESCE(?comment_es, ?comment_en) AS ?comment) .

  # País
  OPTIONAL {
    ?team dbo:country ?country .
    OPTIONAL { ?country rdfs:label ?countryLabel_es . FILTER (lang(?countryLabel_es) = 'es') }
    OPTIONAL { ?country rdfs:label ?countryLabel_en . FILTER (lang(?countryLabel_en) = 'en') }
    BIND(COALESCE(?countryLabel_es, ?countryLabel_en) AS ?countryLabel) .
  }
  
  # Otros campos
  OPTIONAL { ?team dbo:thumbnail ?thumbnail . }
  OPTIONAL { ?team dbo:foundingYear ?foundingYear . }

  FILTER (BOUND(?label))
  
  ${safeTerm ? `
    FILTER (
      CONTAINS(LCASE(?label), "${safeTerm}") ||
      (BOUND(?comment) && CONTAINS(LCASE(?comment), "${safeTerm}"))
    )
  ` : ''}
}
LIMIT 50
  `;
}

// --- 3. Función Auxiliar para Fetching SPARQL ---
const fetchSparqlData = async (endpoint, query) => {
  // Configuración específica para cada endpoint
  let headers, requestOptions;
  
  if (endpoint.includes('dbpedia')) {
    // DBpedia requiere configuración especial
    headers = {
      'Accept': 'application/sparql-results+json',
      'User-Agent': 'VoleyStats-App/1.0'
    };
    
    // Para DBpedia, usar GET con query en URL
    const url = `${endpoint}?query=${encodeURIComponent(query)}&format=json`;
    requestOptions = {
      method: 'GET',
      headers: headers
    };
    
    try {
      const response = await fetch(url, requestOptions);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.results.bindings;
    } catch (error) {
      console.error(`Error fetching data from ${endpoint}:`, error);
      return [];
    }
  } else {
    // Wikidata y otros endpoints
    headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/sparql-results+json'
    };
    
    requestOptions = {
      method: 'POST',
      headers: headers,
      body: new URLSearchParams({ query: query }).toString()
    };
    
    try {
      const response = await fetch(endpoint, requestOptions);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.results.bindings;
    } catch (error) {
      console.error(`Error fetching data from ${endpoint}:`, error);
      return [];
    }
  }
};

// --- Componente ConsultaPage ---
function ConsultaPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Todos'); // 'Todos', 'Jugador', 'Equipo', 'Torneo', 'Regla', 'Posición', 'Concepto'
  const [allData, setAllData] = useState([]); // Contendrá todos los datos combinados
  const [loading, setLoading] = useState(false); // Estado de carga - cambiado a false
  const [selectedItem, setSelectedItem] = useState(null); // Para mostrar el detalle del elemento
  const [hasSearched, setHasSearched] = useState(false); // Para saber si ya se ha buscado algo

  // Opciones para el gráfico de radar (solo para Jugadores)
  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    elements: {
      line: {
        borderWidth: 2,
        borderColor: 'rgba(59, 130, 246, 0.8)', // Tailwind blue-500
        backgroundColor: 'rgba(59, 130, 246, 0.2)', // Tailwind blue-500 light
      },
      point: {
        backgroundColor: 'rgb(252, 211, 77)', // Tailwind yellow-300
        borderColor: 'rgb(252, 211, 77)',
        borderWidth: 1
      }
    },
    scales: {
      r: {
        angleLines: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        pointLabels: {
          font: {
            size: 14,
            weight: 'bold'
          },
          color: '#4B5563' // Tailwind gray-700
        },
        ticks: {
          beginAtZero: true,
          max: 100,
          stepSize: 20,
          color: '#6B7280', // Tailwind gray-500
          backdropColor: 'transparent' // Hace el fondo de los números transparente
        }
      }
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.r !== null) {
              label += context.parsed.r;
            }
            return label;
          }
        }
      }
    }
  };

  // --- Función para cargar datos cuando se busca ---
  const loadAllData = async () => {
    setLoading(true);
    clearData(); // Limpiar solo los datos, mantener búsqueda
    let combinedResults = [];

    // --- Cargar Reglas desde el archivo TTL local ---
    try {
      const response = await fetch('/datasets/reglas_voleibol.ttl');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const text = await response.text();
      const parser = new Parser({ format: 'text/turtle' });
      const quads = parser.parse(text);

      const rulesMap = new Map();
      quads.forEach(quad => {
        const ruleUri = quad.subject.value;
        let ruleObj = rulesMap.get(ruleUri);
        if (!ruleObj) {
          ruleObj = { id: ruleUri, type: 'Regla', details: {}, tags: [] };
          rulesMap.set(ruleUri, ruleObj);
        }
        
        // Extraer el predicado sin el prefijo
        const predicate = quad.predicate.value.split('#').pop() || quad.predicate.value.split('/').pop();
        const value = quad.object.value;

        switch (predicate) {
          case 'label': 
            ruleObj.name = value; 
            break;
          case 'description': 
            ruleObj.description = value; 
            ruleObj.details.bio = value; 
            break;
          case 'category': 
            ruleObj.category = value; 
            ruleObj.details.category = value; 
            break;
          case 'tag': 
            if (!ruleObj.tags.includes(value)) {
              ruleObj.tags.push(value); 
              ruleObj.details.tags = ruleObj.tags; 
            }
            break;
          case 'ruleId': 
            ruleObj.ruleId = value; 
            ruleObj.details.ruleId = value; 
            break;
          default: break;
        }
      });
      
      // Filtrar solo las reglas que tienen nombre y descripción
      const validRules = Array.from(rulesMap.values()).filter(rule => 
        rule.name && rule.description && rule.ruleId
      );
      
      // Agregar imagen placeholder para las reglas
      validRules.forEach(rule => {
        rule.details.image = `https://placehold.co/150x150/DC2626/FFFFFF?text=${rule.ruleId}`;
      });
      
      combinedResults.push(...validRules);
      console.log("Reglas cargadas del TTL:", validRules.length);
      console.log("Ejemplos de reglas:", validRules.slice(0, 3).map(r => ({ name: r.name, type: r.type, ruleId: r.ruleId })));
    } catch (error) {
      console.error('Error al cargar o parsear reglas desde TTL:', error);
    }

          // --- Cargar Jugadores de Wikidata ---
      try {
        console.log("Iniciando consulta a Wikidata para jugadores...");
        const playersWikidata = await fetchSparqlData(
          WIKIDATA_ENDPOINT,
          buildWikidataPlayersQuery(searchTerm)
        );
        console.log("Respuesta raw de Wikidata jugadores:", playersWikidata);
        
        const formattedPlayers = playersWikidata.map(binding => ({
          id: binding.player.value,
          type: 'Jugador',
          name: binding.playerLabel ? binding.playerLabel.value : 'Nombre Desconocido',
          description: binding.description ? binding.description.value : 'Sin descripción disponible.',
          details: {
            bio: binding.description ? binding.description.value : 'Sin biografía disponible.',
            nationality: binding.countryLabel ? binding.countryLabel.value : 'Desconocida',
            image: binding.image ? binding.image.value : `https://placehold.co/150x150/FCD34D/2C5282?text=${binding.playerLabel ? binding.playerLabel.value.split(' ')[0] : 'Jugador'}`,
            dateOfBirth: binding.dateOfBirth ? binding.dateOfBirth.value : null,
            height: binding.height ? binding.height.value : null,
            position: binding.positionPlayedLabel ? binding.positionPlayedLabel.value : null,
            team: binding.teamLabel ? binding.teamLabel.value : null,
            stats: { Ataque: Math.floor(Math.random() * 40) + 60, Recepcion: Math.floor(Math.random() * 40) + 60, Bloqueo: Math.floor(Math.random() * 40) + 60, Saque: Math.floor(Math.random() * 40) + 60, Liderazgo: Math.floor(Math.random() * 40) + 60 }
          }
        }));
        combinedResults.push(...formattedPlayers);
        console.log("Jugadores de Wikidata cargados:", formattedPlayers.length);
      } catch (error) {
        console.error("Error al cargar jugadores de Wikidata:", error);
      }

          // --- Cargar Equipos Nacionales de Wikidata ---
      try {
        console.log("Iniciando consulta a Wikidata para equipos nacionales...");
        const nationalTeamsWikidata = await fetchSparqlData(
          WIKIDATA_ENDPOINT,
          buildWikidataNationalTeamsQuery(searchTerm)
        );
        console.log("Respuesta raw de Wikidata equipos nacionales:", nationalTeamsWikidata);
        
        const formattedNationalTeams = nationalTeamsWikidata.map(binding => ({
          id: binding.team.value,
          type: 'Equipo',
          name: binding.teamLabel ? binding.teamLabel.value : 'Nombre Desconocido',
          description: binding.description ? binding.description.value : 'Sin descripción disponible.',
          details: {
            bio: binding.description ? binding.description.value : 'Sin biografía disponible.',
            country: binding.countryLabel ? binding.countryLabel.value : 'Desconocido',
            image: `https://placehold.co/150x150/2C5282/FCD34D?text=${binding.teamLabel ? binding.teamLabel.value.split(' ')[0] : 'Equipo'}`
          }
        }));
        combinedResults.push(...formattedNationalTeams);
        console.log("Equipos Nacionales de Wikidata cargados:", formattedNationalTeams.length);
      } catch (error) {
        console.error("Error al cargar equipos nacionales de Wikidata:", error);
      }

          // --- Cargar Clubes de Wikidata ---
      try {
        console.log("Iniciando consulta a Wikidata para clubes...");
        const clubsWikidata = await fetchSparqlData(
          WIKIDATA_ENDPOINT,
          buildWikidataClubsQuery(searchTerm)
        );
        console.log("Respuesta raw de Wikidata clubes:", clubsWikidata);
        
        const formattedClubs = clubsWikidata.map(binding => ({
          id: binding.club.value,
          type: 'Equipo', // También son equipos
          name: binding.clubLabel ? binding.clubLabel.value : 'Nombre Desconocido',
          description: binding.description ? binding.description.value : 'Sin descripción disponible.',
          details: {
            bio: binding.description ? binding.description.value : 'Sin biografía disponible.',
            foundingDate: binding.foundingDate ? binding.foundingDate.value : 'Desconocida',
            image: `https://placehold.co/150x150/2C5282/FCD34D?text=${binding.clubLabel ? binding.clubLabel.value.split(' ')[0] : 'Club'}`
          }
        }));
        combinedResults.push(...formattedClubs);
        console.log("Clubes de Wikidata cargados:", formattedClubs.length);
      } catch (error) {
        console.error("Error al cargar clubes de Wikidata:", error);
      }

          // --- Cargar Torneos de Wikidata ---
      try {
        console.log("Iniciando consulta a Wikidata para torneos...");
        const tournamentsWikidata = await fetchSparqlData(
          WIKIDATA_ENDPOINT,
          buildWikidataTournamentsQuery(searchTerm)
        );
        console.log("Respuesta raw de Wikidata torneos:", tournamentsWikidata);
        
        const formattedTournaments = tournamentsWikidata.map(binding => ({
          id: binding.tournament.value,
          type: 'Torneo',
          name: binding.tournamentLabel ? binding.tournamentLabel.value : 'Nombre Desconocido',
          description: binding.description ? binding.description.value : 'Sin descripción disponible.',
          details: {
            bio: binding.description ? binding.description.value : 'Sin descripción disponible.',
            startDate: binding.startDate ? binding.startDate.value.substring(0, 10) : 'Desconocida', // Formatear fecha
            location: binding.locationLabel ? binding.locationLabel.value : 'Desconocida',
            image: `https://placehold.co/150x150/F7F5F2/3D3D3D?text=${binding.tournamentLabel ? binding.tournamentLabel.value.split(' ')[0] : 'Torneo'}`
          }
        }));
        combinedResults.push(...formattedTournaments);
        console.log("Torneos de Wikidata cargados:", formattedTournaments.length);
      } catch (error) {
        console.error("Error al cargar torneos de Wikidata:", error);
      }

          // --- Cargar Posiciones de Wikidata ---
      try {
        console.log("Iniciando consulta a Wikidata para posiciones...");
        const positionsWikidata = await fetchSparqlData(
          WIKIDATA_ENDPOINT,
          buildWikidataPositionsQuery(searchTerm)
        );
        console.log("Respuesta raw de Wikidata posiciones:", positionsWikidata);
        
        const formattedPositions = positionsWikidata.map(binding => ({
          id: binding.position.value,
          type: 'Posición',
          name: binding.positionLabel ? binding.positionLabel.value : 'Nombre Desconocido',
          description: binding.description ? binding.description.value : 'Sin descripción disponible.',
          details: {
            bio: binding.description ? binding.description.value : 'Sin descripción disponible.'
          }
        }));
        combinedResults.push(...formattedPositions);
        console.log("Posiciones de Wikidata cargadas:", formattedPositions.length);
      } catch (error) {
        console.error("Error al cargar posiciones de Wikidata:", error);
      }

          // --- Cargar Jugadores de DBpedia ---
      try {
        console.log("Iniciando consulta a DBpedia para jugadores...");
        const playersDbpedia = await fetchSparqlData(
          DBPEDIA_ENDPOINT,
          buildDbpediaPlayersQuery(searchTerm)
        );
        console.log("Respuesta raw de DBpedia jugadores:", playersDbpedia);
        
        const formattedPlayersDbpedia = playersDbpedia.map(binding => ({
          id: binding.player.value,
          type: 'Jugador',
          name: binding.label ? binding.label.value : 'Nombre Desconocido',
          description: binding.comment ? binding.comment.value : 'Sin descripción disponible.',
          details: {
            bio: binding.comment ? binding.comment.value : 'Sin biografía disponible.',
            nationality: binding.countryLabel ? binding.countryLabel.value : 'Desconocida',
            position: binding.position ? binding.position.value : null,
            height: binding.height ? binding.height.value : null,
            team: binding.team ? binding.team.value : null,
            dateOfBirth: binding.birthDate ? binding.birthDate.value : null,
            image: binding.thumbnail ? binding.thumbnail.value : `https://placehold.co/150x150/FCD34D/2C5282?text=${binding.label ? binding.label.value.split(' ')[0] : 'Jugador'}`
          }
        }));
        combinedResults.push(...formattedPlayersDbpedia);
        console.log("Jugadores de DBpedia cargados:", formattedPlayersDbpedia.length);
      } catch (error) {
        console.error("Error al cargar jugadores de DBpedia:", error);
      }

          // --- Cargar Equipos de DBpedia ---
      try {
        console.log("Iniciando consulta a DBpedia para equipos...");
        const teamsDbpedia = await fetchSparqlData(
          DBPEDIA_ENDPOINT,
          buildDbpediaTeamsQuery(searchTerm)
        );
        console.log("Respuesta raw de DBpedia equipos:", teamsDbpedia);
        
        const formattedTeamsDbpedia = teamsDbpedia.map(binding => ({
          id: binding.team.value,
          type: 'Equipo',
          name: binding.label ? binding.label.value : 'Nombre Desconocido',
          description: binding.comment ? binding.comment.value : 'Sin descripción disponible.',
          details: {
            bio: binding.comment ? binding.comment.value : 'Sin biografía disponible.',
            country: binding.countryLabel ? binding.countryLabel.value : null,
            foundingDate: binding.foundingYear ? binding.foundingYear.value : null,
            image: binding.thumbnail ? binding.thumbnail.value : `https://placehold.co/150x150/2C5282/FCD34D?text=${binding.label ? binding.label.value.split(' ')[0] : 'Equipo'}`
          }
        }));
        combinedResults.push(...formattedTeamsDbpedia);
        console.log("Equipos de DBpedia cargados:", formattedTeamsDbpedia.length);
      } catch (error) {
        console.error("Error al cargar equipos de DBpedia:", error);
      }

    // Función para combinar datos de jugadores duplicados
    const combinePlayerData = (players) => {
      const playerMap = new Map();
      
      players.forEach(player => {
        if (player.type !== 'Jugador') return;
        
        const normalizedName = player.name.toLowerCase().trim();
        const existingPlayer = playerMap.get(normalizedName);
        
        if (existingPlayer) {
          // Combinar datos, priorizando los más completos
          const combined = {
            ...existingPlayer,
            // Mantener el ID de la fuente más completa
            id: player.description && player.description.length > existingPlayer.description.length 
              ? player.id 
              : existingPlayer.id,
            // Combinar descripciones
            description: player.description && player.description.length > existingPlayer.description.length 
              ? player.description 
              : existingPlayer.description,
            details: {
              ...existingPlayer.details,
              // Combinar biografía
              bio: player.details.bio && player.details.bio.length > existingPlayer.details.bio.length 
                ? player.details.bio 
                : existingPlayer.details.bio,
              // Mantener nacionalidad si existe
              nationality: player.details.nationality || existingPlayer.details.nationality,
              // Mantener posición si existe
              position: player.details.position || existingPlayer.details.position,
              // Mantener altura si existe
              height: player.details.height || existingPlayer.details.height,
              // Mantener equipo si existe
              team: player.details.team || existingPlayer.details.team,
              // Mantener fecha de nacimiento si existe
              dateOfBirth: player.details.dateOfBirth || existingPlayer.details.dateOfBirth,
              // Mantener imagen si existe
              image: player.details.image || existingPlayer.details.image,
              // Agregar fuente de datos
              sources: [...(existingPlayer.details.sources || []), player.id.includes('wikidata') ? 'Wikidata' : 'DBpedia']
            }
          };
          playerMap.set(normalizedName, combined);
        } else {
          // Agregar fuente de datos al primer jugador encontrado
          player.details.sources = [player.id.includes('wikidata') ? 'Wikidata' : 'DBpedia'];
          playerMap.set(normalizedName, player);
        }
      });
      
      return Array.from(playerMap.values());
    };

    // Filtrar elementos duplicados y asegurar que todos tengan tipos válidos
    const uniqueResults = combinedResults.filter((item, index, self) => 
      item && item.name && item.type && 
      index === self.findIndex(t => t.id === item.id)
    );

    // Combinar datos de jugadores duplicados y mantener otros tipos
    const players = uniqueResults.filter(item => item.type === 'Jugador');
    const otherItems = uniqueResults.filter(item => item.type !== 'Jugador');
    
    const combinedPlayers = combinePlayerData(players);
    const finalResults = [...combinedPlayers, ...otherItems];

    console.log('Datos cargados por tipo:', uniqueResults.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {}));

    console.log('Datos finales por tipo:', finalResults.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {}));

    setAllData(finalResults);
    setLoading(false);
    setHasSearched(true);
  };

  // --- Función para manejar la búsqueda ---
  const handleSearch = () => {
    if (searchTerm.trim() || filterType !== 'Todos') {
      loadAllData();
    }
  };

  // --- Función para limpiar el estado ---
  const clearState = () => {
    setAllData([]);
    setHasSearched(false);
    setSelectedItem(null);
    setSearchTerm('');
    setFilterType('Todos');
  };

  // --- Función para limpiar solo los datos (mantener búsqueda) ---
  const clearData = () => {
    setAllData([]);
    setHasSearched(false);
    setSelectedItem(null);
  };

  // --- Función para manejar cambios en el filtro ---
  const handleFilterChange = (newFilterType) => {
    setFilterType(newFilterType);
    // Si ya hay datos cargados y el usuario cambia el filtro, no recargar
    if (allData.length > 0) {
      return;
    }
    // Si no hay datos cargados y el usuario selecciona un filtro específico, cargar datos
    if (newFilterType !== 'Todos') {
      loadAllData();
    }
  };

  // --- useEffect para búsqueda en tiempo real ---
  useEffect(() => {
    // Si hay datos cargados y hay un término de búsqueda, filtrar automáticamente
    if (allData.length > 0 && searchTerm.trim()) {
      // El filtrado se hace automáticamente en filteredData
    }
  }, [searchTerm, allData]);

  // Lógica de filtrado y búsqueda simplificada
  const filteredData = allData.filter(item => {
    // Verificar que el item tenga las propiedades necesarias
    if (!item || !item.name || !item.type) {
      return false;
    }

    const searchLower = searchTerm.toLowerCase().trim();
    const nameLower = item.name.toLowerCase();
    const descriptionLower = item.description ? item.description.toLowerCase() : '';
    
    // Búsqueda simple y efectiva
    const matchesSearch = searchTerm.trim() === '' || 
                         nameLower.includes(searchLower) ||
                         descriptionLower.includes(searchLower);
    
    // Filtro por tipo
    const matchesFilter = filterType === 'Todos' || item.type === filterType;
    
    // Debug: mostrar qué se está buscando
    if (searchTerm.trim() && (nameLower.includes(searchLower) || descriptionLower.includes(searchLower))) {
      console.log(`Encontrado: "${item.name}" (${item.type}) - Búsqueda: "${searchTerm}"`);
    }
    
    return matchesSearch && matchesFilter;
  });

  // Debug: mostrar estadísticas de búsqueda
  if (searchTerm.trim()) {
    console.log(`Búsqueda: "${searchTerm}"`);
    console.log(`Total de datos: ${allData.length}`);
    console.log(`Resultados filtrados: ${filteredData.length}`);
    console.log(`Filtro activo: ${filterType}`);
  }

  const handleItemClick = (item) => {
    setSelectedItem(item);
  };

  const handleBackToList = () => {
    setSelectedItem(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-blue-800 text-2xl font-semibold">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-800 mx-auto mb-4"></div>
          <p>Buscando datos...</p>
          <p className="text-lg text-gray-600 mt-2">Consultando Wikidata y DBpedia</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      {selectedItem ? (
        // Vista de Detalle
        <div className="bg-white rounded-lg shadow-xl p-6 md:p-8 border border-blue-100">
          <button
            onClick={handleBackToList}
            className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 mb-6 flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Volver a Resultados
          </button>
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 mb-6">
            {selectedItem.details.image && (
              <img
                src={selectedItem.details.image}
                alt={selectedItem.name}
                className="w-32 h-32 md:w-48 md:h-48 rounded-full object-cover shadow-md border-4 border-yellow-300"
              />
            )}
            <div className="text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">{selectedItem.name}</h2>
              <p className="text-blue-600 text-lg md:text-xl font-semibold mb-4">{selectedItem.type}</p>
              <p className="text-gray-700 text-md md:text-lg leading-relaxed">{selectedItem.details.bio}</p>
            </div>
          </div>

          {selectedItem.type === 'Jugador' && (
            <div className="bg-blue-50 p-6 rounded-lg mb-6 border border-blue-100">
              <h3 className="text-2xl font-bold text-blue-800 mb-4 text-center">Ficha del Jugador</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-700 mb-6">
                {selectedItem.details.nationality && (
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-6 h-6 text-blue-500">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                    </span>
                    <span><span className="font-semibold">Nacionalidad:</span> {selectedItem.details.nationality}</span>
                  </div>
                )}
                {selectedItem.details.position && (
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-6 h-6 text-blue-500">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                    </span>
                    <span><span className="font-semibold">Posición:</span> {selectedItem.details.position}</span>
                  </div>
                )}
                {selectedItem.details.height && (
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-6 h-6 text-blue-500">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 17l-4 4m0 0l-4-4m4 4V3"/></svg>
                    </span>
                    <span><span className="font-semibold">Altura:</span> {selectedItem.details.height} m</span>
                  </div>
                )}
                {selectedItem.details.team && (
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-6 h-6 text-blue-500">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m13-3.13V7a4 4 0 00-4-4H7a4 4 0 00-4 4v6m16 0a4 4 0 01-4 4H7a4 4 0 01-4-4"/></svg>
                    </span>
                    <span><span className="font-semibold">Equipo:</span> {selectedItem.details.team}</span>
                  </div>
                )}
                {selectedItem.details.dateOfBirth && (
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-6 h-6 text-blue-500">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    </span>
                    <span><span className="font-semibold">Fecha de nacimiento:</span> {selectedItem.details.dateOfBirth.substring(0, 10)}</span>
                  </div>
                )}
              </div>
              <div className="bg-white p-4 rounded border shadow-sm">
                <span className="font-semibold text-blue-700">Biografía:</span>
                <p className="mt-2 text-gray-800 leading-relaxed">{selectedItem.details.bio}</p>
              </div>
              {selectedItem.details.sources && selectedItem.details.sources.length > 0 && (
                <div className="bg-gray-50 p-3 rounded border mt-4">
                  <span className="font-semibold text-gray-700">Fuentes de datos:</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedItem.details.sources.map((source, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                        {source}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedItem.type === 'Equipo' && (
            <div className="bg-blue-50 p-6 rounded-lg mb-6 border border-blue-100">
              <h3 className="text-2xl font-bold text-blue-800 mb-4 text-center">Información del Equipo</h3>
              {selectedItem.details.country && <p className="text-gray-700"><span className="font-semibold">País:</span> {selectedItem.details.country}</p>}
              {selectedItem.details.foundingDate && <p className="text-gray-700"><span className="font-semibold">Fundación:</span> {selectedItem.details.foundingDate}</p>}
              {selectedItem.details.federation && <p className="text-gray-700"><span className="font-semibold">Federación:</span> {selectedItem.details.federation}</p>}
              {selectedItem.details.titles && <p className="text-gray-700"><span className="font-semibold">Títulos Importantes:</span> {selectedItem.details.titles}</p>}
            </div>
          )}

          {selectedItem.type === 'Torneo' && (
            <div className="bg-blue-50 p-6 rounded-lg mb-6 border border-blue-100">
              <h3 className="text-2xl font-bold text-blue-800 mb-4 text-center">Detalles del Torneo</h3>
              {selectedItem.details.startDate && <p className="text-gray-700"><span className="font-semibold">Fecha de Inicio:</span> {selectedItem.details.startDate}</p>}
              {selectedItem.details.location && <p className="text-gray-700"><span className="font-semibold">Ubicación:</span> {selectedItem.details.location}</p>}
              {selectedItem.details.year && <p className="text-gray-700"><span className="font-semibold">Año:</span> {selectedItem.details.year}</p>}
              {selectedItem.details.winner_men && <p className="text-gray-700"><span className="font-semibold">Ganador Masculino:</span> {selectedItem.details.winner_men}</p>}
              {selectedItem.details.winner_women && <p className="text-gray-700"><span className="font-semibold">Ganador Femenino:</span> {selectedItem.details.winner_women}</p>}
              {selectedItem.details.winner && <p className="text-gray-700"><span className="font-semibold">Ganador:</span> {selectedItem.details.winner}</p>}
            </div>
          )}

          {selectedItem.type === 'Regla' && selectedItem.details.category && (
            <div className="bg-red-50 p-6 rounded-lg mb-6 border border-red-100">
              <h3 className="text-2xl font-bold text-red-800 mb-4 text-center">Detalles de la Regla</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 mb-4">
                {selectedItem.details.ruleId && (
                  <div className="bg-white p-3 rounded border">
                    <span className="font-semibold text-red-700">ID de Regla:</span> 
                    <span className="ml-2 bg-red-100 text-red-800 px-2 py-1 rounded text-sm font-mono">{selectedItem.details.ruleId}</span>
                  </div>
                )}
                <div className="bg-white p-3 rounded border">
                  <span className="font-semibold text-red-700">Categoría:</span> 
                  <span className="ml-2">{selectedItem.details.category}</span>
                </div>
              </div>
              {selectedItem.details.tags && selectedItem.details.tags.length > 0 && (
                <div className="bg-white p-3 rounded border mb-4">
                  <span className="font-semibold text-red-700">Clasificación:</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedItem.details.tags.map((tag, index) => (
                      <span key={index} className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="bg-white p-4 rounded border">
                <span className="font-semibold text-red-700">Descripción:</span>
                <p className="mt-2 text-gray-800 leading-relaxed">{selectedItem.details.bio}</p>
              </div>
            </div>
          )}

          {selectedItem.type === 'Posición' && (
            <div className="bg-blue-50 p-6 rounded-lg mb-6 border border-blue-100">
              <h3 className="text-2xl font-bold text-blue-800 mb-4 text-center">Detalles de la Posición</h3>
              {/* Aquí puedes añadir más detalles específicos de la posición si la consulta los devuelve */}
            </div>
          )}

          {selectedItem.type === 'Concepto' && selectedItem.details.related_terms && (
            <div className="bg-blue-50 p-6 rounded-lg mb-6 border border-blue-100">
              <h3 className="text-2xl font-bold text-blue-800 mb-4 text-center">Términos Relacionados</h3>
              <p className="text-gray-700">{selectedItem.details.related_terms.join(', ')}</p>
            </div>
          )}
        </div>
      ) : (
        // Vista de Lista de Resultados
        <div>
          <div className="mb-8 p-6 bg-white rounded-lg shadow-md border border-blue-100">
            <div className="flex gap-4 mb-4">
              <input
                type="text"
                placeholder="Buscar jugador, equipo, regla, concepto..."
                className="flex-1 p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button
                onClick={handleSearch}
                className="bg-yellow-400 text-blue-900 font-bold py-3 px-6 rounded-md hover:bg-yellow-300 transition-colors duration-200 shadow-md"
              >
                Buscar
              </button>
              {hasSearched && (
                <button
                  onClick={clearState}
                  className="bg-gray-500 text-white font-bold py-3 px-6 rounded-md hover:bg-gray-600 transition-colors duration-200 shadow-md"
                >
                  Limpiar
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {['Todos', 'Jugador', 'Equipo', 'Torneo', 'Regla', 'Posición'].map(type => (
                <button
                  key={type}
                  onClick={() => handleFilterChange(type)}
                  className={`py-2 px-4 rounded-full text-sm font-semibold transition-colors duration-200 ${
                    filterType === type
                      ? 'bg-yellow-500 text-blue-900 shadow-md'
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {!hasSearched && allData.length === 0 && (
            <div className="text-center py-16">
              <div className="bg-white rounded-lg shadow-md p-8 border border-blue-100 max-w-2xl mx-auto">
                <h2 className="text-3xl font-bold text-blue-900 mb-4">Bienvenido a VoleyStats</h2>
                <p className="text-gray-600 text-lg mb-6">
                  Busca información sobre jugadores, equipos, torneos, reglas y más del mundo del voleibol.
                </p>
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <h3 className="text-xl font-semibold text-blue-800 mb-3">¿Qué puedes buscar?</h3>
                  <ul className="text-gray-700 space-y-2">
                    <li>• <strong>Jugadores:</strong> Información de jugadores profesionales</li>
                    <li>• <strong>Equipos:</strong> Clubes y selecciones nacionales</li>
                    <li>• <strong>Torneos:</strong> Competiciones y campeonatos</li>
                    <li>• <strong>Reglas:</strong> Reglamento oficial del voleibol</li>
                    <li>• <strong>Posiciones:</strong> Roles y posiciones en la cancha</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {allData.length > 0 && (
            <div>
              <div className="mb-6 text-center">
                <p className="text-gray-600 text-lg">
                  {filteredData.length > 0 
                    ? `Se encontraron ${filteredData.length} resultado${filteredData.length !== 1 ? 's' : ''}`
                    : 'No se encontraron resultados'
                  }
                  {searchTerm.trim() && ` para "${searchTerm}"`}
                  {filterType !== 'Todos' && ` en ${filterType}${filteredData.length !== 1 ? 's' : ''}`}
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  Total de datos cargados: {allData.length} elementos
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredData.length > 0 ? (
                  filteredData.map(item => (
                    <div
                      key={item.id}
                      onClick={() => handleItemClick(item)}
                      className="bg-white rounded-lg shadow-md p-5 border border-blue-100 hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col items-center text-center"
                    >
                      {item.details && item.details.image && (
                        <img
                          src={item.details.image}
                          alt={item.name}
                          className="w-24 h-24 rounded-full object-cover mb-4 border-2 border-yellow-300"
                        />
                      )}
                      <h3 className="text-xl font-semibold text-blue-800 mb-2">{item.name}</h3>
                      <p className="text-sm text-blue-600 mb-3">{item.type}</p>
                      <p className="text-gray-600 text-sm flex-grow">{item.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full text-center text-gray-500 text-lg">No se encontraron resultados.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ConsultaPage;
