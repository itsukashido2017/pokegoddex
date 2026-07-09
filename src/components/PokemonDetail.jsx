import React, { useState, useEffect } from 'react';
import { X, Star, Info, Loader } from 'lucide-react';
import { 
  TYPE_CARD_BGS, 
  TYPE_CARD_DARK_BGS,
  TYPE_TEXT_COLORS, 
  TYPE_BADGE_BGS, 
  calculateTypeEffectiveness, 
  cache,
  minimizePokemonData,
  POKEMON_THAI_NAMES
} from '../utils/pokemonHelper';

export default function PokemonDetail({
  pokemon,
  isFavorite,
  isCaught,
  onToggleFavorite,
  onToggleCaught,
  onClose,
  darkMode
}) {
  const [activePokemon, setActivePokemon] = useState(pokemon);
  const [loadingVariety, setLoadingVariety] = useState(false);
  const [speciesData, setSpeciesData] = useState(null);
  const [loadingSpecies, setLoadingSpecies] = useState(false);
  const [statTab, setStatTab] = useState('base'); // 'base' | 'min' | 'max'
  const [selectedAbilityInfo, setSelectedAbilityInfo] = useState(null);
  const [loadingAbility, setLoadingAbility] = useState(false);

  // Sync activePokemon when pokemon prop changes
  useEffect(() => {
    setActivePokemon(pokemon);
  }, [pokemon]);

  const primaryType = activePokemon.types[0]?.type.name || 'normal';
  const cardBgColor = TYPE_CARD_BGS[primaryType] || '#D2D0B4';

  // Format ID
  const formatId = (id) => `#${String(id).padStart(3, '0')}`;

  // Capitalize name
  const formatName = (name) => {
    return name
      .replace(/-+/g, ' ')
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  // Fetch species data (for genus/category and descriptions)
  useEffect(() => {
    if (!pokemon) return;

    const cacheKey = `species-${pokemon.id}`;
    const cachedData = cache.get(cacheKey);

    if (cachedData) {
      setSpeciesData(cachedData);
      return;
    }

    const fetchSpecies = async () => {
      setLoadingSpecies(true);
      try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemon.id}/`);
        const data = await res.json();
        setSpeciesData(data);
        cache.set(cacheKey, data);
      } catch (err) {
        console.error("Error fetching species details", err);
      } finally {
        setLoadingSpecies(false);
      }
    };

    fetchSpecies();
  }, [pokemon]);

  // Fetch ability effect description
  const handleShowAbilityInfo = async (abilityName) => {
    const cacheKey = `ability-${abilityName}`;
    const cachedData = cache.get(cacheKey);

    if (cachedData) {
      setSelectedAbilityInfo({ name: abilityName, effect: cachedData });
      return;
    }

    setLoadingAbility(true);
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/ability/${abilityName}`);
      const data = await res.json();
      // Find English effect description
      const englishEffect = data.effect_entries.find(e => e.language.name === 'en');
      const effectDesc = englishEffect ? englishEffect.short_effect : 'No description available.';
      
      setSelectedAbilityInfo({ name: abilityName, effect: effectDesc });
      cache.set(cacheKey, effectDesc);
    } catch (err) {
      console.error("Error fetching ability info", err);
      setSelectedAbilityInfo({ name: abilityName, effect: 'Failed to load details.' });
    } finally {
      setLoadingAbility(false);
    }
  };

  // Extract genus (category)
  const genus = speciesData?.genera?.find(g => g.language.name === 'en')?.genus || 'Pokémon';

  // Extract Japanese Roomaji and Thai names (avoiding Japanese characters for readability)
  const roomajiName = speciesData?.names?.find(n => n.language.name === 'ja-roma')?.name || '';
  const thName = POKEMON_THAI_NAMES[pokemon.id] || '';
  const jaFull = roomajiName && thName ? `${roomajiName} ${thName}` : roomajiName || thName || '';

  // Variety switching logic
  const handleSwitchVariety = async (variety) => {
    if (variety.pokemon.name === activePokemon.name) return;
    
    if (variety.is_default) {
      setActivePokemon(pokemon);
      return;
    }

    const varietyName = variety.pokemon.name;
    const cacheKey = `pokemon-detail-${varietyName}`;
    const cachedData = cache.get(cacheKey);

    if (cachedData) {
      setActivePokemon(cachedData);
      return;
    }

    setLoadingVariety(true);
    try {
      const res = await fetch(variety.pokemon.url);
      const data = await res.json();
      const cleanData = minimizePokemonData(data);
      setActivePokemon(cleanData);
      cache.set(cacheKey, cleanData);
    } catch (err) {
      console.error("Error switching variety", err);
    } finally {
      setLoadingVariety(false);
    }
  };

  const getVarietyLabel = (name, baseName) => {
    if (name === baseName) return 'Normal';
    const suffix = name.replace(`${baseName}-`, '');
    if (suffix === 'mega') return 'Mega';
    if (suffix === 'mega-x') return 'Mega X';
    if (suffix === 'mega-y') return 'Mega Y';
    return suffix.charAt(0).toUpperCase() + suffix.slice(1).replace('-', ' ');
  };

  const varieties = speciesData?.varieties || [];

  // Abilities
  const normalAbilities = activePokemon.abilities.filter(a => !a.is_hidden);
  const hiddenAbility = activePokemon.abilities.find(a => a.is_hidden);

  // Type Effectiveness Calculations
  const defenderTypeNames = activePokemon.types.map(t => t.type.name);
  const effectiveness = calculateTypeEffectiveness(defenderTypeNames);

  // Base Stats Mapping
  const statLabels = {
    hp: 'HP',
    attack: 'Attack',
    defense: 'Defense',
    'special-attack': 'Sp. Atk',
    'special-defense': 'Sp. Def',
    speed: 'Speed'
  };

  // Stat calculation helpers (Min/Max at Lv100)
  const calculateStat = (statName, baseValue) => {
    if (statTab === 'base') return baseValue;
    
    if (statName === 'hp') {
      // Shedinja exception
      if (activePokemon.name === 'shedinja') return 1;
      // HP formulas
      if (statTab === 'min') {
        return Math.floor(baseValue * 2 + 110);
      } else {
        return Math.floor(baseValue * 2 + 204);
      }
    } else {
      // Other stats formula
      if (statTab === 'min') {
        return Math.floor((baseValue * 2 + 5) * 0.9);
      } else {
        return Math.floor((baseValue * 2 + 99) * 1.1);
      }
    }
  };

  // Maximum value limit for progress bars based on tab
  const getStatLimit = (statName) => {
    if (statTab === 'base') return 255;
    if (statName === 'hp') return statTab === 'min' ? 620 : 714;
    return statTab === 'min' ? 515 : 614;
  };

  const imageUrl = activePokemon.id 
    ? `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${activePokemon.id}.png`
    : (activePokemon.sprites?.other?.['official-artwork']?.front_default || activePokemon.sprites?.front_default);

  const totalStat = activePokemon.stats.reduce((sum, s) => {
    return sum + calculateStat(s.stat.name, s.base_stat);
  }, 0);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 dark:bg-black/75 backdrop-blur-xs select-none">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Main Bottom Sheet Modal */}
      <div className="relative w-full max-w-md bg-slate-50 dark:bg-slate-900 rounded-t-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto animate-slide-up z-50 transition-colors">
        
        {/* Sticky Top Header with integrated Close Button */}
        <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 sticky top-0 z-50 rounded-t-3xl transition-colors">
          <span className="font-display font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Pokémon Details
          </span>
          <button
            onClick={onClose}
            className="text-slate-400 dark:text-slate-550 hover:text-slate-600 dark:hover:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-900 p-1 rounded-full transition-colors active:scale-95 cursor-pointer"
            aria-label="Close Details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Header Section */}
        <div className="px-4 py-4">
          <div 
            style={{ backgroundColor: darkMode ? cardBgColor + '12' : cardBgColor + '20' }}
            className="border border-black/5 dark:border-slate-800/80 rounded-2xl p-4 flex justify-between items-stretch shadow-inner dark:bg-slate-900/40 transition-colors"
          >
            {/* Left Column Details */}
            <div className="flex flex-col justify-between flex-1 pr-2">
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-0.5">
                    {/* English Name */}
                    <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 leading-tight">
                      {formatName(activePokemon.name)}
                    </h2>
                    
                    {/* Japanese Roomaji Name */}
                    {!loadingSpecies && roomajiName && (
                      <h3 className="font-display font-bold text-xl text-slate-700 dark:text-slate-350 leading-tight">
                        {roomajiName}
                      </h3>
                    )}
                    
                    {/* Thai Name */}
                    {!loadingSpecies && thName && (
                      <h4 className="font-display font-bold text-xl text-slate-600 dark:text-slate-400 leading-tight">
                        {thName}
                      </h4>
                    )}
                  </div>
                  
                  {/* ID */}
                  <span className="font-display font-semibold text-slate-400 dark:text-slate-550 text-sm mt-1">
                    {formatId(pokemon.id)}
                  </span>
                </div>
                
                {/* Category Genus */}
                <p className="text-xs text-slate-500 dark:text-slate-450 font-medium italic mt-1.5">
                  {loadingSpecies ? 'Loading Category...' : genus}
                </p>

                {/* Variety Forms Selector (Mega, etc.) */}
                {varieties.length > 1 && (
                  <div className="flex flex-wrap gap-1 mt-2.5 mb-1.5">
                    {varieties.map((v) => {
                      const label = getVarietyLabel(v.pokemon.name, pokemon.name);
                      const isActive = activePokemon.name === v.pokemon.name;
                      return (
                        <button
                          key={v.pokemon.name}
                          onClick={() => handleSwitchVariety(v)}
                          className={`text-[8px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-md border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 border-slate-800 dark:border-slate-200 shadow-sm scale-105'
                              : 'bg-white/40 dark:bg-white/5 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-white/10'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4 mt-2">
                {/* Favorite */}
                <button
                  onClick={() => onToggleFavorite(pokemon.id)}
                  className={`flex items-center gap-1.5 py-1 px-3 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    isFavorite 
                      ? 'bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-400 scale-105' 
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
                  <span>Favorite</span>
                </button>

                {/* Caught */}
                <button
                  onClick={() => onToggleCaught(pokemon.id)}
                  className={`flex items-center gap-1.5 py-1 px-3 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    isCaught 
                      ? 'bg-slate-800 dark:bg-slate-700 text-white dark:text-slate-100 border-slate-800 dark:border-slate-700 scale-105' 
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-full border ${isCaught ? 'bg-white border-white dark:bg-slate-400 dark:border-slate-400' : 'border-slate-600 dark:border-slate-400'}`} />
                  <span>Caught</span>
                </button>
              </div>

              {/* Bottom Full-width Type Bar */}
              <div className="mt-3">
                <div className={`w-full border dark:border-slate-800/80 rounded-full py-1 text-center font-display font-semibold text-xs tracking-wider uppercase bg-white/40 dark:bg-white/5 ${TYPE_TEXT_COLORS[primaryType]}`}>
                  {defenderTypeNames.join(' / ')}
                </div>
              </div>
            </div>

            {/* Right Column Image inside white circle card */}
            <div className="w-28 flex items-center justify-center relative">
              <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-md border border-gray-100 dark:border-slate-800 overflow-hidden relative transition-colors">
                {loadingVariety ? (
                  <Loader className="w-6 h-6 text-purple-600 animate-spin" />
                ) : imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={activePokemon.name}
                    className="w-20 h-20 object-contain z-10 animate-bounce-slow"
                  />
                ) : (
                  <div className="w-10 h-10 bg-slate-100 rounded-full animate-pulse" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Abilities Section */}
        <div className="px-4 py-3 bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800 flex flex-col gap-2 transition-colors">
          <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Abilities</h3>
          
          {/* Normal Abilities */}
          <div className="flex flex-wrap items-center gap-2">
            {normalAbilities.map((a, idx) => {
              const abilityName = a.ability.name;
              return (
                <React.Fragment key={abilityName}>
                  {idx > 0 && <span className="text-xs text-slate-400 dark:text-slate-550 font-medium">or</span>}
                  <button
                    onClick={() => handleShowAbilityInfo(abilityName)}
                    className="flex-1 min-w-[120px] flex items-center justify-between border border-slate-200 dark:border-slate-800 rounded-full py-1.5 px-4 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="text-xs font-semibold capitalize">{abilityName.replace('-', ' ')}</span>
                    <Info className="w-3.5 h-3.5 text-slate-400 dark:text-slate-550" />
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Hidden Ability */}
          {hiddenAbility && (
            <button
              onClick={() => handleShowAbilityInfo(hiddenAbility.ability.name)}
              className="w-full flex items-center border border-purple-200 dark:border-purple-900/60 rounded-lg overflow-hidden bg-purple-50/30 dark:bg-purple-950/10 hover:bg-purple-50/60 dark:hover:bg-purple-950/20 transition-colors cursor-pointer text-left"
            >
              <div className="bg-purple-500 dark:bg-purple-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-2">
                Hidden
              </div>
              <div className="flex-1 flex justify-between items-center px-3 py-1">
                <span className="text-xs font-semibold text-purple-700 dark:text-purple-400 capitalize">
                  {hiddenAbility.ability.name.replace('-', ' ')}
                </span>
                <Info className="w-3.5 h-3.5 text-purple-400 dark:text-purple-500" />
              </div>
            </button>
          )}
        </div>

        {/* 3. Base Stats Section */}
        <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-col transition-colors">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Base Stats</h3>
            
            {/* Stats Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-950 rounded-lg p-0.5 text-xs font-semibold">
              <button
                onClick={() => setStatTab('base')}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${statTab === 'base' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs' : 'text-slate-500'}`}
              >
                Base
              </button>
              <button
                onClick={() => setStatTab('min')}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${statTab === 'min' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs' : 'text-slate-500 dark:text-slate-400'}`}
              >
                Min
              </button>
              <button
                onClick={() => setStatTab('max')}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${statTab === 'max' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs' : 'text-slate-500 dark:text-slate-400'}`}
              >
                Max
              </button>
            </div>
          </div>

          {/* Stats Progress Bars */}
          <div className="flex flex-col gap-2">
            {activePokemon.stats.map((s) => {
              const statName = s.stat.name;
              const val = calculateStat(statName, s.base_stat);
              const limit = getStatLimit(statName);
              const percentage = Math.min((val / limit) * 100, 100);

              return (
                <div key={statName} className="flex items-center text-xs">
                  {/* Label */}
                  <span className="w-16 font-semibold text-slate-500 dark:text-slate-400 capitalize">
                    {statLabels[statName] || statName}
                  </span>
                  
                  {/* Progress Bar Container */}
                  <div className="flex-1 h-6 bg-slate-100 dark:bg-slate-950 rounded-lg overflow-hidden relative border border-slate-200/50 dark:border-slate-850/80 flex items-center px-3">
                    {/* Fill */}
                    <div
                      style={{ width: `${percentage}%` }}
                      className="absolute left-0 top-0 bottom-0 bg-purple-400/50 transition-all duration-500"
                    />
                    
                    {/* Value overlay */}
                    <span className="relative z-10 font-bold text-slate-700 dark:text-slate-350 ml-auto">
                      {val}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Total Stats Value */}
          <div className="mt-4 flex justify-center items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            <span>Total</span>
            <span className="font-extrabold text-slate-700 dark:text-slate-300 text-sm">
              {totalStat}
            </span>
          </div>
        </div>

        {/* 4. Type Effectiveness (Damage Taken) Section */}
        <div className="px-4 py-4 bg-white dark:bg-slate-900 flex flex-col gap-4 transition-colors">
          <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Damage Taken</h3>

          {/* Helper function for multiplier text formatting */}
          {(() => {
            const getMultiplierText = (mult) => {
              if (mult === 0) return 'x 0';
              if (mult === 0.25) return 'x ¼';
              if (mult === 0.5) return 'x ½';
              return `x ${mult}`;
            };

            return (
              <>
                {/* Weakness Group (x2, x4) */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 italic">Weak against...</h4>
                  {effectiveness.weak.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2">
                      {effectiveness.weak.map((item) => (
                        <div
                          key={item.type}
                          className={`flex items-center justify-between rounded-full overflow-hidden text-[9px] font-bold shadow-xs h-7 uppercase tracking-wider ${TYPE_BADGE_BGS[item.type]}`}
                        >
                          <span className="flex-1 text-center font-bold pl-2 truncate">
                            {item.type}
                          </span>
                          <span className="bg-black/15 text-[8px] font-extrabold h-full px-2 flex items-center justify-center min-w-[38px] border-l border-white/10">
                            {getMultiplierText(item.multiplier)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 dark:text-slate-500 italic">None</p>
                  )}
                </div>

                {/* Resistance Group (x1/2, x1/4, x0) */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 italic">Resistant against...</h4>
                  {effectiveness.resistant.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2">
                      {effectiveness.resistant.map((item) => (
                        <div
                          key={item.type}
                          className={`flex items-center justify-between rounded-full overflow-hidden text-[9px] font-bold shadow-xs h-7 uppercase tracking-wider ${TYPE_BADGE_BGS[item.type]}`}
                        >
                          <span className="flex-1 text-center font-bold pl-2 truncate">
                            {item.type}
                          </span>
                          <span className="bg-black/15 text-[8px] font-extrabold h-full px-2 flex items-center justify-center min-w-[38px] border-l border-white/10">
                            {getMultiplierText(item.multiplier)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 dark:text-slate-500 italic">None</p>
                  )}
                </div>

                {/* Normal Damage Group (x1) */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 italic">Normal damage from...</h4>
                  {effectiveness.normal.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2">
                      {effectiveness.normal.map((item) => (
                        <div
                          key={item.type}
                          className={`flex items-center justify-between rounded-full overflow-hidden text-[9px] font-bold shadow-xs h-7 uppercase tracking-wider ${TYPE_BADGE_BGS[item.type]}`}
                        >
                          <span className="flex-1 text-center font-bold pl-2 truncate">
                            {item.type}
                          </span>
                          <span className="bg-black/15 text-[8px] font-extrabold h-full px-2 flex items-center justify-center min-w-[38px] border-l border-white/10">
                            {getMultiplierText(item.multiplier)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 dark:text-slate-500 italic">None</p>
                  )}
                </div>
              </>
            );
          })()}
        </div>

      </div>

      {/* Ability Description Overlay Tooltip */}
      {selectedAbilityInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-2xl max-w-xs w-full flex flex-col border border-slate-100 dark:border-slate-800 animate-scale-up">
            <h4 className="font-display font-bold text-slate-800 dark:text-slate-100 capitalize text-lg border-b dark:border-slate-800 pb-2 mb-3">
              {selectedAbilityInfo.name.replace('-', ' ')}
            </h4>
            
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {selectedAbilityInfo.effect}
            </p>

            <button
              onClick={() => setSelectedAbilityInfo(null)}
              className="mt-5 w-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 rounded-xl py-2 text-xs font-semibold active:scale-95 transition-transform cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Ability Loading Overlay */}
      {loadingAbility && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
          <div className="bg-white dark:bg-slate-800 p-3 rounded-full shadow-lg border dark:border-slate-700">
            <Loader className="w-6 h-6 text-purple-600 animate-spin" />
          </div>
        </div>
      )}

    </div>
  );
}
