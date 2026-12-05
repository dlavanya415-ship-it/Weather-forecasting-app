import {
  Compass,
  Droplets,
  Eye,
  Gauge,
  Sun,
  Sunrise,
} from 'lucide-react';
import type {
  AtmosphereTheme,
  TemperatureUnit,
  WeatherBundle,
} from '../types/weather';
import {
  degToCompass,
  formatClockTime,
  formatTemp,
  formatVisibility,
  formatWindSpeed,
  getHumidityDescription,
  getPressureDescription,
  getSolarProgress,
  getUvDescription,
  getVisibilityDescription,
} from '../utils/weatherUtils';

interface MetricsGridProps {
  bundle: WeatherBundle;
  theme: AtmosphereTheme;
  unit: TemperatureUnit;
}

export function MetricsGrid({ bundle, theme, unit }: MetricsGridProps) {
  const { current } = bundle;
  const wind = formatWindSpeed(current.windSpeedKmh, unit);
  const visibility = formatVisibility(current.visibilityKm, unit);
  const compass = degToCompass(current.windDirectionDeg);
  const uv = getUvDescription(current.uvIndex);
  const solar = getSolarProgress(
    current.observationTimeIso,
    current.sunriseIso,
    current.sunsetIso
  );

  // Solar arc geometry (semicircle from x=14..146, y=58, radius=66)
  const arcAngle = Math.PI * (1 - solar.progress);
  const sunX = 80 + 58 * Math.cos(arcAngle);
  const sunY = 58 - 44 * Math.sin(arcAngle);

  return (
    <section id="metrics-panel" aria-label="Atmospheric metrics">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className={`text-sm font-semibold tracking-tight ${theme.textPrimary}`}>
          Atmospheric Conditions
        </h2>
        <span className={`text-xs ${theme.textMuted}`}>
          Dew point {formatTemp(current.dewPointC, unit, true)}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Humidity */}
        <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${theme.surfaceBg} ${theme.borderColor}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${theme.textMuted}`}>Humidity</span>
            <Droplets size={16} className={theme.accentText} aria-hidden="true" />
          </div>
          <div>
            <p className={`text-2xl font-semibold font-mono tabular-nums ${theme.textPrimary}`}>
              {Math.round(current.humidity)}
              <span className={`text-sm font-normal ml-1 ${theme.textMuted}`}>%</span>
            </p>
            <p className={`text-xs mt-1 ${theme.textSecondary}`}>
              {getHumidityDescription(current.humidity)} · Dew point{' '}
              <span className="font-mono tabular-nums">
                {formatTemp(current.dewPointC, unit, true)}
              </span>
            </p>
          </div>
          <div className={`h-1.5 w-full rounded-full overflow-hidden ${theme.surfaceMuted}`}>
            <div
              className={`h-full rounded-full ${theme.accentBg}`}
              style={{ width: `${Math.min(100, Math.max(4, current.humidity))}%` }}
            />
          </div>
        </div>

        {/* 2. Wind Speed & Direction */}
        <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${theme.surfaceBg} ${theme.borderColor}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${theme.textMuted}`}>
              Wind Speed &amp; Direction
            </span>
            <Compass size={16} className={theme.accentText} aria-hidden="true" />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className={`text-2xl font-semibold font-mono tabular-nums ${theme.textPrimary}`}>
                {wind.value}
                <span className={`text-sm font-normal ml-1.5 ${theme.textMuted}`}>
                  {wind.unitLabel}
                </span>
              </p>
              <p className={`text-xs mt-1 ${theme.textSecondary}`}>
                From {compass}{' '}
                <span className="font-mono tabular-nums">
                  ({Math.round(current.windDirectionDeg)}°)
                </span>
              </p>
            </div>

            {/* Minimal directional dial */}
            <svg
              viewBox="0 0 48 48"
              className="w-12 h-12 shrink-0"
              aria-label={`Wind blowing from ${compass} at ${Math.round(current.windDirectionDeg)} degrees`}
            >
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                className={theme.textMuted}
                opacity="0.35"
              />
              <text
                x="24"
                y="9"
                textAnchor="middle"
                fontSize="6.5"
                fill="currentColor"
                className={theme.textMuted}
              >
                N
              </text>
              <g transform={`rotate(${current.windDirectionDeg} 24 24)`}>
                <polygon
                  points="24,10 27.5,24 24,21.5 20.5,24"
                  fill={theme.accentHex}
                />
                <line
                  x1="24"
                  y1="21.5"
                  x2="24"
                  y2="36"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className={theme.textMuted}
                />
              </g>
            </svg>
          </div>
          <p className={`text-xs ${theme.textMuted}`}>
            {current.windSpeedKmh >= 30
              ? 'Breezy surface gusts'
              : current.windSpeedKmh >= 15
                ? 'Moderate steady breeze'
                : 'Light surface airflow'}
          </p>
        </div>

        {/* 3. Pressure */}
        <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${theme.surfaceBg} ${theme.borderColor}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${theme.textMuted}`}>Pressure</span>
            <Gauge size={16} className={theme.accentText} aria-hidden="true" />
          </div>
          <div>
            <p className={`text-2xl font-semibold font-mono tabular-nums ${theme.textPrimary}`}>
              {current.pressureHpa}
              <span className={`text-sm font-normal ml-1.5 ${theme.textMuted}`}>hPa</span>
            </p>
            <p className={`text-xs mt-1 ${theme.textSecondary}`}>
              {getPressureDescription(current.pressureHpa)}
            </p>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
            <span className={theme.textMuted}>980 hPa</span>
            <span className={theme.textMuted}>1013 std</span>
            <span className={theme.textMuted}>1040 hPa</span>
          </div>
        </div>

        {/* 4. UV Index */}
        <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${theme.surfaceBg} ${theme.borderColor}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${theme.textMuted}`}>UV Index</span>
            <Sun size={16} className={theme.accentText} aria-hidden="true" />
          </div>
          <div>
            <p className={`text-2xl font-semibold font-mono tabular-nums ${theme.textPrimary}`}>
              {current.uvIndex}
              <span className={`text-sm font-medium ml-2 ${theme.textSecondary}`}>
                {uv.label}
              </span>
            </p>
            <p className={`text-xs mt-1 ${theme.textSecondary}`}>{uv.advice}</p>
          </div>
          <div className="relative h-1.5 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-600">
            <span
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white border-2 border-slate-900 shadow-xs"
              style={{
                left: `${Math.min(100, Math.max(2, (current.uvIndex / 11) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* 5. Visibility */}
        <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${theme.surfaceBg} ${theme.borderColor}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${theme.textMuted}`}>Visibility</span>
            <Eye size={16} className={theme.accentText} aria-hidden="true" />
          </div>
          <div>
            <p className={`text-2xl font-semibold font-mono tabular-nums ${theme.textPrimary}`}>
              {visibility.value}
              <span className={`text-sm font-normal ml-1.5 ${theme.textMuted}`}>
                {visibility.unitLabel}
              </span>
            </p>
            <p className={`text-xs mt-1 ${theme.textSecondary}`}>
              {getVisibilityDescription(current.visibilityKm)}
            </p>
          </div>
          <p className={`text-xs ${theme.textMuted}`}>
            Horizontal optical range at surface level
          </p>
        </div>

        {/* 6. Sunrise & Sunset Solar Arc */}
        <div className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 ${theme.surfaceBg} ${theme.borderColor}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${theme.textMuted}`}>
              Sunrise &amp; Sunset
            </span>
            <Sunrise size={16} className={theme.accentText} aria-hidden="true" />
          </div>

          <svg
            viewBox="0 0 160 66"
            className="w-full max-w-[200px] h-14 mx-auto overflow-visible"
            aria-label={`Sunrise at ${formatClockTime(current.sunriseIso)}, sunset at ${formatClockTime(current.sunsetIso)}`}
          >
            {/* Horizon baseline */}
            <line
              x1="12"
              y1="58"
              x2="148"
              y2="58"
              stroke="currentColor"
              strokeWidth="1"
              className={theme.textMuted}
              opacity="0.35"
            />
            {/* Dashed solar trajectory arc */}
            <path
              d="M 22 58 A 58 44 0 0 1 138 58"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              className={theme.textMuted}
              opacity="0.45"
            />
            {/* Active sun marker */}
            {solar.isDaytimeWindow && (
              <>
                <circle
                  cx={sunX}
                  cy={sunY}
                  r="6"
                  fill={theme.accentHex}
                  opacity="0.22"
                />
                <circle cx={sunX} cy={sunY} r="3.5" fill={theme.accentHex} />
              </>
            )}
          </svg>

          <div className="flex items-center justify-between text-xs">
            <div>
              <span className={`block ${theme.textMuted}`}>Sunrise</span>
              <span className={`font-mono font-medium tabular-nums ${theme.textPrimary}`}>
                {formatClockTime(current.sunriseIso)}
              </span>
            </div>
            <span className={`text-[11px] ${theme.textMuted}`}>{solar.daylightLabel}</span>
            <div className="text-right">
              <span className={`block ${theme.textMuted}`}>Sunset</span>
              <span className={`font-mono font-medium tabular-nums ${theme.textPrimary}`}>
                {formatClockTime(current.sunsetIso)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
