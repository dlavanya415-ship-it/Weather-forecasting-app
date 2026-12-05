import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { searchLocations } from '../services/weatherApi';
import type { AtmosphereTheme, LocationResult } from '../types/weather';

interface SearchBarProps {
  theme: AtmosphereTheme;
  activeLocation: LocationResult;
  savedLocations: LocationResult[];
  recentLocations: LocationResult[];
  onSelectLocation: (loc: LocationResult) => void;
  onRemoveSaved: (id: string) => void;
  onUseMyLocation: () => void;
  isLocating: boolean;
}

export function SearchBar({
  theme,
  activeLocation,
  savedLocations,
  recentLocations,
  onSelectLocation,
  onRemoveSaved,
  onUseMyLocation,
  isLocating,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);

    const timer = window.setTimeout(async () => {
      const found = await searchLocations(trimmed);
      if (!cancelled) {
        setResults(found);
        setIsSearching(false);
        setHighlightedIndex(found.length > 0 ? 0 : -1);
      }
    }, 260);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleChoose(loc: LocationResult) {
    onSelectLocation(loc);
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && e.key === 'ArrowDown' && results.length > 0) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1 < results.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      if (isOpen && highlightedIndex >= 0 && results[highlightedIndex]) {
        e.preventDefault();
        handleChoose(results[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  // Merge saved & recent without duplicates for quick-switch bar
  const quickCities: Array<LocationResult & { isSaved: boolean }> = [
    ...savedLocations.map((l) => ({ ...l, isSaved: true })),
    ...recentLocations
      .filter((r) => !savedLocations.some((s) => s.id === r.id))
      .map((l) => ({ ...l, isSaved: false })),
  ].slice(0, 6);

  return (
    <section aria-label="Location search and saved cities" className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        {/* Search combobox */}
        <div ref={containerRef} className="relative flex-1">
          <div
            className={`flex items-center gap-2.5 px-3.5 h-11 rounded-xl border transition-colors ${theme.surfaceBg} ${theme.borderColor} focus-within:ring-2 ${theme.accentRing}`}
          >
            <Search size={17} className={`shrink-0 ${theme.textMuted}`} aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => {
                if (query.trim().length >= 2) setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search city or postal code (e.g. Tokyo, 94107, 560001)"
              aria-label="Search city or postal code"
              aria-expanded={isOpen && query.trim().length >= 2}
              aria-autocomplete="list"
              role="combobox"
              className={`w-full bg-transparent text-sm outline-none placeholder:opacity-65 ${theme.textPrimary}`}
            />
            {isSearching && (
              <Loader2
                size={16}
                className={`shrink-0 animate-spin ${theme.textMuted}`}
                aria-label="Searching locations"
              />
            )}
            {query && !isSearching && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setIsOpen(false);
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className={`p-1 rounded-md transition-colors ${theme.textMuted} ${theme.surfaceHover}`}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Autocomplete dropdown */}
          {isOpen && query.trim().length >= 2 && (
            <div
              role="listbox"
              aria-label="Matching locations"
              className={`absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl border shadow-lg overflow-hidden ${theme.surfaceBg} ${theme.borderColor}`}
            >
              {isSearching && results.length === 0 ? (
                <div className={`px-4 py-3.5 text-sm ${theme.textMuted}`}>
                  Looking up matching cities...
                </div>
              ) : results.length > 0 ? (
                <ul className={`divide-y ${theme.isDarkSurface ? 'divide-slate-800' : 'divide-slate-100'}`}>
                  {results.map((item, idx) => {
                    const isHighlighted = idx === highlightedIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseEnter={() => setHighlightedIndex(idx)}
                          onClick={() => handleChoose(item)}
                          className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-4 transition-colors ${
                            isHighlighted ? theme.surfaceMuted : ''
                          } ${theme.surfaceHover}`}
                        >
                          <div className="min-w-0">
                            <p className={`text-sm font-medium truncate ${theme.textPrimary}`}>
                              {item.name}
                            </p>
                            <p className={`text-xs truncate ${theme.textMuted}`}>
                              {[item.region, item.country, item.postalCode]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                          <span className={`text-xs font-mono tabular-nums shrink-0 ${theme.textMuted}`}>
                            {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className={`px-4 py-4 text-sm ${theme.textMuted}`}>
                  No matching places found for "{query.trim()}". Check the spelling or try a nearby major city.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Use My Location */}
        <button
          type="button"
          onClick={onUseMyLocation}
          disabled={isLocating}
          className={`inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 ${theme.surfaceBg} ${theme.borderColor} ${theme.textPrimary} ${theme.surfaceHover} ${theme.accentRing}`}
        >
          {isLocating ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <MapPin size={16} className={theme.accentText} aria-hidden="true" />
          )}
          <span>{isLocating ? 'Locating...' : 'Use My Location'}</span>
        </button>
      </div>

      {/* Saved & Recent Quick-Switch Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className={`text-xs font-medium shrink-0 mr-1 ${theme.textMuted}`}>
          Locations:
        </span>
        {quickCities.length === 0 ? (
          <span className={`text-xs ${theme.textMuted}`}>
            No saved or recent cities yet — search above or bookmark the active city.
          </span>
        ) : (
          <div className="flex items-center gap-1.5">
            {quickCities.map((city) => {
              const isActive = city.id === activeLocation.id;
              return (
                <div
                  key={city.id}
                  className={`inline-flex items-center rounded-lg border text-xs transition-colors shrink-0 ${
                    isActive
                      ? `${theme.accentBg} text-white border-transparent`
                      : `${theme.surfaceBg} ${theme.borderColor} ${theme.textSecondary} ${theme.surfaceHover}`
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectLocation(city)}
                    className="px-3 py-1.5 font-medium whitespace-nowrap cursor-pointer focus-visible:outline-none"
                  >
                    {city.name}
                  </button>
                  {city.isSaved && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveSaved(city.id);
                      }}
                      aria-label={`Remove ${city.name} from saved cities`}
                      className={`pr-2 pl-0.5 py-1.5 opacity-75 hover:opacity-100 cursor-pointer ${
                        isActive ? 'text-white' : theme.textMuted
                      }`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
