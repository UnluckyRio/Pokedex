import React, { useState, useEffect, useRef } from "react";
import logo from "../assets/logo.png";
import { generations } from "../utils/pokemonGenerations";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import {
  fetchMorePokemon,
  fetchPokemonDetails,
  Pokemon,
} from "../store/pokemonSlice";
import PokemonModal from "./PokemonModal";

const Header: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchPreview, setShowSearchPreview] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const { pokemonList, pokemonDetails, hasMore, loadingMore } = useAppSelector(
    (state) => state.pokemon
  );

  // Effetto per gestire i click fuori dalla ricerca
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSearchPreview(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Effetto per filtrare i risultati di ricerca
  useEffect(() => {
    if (searchTerm.trim()) {
      const searchTermLower = searchTerm.toLowerCase();
      const filtered = pokemonList
        .filter((pokemon) =>
          pokemon.name.toLowerCase().includes(searchTermLower)
        )
        .slice(0, 5); // Mostra solo i primi 5 risultati
      setSearchResults(filtered);
      setShowSearchPreview(filtered.length > 0);
    } else {
      setSearchResults([]);
      setShowSearchPreview(false);
    }
  }, [searchTerm, pokemonList]);

  // Funzione per gestire il click su un risultato di ricerca
  const handleSearchResultClick = async (pokemonName: string) => {
    // Carica i dettagli del Pokémon se non sono già disponibili
    if (!pokemonDetails[pokemonName]) {
      await dispatch(fetchPokemonDetails(pokemonName));
    }

    // Apri il modale
    if (pokemonDetails[pokemonName]) {
      setSelectedPokemon(pokemonDetails[pokemonName]);
    }

    // Nascondi l'anteprima e pulisci la ricerca
    setShowSearchPreview(false);
    setSearchTerm("");
  };

  // Funzione per cercare un Pokémon (versione originale per il form submit)
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim() && searchResults.length > 0) {
      // Se ci sono risultati, clicca sul primo
      await handleSearchResultClick(searchResults[0].name);
    } else if (searchTerm.trim()) {
      // Altrimenti usa la logica originale
      const searchTermLower = searchTerm.toLowerCase();

      // Prima cerca nella lista già caricata
      const foundPokemon = pokemonList.find((pokemon) =>
        pokemon.name.toLowerCase().includes(searchTermLower)
      );

      if (foundPokemon) {
        // Se trovato, apri il modale
        await handleSearchResultClick(foundPokemon.name);
      } else {
        // Se non trovato, carica più Pokémon e riprova
        await loadMorePokemonUntilFound(searchTermLower);
      }
    }
  };

  // Funzione per scorrere a un Pokémon specifico
  const scrollToPokemon = (pokemonName: string) => {
    // Aspetta un po' per assicurarsi che il DOM sia aggiornato
    setTimeout(() => {
      const targetCard = document.querySelector(
        `[data-pokemon-name="${pokemonName}"]`
      );
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
        // Evidenzia temporaneamente la carta
        targetCard.classList.add("ring-4", "ring-yellow-400");
        setTimeout(() => {
          targetCard.classList.remove("ring-4", "ring-yellow-400");
        }, 2000);
      }
    }, 100);
  };

  // Funzione per caricare più Pokémon fino a trovare quello cercato
  const loadMorePokemonUntilFound = async (searchTermLower: string) => {
    let attempts = 0;
    const maxAttempts = 10; // Limita i tentativi per evitare loop infiniti

    while (attempts < maxAttempts && hasMore && !loadingMore) {
      // Carica più Pokémon
      const offset = pokemonList.length;
      await dispatch(fetchMorePokemon({ offset, limit: 20 }));

      // Controlla se il Pokémon è ora nella lista
      const foundPokemon = pokemonList.find((pokemon) =>
        pokemon.name.toLowerCase().includes(searchTermLower)
      );

      if (foundPokemon) {
        scrollToPokemon(foundPokemon.name);
        return;
      }

      attempts++;
    }

    // Se non trovato dopo tutti i tentativi
    alert(
      `Pokémon "${searchTerm}" non trovato. Potrebbe non esistere o essere oltre i primi 1000 Pokémon.`
    );
  };

  // Funzione per andare a una generazione specifica
  const scrollToGeneration = (generationNumber: number) => {
    const generationDivider = document.querySelector(
      `[data-generation="${generationNumber}"]`
    );
    if (generationDivider) {
      generationDivider.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header className="bg-white shadow-lg sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-center gap-4">
          {/* Logo */}
          <img
            src={logo}
            alt="Pokédex Logo"
            className="w-12 h-12 object-contain"
          />

          {/* Titolo */}
          <h1 className="text-3xl font-bold text-gray-800">Pokédex</h1>
        </div>

        {/* Sottotitolo */}
        <div className="text-center mt-2">
          <p className="text-gray-600">Esplora il mondo dei Pokémon</p>
        </div>

        {/* Barra di ricerca */}
        <div className="mt-4" ref={searchRef}>
          <form onSubmit={handleSearch} className="flex justify-center">
            <div className="relative w-full max-w-md">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() =>
                  searchTerm.trim() &&
                  searchResults.length > 0 &&
                  setShowSearchPreview(true)
                }
                placeholder="Cerca un Pokémon..."
                className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-blue-500 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                  />
                </svg>
              </button>

              {/* Mini anteprima dei risultati di ricerca */}
              {showSearchPreview && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
                  {searchResults.map((pokemon) => {
                    const pokemonId = parseInt(
                      pokemon.url.split("/").slice(-2, -1)[0]
                    );
                    const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`;

                    return (
                      <div
                        key={pokemon.name}
                        onClick={() => handleSearchResultClick(pokemon.name)}
                        className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                      >
                        <img
                          src={imageUrl}
                          alt={pokemon.name}
                          className="w-12 h-12 object-contain mr-3 bg-gray-100 rounded-lg"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`;
                          }}
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 capitalize">
                            {pokemon.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            #{pokemonId.toString().padStart(3, "0")}
                          </p>
                        </div>
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Ancore per le generazioni */}
        <div className="mt-4">
          <div className="flex flex-wrap justify-center gap-2">
            {generations.map((generation) => (
              <button
                key={generation.number}
                onClick={() => scrollToGeneration(generation.number)}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors duration-200 hover:shadow-md"
                title={`${generation.name} - ${generation.region}`}
              >
                Gen {generation.number}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modal per i dettagli del Pokémon */}
      {selectedPokemon && (
        <PokemonModal
          pokemon={selectedPokemon}
          onClose={() => setSelectedPokemon(null)}
        />
      )}
    </header>
  );
};

export default Header;
