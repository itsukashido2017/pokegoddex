import React from 'react';
import { Search, X } from 'lucide-react';
import { GENERATIONS, GAME_VERSIONS } from '../utils/pokemonHelper';

export default function FilterPanel({
  selectedVersion,
  setSelectedVersion,
  selectedGen,
  setSelectedGen,
  selectedType,
  setSelectedType,
  searchQuery,
  setSearchQuery,
  allTypes = []
}) {
  return (
    <div className="w-full bg-white dark:bg-slate-900 px-4 py-3 border-b border-gray-100 dark:border-slate-800 flex flex-col gap-3 shadow-sm transition-colors">
      {/* 3 Dropdown Filters */}
      <div className="grid grid-cols-3 gap-2">
        {/* Game Versions Dropdown */}
        <div className="relative">
          <select
            value={selectedVersion}
            onChange={(e) => setSelectedVersion(e.target.value)}
            className="w-full appearance-none bg-[#cbd5e1] hover:bg-[#b8c5d6] dark:bg-slate-800 dark:hover:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 rounded-md py-2 px-2 text-center uppercase tracking-wider focus:outline-none cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap transition-colors"
          >
            {GAME_VERSIONS.map((v) => (
              <option key={v.value} value={v.value} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm normal-case">
                {v.name}
              </option>
            ))}
          </select>
        </div>

        {/* Generations Dropdown */}
        <div className="relative">
          <select
            value={selectedGen}
            onChange={(e) => setSelectedGen(e.target.value)}
            className="w-full appearance-none bg-[#cbd5e1] hover:bg-[#b8c5d6] dark:bg-slate-800 dark:hover:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 rounded-md py-2 px-2 text-center uppercase tracking-wider focus:outline-none cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap transition-colors"
          >
            {GENERATIONS.map((g) => (
              <option key={g.value} value={g.value} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm normal-case">
                {g.name}
              </option>
            ))}
          </select>
        </div>

        {/* Types Dropdown */}
        <div className="relative">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full appearance-none bg-[#cbd5e1] hover:bg-[#b8c5d6] dark:bg-slate-800 dark:hover:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 rounded-md py-2 px-2 text-center uppercase tracking-wider focus:outline-none cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap transition-colors"
          >
            <option value="all" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm normal-case">
              ALL TYPES
            </option>
            {allTypes.map((t) => (
              <option key={t} value={t} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm normal-case">
                {t.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center">
        <span className="absolute left-3 text-slate-400 dark:text-slate-500">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search pokemon by name or ID..."
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 pl-9 pr-8 text-sm placeholder-slate-400 dark:placeholder-slate-550 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700 focus:bg-white dark:focus:bg-slate-900 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
