import { buildDemoWeatherBundle, DEMO_LOCATIONS } from '../data/demoWeather';
import type {
  DailyForecastPoint,
  HourlyForecastPoint,
  LocationResult,
  WeatherBundle,
} from '../types/weather';
import { mapWmoCode } from '../utils/weatherUtils';

const OPENWEATHER_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim() || '';

interface OpenMeteoGeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  timezone?: string;
  postcodes?: string[];
}

export async function searchLocations(query: string): Promise<LocationResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const qLower = trimmed.toLowerCase();

  // Check if query matches any demo postal code or city directly if network is slow
  const localMatches = DEMO_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(qLower) ||
      (loc.postalCode && loc.postalCode.toLowerCase().startsWith(qLower))
  );

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=7&language=en&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);

    const data: { results?: OpenMeteoGeoResult[] } = await res.json();
    if (data.results && data.results.length > 0) {
      return data.results.map((item) => ({
        id: `om-${item.id}`,
        name: item.name,
        region: item.admin1,
        country: item.country,
        latitude: item.latitude,
        longitude: item.longitude,
        timezone: item.timezone,
        postalCode: item.postcodes?.[0],
      }));
    }

    // If Open-Meteo didn't match (e.g., numeric postal / pin code), try Nominatim postal lookup
    const isPostalLike = /^[0-9a-zA-Z\-\s]{3,10}$/.test(trimmed) && /\d/.test(trimmed);
    if (isPostalLike) {
      const nomUrl = `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(
        trimmed
      )}&format=json&addressdetails=1&limit=5`;
      const nomRes = await fetch(nomUrl, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(6000),
      });
      if (nomRes.ok) {
        const nomData: Array<{
          place_id: number;
          lat: string;
          lon: string;
          display_name: string;
          address?: {
            city?: string;
            town?: string;
            village?: string;
            county?: string;
            state?: string;
            country?: string;
            postcode?: string;
          };
        }> = await nomRes.json();

        if (nomData.length > 0) {
          return nomData.map((item) => {
            const addr = item.address || {};
            const name =
              addr.city ||
              addr.town ||
              addr.village ||
              addr.county ||
              item.display_name.split(',')[0];
            return {
              id: `nom-${item.place_id}`,
              name,
              region: addr.state,
              country: addr.country || '',
              latitude: parseFloat(item.lat),
              longitude: parseFloat(item.lon),
              postalCode: addr.postcode || trimmed,
            };
          });
        }
      }
    }

    return localMatches;
  } catch {
    return localMatches;
  }
}

export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<LocationResult> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data: {
        city?: string;
        locality?: string;
        principalSubdivision?: string;
        countryName?: string;
        postcode?: string;
      } = await res.json();
      const cityName = data.city || data.locality || data.principalSubdivision;
      if (cityName) {
        return {
          id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
          name: cityName,
          region: data.principalSubdivision,
          country: data.countryName || '',
          latitude,
          longitude,
          postalCode: data.postcode,
        };
      }
    }
  } catch {
    // Fall back to coordinate label
  }

  return {
    id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Current Location',
    region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    country: 'Coordinates',
    latitude,
    longitude,
  };
}

function mapOpenWeatherIdToWmo(owId: number): number {
  if (owId >= 200 && owId < 300) return 95;
  if (owId >= 300 && owId < 400) return 53;
  if (owId >= 500 && owId < 505) return 61;
  if (owId >= 505 && owId < 600) return 65;
  if (owId >= 600 && owId < 700) return 73;
  if (owId >= 700 && owId < 800) return 45;
  if (owId === 800) return 0;
  if (owId === 801 || owId === 802) return 2;
  return 3;
}

