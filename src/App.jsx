import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import FilterPanel from './components/FilterPanel';
import PokemonList from './components/PokemonList';
import PokemonDetail from './components/PokemonDetail';
import { 
  GENERATIONS, 
  matchGameVersion, 
  cache,
  minimizePokemonData
} from './utils/pokemonHelper';

const ALL_TYPES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison',
  'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
];

export default function App() {
  // Theme state (Persisted in LocalStorage)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('pokedex-dark-mode');
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  // Filters & Toggles
  const [selectedVersion, setSelectedVersion] = useState('all');
  const [selectedGen, setSelectedGen] = useState('all'); // Load ALL GENS by default
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showCaughtOnly, setShowCaughtOnly] = useState(false);

  // Loading Progress Tracker
  const [loadingProgress, setLoadingProgress] = useState({ loaded: 0, total: 0 });

  // Save dark mode state to localStorage
  useEffect(() => {
    localStorage.setItem('pokedex-dark-mode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Pokemon Data States
  const [rawPokemons, setRawPokemons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState(null);

  // Global Search Mode (for when pokemon is searched globally outside current loaded gen)
  const [globalSearchResult, setGlobalSearchResult] = useState(null);
  const [globalSearchLoading, setGlobalSearchLoading] = useState(false);

  // Favorites & Caught Lists (Persisted in LocalStorage)
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('pokedex-favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [caughtList, setCaughtList] = useState(() => {
    try {
      const saved = localStorage.getItem('pokedex-caught');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save favorites & caught list to localStorage
  useEffect(() => {
    localStorage.setItem('pokedex-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('pokedex-caught', JSON.stringify(caughtList));
  }, [caughtList]);

  // Load Pokemon for selected generation
  useEffect(() => {
    // If we are looking for a global search result, don't clear the list
    // but typically reset global search when gen changes
    setGlobalSearchResult(null);

    const activeGen = GENERATIONS.find(g => g.value === selectedGen) || GENERATIONS[1];
    const cacheKey = `gen-details-${activeGen.value}`;
    const cachedData = cache.get(cacheKey);

    if (cachedData) {
      setRawPokemons(cachedData);
      return;
    }

    const fetchGenPokemons = async () => {
      setLoading(true);
      try {
        const listRes = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${activeGen.limit}&offset=${activeGen.offset}`
        );
        const listData = await listRes.json();
        
        // Fetch detail data concurrently in chunks of 50 to prevent API rate limit issues
        const results = [];
        const chunkSize = 50;
        setLoadingProgress({ loaded: 0, total: listData.results.length });
        
        for (let i = 0; i < listData.results.length; i += chunkSize) {
          const chunk = listData.results.slice(i, i + chunkSize);
          const chunkDetails = await Promise.all(
            chunk.map(p => fetch(p.url).then(r => r.json()).then(data => minimizePokemonData(data)))
          );
          results.push(...chunkDetails);
          setLoadingProgress({ 
            loaded: Math.min(i + chunkSize, listData.results.length), 
            total: listData.results.length 
          });
        }

        // Sort by ID
        results.sort((a, b) => a.id - b.id);

        setRawPokemons(results);
        cache.set(cacheKey, results);
      } catch (err) {
        console.error("Error loading Pokémon generation data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchGenPokemons();
  }, [selectedGen]);

  // Handle global search for name/ID when it's not found in the currently loaded generation
  useEffect(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    if (!rawQuery) {
      setGlobalSearchResult(null);
      return;
    }

    // Helper to transform search query for special forms (e.g. "mega beedrill" -> "beedrill-mega")
    const transformSearchQuery = (q) => {
      if (q.startsWith('mega ')) {
        const name = q.replace('mega ', '');
        if (name.endsWith(' x') || name.endsWith(' y')) {
          const parts = name.split(' ');
          const suffix = parts.pop();
          const mainName = parts.join('-');
          return `${mainName}-mega-${suffix}`;
        }
        return `${name}-mega`;
      }
      if (q.endsWith(' mega')) {
        const name = q.replace(' mega', '');
        return `${name}-mega`;
      }
      return q.replace(/\s+/g, '-');
    };

    const query = transformSearchQuery(rawQuery);

    // Check if the query matches any pokemon currently in rawPokemons
    const isLoaded = rawPokemons.some(
      p => p.name.toLowerCase() === query || String(p.id) === query
    );

    if (isLoaded) {
      setGlobalSearchResult(null);
      return;
    }

    // Perform global API lookup after a debounce of 500ms
    const delayDebounce = setTimeout(async () => {
      setGlobalSearchLoading(true);
      try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
        if (res.ok) {
          const detail = await res.json();
          setGlobalSearchResult(minimizePokemonData(detail));
        } else {
          setGlobalSearchResult(null);
        }
      } catch {
        setGlobalSearchResult(null);
      } finally {
        setGlobalSearchLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, rawPokemons]);

  // Toggle Favorite
  const handleToggleFavorite = (pokemonId) => {
    setFavorites(prev => 
      prev.includes(pokemonId) 
        ? prev.filter(id => id !== pokemonId) 
        : [...prev, pokemonId]
    );
  };

  // Toggle Caught
  const handleToggleCaught = (pokemonId) => {
    setCaughtList(prev => 
      prev.includes(pokemonId) 
        ? prev.filter(id => id !== pokemonId) 
        : [...prev, pokemonId]
    );
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedVersion('all');
    setSelectedGen('1');
    setSelectedType('all');
    setSearchQuery('');
    setShowFavoritesOnly(false);
    setShowCaughtOnly(false);
    setGlobalSearchResult(null);
  };

  // Filter Pokemon List client-side
  const displayPokemons = useMemo(() => {
    // If a global search item is found, show it as the single item
    if (globalSearchResult) {
      return [globalSearchResult];
    }

    return rawPokemons.filter((pokemon) => {
      // 1. Text Search Filter (name or ID)
      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const matchesName = pokemon.name.toLowerCase().includes(q);
        const matchesId = String(pokemon.id) === q;
        if (!matchesName && !matchesId) return false;
      }

      // 2. Type Filter
      if (selectedType !== 'all') {
        const hasType = pokemon.types.some(t => t.type.name === selectedType);
        if (!hasType) return false;
      }

      // 3. Version Filter
      if (selectedVersion !== 'all') {
        const inVersion = matchGameVersion(pokemon.game_indices, selectedVersion);
        if (!inVersion) return false;
      }

      // 4. Favorites Toggle
      if (showFavoritesOnly && !favorites.includes(pokemon.id)) {
        return false;
      }

      // 5. Caught Toggle
      if (showCaughtOnly && !caughtList.includes(pokemon.id)) {
        return false;
      }

      return true;
    });
  }, [
    rawPokemons,
    searchQuery,
    selectedType,
    selectedVersion,
    showFavoritesOnly,
    showCaughtOnly,
    favorites,
    caughtList,
    globalSearchResult
  ]);

  return (
    <div className={`w-full min-h-screen flex items-center justify-center font-sans transition-colors ${darkMode ? 'bg-slate-900' : 'bg-slate-100'}`}>
      {/* iPhone / Mobile Layout Container wrapper */}
      <div className={`relative w-full max-w-md h-screen md:h-[840px] md:my-4 md:rounded-[40px] md:shadow-2xl md:border-[10px] flex flex-col overflow-hidden transition-colors ${
        darkMode ? 'dark bg-slate-950 text-slate-100 border-slate-800' : 'bg-slate-50 text-slate-800 border-slate-800'
      }`}>
        
        {/* Phone Notch/Header for premium desktop view */}
        <div className={`hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 rounded-b-2xl z-40 transition-colors ${
          darkMode ? 'bg-slate-800' : 'bg-slate-800'
        }`} />

        {/* App Header */}
        <Header
          showFavoritesOnly={showFavoritesOnly}
          setShowFavoritesOnly={setShowFavoritesOnly}
          showCaughtOnly={showCaughtOnly}
          setShowCaughtOnly={setShowCaughtOnly}
          onResetFilters={handleResetFilters}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(prev => !prev)}
        />

        {/* Filters Panel */}
        <FilterPanel
          selectedVersion={selectedVersion}
          setSelectedVersion={setSelectedVersion}
          selectedGen={selectedGen}
          setSelectedGen={setSelectedGen}
          selectedType={selectedType}
          setSelectedType={setSelectedType}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          allTypes={ALL_TYPES}
        />

        {/* Pokemon List Component or Progress Loader */}
        {loading && rawPokemons.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
            {/* Animated Pokeball Loader */}
            <div className="relative w-16 h-16 border-4 border-slate-800 dark:border-slate-300 rounded-full animate-spin mb-4 flex items-center justify-center overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-red-500" />
              <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-white" />
              <div className="w-full h-1 bg-slate-800 dark:bg-slate-300 z-10" />
              <div className="absolute w-5 h-5 bg-white border-4 border-slate-800 dark:border-slate-300 rounded-full z-20" />
            </div>
            <p className="font-display font-bold text-slate-700 dark:text-slate-300 text-sm">
              Loading Pokédex Database...
            </p>
            {loadingProgress.total > 0 && (
              <div className="w-48 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-indigo-600 dark:bg-indigo-400 h-full transition-all duration-300"
                  style={{ width: `${(loadingProgress.loaded / loadingProgress.total) * 100}%` }}
                />
              </div>
            )}
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider mt-2">
              {loadingProgress.loaded} of {loadingProgress.total} Loaded
            </p>
          </div>
        ) : (
          <PokemonList
            pokemons={displayPokemons}
            loading={loading || globalSearchLoading}
            favorites={favorites}
            caughtList={caughtList}
            onToggleFavorite={handleToggleFavorite}
            onToggleCaught={handleToggleCaught}
            onSelectPokemon={setSelectedPokemon}
            darkMode={darkMode}
          />
        )}

        {/* Selected Pokemon Detail View Modal Sheet */}
        {selectedPokemon && (
          <PokemonDetail
            pokemon={selectedPokemon}
            isFavorite={favorites.includes(selectedPokemon.id)}
            isCaught={caughtList.includes(selectedPokemon.id)}
            onToggleFavorite={handleToggleFavorite}
            onToggleCaught={handleToggleCaught}
            onClose={() => setSelectedPokemon(null)}
            darkMode={darkMode}
          />
        )}
      </div>
    </div>
  );
}
