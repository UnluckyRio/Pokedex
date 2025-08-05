import { configureStore } from '@reduxjs/toolkit';
import pokemonReducer from './pokemonSlice';

// Configurazione dello store Redux
export const store = configureStore({
  reducer: {
    pokemon: pokemonReducer,
  },
});

// Tipi per TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;