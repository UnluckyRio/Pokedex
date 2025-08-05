import React from 'react';
import { Generation, getGenerationColor } from '../utils/pokemonGenerations';

interface GenerationDividerProps {
  generation: Generation;
}

/**
 * Componente per visualizzare un divisore tra le generazioni Pokémon
 */
const GenerationDivider: React.FC<GenerationDividerProps> = ({ generation }) => {
  const backgroundColor = getGenerationColor(generation.number);
  
  return (
    <div className="col-span-full my-8" data-generation={generation.number}>
      <div 
        className="relative flex items-center justify-center py-6 px-8 rounded-xl shadow-lg"
        style={{ backgroundColor }}
      >
        {/* Decorazione di sfondo */}
        <div className="absolute inset-0 bg-white bg-opacity-10 rounded-xl"></div>
        
        {/* Contenuto del divisore */}
        <div className="relative text-center text-white">
          <h2 className="text-3xl font-bold mb-2">
            {generation.name}
          </h2>
          <p className="text-lg opacity-90">
            Regione: {generation.region}
          </p>
          <p className="text-sm opacity-75 mt-1">
            Pokémon #{generation.startId} - #{generation.endId}
          </p>
        </div>
        
        {/* Decorazioni laterali */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-2 h-16 bg-white bg-opacity-20 rounded-full"></div>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 w-2 h-16 bg-white bg-opacity-20 rounded-full"></div>
      </div>
    </div>
  );
};

export default GenerationDivider;