import React from "react";
import { FilterParams } from "../types";
import { Search, MapPin, DollarSign, Building, RefreshCw, SlidersHorizontal } from "lucide-react";

interface FilterSidebarComponentProps {
  filters: FilterParams;
  onChange: (updates: Partial<FilterParams>) => void;
  onClear: () => void;
}

export const FilterSidebarComponent: React.FC<FilterSidebarComponentProps> = ({
  filters,
  onChange,
  onClear,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs sticky top-24">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-50 rounded-lg">
            <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
          </div>
          <h3 className="text-sm font-bold text-gray-900 tracking-tight">Refine Listings</h3>
        </div>
        <button
          onClick={onClear}
          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-all cursor-pointer"
          id="btn-clear-filters"
        >
          <RefreshCw className="h-3 w-3" />
          Reset All
        </button>
      </div>

      <div className="space-y-5">
        {/* Search Input */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Keyword Search
          </label>
          <div className="relative rounded-lg shadow-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              id="filter-search-input"
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Search title, desc..."
              className="block w-full rounded-lg border text-xs pl-10 pr-4 py-2.5 bg-gray-50 border-gray-100 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all duration-200"
            />
          </div>
        </div>

        {/* City Input */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            City Search
          </label>
          <div className="relative rounded-lg shadow-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <MapPin className="h-4 w-4 text-emerald-500" />
            </div>
            <input
              type="text"
              id="filter-city-input"
              value={filters.city}
              onChange={(e) => onChange({ city: e.target.value })}
              placeholder="e.g. London, Paris"
              className="block w-full rounded-lg border text-xs pl-10 pr-4 py-2.5 bg-gray-50 border-gray-100 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all duration-200"
            />
          </div>
        </div>

        {/* Property Type Selection */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Property Type
          </label>
          <div className="grid grid-cols-2 gap-1.5" id="filter-property-type-group">
            {["", "Apartment", "House", "Studio"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onChange({ type })}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all text-center cursor-pointer ${
                  filters.type === type
                    ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                    : "bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100"
                }`}
              >
                {type === "" ? "All Formats" : type}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range Filter */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Monthly Budget ($)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1 rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-gray-400">
                <DollarSign className="h-3.5 w-3.5" />
              </div>
              <input
                type="number"
                id="filter-min-price"
                value={filters.minPrice}
                onChange={(e) => onChange({ minPrice: e.target.value })}
                placeholder="Min Price"
                className="block w-full rounded-lg border text-xs pl-8 pr-2 py-2 bg-gray-50 border-gray-100 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all duration-200"
                min="0"
              />
            </div>
            <div className="self-center text-gray-300 font-medium">-</div>
            <div className="relative flex-1 rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-gray-400">
                <DollarSign className="h-3.5 w-3.5" />
              </div>
              <input
                type="number"
                id="filter-max-price"
                value={filters.maxPrice}
                onChange={(e) => onChange({ maxPrice: e.target.value })}
                placeholder="Max Price"
                className="block w-full rounded-lg border text-xs pl-8 pr-2 py-2 bg-gray-50 border-gray-100 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all duration-200"
                min="0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
