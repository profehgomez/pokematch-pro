// 1. Constantes y Variables de Estado
const TOTAL_PAIRS = 6;

let moves = 0;
let matchedPairs = 0;
let hasFlippedCard = false;
let lockBoard = false;
let firstCard = null;
let secondCard = null;

// 2. Selección de elementos del DOM
const movesElement = document.getElementById("moves-count");
const pairsElement = document.getElementById("pairs-count");

function updateBoardUI() {
  if (movesElement) movesElement.textContent = moves;
  if (pairsElement)
    pairsElement.textContent = `${matchedPairs} / ${TOTAL_PAIRS}`;
}

updateBoardUI();

// 3. Temporizador por Consola
let secondsElapsed = 0;
let timerInterval = null;

function startConsoleTimer() {
  console.log("[PokéMatch Pro] Iniciando temporizador por consola...");
  timerInterval = setInterval(() => {
    secondsElapsed++;
    console.log(`⏱️ Tiempo transcurrido: ${secondsElapsed}s`);
  }, 1000);
}

function stopConsoleTimer() {
  clearInterval(timerInterval);
  console.log(`⏹️ Temporizador detenido a los ${secondsElapsed} segundos.`);
}

// Iniciar prueba
//startConsoleTimer();
//stopConsoleTimer()

//4. Barajear y mezclar cartas

// Array base con 6 parejas de Pokémon (12 elementos en total)
const pokemonList = [
  "pikachu",
  "pikachu",
  "charmander",
  "charmander",
  "bulbasaur",
  "bulbasaur",
  "squirtle",
  "squirtle",
  "jigglypuff",
  "jigglypuff",
  "snorlax",
  "snorlax",
];

/**
 * Algoritmo de barajado Fisher-Yates
 * @param {Array} array - Array de elementos a desordenar
 * @returns {Array} El mismo array mezclado aleatoriamente
 */
function shuffleCards(array) {
  // Toma la última carta del mazo
  for (let i = array.length - 1; i > 0; i--) {
    // Generar índice aleatorio entre la primera carta y la carta actual
    const j = Math.floor(Math.random() * (i + 1));

    //Intercambiar elementos usando desestructuración
    //[array[i], array[j]] = [array[j], array[i]];
    let temporal = array[i];
    array[i] = array[j];
    array[j] = temporal;
  }
  return array;
}

console.log("Array original:", [...pokemonList]);

const shuffledPokemon = shuffleCards(pokemonList);

console.log("Array originales:", pokemonList);
console.log("Array barajado (Fisher-Yates):", shuffledPokemon);

//5. Pokemon API
/**
 * Obtiene los datos de un Pokémon desde la PokéAPI
 * @param {string|number} pokemonId - Nombre o ID del Pokémon
 * @returns {Object|null} Objeto con el nombre y la URL del sprite o null si hay error
 */
async function fetchPokemonData(pokemonId) {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${pokemonId}`,
    );

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();

    return {
      name: data.name,
      image: data.sprites.front_default,
    };
  } catch (error) {
    console.error("No se pudo recuperar el Pokémon:", error);
    return null;
  }
}

// Prueba de carga asíncrona de un Pokémon específico
async function testApiConnection() {
  console.log("[PokéMatch Pro] Consultando la PokéAPI...");
  const pokemon = await fetchPokemonData("pikachu");
  if (pokemon) {
    console.log("Pokémon obtenido con éxito:", pokemon);
  }
}

testApiConnection();

async function fetchPokemonsData() {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=6`);
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    const data = await response.json();
    console.table(data.results);
    return data.results.map((a) => ({
      nombre: a.name,
      imagen: a.url,
    }));
  } catch (error) {
    console.error("No se pudo recuperar el Pokémon:", error);
    return null;
  }
}

async function fetchPokemonProperties(urlPokemon) {
  try {
    const response = await fetch(urlPokemon);
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    const data = await response.json();
    return {
      nombre: data.name,
      imagen: data.sprites.front_default,
    };
  } catch (error) {
    console.error("No se pudo recuperar el Pokémon:", error);
    return null;
  }
}

