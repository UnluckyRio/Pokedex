// Utility per determinare la generazione di un Pokémon

export interface Generation {
  number: number;
  name: string;
  startId: number;
  endId: number;
  region: string;
}

// Definizione delle generazioni Pokémon
export const generations: Generation[] = [
  { number: 1, name: "Prima Generazione", startId: 1, endId: 151, region: "Kanto" },
  { number: 2, name: "Seconda Generazione", startId: 152, endId: 251, region: "Johto" },
  { number: 3, name: "Terza Generazione", startId: 252, endId: 386, region: "Hoenn" },
  { number: 4, name: "Quarta Generazione", startId: 387, endId: 493, region: "Sinnoh" },
  { number: 5, name: "Quinta Generazione", startId: 494, endId: 649, region: "Unima" },
  { number: 6, name: "Sesta Generazione", startId: 650, endId: 721, region: "Kalos" },
  { number: 7, name: "Settima Generazione", startId: 722, endId: 809, region: "Alola" },
  { number: 8, name: "Ottava Generazione", startId: 810, endId: 905, region: "Galar" },
  { number: 9, name: "Nona Generazione", startId: 906, endId: 1025, region: "Paldea" },
];

/**
 * Determina la generazione di un Pokémon basata sul suo ID
 * @param pokemonId - L'ID del Pokémon
 * @returns La generazione del Pokémon o null se non trovata
 */
export const getPokemonGeneration = (pokemonId: number): Generation | null => {
  return generations.find(gen => pokemonId >= gen.startId && pokemonId <= gen.endId) || null;
};

/**
 * Verifica se un Pokémon è il primo della sua generazione
 * @param pokemonId - L'ID del Pokémon
 * @returns true se è il primo della generazione
 */
export const isFirstOfGeneration = (pokemonId: number): boolean => {
  return generations.some(gen => gen.startId === pokemonId);
};

/**
 * Ottiene il colore associato a una generazione
 * @param generationNumber - Il numero della generazione
 * @returns Il colore CSS per la generazione
 */
export const getGenerationColor = (generationNumber: number): string => {
  const colors = [
    '#FF6B6B', // Gen 1 - Rosso
    '#4ECDC4', // Gen 2 - Turchese
    '#45B7D1', // Gen 3 - Blu
    '#96CEB4', // Gen 4 - Verde
    '#FFEAA7', // Gen 5 - Giallo
    '#DDA0DD', // Gen 6 - Viola
    '#FFB347', // Gen 7 - Arancione
    '#98D8C8', // Gen 8 - Verde acqua
    '#F7DC6F', // Gen 9 - Oro
  ];
  
  return colors[generationNumber - 1] || '#6C757D'; // Grigio di default
};