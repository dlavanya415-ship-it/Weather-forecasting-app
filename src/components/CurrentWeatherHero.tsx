import { Bookmark, BookmarkCheck, RefreshCw } from 'lucide-react';
import type {
  AtmosphereTheme,
  TemperatureUnit,
  WeatherBundle,
} from '../types/weather';
import {
  formatDestinationDateTime,
  formatTemp,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  bundle: WeatherBundle;
  theme: AtmosphereTheme;
  unit: TemperatureUnit;
  onChangeUnit: (unit: TemperatureUnit) => void;
  isSaved: boolean;
  onToggleSave: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function CurrentWeatherHero({
  bundle,
  theme,
  unit,
  onChangeUnit,
  isSaved,
  onToggleSave,
  onRefresh,
  isRefreshing,
}: CurrentWeatherHeroProps) {
  const { location, current, source } = bundle;
  const localTimeStr = formatDestinationDateTime(location.timezone);

  return (
    <section
      id="current-overview"
      aria-label="Current weather conditions"
      className={`relative overflow-hidden rounded-2xl border p-6 sm:p-8 ${theme.surfaceBg} ${theme.borderColor}`}
    >
      {/* Subtle atmospheric top glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.heroGlow}`}
      />

      <div className="relative flex flex-col gap-6">
        {/* Top metadata & unit/bookmark controls */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h1
              className={`text-2xl sm:text-3xl font-semibold tracking-tight truncate ${theme.textPrimary}`}
            >
              {location.name}
            </h1>
            <div
              className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm ${theme.textMuted}`}
            >
              <span>
                {[location.region, location.country].filter(Boolean).join(', ')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{localTimeStr}</span>
              {source === 'demo' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Sample climate preview</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleSave}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.borderColor} ${theme.textSecondary} ${theme.surfaceHover} ${theme.accentRing}`}
            >
              {isSaved ? (
                <BookmarkCheck size={15} className={theme.accentText} aria-hidden="true" />
              ) : (
                <Bookmark size={15} aria-hidden="true" />
              )}
              <span>{isSaved ? 'Saved' : 'Save city'}</span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              aria-label="Refresh forecast"
              className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 ${theme.borderColor} ${theme.textSecondary} ${theme.surfaceHover} ${theme.accentRing}`}
            >
              <RefreshCw
                size={15}
                className={isRefreshing ? 'animate-spin' : ''}
                aria-hidden="true"
              />
            </button>

            {/* °C / °F Segmented Switch */}
            <div
              role="group"
              aria-label="Temperature unit"
              className={`inline-flex items-center p-1 rounded-lg border ${theme.surfaceMuted} ${theme.borderColor}`}
            >
              <button
                type="button"
                onClick={() => onChangeUnit('C')}
                aria-pressed={unit === 'C'}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none ${
                  unit === 'C'
                    ? `${theme.surfaceBg} ${theme.textPrimary} shadow-xs`
                    : `${theme.textMuted} hover:opacity-90`
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => onChangeUnit('F')}
                aria-pressed={unit === 'F'}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none ${
                  unit === 'F'
                    ? `${theme.surfaceBg} ${theme.textPrimary} shadow-xs`
                    : `${theme.textMuted} hover:opacity-90`
                }`}
              >
                °F
              </button>
            </div>
          </div>
        </div>

        {/* Main temperature & condition focal point */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-2">
          <div className="flex items-center gap-5 sm:gap-6">
            <div
              className={`flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border shrink-0 ${theme.surfaceMuted} ${theme.borderColor}`}
            >
              <WeatherIcon
                kind={current.conditionKind}
                isDay={current.isDay}
                size={48}
              />
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-6xl sm:text-7xl font-semibold tracking-tight tabular-nums leading-none ${theme.textPrimary}`}
                >
                  {formatTemp(current.temperatureC, unit)}
                </span>
                <span className={`text-xl font-medium ${theme.textMuted}`}>
                  {unit}
                </span>
              </div>
              <p className={`mt-2 text-base sm:text-lg font-medium ${theme.textPrimary}`}>
                {current.conditionLabel}
              </p>
            </div>
          </div>

          {/* Right-side feels like & range summary */}
          <div className="flex flex-col md:items-end gap-1.5 max-w-sm">
            <p className={`text-sm leading-relaxed md:text-right ${theme.textSecondary}`}>
              {current.summary}
            </p>
            <div
              className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono tabular-nums ${theme.textMuted}`}
            >
              <span>Feels like {formatTemp(current.feelsLikeC, unit, true)}</span>
              <span aria-hidden="true">·</span>
              <span>H: {formatTemp(current.highC, unit)}</span>
              <span>L: {formatTemp(current.lowC, unit)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
