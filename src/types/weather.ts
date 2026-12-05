export type TemperatureUnit = 'C' | 'F';

export type WeatherConditionKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'extreme-heat';

export interface LocationResult {
  id: string;
  name: string;
  region?: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  postalCode?: string;
}

export interface CurrentWeather {
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  pressureHpa: number;
  uvIndex: number;
  visibilityKm: number;
  isDay: boolean;
  conditionCode: number;
  conditionLabel: string;
  conditionKind: WeatherConditionKind;
  summary: string;
  highC: number;
  lowC: number;
  sunriseIso: string;
  sunsetIso: string;
  observationTimeIso: string;
  dewPointC: number;
}

export interface HourlyForecastPoint {
  timeIso: string;
  temperatureC: number;
  feelsLikeC: number;
  precipitationProbability: number;
  precipitationMm: number;
  conditionCode: number;
  conditionKind: WeatherConditionKind;
  conditionLabel: string;
  isDay: boolean;
  windSpeedKmh: number;
}

export interface DailyForecastPoint {
  dateIso: string;
  conditionCode: number;
  conditionKind: WeatherConditionKind;
  conditionLabel: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationProbabilityMax: number;
  uvIndexMax: number;
  sunriseIso: string;
  sunsetIso: string;
  windSpeedMaxKmh: number;
}

export interface WeatherBundle {
  location: LocationResult;
  current: CurrentWeather;
  hourly: HourlyForecastPoint[];
  daily: DailyForecastPoint[];
  source: 'open-meteo' | 'openweathermap' | 'demo';
  fetchedAtIso: string;
}

export interface AtmosphereTheme {
  id: string;
  isDarkSurface: boolean;
  pageBg: string;
  surfaceBg: string;
  surfaceHover: string;
  surfaceMuted: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentHex: string;
  accentBg: string;
  accentText: string;
  accentRing: string;
  chartTempStroke: string;
  chartTempFillTop: string;
  chartTempFillBottom: string;
  chartRainStroke: string;
  chartRainFillTop: string;
  chartRainFillBottom: string;
  rangeBarTrack: string;
  rangeBarFill: string;
  heroGlow: string;
}
