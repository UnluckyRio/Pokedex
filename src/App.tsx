import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import Header from './components/Header';
import PokemonList from './components/PokemonList';

// Componente principale dell'applicazione Pokédex
function App() {
  return (
    <Provider store={store}>
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500">
        {/* Header con logo e titolo */}
        <Header />
        
        {/* Contenuto principale */}
        <main>
          <PokemonList />
        </main>
        
        {/* Footer */}
        <footer className="bg-white bg-opacity-90 py-6 mt-12">
          <div className="container mx-auto px-4 text-center">
            <p className="text-gray-600">
              Dati forniti da{' '}
              <a 
                href="https://pokeapi.co" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-semibold"
              >
                PokéAPI
              </a>
            </p>
          </div>
        </footer>
      </div>
    </Provider>
  );
}

export default App
