import React from 'react';
import { Menu, Star, CheckCircle, Sun, Moon, MoreVertical } from 'lucide-react';

export default function Header({
  showFavoritesOnly,
  setShowFavoritesOnly,
  showCaughtOnly,
  setShowCaughtOnly,
  onResetFilters,
  darkMode,
  onToggleDarkMode
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-white dark:bg-slate-900 px-4 py-3 shadow-md border-b border-gray-100 dark:border-slate-800 transition-colors">
      {/* Left Menu Icon */}
      <button 
        onClick={onResetFilters}
        className="text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200 active:scale-95 transition-transform cursor-pointer"
        aria-label="Reset Filters"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Title */}
      <h1 className="font-display font-bold text-2xl text-gray-800 dark:text-slate-100 tracking-wide select-none">
        Pokédex
      </h1>

      {/* Right Icons */}
      <div className="flex items-center space-x-4">
        {/* Favorites button */}
        <button
          onClick={() => setShowFavoritesOnly(prev => !prev)}
          className={`relative p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer ${
            showFavoritesOnly ? 'text-amber-500 scale-110' : 'text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
          title="Favorites"
        >
          <Star className="w-6 h-6" fill={showFavoritesOnly ? 'currentColor' : 'none'} />
          {showFavoritesOnly && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
          )}
        </button>

        {/* Caught/Checked checklist button */}
        <button
          onClick={() => setShowCaughtOnly(prev => !prev)}
          className={`relative p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer ${
            showCaughtOnly ? 'text-emerald-500 scale-110' : 'text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
          title="Caught Status"
        >
          <CheckCircle 
            className={`w-6 h-6 transition-all ${showCaughtOnly ? 'fill-emerald-500 text-white bg-emerald-500 rounded-full' : ''}`} 
          />
        </button>

        {/* Dark Mode toggle button */}
        <button
          onClick={onToggleDarkMode}
          className="text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800 p-1 rounded-full active:scale-95 transition-transform cursor-pointer"
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6" />}
        </button>

        {/* Menu More vertical button */}
        <button 
          className="text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800 p-1 rounded-full active:scale-95 transition-transform cursor-pointer"
          title="More Options"
        >
          <MoreVertical className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
}
