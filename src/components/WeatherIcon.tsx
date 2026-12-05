import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Flame,
  Moon,
  Sun,
} from 'lucide-react';
import type { WeatherConditionKind } from '../types/weather';

interface WeatherIconProps {
  kind: WeatherConditionKind;
  isDay?: boolean;
  size?: number;
  className?: string;
}

export function WeatherIcon({
  kind,
  isDay = true,
  size = 24,
  className = '',
}: WeatherIconProps) {
  const strokeWidth = size >= 40 ? 1.65 : 1.9;

  switch (kind) {
    case 'extreme-heat':
      return isDay ? (
        <Flame
          size={size}
          strokeWidth={strokeWidth}
          className={`text-orange-500 ${className}`}
          aria-hidden="true"
        />
      ) : (
        <Moon
          size={size}
          strokeWidth={strokeWidth}
          className={`text-amber-300 ${className}`}
          aria-hidden="true"
        />
      );
    case 'clear':
      return isDay ? (
        <Sun
          size={size}
          strokeWidth={strokeWidth}
          className={`text-amber-500 ${className}`}
          aria-hidden="true"
        />
      ) : (
        <Moon
          size={size}
          strokeWidth={strokeWidth}
          className={`text-sky-300 ${className}`}
          aria-hidden="true"
        />
      );
    case 'partly-cloudy':
      return isDay ? (
        <CloudSun
          size={size}
          strokeWidth={strokeWidth}
          className={`text-amber-500 ${className}`}
          aria-hidden="true"
        />
      ) : (
        <CloudMoon
          size={size}
          strokeWidth={strokeWidth}
          className={`text-sky-300 ${className}`}
          aria-hidden="true"
        />
      );
    case 'cloudy':
      return (
        <Cloud
          size={size}
          strokeWidth={strokeWidth}
          className={`text-slate-400 ${className}`}
          aria-hidden="true"
        />
      );
    case 'fog':
      return (
        <CloudFog
          size={size}
          strokeWidth={strokeWidth}
          className={`text-slate-400 ${className}`}
          aria-hidden="true"
        />
      );
    case 'drizzle':
      return (
        <CloudDrizzle
          size={size}
          strokeWidth={strokeWidth}
          className={`text-sky-500 ${className}`}
          aria-hidden="true"
        />
      );
    case 'rain':
      return (
        <CloudRain
          size={size}
          strokeWidth={strokeWidth}
          className={`text-sky-500 ${className}`}
          aria-hidden="true"
        />
      );
    case 'snow':
      return (
        <CloudSnow
          size={size}
          strokeWidth={strokeWidth}
          className={`text-cyan-400 ${className}`}
          aria-hidden="true"
        />
      );
    case 'storm':
      return (
        <CloudLightning
          size={size}
          strokeWidth={strokeWidth}
          className={`text-indigo-400 ${className}`}
          aria-hidden="true"
        />
      );
    default:
      return (
        <Cloud
          size={size}
          strokeWidth={strokeWidth}
          className={`text-slate-400 ${className}`}
          aria-hidden="true"
        />
      );
  }
}
