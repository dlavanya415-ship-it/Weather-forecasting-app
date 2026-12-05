import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';
import type {
  AtmosphereTheme,
  HourlyForecastPoint,
  TemperatureUnit,
} from '../types/weather';
import { formatHourLabel, formatTemp } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyForecastPoint[];
  theme: AtmosphereTheme;
  unit: TemperatureUnit;
}

export function HourlyForecast({ hourly, theme, unit }: HourlyForecastProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollByAmount(direction: 'left' | 'right') {
    const el = scrollRef.current;
    if (!el) return;
    const distance = direction === 'left' ? -280 : 280;
    el.scrollBy({ left: distance, behavior: 'smooth' });
  }

  return (
    <section
      id="hourly-forecast"
      aria-label="24-hour forecast"
      className={`rounded-2xl border p-5 sm:p-6 ${theme.surfaceBg} ${theme.borderColor}`}
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <h2 className={`text-sm font-semibold tracking-tight ${theme.textPrimary}`}>
            Next 24 Hours
          </h2>
          <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
            Hourly temperature and precipitation outlook
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Scroll hourly forecast left"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${theme.borderColor} ${theme.textSecondary} ${theme.surfaceHover}`}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Scroll hourly forecast right"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${theme.borderColor} ${theme.textSecondary} ${theme.surfaceHover}`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="hourly-scroll flex items-stretch gap-2.5 overflow-x-auto pb-2"
      >
        {hourly.map((point, idx) => {
          const isNow = idx === 0;
          return (
            <div
              key={point.timeIso}
              className={`min-w-[78px] shrink-0 rounded-xl border px-3 py-3.5 flex flex-col items-center justify-between gap-3 transition-colors ${
                isNow
                  ? `${theme.surfaceMuted} ${theme.borderColor}`
                  : `border-transparent ${theme.surfaceHover}`
              }`}
            >
              <span
                className={`text-xs font-mono tabular-nums ${
                  isNow ? `font-semibold ${theme.textPrimary}` : theme.textMuted
                }`}
              >
                {formatHourLabel(point.timeIso, idx)}
              </span>

              <WeatherIcon
                kind={point.conditionKind}
                isDay={point.isDay}
                size={24}
              />

              <span
                className={`text-sm font-semibold font-mono tabular-nums ${theme.textPrimary}`}
              >
                {formatTemp(point.temperatureC, unit)}
              </span>

              <span
                className={`inline-flex items-center gap-1 text-[11px] font-mono tabular-nums ${
                  point.precipitationProbability > 0
                    ? theme.accentText
                    : theme.textMuted
                }`}
              >
                <Droplets size={11} aria-hidden="true" />
                {point.precipitationProbability}%
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
