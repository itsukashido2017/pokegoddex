import React from 'react';
import { Star } from 'lucide-react';
import { TYPE_CARD_BGS, TYPE_CARD_DARK_BGS } from '../utils/pokemonHelper';

export default function PokemonCard({
  pokemon,
  isFavorite,
  isCaught,
  onToggleFavorite,
  onToggleCaught,
  onClick,
  darkMode
}) {
  const primaryType = pokemon.types[0]?.type.name || 'normal';
  const cardBgColor = TYPE_CARD_BGS[primaryType] || '#D2D0B4';
  const cardDarkBgColor = TYPE_CARD_DARK_BGS[primaryType] || '#2D2D24';

  // Format ID to 3 digits (e.g. 15 -> #015)
  const formatId = (id) => `#${String(id).padStart(3, '0')}`;

  // Capitalize name
  const formatName = (name) => {
    return name
      .replace(/-+/g, ' ')
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  // Get high-quality artwork via jsDelivr CDN to avoid raw.githubusercontent.com connection issues on mobile networks
  const imageUrl = pokemon.id
    ? `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`
    : (pokemon.sprites?.other?.['official-artwork']?.front_default || pokemon.sprites?.front_default);

  return (
    <div
      onClick={onClick}
      style={{ backgroundColor: darkMode ? cardDarkBgColor : cardBgColor }}
      className="relative w-full rounded-2xl p-4 flex flex-col justify-between shadow-sm active:scale-[0.99] hover:shadow-md transition-all cursor-pointer select-none overflow-hidden h-28 border border-black/5 dark:border-slate-800/80 dark:bg-slate-900 shrink-0"
    >
      {/* Top Row: ID, Name, Action Icons */}
      <div className="flex justify-between items-start z-10 w-[70%]">
        <div className="flex items-center gap-2">
          <span className="font-display font-semibold text-black/40 dark:text-white/45 text-sm">
            {formatId(pokemon.id)}
          </span>
          <h3 className="font-display font-bold text-gray-800 dark:text-slate-200 text-base leading-tight truncate">
            {formatName(pokemon.name)}
          </h3>
        </div>

        {/* Favorite & Caught Buttons */}
        <div className="flex items-center gap-2">
          {/* Star Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(pokemon.id);
            }}
            className="p-1 text-slate-800 dark:text-slate-400 hover:scale-110 active:scale-95 transition-all cursor-pointer"
            aria-label="Toggle Favorite"
          >
            <Star
              className="w-4 h-4"
              fill={isFavorite ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={isFavorite ? 1.5 : 2}
            />
          </button>

          {/* Caught Circle Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCaught(pokemon.id);
            }}
            className="p-1 text-slate-800 dark:text-slate-400 hover:scale-110 active:scale-95 transition-all cursor-pointer"
            aria-label="Toggle Caught"
          >
            <div
              className={`w-4 h-4 rounded-full border-2 border-slate-800 dark:border-slate-400 transition-all ${
                isCaught ? 'bg-slate-800 dark:bg-slate-400' : 'bg-transparent'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Bottom Row: Type Badges */}
      <div className="flex gap-2 z-10 w-[70%] mt-auto">
        {pokemon.types.map((t) => {
          const typeName = t.type.name;
          return (
            <div
              key={typeName}
              className="flex-1 max-w-[100px] border border-black/20 dark:border-white/15 rounded-full py-0.5 text-center font-display font-semibold text-[10px] text-black/60 dark:text-slate-300 uppercase tracking-wider bg-white/10 dark:bg-white/5"
            >
              {typeName}
            </div>
          );
        })}
      </div>

      {/* Far Right: Overlapping circular container and image */}
      <div className="absolute right-0 top-0 bottom-0 w-32 overflow-hidden pointer-events-none">
        <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-28 h-28 rounded-full bg-white/40 dark:bg-white/5 flex items-center justify-center shadow-inner" />
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={pokemon.name}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-24 h-24 object-contain z-10"
            loading="lazy"
          />
        ) : (
          <div className="absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-gray-200/50 rounded-full animate-pulse z-10" />
        )}
      </div>
    </div>
  );
}
