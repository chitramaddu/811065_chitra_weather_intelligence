export type TemperatureUnit = 'C' | 'F';

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  country: string;
  admin1?: string;
  timezone?: string;
  population?: number;
}

export interface GeocodingApiResponse {
  results?: GeocodingResult[];
}

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface DailyForecastRaw {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  wind_speed_10m_max: number[];
}

export interface ForecastApiResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  utc_offset_seconds: number;
  current: CurrentWeather;
  daily: DailyForecastRaw;
}

export interface DailyForecastItem {
  date: string;
  dayShort: string;
  dayFull: string;
  dateFormatted: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
  windMaxKmh: number;
}

export type PlanningSeverity = 'alert' | 'advisory' | 'optimal' | 'info';

export type PlanningCategory = 'rain' | 'heat' | 'cold' | 'wind' | 'outdoor';

export interface PlanningRecommendation {
  id: string;
  category: PlanningCategory;
  severity: PlanningSeverity;
  title: string;
  summary: string;
  actionTip: string;
  metricContext: string;
}