async function fetchFromOpenWeatherMap(
  location: LocationResult
): Promise<WeatherBundle> {
  const [curRes, fcRes] = await Promise.all([
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&units=metric&appid=${OPENWEATHER_KEY}`,
      { signal: AbortSignal.timeout(7000) }
    ),
    fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${location.latitude}&lon=${location.longitude}&units=metric&appid=${OPENWEATHER_KEY}`,
      { signal: AbortSignal.timeout(7000) }
    ),
  ]);

  if (!curRes.ok || !fcRes.ok) {
    throw new Error('OpenWeatherMap request failed');
  }

  const cur = await curRes.json();
  const fc = await fcRes.json();

  const tzOffsetSec = cur.timezone ?? 0;
  const toLocalIso = (unixSec: number) =>
    new Date((unixSec + tzOffsetSec) * 1000).toISOString().slice(0, 16);

  const curTemp = cur.main.temp;
  const curCode = mapOpenWeatherIdToWmo(cur.weather?.[0]?.id ?? 800);
  const mappedCur = mapWmoCode(curCode, curTemp);
  const isDay =
    cur.dt >= (cur.sys?.sunrise ?? 0) && cur.dt <= (cur.sys?.sunset ?? Infinity);

  const hourly: HourlyForecastPoint[] = (fc.list || []).slice(0, 8).map(
    (entry: {
      dt: number;
      main: { temp: number; feels_like: number };
      pop?: number;
      rain?: { '3h'?: number };
      weather?: Array<{ id: number }>;
      wind?: { speed?: number };
      sys?: { pod?: string };
    }) => {
      const code = mapOpenWeatherIdToWmo(entry.weather?.[0]?.id ?? 800);
      const mapped = mapWmoCode(code, entry.main.temp);
      return {
        timeIso: toLocalIso(entry.dt),
        temperatureC: entry.main.temp,
        feelsLikeC: entry.main.feels_like,
        precipitationProbability: Math.round((entry.pop ?? 0) * 100),
        precipitationMm: entry.rain?.['3h'] ?? 0,
        conditionCode: code,
        conditionKind: mapped.kind,
        conditionLabel: mapped.label,
        isDay: entry.sys?.pod !== 'n',
        windSpeedKmh: (entry.wind?.speed ?? 0) * 3.6,
      };
    }
  );

  // Group 3h list by date for daily summary
  const dayBuckets = new Map<
    string,
    Array<{ temp: number; pop: number; code: number; wind: number }>
  >();
  for (const entry of fc.list || []) {
    const dateKey = toLocalIso(entry.dt).slice(0, 10);
    const list = dayBuckets.get(dateKey) || [];
    list.push({
      temp: entry.main.temp,
      pop: Math.round((entry.pop ?? 0) * 100),
      code: mapOpenWeatherIdToWmo(entry.weather?.[0]?.id ?? 800),
      wind: (entry.wind?.speed ?? 0) * 3.6,
    });
    dayBuckets.set(dateKey, list);
  }

  const daily: DailyForecastPoint[] = Array.from(dayBuckets.entries())
    .slice(0, 7)
    .map(([dateIso, items]) => {
      const maxT = Math.max(...items.map((i) => i.temp));
      const minT = Math.min(...items.map((i) => i.temp));
      const maxPop = Math.max(...items.map((i) => i.pop));
      const midCode = items[Math.floor(items.length / 2)]?.code ?? 2;
      const mapped = mapWmoCode(midCode, maxT);
      return {
        dateIso,
        conditionCode: midCode,
        conditionKind: mapped.kind,
        conditionLabel: mapped.label,
        tempMaxC: maxT,
        tempMinC: minT,
        precipitationProbabilityMax: maxPop,
        uvIndexMax: isDay ? 5 : 2,
        sunriseIso: toLocalIso(cur.sys.sunrise),
        sunsetIso: toLocalIso(cur.sys.sunset),
        windSpeedMaxKmh: Math.max(...items.map((i) => i.wind)),
      };
    });

  return {
    location,
    current: {
      temperatureC: curTemp,
      feelsLikeC: cur.main.feels_like,
      humidity: cur.main.humidity,
      windSpeedKmh: (cur.wind?.speed ?? 0) * 3.6,
      windDirectionDeg: cur.wind?.deg ?? 0,
      pressureHpa: cur.main.pressure,
      uvIndex: isDay ? 5 : 0,
      visibilityKm: (cur.visibility ?? 10000) / 1000,
      isDay,
      conditionCode: curCode,
      conditionLabel: mappedCur.label,
      conditionKind: mappedCur.kind,
      summary: mappedCur.summary,
      highC: daily[0]?.tempMaxC ?? cur.main.temp_max,
      lowC: daily[0]?.tempMinC ?? cur.main.temp_min,
      sunriseIso: toLocalIso(cur.sys.sunrise),
      sunsetIso: toLocalIso(cur.sys.sunset),
      observationTimeIso: toLocalIso(cur.dt),
      dewPointC: curTemp - (100 - cur.main.humidity) / 5,
    },
    hourly,
    daily,
    source: 'openweathermap',
    fetchedAtIso: new Date().toISOString(),
  };
}

