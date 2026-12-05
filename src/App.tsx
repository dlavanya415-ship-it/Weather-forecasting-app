import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CloudSun, RotateCcw, X } from 'lucide-react';
import { CurrentWeatherHero } from './components/CurrentWeatherHero';
import { DailyForecast } from './components/DailyForecast';
import { HourlyForecast } from './components/HourlyForecast';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { MetricsGrid } from './components/MetricsGrid';
import { SearchBar } from './components/SearchBar';
import { TrendChart } from './components/TrendChart';
import { DEFAULT_LOCATION, DEMO_LOCATIONS } from './data/demoWeather';
import { fetchWeather, reverseGeocode } from './services/weatherApi';
import type {
  LocationResult,
  TemperatureUnit,
  WeatherBundle,
} from './types/weather';
import { getAtmosphereTheme } from './utils/weatherUtils';

const STORAGE_SAVED_KEY = 'stratus_saved_locations_v1';
const STORAGE_RECENT_KEY = 'stratus_recent_locations_v1';
const STORAGE_ACTIVE_KEY = 'stratus_active_location_v1';
const STORAGE_UNIT_KEY = 'stratus_unit_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [unit, setUnit] = useState<TemperatureUnit>(() =>
    readStorage<TemperatureUnit>(STORAGE_UNIT_KEY, 'C')
  );
  const [savedLocations, setSavedLocations] = useState<LocationResult[]>(() =>
    readStorage<LocationResult[]>(STORAGE_SAVED_KEY, [
      DEMO_LOCATIONS[0],
      DEMO_LOCATIONS[2],
      DEMO_LOCATIONS[3],
    ])
  );
  const [recentLocations, setRecentLocations] = useState<LocationResult[]>(() =>
    readStorage<LocationResult[]>(STORAGE_RECENT_KEY, [])
  );
  const [activeLocation, setActiveLocation] = useState<LocationResult>(() =>
    readStorage<LocationResult>(STORAGE_ACTIVE_KEY, DEFAULT_LOCATION)
  );

  const [bundle, setBundle] = useState<WeatherBundle | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [notice, setNotice] = useState<{
    type: 'info' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_UNIT_KEY, JSON.stringify(unit));
    } catch {
      // Ignore storage quota errors
    }
  }, [unit]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_SAVED_KEY,
        JSON.stringify(savedLocations)
      );
    } catch {
      // Ignore
    }
  }, [savedLocations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_RECENT_KEY,
        JSON.stringify(recentLocations)
      );
    } catch {
      // Ignore
    }
  }, [recentLocations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_ACTIVE_KEY,
        JSON.stringify(activeLocation)
      );
    } catch {
      // Ignore
    }
  }, [activeLocation]);

  const loadForecast = useCallback(
    async (loc: LocationResult, background = false) => {
      if (background) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const data = await fetchWeather(loc);
        setBundle(data);
        if (data.source === 'demo') {
          setNotice({
            type: 'info',
            message:
              'Showing built-in sample forecast data because the live weather endpoint could not be reached.',
          });
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to load forecast for this location.';
        setNotice({ type: 'error', message: msg });
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadForecast(activeLocation, false);
  }, [activeLocation, loadForecast]);

  function handleSelectLocation(loc: LocationResult) {
    setNotice(null);
    setActiveLocation(loc);
    setRecentLocations((prev) => {
      const filtered = prev.filter((item) => item.id !== loc.id);
      return [loc, ...filtered].slice(0, 5);
    });
  }

  function handleToggleSave() {
    setSavedLocations((prev) => {
      const exists = prev.some((item) => item.id === activeLocation.id);
      if (exists) {
        return prev.filter((item) => item.id !== activeLocation.id);
      }
      return [activeLocation, ...prev].slice(0, 8);
    });
  }

  function handleRemoveSaved(id: string) {
    setSavedLocations((prev) => prev.filter((item) => item.id !== id));
  }

  function handleUseMyLocation() {
    if (!('geolocation' in navigator)) {
      setNotice({
        type: 'info',
        message: `Browser geolocation is unavailable here. Showing ${DEFAULT_LOCATION.name} instead.`,
      });
      handleSelectLocation(DEFAULT_LOCATION);
      return;
    }

    setIsLocating(true);
    setNotice(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const resolved = await reverseGeocode(latitude, longitude);
        setIsLocating(false);
        handleSelectLocation(resolved);
      },
      () => {
        setIsLocating(false);
        setNotice({
          type: 'info',
          message: `Location permission was declined or unavailable. Showing ${DEFAULT_LOCATION.name} instead — search any city above.`,
        });
        handleSelectLocation(DEFAULT_LOCATION);
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
    );
  }

  function focusSearchInput() {
    const input = document.querySelector<HTMLInputElement>(
      'input[role="combobox"]'
    );
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => input.focus(), 180);
    }
  }

  const theme = getAtmosphereTheme(
    bundle?.current.conditionKind ?? 'clear',
    bundle?.current.isDay ?? true
  );

  const isSaved = savedLocations.some((item) => item.id === activeLocation.id);

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${theme.pageBg} ${theme.textPrimary}`}
    >
      {/* Top Bar Contract: [Brand wordmark] — [4-5 nav links] — [1 primary action] */}
      <header
        className={`sticky top-0 z-20 backdrop-blur-md border-b ${
          theme.isDarkSurface
            ? 'bg-[#090F1C]/80 border-slate-800/80'
            : 'bg-white/80 border-slate-200/80'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            className={`text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${theme.textPrimary}`}
          >
            Stratus
          </a>

          <nav
            aria-label="Forecast sections"
            className={`hidden md:flex items-center gap-6 text-sm font-medium ${theme.textSecondary}`}
          >
            <a
              href="#current-overview"
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors ${theme.textSecondary}`}
            >
              Overview
            </a>
            <a
              href="#hourly-forecast"
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors ${theme.textSecondary}`}
            >
              Hourly
            </a>
            <a
              href="#trend-chart"
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors ${theme.textSecondary}`}
            >
              Trends
            </a>
            <a
              href="#daily-forecast"
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors ${theme.textSecondary}`}
            >
              7-Day
            </a>
            <a
              href="#metrics-panel"
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors ${theme.textSecondary}`}
            >
              Metrics
            </a>
          </nav>

          <button
            type="button"
            onClick={focusSearchInput}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.surfaceBg} ${theme.borderColor} ${theme.textPrimary} ${theme.surfaceHover} ${theme.accentRing}`}
          >
            Find City
          </button>
        </div>
      </header>

      <main id="top" className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Search & Quick-Switch Toolbar */}
        <SearchBar
          theme={theme}
          activeLocation={activeLocation}
          savedLocations={savedLocations}
          recentLocations={recentLocations}
          onSelectLocation={handleSelectLocation}
          onRemoveSaved={handleRemoveSaved}
          onUseMyLocation={handleUseMyLocation}
          isLocating={isLocating}
        />

        {/* Non-blocking Notice / Error Banner */}
        {notice && (
          <div
            role={notice.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-sm ${
              notice.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300'
                : `${theme.surfaceBg} ${theme.borderColor} ${theme.textSecondary}`
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
              <p className="truncate sm:whitespace-normal">{notice.message}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => loadForecast(activeLocation, false)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${theme.borderColor} ${theme.surfaceHover}`}
              >
                <RotateCcw size={12} />
                Retry
              </button>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notice"
                className={`p-1 rounded-md transition-colors cursor-pointer ${theme.surfaceHover}`}
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Loading / Populated / Empty States */}
        {isLoading && !bundle ? (
          <LoadingSkeleton theme={theme} />
        ) : bundle ? (
          <div className="space-y-6">
            <CurrentWeatherHero
              bundle={bundle}
              theme={theme}
              unit={unit}
              onChangeUnit={setUnit}
              isSaved={isSaved}
              onToggleSave={handleToggleSave}
              onRefresh={() => loadForecast(activeLocation, true)}
              isRefreshing={isRefreshing}
            />

            {/* Balanced Two-Column Forecast Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 flex flex-col gap-6">
                <HourlyForecast
                  hourly={bundle.hourly}
                  theme={theme}
                  unit={unit}
                />
                <TrendChart
                  hourly={bundle.hourly}
                  theme={theme}
                  unit={unit}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col">
                <div className="flex-1">
                  <DailyForecast
                    daily={bundle.daily}
                    theme={theme}
                    unit={unit}
                  />
                </div>
              </div>
            </div>

            <MetricsGrid bundle={bundle} theme={theme} unit={unit} />
          </div>
        ) : (
          <div
            className={`rounded-2xl border p-10 text-center space-y-3 ${theme.surfaceBg} ${theme.borderColor}`}
          >
            <CloudSun
              size={36}
              className={`mx-auto ${theme.textMuted}`}
              aria-hidden="true"
            />
            <h2 className={`text-lg font-semibold ${theme.textPrimary}`}>
              No forecast loaded
            </h2>
            <p className={`text-sm max-w-md mx-auto ${theme.textMuted}`}>
              Search for a city or postal code above, or restore the default city to view live conditions.
            </p>
            <button
              type="button"
              onClick={() => handleSelectLocation(DEFAULT_LOCATION)}
              className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer ${theme.accentBg}`}
            >
              Load {DEFAULT_LOCATION.name}
            </button>
          </div>
        )}
      </main>

      <footer
        className={`max-w-6xl mx-auto px-4 sm:px-6 py-8 mt-4 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs ${theme.borderColor} ${theme.textMuted}`}
      >
        <p>
          Stratus Weather · Forecast data via Open-Meteo &amp; OpenStreetMap Nominatim
        </p>
        <div className="flex items-center gap-4">
          {DEMO_LOCATIONS.slice(0, 4).map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => handleSelectLocation(city)}
              className={`hover:underline cursor-pointer ${theme.textSecondary}`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
}
