import type {
  DailyForecastPoint,
  HourlyForecastPoint,
  LocationResult,
  WeatherBundle,
} from '../types/weather';
import { mapWmoCode } from '../utils/weatherUtils';

export const DEFAULT_LOCATION: LocationResult = {
  id: 'sf-us',
  name: 'San Francisco',
  region: 'California',
  country: 'United States',
  latitude: 37.7749,
  longitude: -122.4194,
  timezone: 'America/Los_Angeles',
  postalCode: '94107',
};

export const DEMO_LOCATIONS: LocationResult[] = [
  DEFAULT_LOCATION,
  {
    id: 'nyc-us',
    name: 'New York',
    region: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
    postalCode: '10001',
  },
  {
    id: 'ldn-gb',
    name: 'London',
    region: 'England',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
    postalCode: 'SW1A',
  },
  {
    id: 'tyo-jp',
    name: 'Tokyo',
    region: 'Tokyo',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
    postalCode: '100-0001',
  },
  {
    id: 'phx-us',
    name: 'Phoenix',
    region: 'Arizona',
    country: 'United States',
    latitude: 33.4484,
    longitude: -112.074,
    timezone: 'America/Phoenix',
    postalCode: '85001',
  },
  {
    id: 'blr-in',
    name: 'Bengaluru',
    region: 'Karnataka',
    country: 'India',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
    postalCode: '560001',
  },
  {
    id: 'zrh-ch',
    name: 'Zurich',
    region: 'Zurich',
    country: 'Switzerland',
    latitude: 47.3769,
    longitude: 8.5417,
    timezone: 'Europe/Zurich',
    postalCode: '8001',
  },
];

interface ProfileSeed {
  baseTempC: number;
  swingC: number;
  humidity: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  pressureHpa: number;
  uvIndex: number;
  visibilityKm: number;
  isDay: boolean;
  code: number;
  precipBase: number;
}