// Prueba de carga asíncrona de obtener un listado de pokemones
async function testObtenerPokemons() {
  console.log("[PokéMatch Pro] Consultando la PokéAPI...");
  const pokemons = await fetchPokemonsData();
  console.log("Pokemones obtenidos con éxito:", pokemons);

  const resolvedPokemons = [];

  for (const pokemon of pokemons) {
    const properties = await fetchPokemonProperties(pokemon.imagen);
    resolvedPokemons.push(properties);
  }

  console.log(
    "Pokemones con propiedades obtenidos con éxito:",
    resolvedPokemons,
  );

  const gameBoard = document.getElementById("game-board");
  console.log("gameBoard:", gameBoard);

  // [ Object { nombre: "bulbasaur", imagen: "https://pokeapi.co/api/v2/pokemon/1/" }]
  gameBoard.innerHTML = `<h2>Listado de Pokemones</h2> 
  <ul>
  ${resolvedPokemons.map(
    (pokemon) => `
    <li><strong>Pokemon name:</strong> ${pokemon.nombre.charAt(0).toUpperCase() + pokemon.nombre.slice(1)}  
    <img src="${pokemon.imagen}" alt="${pokemon.nombre}">  </li>
  `,
  )}
  </ul> `;
}

testObtenerPokemons();

// PRO-006: Cronómetro Interactivo con BOM: setInterval, clearInterval y Formato MM:SS
const timerElement = document.getElementById("timer");

//Variables de estado del tiempo
// let secondsElapsed = 0;
// let timerInterval = null;
let timerRunning = false;

/**
 * Formatea los segundos totales a formato MM:SS usando padStart
 */
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(seconds).padStart(2, "0");

  return `${formattedMinutes}:${formattedSeconds}`;
}

/**
 * Inicia el cronómetro visual de la partida
 */
function startTimer() {
  if (timerRunning) return;
  timerRunning = true;

  timerInterval = window.setInterval(() => {
    secondsElapsed++;
    if (timerElement) {
      timerElement.textContent = formatTime(secondsElapsed);
    }
  }, 1000);
}

/**
 * Detiene el cronómetro
 */
function stopTimer() {
  window.clearInterval(timerInterval);
  timerRunning = false;
}

// pruebas con el boton reset
const resetButton = document.getElementById("restart-btn");
resetButton.addEventListener("click", () => {
  if (timerRunning && timerInterval != null) {
    stopTimer();
  } else {
    startTimer();
  }
});

// PRO-007: Programación Orientada a Objetos en ES6: Clases MemoryGame y Card

/**
 * Clase que representa una carta individual en PokéMatch Pro
 */
class Card {
  constructor(name, image) {
    this.name = name; // Nombre del Pokémon
    this.image = image; // URL del sprite de la PokéAPI
    this.isFlipped = false; // Estado de giro
    this.isMatched = false; // Estado de emparejamiento
  }
}

/**
 * Clase principal que gestiona la lógica del juego de memoria
 */
class MemoryGame {
  constructor(totalPairs = 6) {
    this.totalPairs = totalPairs;
    this.moves = 0;
    this.matchedPairs = 0;
    this.hasFlippedCard = false;
    this.lockBoard = false;
    this.firstCard = null;
    this.secondCard = null;
    this.cards = [];
  }

  /**
   * Reinicia los valores de la partida
   */
  resetGame() {
    this.moves = 0;
    this.matchedPairs = 0;
    this.hasFlippedCard = false;
    this.lockBoard = false;
    this.firstCard = null;
    this.secondCard = null;
    console.log("[MemoryGame] Partida reiniciada.");
  }
}

// Instanciación del juego y prueba de clases
const gameInstance = new MemoryGame(6);
const testCard = new Card(
  "pikachu",
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
);

console.log("Instancia de MemoryGame creada:", gameInstance);
console.log("Instancia de Card creada:", testCard);
