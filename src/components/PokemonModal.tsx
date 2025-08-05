import React from 'react';
import { Pokemon } from '../store/pokemonSlice';

interface PokemonModalProps {
  pokemon: Pokemon;
  onClose: () => void;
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

// Traduzione dei nomi delle statistiche
const statNames: { [key: string]: string } = {
  hp: 'PS',
  attack: 'Attacco',
  defense: 'Difesa',
  'special-attack': 'Att. Speciale',
  'special-defense': 'Dif. Speciale',
  speed: 'Velocità'
};

const PokemonModal: React.FC<PokemonModalProps> = ({ pokemon, onClose }) => {
  // Gestisce il click sul backdrop per chiudere il modal
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header con bottone di chiusura */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800 capitalize">
            {pokemon.name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {/* Sezione principale con immagine e info base */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Immagine */}
            <div className="flex justify-center">
              <img
                src={pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}
                alt={pokemon.name}
                className="w-48 h-48 object-contain"
              />
            </div>

            {/* Informazioni base */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Informazioni Base</h3>
                <div className="space-y-2">
                  <p><span className="font-medium">Numero:</span> #{pokemon.id.toString().padStart(3, '0')}</p>
                  <p><span className="font-medium">Altezza:</span> {(pokemon.height / 10).toFixed(1)} m</p>
                  <p><span className="font-medium">Peso:</span> {(pokemon.weight / 10).toFixed(1)} kg</p>
                </div>
              </div>

              {/* Tipi */}
              <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Tipi</h3>
                <div className="flex gap-2">
                  {pokemon.types.map((type, index) => (
                    <span
                      key={index}
                      className={`pokemon-type ${typeColors[type.type.name] || 'bg-gray-400'}`}
                    >
                      {type.type.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Statistiche */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Statistiche</h3>
            <div className="space-y-3">
              {pokemon.stats.map((stat, index) => {
                const statName = statNames[stat.stat.name] || stat.stat.name;
                const percentage = Math.min((stat.base_stat / 200) * 100, 100);
                
                return (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-24 text-sm font-medium text-gray-700">
                      {statName}
                    </div>
                    <div className="flex-1">
                      <div className="bg-gray-200 rounded-full h-3 relative overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-blue-400 to-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="w-12 text-sm font-bold text-gray-800">
                      {stat.base_stat}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Statistiche totali */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-700">Totale Statistiche:</span>
              <span className="text-xl font-bold text-blue-600">
                {pokemon.stats.reduce((total, stat) => total + stat.base_stat, 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PokemonModal;