const CITY_PROFILES: Record<string, ProfileSeed> = {
  'sf-us': {
    baseTempC: 16.5,
    swingC: 4.5,
    humidity: 68,
    windSpeedKmh: 21,
    windDirectionDeg: 295,
    pressureHpa: 1016,
    uvIndex: 5,
    visibilityKm: 18,
    isDay: true,
    code: 2,
    precipBase: 10,
  },
  'nyc-us': {
    baseTempC: 14.0,
    swingC: 6.0,
    humidity: 54,
    windSpeedKmh: 16,
    windDirectionDeg: 240,
    pressureHpa: 1019,
    uvIndex: 4,
    visibilityKm: 20,
    isDay: true,
    code: 0,
    precipBase: 5,
  },
  'ldn-gb': {
    baseTempC: 11.2,
    swingC: 3.5,
    humidity: 82,
    windSpeedKmh: 24,
    windDirectionDeg: 225,
    pressureHpa: 1004,
    uvIndex: 2,
    visibilityKm: 9.5,
    isDay: true,
    code: 61,
    precipBase: 72,
  },
  'tyo-jp': {
    baseTempC: 13.8,
    swingC: 5.5,
    humidity: 58,
    windSpeedKmh: 12,
    windDirectionDeg: 45,
    pressureHpa: 1022,
    uvIndex: 0,
    visibilityKm: 22,
    isDay: false,
    code: 0,
    precipBase: 8,
  },
  'phx-us': {
    baseTempC: 37.8,
    swingC: 9.0,
    humidity: 18,
    windSpeedKmh: 14,
    windDirectionDeg: 180,
    pressureHpa: 1010,
    uvIndex: 10,
    visibilityKm: 24,
    isDay: true,
    code: 0,
    precipBase: 0,
  },
  'blr-in': {
    baseTempC: 25.4,
    swingC: 6.2,
    humidity: 64,
    windSpeedKmh: 15,
    windDirectionDeg: 110,
    pressureHpa: 1013,
    uvIndex: 7,
    visibilityKm: 14,
    isDay: true,
    code: 2,
    precipBase: 25,
  },
  'zrh-ch': {
    baseTempC: -1.4,
    swingC: 4.0,
    humidity: 79,
    windSpeedKmh: 11,
    windDirectionDeg: 350,
    pressureHpa: 1011,
    uvIndex: 2,
    visibilityKm: 6.5,
    isDay: true,
    code: 73,
    precipBase: 65,
  },
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function buildDemoWeatherBundle(location: LocationResult): WeatherBundle {
  const seed = CITY_PROFILES[location.id] ?? {
    baseTempC: 19 + Math.round((Math.abs(location.latitude) % 12) - 4),
    swingC: 5.5,
    humidity: 60,
    windSpeedKmh: 15,
    windDirectionDeg: 260,
    pressureHpa: 1015,
    uvIndex: 5,
    visibilityKm: 16,
    isDay: true,
    code: 1,
    precipBase: 15,
  };

  const now = new Date();
  const baseDateStr = now.toISOString().slice(0, 10);
  const startHour = seed.isDay ? 11 : 21;
  const obsIso = `${baseDateStr}T${pad2(startHour)}:00`;
  const sunriseIso = `${baseDateStr}T06:42`;
  const sunsetIso = `${baseDateStr}T17:38`;

  const hourly: HourlyForecastPoint[] = Array.from({ length: 24 }, (_, idx) => {
    const hour24 = (startHour + idx) % 24;
    const dayOffset = Math.floor((startHour + idx) / 24);
    const d = new Date(now.getTime() + dayOffset * 86400000);
    const dateStr = d.toISOString().slice(0, 10);
    const timeIso = `${dateStr}T${pad2(hour24)}:00`;

    // Diurnal wave peaks around 15:00, troughs around 05:00
    const diurnal = Math.sin(((hour24 - 9) / 24) * Math.PI * 2);
    const temp = Number((seed.baseTempC + diurnal * (seed.swingC * 0.55)).toFixed(1));
    const isHourDay = hour24 >= 7 && hour24 <= 17;
    const hourCode =
      seed.precipBase > 50 && idx % 5 === 2
        ? seed.code
        : idx % 7 === 4 && seed.code === 0
          ? 2
          : seed.code;
    const mapped = mapWmoCode(hourCode, temp);
    const rainChance = Math.min(
      95,
      Math.max(0, Math.round(seed.precipBase + Math.sin(idx * 0.6) * 14))
    );

    return {
      timeIso,
      temperatureC: temp,
      feelsLikeC: Number((temp - (seed.windSpeedKmh > 18 ? 1.4 : 0.4)).toFixed(1)),
      precipitationProbability: rainChance,
      precipitationMm: rainChance > 45 ? Number(((rainChance / 100) * 1.8).toFixed(1)) : 0,
      conditionCode: hourCode,
      conditionKind: mapped.kind,
      conditionLabel: mapped.label,
      isDay: isHourDay,
      windSpeedKmh: Math.max(4, Math.round(seed.windSpeedKmh + Math.cos(idx * 0.5) * 4)),
    };
  });

  const daily: DailyForecastPoint[] = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now.getTime() + idx * 86400000);
    const dateIso = d.toISOString().slice(0, 10);
    const drift = Math.sin(idx * 0.85) * 2.4;
    const maxC = Number((seed.baseTempC + seed.swingC * 0.6 + drift).toFixed(1));
    const minC = Number((seed.baseTempC - seed.swingC * 0.75 + drift * 0.6).toFixed(1));
    const dayCode = idx === 2 && seed.code <= 2 ? 3 : idx === 4 && seed.precipBase > 20 ? 61 : seed.code;
    const mapped = mapWmoCode(dayCode, maxC);

    return {
      dateIso,
      conditionCode: dayCode,
      conditionKind: mapped.kind,
      conditionLabel: mapped.label,
      tempMaxC: maxC,
      tempMinC: minC,
      precipitationProbabilityMax: Math.min(
        90,
        Math.max(0, Math.round(seed.precipBase + (idx % 3) * 12))
      ),
      uvIndexMax: Math.max(1, Math.min(11, seed.uvIndex + (idx % 2 === 0 ? 1 : 0))),
      sunriseIso: `${dateIso}T06:${pad2(40 + idx)}`,
      sunsetIso: `${dateIso}T17:${pad2(38 - idx)}`,
      windSpeedMaxKmh: seed.windSpeedKmh + (idx % 4) * 2,
    };
  });

  const currentMapped = mapWmoCode(seed.code, seed.baseTempC);

  return {
    location,
    current: {
      temperatureC: seed.baseTempC,
      feelsLikeC: Number((seed.baseTempC - (seed.windSpeedKmh > 18 ? 1.3 : 0.2)).toFixed(1)),
      humidity: seed.humidity,
      windSpeedKmh: seed.windSpeedKmh,
      windDirectionDeg: seed.windDirectionDeg,
      pressureHpa: seed.pressureHpa,
      uvIndex: seed.uvIndex,
      visibilityKm: seed.visibilityKm,
      isDay: seed.isDay,
      conditionCode: seed.code,
      conditionLabel: currentMapped.label,
      conditionKind: currentMapped.kind,
      summary: currentMapped.summary,
      highC: daily[0].tempMaxC,
      lowC: daily[0].tempMinC,
      sunriseIso,
      sunsetIso,
      observationTimeIso: obsIso,
      dewPointC: Number((seed.baseTempC - (100 - seed.humidity) / 5).toFixed(1)),
    },
    hourly,
    daily,
    source: 'demo',
    fetchedAtIso: now.toISOString(),
  };
}
