import { Droplets } from 'lucide-react';
import type {
  AtmosphereTheme,
  DailyForecastPoint,
  TemperatureUnit,
} from '../types/weather';
import { formatDayName, formatTemp } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyForecastPoint[];
  theme: AtmosphereTheme;
  unit: TemperatureUnit;
}

export function DailyForecast({ daily, theme, unit }: DailyForecastProps) {
  if (daily.length === 0) return null;

  const globalMin = Math.min(...daily.map((d) => d.tempMinC));
  const globalMax = Math.max(...daily.map((d) => d.tempMaxC));
  const totalSpan = Math.max(1, globalMax - globalMin);

  return (
    <section
      id="daily-forecast"
      aria-label="7-day weather forecast"
      className={`h-full flex flex-col justify-between rounded-2xl border p-5 sm:p-6 ${theme.surfaceBg} ${theme.borderColor}`}
    >
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <h2 className={`text-sm font-semibold tracking-tight ${theme.textPrimary}`}>
            7-Day Outlook
          </h2>
          <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
            Daily temperature range and rain probability
          </p>
        </div>
        <span className={`text-xs font-mono tabular-nums ${theme.textMuted}`}>
          {formatTemp(globalMin, unit)} – {formatTemp(globalMax, unit, true)}
        </span>
      </div>

      <ul
        className={`divide-y ${
          theme.isDarkSurface ? 'divide-slate-800/80' : 'divide-slate-200/75'
        }`}
      >
        {daily.map((day, idx) => {
          const { day: dayLabel, dateShort } = formatDayName(day.dateIso, idx);
          const leftPct = ((day.tempMinC - globalMin) / totalSpan) * 100;
          const widthPct = Math.max(
            6,
            ((day.tempMaxC - day.tempMinC) / totalSpan) * 100
          );

          return (
            <li
              key={day.dateIso}
              className="py-3.5 first:pt-1 last:pb-1 grid grid-cols-[minmax(88px,1.1fr)_auto_minmax(48px,0.6fr)_minmax(110px,1.6fr)] sm:grid-cols-[minmax(120px,1.2fr)_minmax(130px,1.2fr)_minmax(64px,0.6fr)_minmax(160px,1.8fr)] items-center gap-3"
            >
              {/* Day & date */}
              <div className="min-w-0">
                <p
                  className={`text-sm truncate ${
                    idx === 0 ? `font-semibold ${theme.textPrimary}` : `font-medium ${theme.textPrimary}`
                  }`}
                >
                  {dayLabel}
                </p>
                <p className={`text-xs ${theme.textMuted}`}>{dateShort}</p>
              </div>

              {/* Icon & condition label */}
              <div className="flex items-center gap-2.5 min-w-0">
                <WeatherIcon kind={day.conditionKind} isDay size={20} className="shrink-0" />
                <span className={`hidden sm:inline text-xs truncate ${theme.textSecondary}`}>
                  {day.conditionLabel}
                </span>
              </div>

              {/* Precipitation probability */}
              <div
                className={`inline-flex items-center justify-end gap-1 text-xs font-mono tabular-nums ${
                  day.precipitationProbabilityMax >= 20
                    ? theme.accentText
                    : theme.textMuted
                }`}
              >
                <Droplets size={12} aria-hidden="true" />
                <span>{day.precipitationProbabilityMax}%</span>
              </div>

              {/* Min / Range Bar / Max */}
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-8 text-right text-xs font-mono tabular-nums ${theme.textMuted}`}
                >
                  {formatTemp(day.tempMinC, unit)}
                </span>

                <div
                  className={`relative flex-1 h-1.5 rounded-full overflow-hidden ${theme.rangeBarTrack}`}
                  aria-hidden="true"
                >
                  <div
                    className={`absolute top-0 bottom-0 rounded-full bg-gradient-to-r ${theme.rangeBarFill}`}
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                  />
                </div>

                <span
                  className={`w-8 text-left text-xs font-semibold font-mono tabular-nums ${theme.textPrimary}`}
                >
                  {formatTemp(day.tempMaxC, unit)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
