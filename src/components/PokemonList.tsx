import React, { useEffect, useState, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchPokemonList,
  fetchMorePokemon,
  fetchPokemonDetails,
} from "../store/pokemonSlice";
import PokemonCard from "./PokemonCard";
import PokemonModal from "./PokemonModal";
import LoadingSpinner from "./LoadingSpinner";
import GenerationDivider from "./GenerationDivider";
import {
  getPokemonGeneration,
  isFirstOfGeneration,
} from "../utils/pokemonGenerations";

const PokemonList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { pokemonList, pokemonDetails, loading, loadingMore, error, hasMore } =
    useAppSelector((state) => state.pokemon);

  const [selectedPokemon, setSelectedPokemon] = useState<string | null>(null);
  const [loadingDetails, setLoadingDetails] = useState<Set<string>>(new Set());

  const itemsPerPage = 20;
  const initialLoadSize = 100; // Carica più Pokémon all'inizio

  // Carica la lista iniziale dei Pokémon con un numero maggiore
  useEffect(() => {
    if (pokemonList.length === 0) {
      dispatch(fetchPokemonList({ offset: 0, limit: initialLoadSize }));
    }
  }, [dispatch, pokemonList.length]);

  // Caricamento automatico progressivo all'avvio - carica tutti i Pokémon
  useEffect(() => {
    const autoLoadMore = async () => {
      // Carica automaticamente tutti i Pokémon disponibili
      if (pokemonList.length > 0 && hasMore && !loadingMore) {
        const offset = pokemonList.length;
        await dispatch(fetchMorePokemon({ offset, limit: itemsPerPage }));
      }
    };

    // Ritarda leggermente per evitare troppe richieste simultanee
    const timer = setTimeout(autoLoadMore, 1000); // Aumentato il delay per evitare sovraccarico
    return () => clearTimeout(timer);
  }, [dispatch, pokemonList.length, hasMore, loadingMore]);

  // Funzione per caricare più Pokémon (infinite scroll)
  const loadMorePokemon = useCallback(() => {
    if (!loadingMore && hasMore) {
      const offset = pokemonList.length;
      dispatch(fetchMorePokemon({ offset, limit: itemsPerPage }));
    }
  }, [dispatch, loadingMore, hasMore, pokemonList.length, itemsPerPage]);

  // Intersection Observer per l'infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMorePokemon();
        }
      },
      { threshold: 0.1 }
    );

    const sentinel = document.getElementById("scroll-sentinel");
    if (sentinel) {
      observer.observe(sentinel);
    }

    return () => {
      if (sentinel) {
        observer.unobserve(sentinel);
      }
    };
  }, [loadMorePokemon]);

  // Carica automaticamente i dettagli dei Pokémon quando la lista cambia
  useEffect(() => {
    pokemonList.forEach((pokemon) => {
      if (!pokemonDetails[pokemon.name] && !loadingDetails.has(pokemon.name)) {
        setLoadingDetails((prev) => new Set(prev).add(pokemon.name));
        dispatch(fetchPokemonDetails(pokemon.name)).finally(() => {
          setLoadingDetails((prev) => {
            const newSet = new Set(prev);
            newSet.delete(pokemon.name);
            return newSet;
          });
        });
      }
    });
  }, [dispatch, pokemonList, pokemonDetails, loadingDetails]);

  // Gestisce il click su una carta Pokémon
  const handlePokemonClick = async (pokemonName: string) => {
    // Se i dettagli non sono già caricati, li recupera
    if (!pokemonDetails[pokemonName]) {
      setLoadingDetails((prev) => new Set(prev).add(pokemonName));
      await dispatch(fetchPokemonDetails(pokemonName));
      setLoadingDetails((prev) => {
        const newSet = new Set(prev);
        newSet.delete(pokemonName);
        return newSet;
      });
    }
    setSelectedPokemon(pokemonName);
  };

  // Chiude il modal
  const handleCloseModal = () => {
    setSelectedPokemon(null);
  };

  // Funzione per renderizzare gli elementi con divisori delle generazioni
  const renderPokemonWithDividers = () => {
    const elements: JSX.Element[] = [];
    let currentGeneration: number | null = null;

    pokemonList.forEach((pokemon, index) => {
      const pokemonDetails_item = pokemonDetails[pokemon.name];
      const isLoadingDetails = loadingDetails.has(pokemon.name);

      // Usa l'URL del Pokémon per estrarre l'ID e determinare la generazione
      const pokemonId = parseInt(pokemon.url.split("/").slice(-2, -1)[0]);
      const generation = getPokemonGeneration(pokemonId);

      // Aggiungi divisore se è una nuova generazione
      if (generation && generation.number !== currentGeneration) {
        currentGeneration = generation.number;
        elements.push(
          <GenerationDivider
            key={`gen-${generation.number}`}
            generation={generation}
          />
        );
      }

      // Aggiungi la carta del Pokémon
      if (isLoadingDetails || !pokemonDetails_item) {
        elements.push(
          <div
            key={pokemon.name}
            className="pokemon-card p-6"
            data-pokemon-name={pokemon.name}
          >
            <div className="flex justify-center items-center h-48">
              <LoadingSpinner size="small" />
            </div>
          </div>
        );
      } else {
        elements.push(
          <PokemonCard
            key={pokemon.name}
            pokemon={pokemonDetails_item}
            onClick={() => handlePokemonClick(pokemon.name)}
          />
        );
      }
    });

    return elements;
  };

  if (loading && pokemonList.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Errore</h2>
          <p className="text-gray-700">{error}</p>
          <button
            onClick={() =>
              dispatch(fetchPokemonList({ offset, limit: itemsPerPage }))
            }
            className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Riprova
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Griglia delle carte Pokémon con divisori delle generazioni */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {renderPokemonWithDividers()}
      </div>

      {/* Sentinel per l'infinite scroll */}
      {hasMore && (
        <div id="scroll-sentinel" className="flex justify-center mt-8 py-8">
          {loadingMore ? (
            <div className="flex items-center gap-3">
              <LoadingSpinner size="small" />
              <span className="text-gray-600">Caricamento più Pokémon...</span>
            </div>
          ) : (
            <div className="text-gray-500 text-sm">
              Scorri per caricare più Pokémon
            </div>
          )}
        </div>
      )}

      {/* Messaggio di fine lista */}
      {!hasMore && pokemonList.length > 0 && (
        <div className="flex justify-center mt-8 py-8">
          <div className="text-center">
            <p className="text-gray-600 text-lg font-medium">
              🎉 Hai visto tutti i Pokémon! 🎉
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Totale: {pokemonList.length} Pokémon
            </p>
          </div>
        </div>
      )}

      {/* Modal per i dettagli del Pokémon */}
      {selectedPokemon && pokemonDetails[selectedPokemon] && (
        <PokemonModal
          pokemon={pokemonDetails[selectedPokemon]}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default PokemonList;
