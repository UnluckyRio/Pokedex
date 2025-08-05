import React from 'react';
import { Pokemon } from '../store/pokemonSlice';

interface PokemonCardProps {
  pokemon: Pokemon;
  onClick: () => void;
}

// Mappa dei colori per i tipi di Pokémon
const typeColors: { [key: string]: string } = {
  normal: 'bg-gray-400',
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  electric: 'bg-yellow-400',
  grass: 'bg-green-500',
  ice: 'bg-blue-300',
  fighting: 'bg-red-700',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-green-400',
  rock: 'bg-yellow-800',
  ghost: 'bg-purple-700',
  dragon: 'bg-indigo-700',
  dark: 'bg-gray-800',
  steel: 'bg-gray-500',
  fairy: 'bg-pink-300',
};

const PokemonCard: React.FC<PokemonCardProps> = ({ pokemon, onClick }) => {
  return (
    <div 
      className="pokemon-card p-6 cursor-pointer"
      onClick={onClick}
      data-pokemon-name={pokemon.name}
    >
      {/* Immagine del Pokémon */}
      <div className="flex justify-center mb-4">
        <img
          src={pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}
          alt={pokemon.name}
          className="w-32 h-32 object-contain"
          loading="lazy"
        />
      </div>
      
      {/* Nome e numero */}
      <div className="text-center mb-4">
        <h3 className="text-xl font-bold text-gray-800 capitalize mb-1">
          {pokemon.name}
        </h3>
        <p className="text-gray-500 text-sm">
          #{pokemon.id.toString().padStart(3, '0')}
        </p>
      </div>
      
      {/* Tipi */}
      <div className="flex justify-center gap-2 mb-4">
        {pokemon.types.map((type, index) => (
          <span
            key={index}
            className={`pokemon-type ${typeColors[type.type.name] || 'bg-gray-400'}`}
          >
            {type.type.name}
          </span>
        ))}
      </div>
      
      {/* Statistiche base */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="text-center">
          <p className="text-gray-500">Altezza</p>
          <p className="font-semibold">{(pokemon.height / 10).toFixed(1)} m</p>
        </div>
        <div className="text-center">
          <p className="text-gray-500">Peso</p>
          <p className="font-semibold">{(pokemon.weight / 10).toFixed(1)} kg</p>
        </div>
      </div>
    </div>
  );
};

export default PokemonCard;