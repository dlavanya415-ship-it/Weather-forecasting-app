import type {
  AtmosphereTheme,
  TemperatureUnit,
  WeatherConditionKind,
} from '../types/weather';

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return (tempC * 9) / 5 + 32;
  }
  return tempC;
}

export function formatTemp(
  tempC: number,
  unit: TemperatureUnit,
  includeUnit = false
): string {
  const value = Math.round(convertTemp(tempC, unit));
  return includeUnit ? `${value}°${unit}` : `${value}°`;
}

export function formatWindSpeed(kmh: number, unit: TemperatureUnit): {
  value: string;
  unitLabel: string;
} {
  if (unit === 'F') {
    return {
      value: Math.round(kmh * 0.621371).toString(),
      unitLabel: 'mph',
    };
  }
  return {
    value: Math.round(kmh).toString(),
    unitLabel: 'km/h',
  };
}

export function formatVisibility(km: number, unit: TemperatureUnit): {
  value: string;
  unitLabel: string;
} {
  if (unit === 'F') {
    const miles = km * 0.621371;
    return {
      value: miles >= 10 ? Math.round(miles).toString() : miles.toFixed(1),
      unitLabel: 'mi',
    };
  }
  return {
    value: km >= 10 ? Math.round(km).toString() : km.toFixed(1),
    unitLabel: 'km',
  };
}

export function degToCompass(deg: number): string {
  const dirs = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];
  const normalized = ((deg % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return dirs[index];
}

export function getUvDescription(uv: number): {
  label: string;
  advice: string;
} {
  if (uv < 3) return { label: 'Low', advice: 'Minimal sun protection needed' };
  if (uv < 6) return { label: 'Moderate', advice: 'Sunscreen advised midday' };
  if (uv < 8) return { label: 'High', advice: 'Seek shade during peak hours' };
  if (uv < 11) return { label: 'Very High', advice: 'Extra sun protection essential' };
  return { label: 'Extreme', advice: 'Avoid direct midday exposure' };
}

export function getHumidityDescription(humidity: number): string {
  if (humidity < 30) return 'Dry air';
  if (humidity <= 60) return 'Comfortable';
  if (humidity <= 75) return 'Slightly humid';
  return 'High moisture';
}

export function getPressureDescription(hpa: number): string {
  if (hpa < 1005) return 'Low pressure system';
  if (hpa <= 1020) return 'Steady barometric range';
  return 'High pressure ridge';
}

export function getVisibilityDescription(km: number): string {
  if (km >= 16) return 'Crystal clear horizon';
  if (km >= 8) return 'Good visibility';
  if (km >= 3) return 'Light haze';
  return 'Reduced visibility';
}

export function mapWmoCode(
  code: number,
  tempC?: number
): {
  kind: WeatherConditionKind;
  label: string;
  summary: string;
} {
  const isExtremeHeat = typeof tempC === 'number' && tempC >= 36 && code <= 2;

  if (isExtremeHeat) {
    return {
      kind: 'extreme-heat',
      label: 'Extreme Heat',
      summary: 'Intense thermal conditions with abundant sun.',
    };
  }

  if (code === 0) {
    return {
      kind: 'clear',
      label: 'Clear Sky',
      summary: 'Unobstructed skies with crisp atmospheric clarity.',
    };
  }
  if (code === 1) {
    return {
      kind: 'clear',
      label: 'Mainly Clear',
      summary: 'Mostly open skies with light high-altitude wisps.',
    };
  }
  if (code === 2) {
    return {
      kind: 'partly-cloudy',
      label: 'Partly Cloudy',
      summary: 'Scattered clouds drifting across steady sunshine.',
    };
  }
  if (code === 3) {
    return {
      kind: 'cloudy',
      label: 'Overcast',
      summary: 'Continuous cloud deck muting direct sunlight.',
    };
  }
  if (code === 45 || code === 48) {
    return {
      kind: 'fog',
      label: code === 48 ? 'Rime Fog' : 'Foggy',
      summary: 'Low-lying mist reducing surface visibility.',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      kind: 'drizzle',
      label: 'Light Drizzle',
      summary: 'Fine misting precipitation from low cloud cover.',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    const heavy = code === 65 || code === 82;
    return {
      kind: 'rain',
      label: heavy ? 'Heavy Rain' : 'Rain Showers',
      summary: heavy
        ? 'Steady, soaking rainfall with gusty surface winds.'
        : 'Passing bands of rain throughout the period.',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      kind: 'snow',
      label: 'Snowfall',
      summary: 'Cold air mass bringing light to steady snow.',
    };
  }
  if (code >= 95 && code <= 99) {
    return {
      kind: 'storm',
      label: 'Thunderstorm',
      summary: 'Convective storm cells with lightning and downpours.',
    };
  }

  return {
    kind: 'partly-cloudy',
    label: 'Variable Clouds',
    summary: 'Changing sky cover across the forecast window.',
  };
}

export function formatHourLabel(timeIso: string, index: number): string {
  if (index === 0) return 'Now';
  const match = timeIso.match(/T(\d{2}):(\d{2})/);
  if (match) {
    return `${match[1]}:${match[2]}`;
  }
  const date = new Date(timeIso);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatClockTime(timeIso: string): string {
  const match = timeIso.match(/T(\d{2}):(\d{2})/);
  if (match) {
    return `${match[1]}:${match[2]}`;
  }
  const date = new Date(timeIso);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatDayName(dateIso: string, index: number): {
  day: string;
  dateShort: string;
} {
  const [year, month, day] = dateIso.split('-').map(Number);
  const date = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
  const dateShort = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  if (index === 0) {
    return { day: 'Today', dateShort };
  }
  if (index === 1) {
    return { day: 'Tomorrow', dateShort };
  }
  const weekday = date.toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });
  return { day: weekday, dateShort };
}

export function formatDestinationDateTime(timezone?: string): string {
  try {
    const now = new Date();
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone || undefined,
    }).format(now);
  } catch {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }
}

