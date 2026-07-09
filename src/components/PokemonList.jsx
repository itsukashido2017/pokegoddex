import React, { useState, useEffect, useRef } from 'react';
import PokemonCard from './PokemonCard';

export default function PokemonList({
  pokemons,
  loading,
  favorites,
  caughtList,
  onToggleFavorite,
  onToggleCaught,
  onSelectPokemon,
  darkMode
}) {
  const [displayCount, setDisplayCount] = useState(30);
  const sentinelRef = useRef(null);

  // Reset display count when the base pokemon list changes
  useEffect(() => {
    setDisplayCount(30);
  }, [pokemons]);

  // Intersection Observer for infinite scrolling
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setDisplayCount((prev) => Math.min(prev + 30, pokemons.length));
        }
      },
      { root: null, rootMargin: '250px' }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [pokemons.length, displayCount]);

  // Render loading skeleton
  if (loading && pokemons.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between h-28 animate-pulse relative"
          >
            <div className="flex justify-between items-start w-[70%]">
              <div className="flex items-center gap-2">
                <div className="w-10 h-4 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="w-24 h-5 bg-slate-200 dark:bg-slate-800 rounded" />
              </div>
              <div className="flex gap-2">
                <div className="w-4 h-4 bg-slate-200 dark:bg-slate-800 rounded-full" />
                <div className="w-4 h-4 bg-slate-200 dark:bg-slate-800 rounded-full" />
              </div>
            </div>
            <div className="flex gap-2 w-[70%] mt-auto">
              <div className="w-16 h-5 bg-slate-200 dark:bg-slate-800 rounded-full" />
              <div className="w-16 h-5 bg-slate-200 dark:bg-slate-800 rounded-full" />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (pokemons.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
        <div className="text-4xl mb-2">🔍</div>
        <p className="font-semibold text-slate-700 dark:text-slate-350">No Pokémon Found</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  const visiblePokemons = pokemons.slice(0, displayCount);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
      {visiblePokemons.map((pokemon) => (
        <PokemonCard
          key={pokemon.id}
          pokemon={pokemon}
          isFavorite={favorites.includes(pokemon.id)}
          isCaught={caughtList.includes(pokemon.id)}
          onToggleFavorite={onToggleFavorite}
          onToggleCaught={onToggleCaught}
          onClick={() => onSelectPokemon(pokemon)}
          darkMode={darkMode}
        />
      ))}
      
      {/* Sentinel element to trigger load more */}
      {displayCount < pokemons.length && (
        <div 
          ref={sentinelRef} 
          className="w-full text-center py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 animate-pulse"
        >
          Loading more Pokémon...
        </div>
      )}

      {loading && displayCount >= pokemons.length && (
        <div className="w-full text-center py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 animate-pulse">
          Loading more Pokémon...
        </div>
      )}
    </div>
  );
}
