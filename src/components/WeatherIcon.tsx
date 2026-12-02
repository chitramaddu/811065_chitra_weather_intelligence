import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react';
import { getWeatherMeta } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  className?: string;
}

export function WeatherIcon({ code, className = 'w-6 h-6' }: WeatherIconProps) {
  const { icon } = getWeatherMeta(code);

  switch (icon) {
    case 'clear':
      return <Sun className={`${className} text-amber-500`} aria-hidden="true" />;
    case 'partly-cloudy':
      return <CloudSun className={`${className} text-amber-500`} aria-hidden="true" />;
    case 'overcast':
      return <Cloud className={`${className} text-slate-500`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-600`} aria-hidden="true" />;
    case 'heavy-rain':
      return <CloudRainWind className={`${className} text-blue-700`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-600`} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-indigo-600`} aria-hidden="true" />;
  }
}