export function getSolarProgress(
  observationTimeIso: string,
  sunriseIso: string,
  sunsetIso: string
): { progress: number; isDaytimeWindow: boolean; daylightLabel: string } {
  const toMinutes = (iso: string) => {
    const match = iso.match(/T(\d{2}):(\d{2})/);
    if (!match) return 0;
    return Number(match[1]) * 60 + Number(match[2]);
  };

  const nowMin = toMinutes(observationTimeIso);
  const riseMin = toMinutes(sunriseIso);
  const setMin = toMinutes(sunsetIso);

  const totalDaylight = Math.max(1, setMin - riseMin);
  const hrs = Math.floor(totalDaylight / 60);
  const mins = totalDaylight % 60;
  const daylightLabel = `${hrs}h ${mins}m daylight`;

  if (nowMin <= riseMin) {
    return { progress: 0, isDaytimeWindow: false, daylightLabel };
  }
  if (nowMin >= setMin) {
    return { progress: 1, isDaytimeWindow: false, daylightLabel };
  }

  return {
    progress: (nowMin - riseMin) / totalDaylight,
    isDaytimeWindow: true,
    daylightLabel,
  };
}

export function getAtmosphereTheme(
  kind: WeatherConditionKind,
  isDay: boolean
): AtmosphereTheme {
  // Night conditions: deep obsidian/indigo atmospheric canvas with high-contrast legible light type
  if (!isDay) {
    if (kind === 'rain' || kind === 'storm' || kind === 'drizzle') {
      return {
        id: 'night-rain',
        isDarkSurface: true,
        pageBg: 'bg-gradient-to-b from-[#090F1C] via-[#0F172A] to-[#0B1220]',
        surfaceBg: 'bg-[#131D31]/90',
        surfaceHover: 'hover:bg-[#19263F]',
        surfaceMuted: 'bg-[#19263E]/80',
        borderColor: 'border-slate-700/70',
        textPrimary: 'text-slate-50',
        textSecondary: 'text-slate-300',
        textMuted: 'text-slate-400',
        accentHex: '#38BDF8',
        accentBg: 'bg-sky-500',
        accentText: 'text-sky-300',
        accentRing: 'focus-visible:ring-sky-400',
        chartTempStroke: '#7DD3FC',
        chartTempFillTop: 'rgba(125, 211, 252, 0.28)',
        chartTempFillBottom: 'rgba(125, 211, 252, 0.0)',
        chartRainStroke: '#38BDF8',
        chartRainFillTop: 'rgba(56, 189, 248, 0.32)',
        chartRainFillBottom: 'rgba(56, 189, 248, 0.0)',
        rangeBarTrack: 'bg-slate-800',
        rangeBarFill: 'from-sky-400 to-cyan-300',
        heroGlow: 'from-sky-500/12 via-transparent to-transparent',
      };
    }

    return {
      id: 'night-clear',
      isDarkSurface: true,
      pageBg: 'bg-gradient-to-b from-[#080C18] via-[#0F1629] to-[#0B1120]',
      surfaceBg: 'bg-[#141C31]/90',
      surfaceHover: 'hover:bg-[#1B2642]',
      surfaceMuted: 'bg-[#1A243D]/80',
      borderColor: 'border-slate-700/70',
      textPrimary: 'text-slate-50',
      textSecondary: 'text-slate-300',
      textMuted: 'text-slate-400',
      accentHex: '#60A5FA',
      accentBg: 'bg-blue-500',
      accentText: 'text-blue-300',
      accentRing: 'focus-visible:ring-blue-400',
      chartTempStroke: '#93C5FD',
      chartTempFillTop: 'rgba(147, 197, 253, 0.28)',
      chartTempFillBottom: 'rgba(147, 197, 253, 0.0)',
      chartRainStroke: '#38BDF8',
      chartRainFillTop: 'rgba(56, 189, 248, 0.28)',
      chartRainFillBottom: 'rgba(56, 189, 248, 0.0)',
      rangeBarTrack: 'bg-slate-800',
      rangeBarFill: 'from-indigo-400 to-sky-300',
      heroGlow: 'from-indigo-500/12 via-transparent to-transparent',
    };
  }

  // Extreme heat day: crisp daylight canvas with warm amber/terracotta accent discipline
  if (kind === 'extreme-heat') {
    return {
      id: 'day-heat',
      isDarkSurface: false,
      pageBg: 'bg-gradient-to-b from-[#FFF9F2] via-[#FDF6EE] to-[#F8EFE6]',
      surfaceBg: 'bg-white/95',
      surfaceHover: 'hover:bg-orange-50/70',
      surfaceMuted: 'bg-orange-50/70',
      borderColor: 'border-orange-200/80',
      textPrimary: 'text-stone-900',
      textSecondary: 'text-stone-700',
      textMuted: 'text-stone-500',
      accentHex: '#C2410C',
      accentBg: 'bg-orange-700',
      accentText: 'text-orange-700',
      accentRing: 'focus-visible:ring-orange-600',
      chartTempStroke: '#C2410C',
      chartTempFillTop: 'rgba(234, 88, 12, 0.20)',
      chartTempFillBottom: 'rgba(234, 88, 12, 0.0)',
      chartRainStroke: '#0284C7',
      chartRainFillTop: 'rgba(2, 132, 199, 0.22)',
      chartRainFillBottom: 'rgba(2, 132, 199, 0.0)',
      rangeBarTrack: 'bg-orange-100',
      rangeBarFill: 'from-amber-500 to-orange-600',
      heroGlow: 'from-amber-400/15 via-transparent to-transparent',
    };
  }

  // Rain, drizzle, or storm day: cool slate meteorological tone
  if (kind === 'rain' || kind === 'drizzle' || kind === 'storm') {
    return {
      id: 'day-rain',
      isDarkSurface: false,
      pageBg: 'bg-gradient-to-b from-[#EDF2F7] via-[#F1F5F9] to-[#E6EDF5]',
      surfaceBg: 'bg-white/92',
      surfaceHover: 'hover:bg-slate-50',
      surfaceMuted: 'bg-slate-100/80',
      borderColor: 'border-slate-300/80',
      textPrimary: 'text-slate-900',
      textSecondary: 'text-slate-700',
      textMuted: 'text-slate-500',
      accentHex: '#0369A1',
      accentBg: 'bg-sky-700',
      accentText: 'text-sky-700',
      accentRing: 'focus-visible:ring-sky-600',
      chartTempStroke: '#0F172A',
      chartTempFillTop: 'rgba(15, 23, 42, 0.12)',
      chartTempFillBottom: 'rgba(15, 23, 42, 0.0)',
      chartRainStroke: '#0284C7',
      chartRainFillTop: 'rgba(2, 132, 199, 0.24)',
      chartRainFillBottom: 'rgba(2, 132, 199, 0.0)',
      rangeBarTrack: 'bg-slate-200',
      rangeBarFill: 'from-sky-500 to-blue-600',
      heroGlow: 'from-sky-500/10 via-transparent to-transparent',
    };
  }

  // Overcast, cloudy, fog, or snow day: crisp cool mineral gray
  if (kind === 'cloudy' || kind === 'fog' || kind === 'snow') {
    return {
      id: 'day-cloudy',
      isDarkSurface: false,
      pageBg: 'bg-gradient-to-b from-[#F4F6F9] via-[#F8FAFC] to-[#EEF2F6]',
      surfaceBg: 'bg-white/95',
      surfaceHover: 'hover:bg-slate-50',
      surfaceMuted: 'bg-slate-100/80',
      borderColor: 'border-slate-200',
      textPrimary: 'text-slate-900',
      textSecondary: 'text-slate-700',
      textMuted: 'text-slate-500',
      accentHex: '#2563EB',
      accentBg: 'bg-blue-600',
      accentText: 'text-blue-700',
      accentRing: 'focus-visible:ring-blue-600',
      chartTempStroke: '#1E293B',
      chartTempFillTop: 'rgba(30, 41, 59, 0.12)',
      chartTempFillBottom: 'rgba(30, 41, 59, 0.0)',
      chartRainStroke: '#0284C7',
      chartRainFillTop: 'rgba(2, 132, 199, 0.22)',
      chartRainFillBottom: 'rgba(2, 132, 199, 0.0)',
      rangeBarTrack: 'bg-slate-200',
      rangeBarFill: 'from-slate-500 to-blue-600',
      heroGlow: 'from-slate-400/12 via-transparent to-transparent',
    };
  }

  // Clear / Partly Cloudy Daylight: clean bright sky canvas
  return {
    id: 'day-clear',
    isDarkSurface: false,
    pageBg: 'bg-gradient-to-b from-[#F2F7FC] via-[#F7FAFD] to-[#EEF4FA]',
    surfaceBg: 'bg-white/95',
    surfaceHover: 'hover:bg-sky-50/60',
    surfaceMuted: 'bg-slate-100/75',
    borderColor: 'border-slate-200/90',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-700',
    textMuted: 'text-slate-500',
    accentHex: '#0284C7',
    accentBg: 'bg-sky-600',
    accentText: 'text-sky-700',
    accentRing: 'focus-visible:ring-sky-600',
    chartTempStroke: '#0284C7',
    chartTempFillTop: 'rgba(2, 132, 199, 0.18)',
    chartTempFillBottom: 'rgba(2, 132, 199, 0.0)',
    chartRainStroke: '#2563EB',
    chartRainFillTop: 'rgba(37, 99, 235, 0.22)',
    chartRainFillBottom: 'rgba(37, 99, 235, 0.0)',
    rangeBarTrack: 'bg-slate-200',
    rangeBarFill: 'from-sky-500 to-amber-500',
    heroGlow: 'from-sky-400/12 via-transparent to-transparent',
  };
}