async function fetchFromOpenMeteo(location: LocationResult): Promise<WeatherBundle> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'weather_code',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'visibility',
      'uv_index',
      'dew_point_2m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });

  if (!res.ok) {
    throw new Error(`Weather service returned ${res.status}`);
  }

  const data = await res.json();
  if (!data.current || !data.hourly || !data.daily) {
    throw new Error('Incomplete forecast payload received');
  }

  const obsTimeIso: string = data.current.time;
  const obsHourPrefix = obsTimeIso.slice(0, 13);
  const hourlyTimes: string[] = data.hourly.time;
  let startIndex = hourlyTimes.findIndex((t) => t.startsWith(obsHourPrefix));
  if (startIndex < 0) startIndex = 0;

  const hourly: HourlyForecastPoint[] = [];
  for (let i = startIndex; i < Math.min(startIndex + 24, hourlyTimes.length); i++) {
    const temp = data.hourly.temperature_2m[i] ?? data.current.temperature_2m;
    const code = data.hourly.weather_code[i] ?? data.current.weather_code;
    const mapped = mapWmoCode(code, temp);
    hourly.push({
      timeIso: hourlyTimes[i],
      temperatureC: temp,
      feelsLikeC: data.hourly.apparent_temperature?.[i] ?? temp,
      precipitationProbability: data.hourly.precipitation_probability?.[i] ?? 0,
      precipitationMm: data.hourly.precipitation?.[i] ?? 0,
      conditionCode: code,
      conditionKind: mapped.kind,
      conditionLabel: mapped.label,
      isDay: (data.hourly.is_day?.[i] ?? 1) === 1,
      windSpeedKmh: data.hourly.wind_speed_10m?.[i] ?? 0,
    });
  }

  const dailyTimes: string[] = data.daily.time;
  const daily: DailyForecastPoint[] = dailyTimes.map((dateIso, i) => {
    const maxT = data.daily.temperature_2m_max[i];
    const minT = data.daily.temperature_2m_min[i];
    const code = data.daily.weather_code[i];
    const mapped = mapWmoCode(code, maxT);
    return {
      dateIso,
      conditionCode: code,
      conditionKind: mapped.kind,
      conditionLabel: mapped.label,
      tempMaxC: maxT,
      tempMinC: minT,
      precipitationProbabilityMax: data.daily.precipitation_probability_max?.[i] ?? 0,
      uvIndexMax: data.daily.uv_index_max?.[i] ?? 0,
      sunriseIso: data.daily.sunrise?.[i] ?? `${dateIso}T06:30`,
      sunsetIso: data.daily.sunset?.[i] ?? `${dateIso}T18:00`,
      windSpeedMaxKmh: data.daily.wind_speed_10m_max?.[i] ?? 0,
    };
  });

  const curTemp = data.current.temperature_2m;
  const curCode = data.current.weather_code;
  const curMapped = mapWmoCode(curCode, curTemp);
  const currentVisibilityMeters = data.hourly.visibility?.[startIndex] ?? 16000;
  const currentUv = data.hourly.uv_index?.[startIndex] ?? 0;
  const currentDewPoint = data.hourly.dew_point_2m?.[startIndex] ?? curTemp - 4;

  return {
    location: {
      ...location,
      timezone: data.timezone || location.timezone,
    },
    current: {
      temperatureC: curTemp,
      feelsLikeC: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      windSpeedKmh: data.current.wind_speed_10m,
      windDirectionDeg: data.current.wind_direction_10m,
      pressureHpa: Math.round(data.current.surface_pressure),
      uvIndex: Number(currentUv.toFixed(1)),
      visibilityKm: Number((currentVisibilityMeters / 1000).toFixed(1)),
      isDay: data.current.is_day === 1,
      conditionCode: curCode,
      conditionLabel: curMapped.label,
      conditionKind: curMapped.kind,
      summary: curMapped.summary,
      highC: daily[0]?.tempMaxC ?? curTemp,
      lowC: daily[0]?.tempMinC ?? curTemp,
      sunriseIso: daily[0]?.sunriseIso ?? `${obsTimeIso.slice(0, 10)}T06:30`,
      sunsetIso: daily[0]?.sunsetIso ?? `${obsTimeIso.slice(0, 10)}T18:00`,
      observationTimeIso: obsTimeIso,
      dewPointC: Number(currentDewPoint.toFixed(1)),
    },
    hourly,
    daily,
    source: 'open-meteo',
    fetchedAtIso: new Date().toISOString(),
  };
}

export async function fetchWeather(
  location: LocationResult,
  options?: { forceDemo?: boolean }
): Promise<WeatherBundle> {
  if (options?.forceDemo) {
    return buildDemoWeatherBundle(location);
  }

  if (OPENWEATHER_KEY) {
    try {
      return await fetchFromOpenWeatherMap(location);
    } catch {
      // Fall through to Open-Meteo
    }
  }

  try {
    return await fetchFromOpenMeteo(location);
  } catch {
    // Seamless demo fallback if offline or API unavailable
    return buildDemoWeatherBundle(location);
  }
}
