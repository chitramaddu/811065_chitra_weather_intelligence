import type { DailyForecastItem, DailyForecastRaw, TemperatureUnit } from '../types/weather';

export type WeatherIconKind =
  | 'clear'
  | 'partly-cloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy-rain'
  | 'snow'
  | 'thunderstorm';

export interface WeatherConditionMeta {
  label: string;
  detail: string;
  icon: WeatherIconKind;
}

const WMO_MAP: Record<number, WeatherConditionMeta> = {
  0: { label: 'Clear Sky', detail: 'Unobstructed sunshine and clear visibility', icon: 'clear' },
  1: { label: 'Mainly Clear', detail: 'Predominantly sunny with minimal cloud cover', icon: 'clear' },
  2: { label: 'Partly Cloudy', detail: 'Scattered cloud patches across clear skies', icon: 'partly-cloudy' },
  3: { label: 'Overcast', detail: 'Continuous cloud cover overhead', icon: 'overcast' },
  45: { label: 'Fog', detail: 'Reduced surface visibility from fog', icon: 'fog' },
  48: { label: 'Depositing Rime Fog', detail: 'Freezing mist and dense fog conditions', icon: 'fog' },
  51: { label: 'Light Drizzle', detail: 'Fine, light misting precipitation', icon: 'drizzle' },
  53: { label: 'Moderate Drizzle', detail: 'Steady light drizzle', icon: 'drizzle' },
  55: { label: 'Dense Drizzle', detail: 'Persistent thick drizzle', icon: 'drizzle' },
  56: { label: 'Light Freezing Drizzle', detail: 'Light drizzle freezing on contact', icon: 'drizzle' },
  57: { label: 'Dense Freezing Drizzle', detail: 'Heavy freezing drizzle; slick surfaces likely', icon: 'drizzle' },
  61: { label: 'Slight Rain', detail: 'Light intermittent rainfall', icon: 'rain' },
  63: { label: 'Moderate Rain', detail: 'Steady rainfall across the area', icon: 'rain' },
  65: { label: 'Heavy Rain', detail: 'High-intensity downpour with wet runoff', icon: 'heavy-rain' },
  66: { label: 'Light Freezing Rain', detail: 'Light rainfall causing icy glaze', icon: 'rain' },
  67: { label: 'Heavy Freezing Rain', detail: 'Heavy freezing rain; hazardous travel', icon: 'heavy-rain' },
  71: { label: 'Slight Snowfall', detail: 'Light snow flurries', icon: 'snow' },
  73: { label: 'Moderate Snowfall', detail: 'Steady snow accumulation', icon: 'snow' },
  75: { label: 'Heavy Snowfall', detail: 'Dense snowfall reducing visibility', icon: 'snow' },
  77: { label: 'Snow Grains', detail: 'Fine icy snow grains falling', icon: 'snow' },
  80: { label: 'Slight Rain Showers', detail: 'Brief light passing showers', icon: 'rain' },
  81: { label: 'Moderate Rain Showers', detail: 'Periodic moderate showers', icon: 'rain' },
  82: { label: 'Violent Rain Showers', detail: 'Intense localized rain squalls', icon: 'heavy-rain' },
  85: { label: 'Slight Snow Showers', detail: 'Intermittent light snow bursts', icon: 'snow' },
  86: { label: 'Heavy Snow Showers', detail: 'Intense passing snow squalls', icon: 'snow' },
  95: { label: 'Thunderstorm', detail: 'Active lightning and convective rain', icon: 'thunderstorm' },
  96: { label: 'Thunderstorm with Hail', detail: 'Severe convective storm with slight hail', icon: 'thunderstorm' },
  99: { label: 'Severe Hail Thunderstorm', detail: 'Intense thunderstorm accompanied by heavy hail', icon: 'thunderstorm' },
};

export function getWeatherMeta(code: number): WeatherConditionMeta {
  return (
    WMO_MAP[code] ?? {
      label: 'Variable Conditions',
      detail: `WMO weather code ${code}`,
      icon: 'partly-cloudy',
    }
  );
}

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return (tempC * 9) / 5 + 32;
  }
  return tempC;
}

export function formatTemp(tempC: number, unit: TemperatureUnit, decimals = 0): string {
  const val = convertTemp(tempC, unit);
  return `${val.toFixed(decimals)}°${unit}`;
}

export function formatTempValue(tempC: number, unit: TemperatureUnit, decimals = 0): string {
  return convertTemp(tempC, unit).toFixed(decimals);
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

export function parseDailyForecast(daily: DailyForecastRaw): DailyForecastItem[] {
  return daily.time.map((isoDate, idx) => {
    const [year, month, day] = isoDate.split('-').map(Number);
    const localDate = new Date(year, month - 1, day);
    const isToday = idx === 0;
    const dayShort = isToday
      ? 'Today'
      : localDate.toLocaleDateString('en-US', { weekday: 'short' });
    const dayFull = isToday
      ? 'Today'
      : localDate.toLocaleDateString('en-US', { weekday: 'long' });
    const dateFormatted = localDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    return {
      date: isoDate,
      dayShort,
      dayFull,
      dateFormatted,
      weatherCode: daily.weather_code[idx] ?? 0,
      tempMaxC: daily.temperature_2m_max[idx] ?? 0,
      tempMinC: daily.temperature_2m_min[idx] ?? 0,
      precipitationMm: daily.precipitation_sum[idx] ?? 0,
      windMaxKmh: daily.wind_speed_10m_max[idx] ?? 0,
    };
  });
}
