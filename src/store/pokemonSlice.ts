import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Interfacce TypeScript per i dati Pokémon
export interface Pokemon {
  id: number;
  name: string;
  sprites: {
    front_default: string;
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
  types: Array<{
    type: {
      name: string;
    };
  }>;
  height: number;
  weight: number;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
}

export interface PokemonListItem {
  name: string;
  url: string;
}

interface PokemonState {
  pokemonList: PokemonListItem[];
  pokemonDetails: { [key: string]: Pokemon };
  loading: boolean;
  loadingMore: boolean; // Per l'infinite scroll
  error: string | null;
  currentPage: number;
  totalCount: number;
  hasMore: boolean; // Indica se ci sono più Pokémon da caricare
}

// Stato iniziale
const initialState: PokemonState = {
  pokemonList: [],
  pokemonDetails: {},
  loading: false,
  loadingMore: false,
  error: null,
  currentPage: 1,
  totalCount: 0,
  hasMore: true,
};

// Thunk asincrono per recuperare la lista dei Pokémon
export const fetchPokemonList = createAsyncThunk(
  'pokemon/fetchList',
  async ({ offset = 0, limit = 20 }: { offset?: number; limit?: number }) => {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`);
    if (!response.ok) {
      throw new Error('Errore nel recupero della lista Pokémon');
    }
    const data = await response.json();
    return data;
  }
);

// Thunk asincrono per caricare più Pokémon (infinite scroll)
export const fetchMorePokemon = createAsyncThunk(
  'pokemon/fetchMore',
  async ({ offset, limit = 20 }: { offset: number; limit?: number }) => {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`);
    if (!response.ok) {
      throw new Error('Errore nel recupero di più Pokémon');
    }
    const data = await response.json();
    return data;
  }
);

// Thunk asincrono per recuperare i dettagli di un Pokémon
export const fetchPokemonDetails = createAsyncThunk(
  'pokemon/fetchDetails',
  async (pokemonName: string) => {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    if (!response.ok) {
      throw new Error(`Errore nel recupero dei dettagli di ${pokemonName}`);
    }
    const data = await response.json();
    return data;
  }
);

// Slice Redux
const pokemonSlice = createSlice({
  name: 'pokemon',
  initialState,
  reducers: {
    // Azione per resettare gli errori
    clearError: (state) => {
      state.error = null;
    },
    // Azione per cambiare pagina
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Gestione fetchPokemonList (caricamento iniziale)
    builder
      .addCase(fetchPokemonList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPokemonList.fulfilled, (state, action) => {
        state.loading = false;
        state.pokemonList = action.payload.results;
        state.totalCount = action.payload.count;
        state.hasMore = state.pokemonList.length < state.totalCount;
      })
      .addCase(fetchPokemonList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Errore sconosciuto';
      })
      // Gestione fetchMorePokemon (infinite scroll)
      .addCase(fetchMorePokemon.pending, (state) => {
        state.loadingMore = true;
        state.error = null;
      })
      .addCase(fetchMorePokemon.fulfilled, (state, action) => {
        state.loadingMore = false;
        state.pokemonList = [...state.pokemonList, ...action.payload.results];
        state.totalCount = action.payload.count;
        state.hasMore = state.pokemonList.length < state.totalCount;
      })
      .addCase(fetchMorePokemon.rejected, (state, action) => {
        state.loadingMore = false;
        state.error = action.error.message || 'Errore sconosciuto';
      })
      // Gestione fetchPokemonDetails
      .addCase(fetchPokemonDetails.pending, (state) => {
        // Non impostiamo loading globale per i dettagli
        state.error = null;
      })
      .addCase(fetchPokemonDetails.fulfilled, (state, action) => {
        state.pokemonDetails[action.payload.name] = action.payload;
      })
      .addCase(fetchPokemonDetails.rejected, (state, action) => {
        state.error = action.error.message || 'Errore sconosciuto';
      });
  },
});

export const { clearError, setCurrentPage } = pokemonSlice.actions;
export default pokemonSlice.reducer;