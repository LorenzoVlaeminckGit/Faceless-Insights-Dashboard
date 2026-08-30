import { Search, SlidersHorizontal, ArrowUpDown, Star } from 'lucide-react';
import { cn } from '../lib/utils';

interface FilterBarProps {
  searchTerm: string;
  setSearchTerm: (s: string) => void;
  platformFilter: string;
  setPlatformFilter: (s: string) => void;
  nicheFilter: string;
  setNicheFilter: (s: string) => void;
  monetizedFilter: string;
  setMonetizedFilter: (s: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  favoritesOnly?: boolean;
  setFavoritesOnly?: (b: boolean) => void;
}

export function FilterBar({
  searchTerm,
  setSearchTerm,
  platformFilter,
  setPlatformFilter,
  nicheFilter,
  setNicheFilter,
  monetizedFilter,
  setMonetizedFilter,
  sortBy,
  setSortBy,
  favoritesOnly = false,
  setFavoritesOnly,
}: FilterBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-xl shadow-sm">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          placeholder="Search channels by name, niche, platform..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {setFavoritesOnly && (
          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all",
              favoritesOnly
                ? "bg-amber-500 text-white border-amber-500 shadow-xs"
                : "bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100"
            )}
          >
            <Star className={cn("w-3.5 h-3.5", favoritesOnly && "fill-current")} />
            Favorites
          </button>
        )}

        <div className="flex items-center space-x-2 text-xs">
          <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
          >
            <option value="All">All Platforms</option>
            <option value="YouTube">YouTube</option>
            <option value="TikTok">TikTok</option>
            <option value="Instagram">Instagram</option>
          </select>

          <select
            value={nicheFilter}
            onChange={(e) => setNicheFilter(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
          >
            <option value="All">All Niches</option>
            <option value="AI">AI</option>
            <option value="Finance">Finance</option>
            <option value="History">History</option>
            <option value="Scary Stories">Scary Stories</option>
            <option value="Tech">Tech</option>
            <option value="Health">Health</option>
            <option value="Luxury">Luxury</option>
            <option value="Reddit Narrations">Reddit Narrations</option>
          </select>

          <select
            value={monetizedFilter}
            onChange={(e) => setMonetizedFilter(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
          >
            <option value="All">All Status</option>
            <option value="Monetized">Monetized</option>
            <option value="Not Monetized">Not Monetized</option>
          </select>
        </div>

        <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-700 hidden md:block"></div>

        <div className="flex items-center space-x-2 text-xs">
          <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
          >
            <option value="subs-desc">Subscribers (High-Low)</option>
            <option value="subs-asc">Subscribers (Low-High)</option>
            <option value="views-desc">Views (High-Low)</option>
            <option value="rev-desc">Revenue (High-Low)</option>
            <option value="rpm-desc">Implied RPM (High-Low)</option>
            <option value="recent">Recently Updated</option>
          </select>
        </div>
      </div>
    </div>
  );
}
