import { useId, useMemo, useState } from 'react';
import type {
  AtmosphereTheme,
  HourlyForecastPoint,
  TemperatureUnit,
} from '../types/weather';
import {
  convertTemp,
  formatHourLabel,
  formatTemp,
} from '../utils/weatherUtils';

interface TrendChartProps {
  hourly: HourlyForecastPoint[];
  theme: AtmosphereTheme;
  unit: TemperatureUnit;
}

type ChartMetric = 'temperature' | 'precipitation';

interface PointXY {
  x: number;
  y: number;
  value: number;
  raw: HourlyForecastPoint;
  index: number;
}

function buildSmoothPath(points: PointXY[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(
      2
    )} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export function TrendChart({ hourly, theme, unit }: TrendChartProps) {
  const [metric, setMetric] = useState<ChartMetric>('temperature');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const gradientId = useId().replace(/:/g, '');

  const chartPoints = useMemo(() => {
    const width = 680;
    const height = 190;
    const padLeft = 40;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 30;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const slice = hourly.slice(0, 24);
    const values = slice.map((item) =>
      metric === 'temperature'
        ? convertTemp(item.temperatureC, unit)
        : item.precipitationProbability
    );

    let minVal = metric === 'precipitation' ? 0 : Math.min(...values);
    let maxVal = metric === 'precipitation' ? 100 : Math.max(...values);

    if (metric === 'temperature') {
      const span = maxVal - minVal;
      const padding = Math.max(2, span * 0.22);
      minVal = Math.floor(minVal - padding);
      maxVal = Math.ceil(maxVal + padding);
    }

    const valueSpan = Math.max(1, maxVal - minVal);

    const pts: PointXY[] = slice.map((raw, index) => {
      const value = values[index];
      const x =
        slice.length > 1
          ? padLeft + (index / (slice.length - 1)) * plotW
          : padLeft + plotW / 2;
      const y = padTop + plotH - ((value - minVal) / valueSpan) * plotH;
      return { x, y, value, raw, index };
    });

    const linePath = buildSmoothPath(pts);
    const areaPath =
      pts.length > 1
        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(2)} ${(
            padTop + plotH
          ).toFixed(2)} L ${pts[0].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} Z`
        : '';

    const yTicks = [0, 0.5, 1].map((ratio) => {
      const val = minVal + (1 - ratio) * valueSpan;
      const y = padTop + ratio * plotH;
      return {
        y,
        label:
          metric === 'temperature'
            ? `${Math.round(val)}°`
            : `${Math.round(val)}%`,
      };
    });

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      plotH,
      pts,
      linePath,
      areaPath,
      yTicks,
    };
  }, [hourly, metric, unit]);

  const safeIndex = Math.min(
    Math.max(0, activeIndex),
    Math.max(0, chartPoints.pts.length - 1)
  );
  const activePt = chartPoints.pts[safeIndex];

  const strokeColor =
    metric === 'temperature' ? theme.chartTempStroke : theme.chartRainStroke;
  const fillTop =
    metric === 'temperature' ? theme.chartTempFillTop : theme.chartRainFillTop;
  const fillBottom =
    metric === 'temperature'
      ? theme.chartTempFillBottom
      : theme.chartRainFillBottom;

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (chartPoints.pts.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * chartPoints.width;

    let closestIdx = 0;
    let closestDist = Infinity;
    for (let i = 0; i < chartPoints.pts.length; i++) {
      const d = Math.abs(chartPoints.pts[i].x - relX);
      if (d < closestDist) {
        closestDist = d;
        closestIdx = i;
      }
    }
    setActiveIndex(closestIdx);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(chartPoints.pts.length - 1, prev + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    }
  }

  if (hourly.length === 0) return null;

  return (
    <section
      id="trend-chart"
      aria-label="24-hour trend chart"
      className={`rounded-2xl border p-5 sm:p-6 ${theme.surfaceBg} ${theme.borderColor}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className={`text-sm font-semibold tracking-tight ${theme.textPrimary}`}>
            24-Hour Trend
          </h2>
          {activePt && (
            <div
              className={`mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono tabular-nums ${theme.textSecondary}`}
            >
              <span className={`font-semibold ${theme.textPrimary}`}>
                {formatHourLabel(activePt.raw.timeIso, activePt.index)}
              </span>
              <span aria-hidden="true">·</span>
              <span>Temp {formatTemp(activePt.raw.temperatureC, unit, true)}</span>
              <span aria-hidden="true">·</span>
              <span>Feels {formatTemp(activePt.raw.feelsLikeC, unit)}</span>
              <span aria-hidden="true">·</span>
              <span>Rain {activePt.raw.precipitationProbability}%</span>
            </div>
          )}
        </div>

        {/* Metric toggle */}
        <div
          role="tablist"
          aria-label="Trend metric"
          className={`inline-flex items-center p-1 rounded-lg border ${theme.surfaceMuted} ${theme.borderColor}`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'temperature'}
            onClick={() => setMetric('temperature')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              metric === 'temperature'
                ? `${theme.surfaceBg} ${theme.textPrimary} shadow-xs`
                : `${theme.textMuted} hover:opacity-90`
            }`}
          >
            Temperature
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'precipitation'}
            onClick={() => setMetric('precipitation')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              metric === 'precipitation'
                ? `${theme.surfaceBg} ${theme.textPrimary} shadow-xs`
                : `${theme.textMuted} hover:opacity-90`
            }`}
          >
            Precipitation
          </button>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="Interactive 24-hour forecast chart. Use left and right arrow keys to inspect hours."
        className={`rounded-xl outline-none focus-visible:ring-2 ${theme.accentRing}`}
      >
        <svg
          viewBox={`0 0 ${chartPoints.width} ${chartPoints.height}`}
          className="w-full h-auto select-none touch-pan-y cursor-crosshair overflow-visible"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={fillTop} />
              <stop offset="100%" stopColor={fillBottom} />
            </linearGradient>
          </defs>

          {/* Horizontal Y gridlines & labels */}
          {chartPoints.yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={chartPoints.padLeft}
                y1={tick.y}
                x2={chartPoints.width - chartPoints.padRight}
                y2={tick.y}
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 4"
                className={theme.textMuted}
                opacity="0.28"
              />
              <text
                x={chartPoints.padLeft - 8}
                y={tick.y + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
                fill="currentColor"
                className={theme.textMuted}
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Area fill */}
          {chartPoints.areaPath && (
            <path d={chartPoints.areaPath} fill={`url(#${gradientId})`} />
          )}

          {/* Smooth trend line */}
          {chartPoints.linePath && (
            <path
              d={chartPoints.linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* X-axis labels every 4 hours */}
          {chartPoints.pts.map((pt, idx) => {
            if (idx % 4 !== 0 && idx !== chartPoints.pts.length - 1) return null;
            return (
              <text
                key={pt.raw.timeIso}
                x={pt.x}
                y={chartPoints.height - 6}
                textAnchor={
                  idx === 0
                    ? 'start'
                    : idx === chartPoints.pts.length - 1
                      ? 'end'
                      : 'middle'
                }
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
                fill="currentColor"
                className={theme.textMuted}
              >
                {formatHourLabel(pt.raw.timeIso, idx)}
              </text>
            );
          })}

          {/* Active crosshair & point marker */}
          {activePt && (
            <g>
              <line
                x1={activePt.x}
                y1={chartPoints.padTop}
                x2={activePt.x}
                y2={chartPoints.padTop + chartPoints.plotH}
                stroke={strokeColor}
                strokeWidth="1.25"
                strokeDasharray="3 3"
                opacity="0.6"
              />
              <circle
                cx={activePt.x}
                cy={activePt.y}
                r="7"
                fill={strokeColor}
                opacity="0.2"
              />
              <circle
                cx={activePt.x}
                cy={activePt.y}
                r="4"
                fill={strokeColor}
                stroke={theme.isDarkSurface ? '#0F172A' : '#FFFFFF'}
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>
    </section>
  );
}
