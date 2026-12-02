import type {
  ForecastApiResponse,
  GeocodingApiResponse,
  GeocodingResult,
} from '../types/weather';

const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';

export class WeatherApiError extends Error {
  public readonly kind: 'not_found' | 'network' | 'invalid';

  constructor(message: string, kind: 'not_found' | 'network' | 'invalid') {
    super(message);
    this.name = 'WeatherApiError';
    this.kind = kind;
  }
}

export async function searchCities(
  cityName: string,
  signal?: AbortSignal
): Promise<GeocodingResult[]> {
  const trimmed = cityName.trim();
  if (!trimmed) {
    throw new WeatherApiError('Please enter a city name to search.', 'invalid');
  }

  const url = `${GEOCODING_BASE}?name=${encodeURIComponent(trimmed)}&count=5&language=en&format=json`;

  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw err;
    }
    throw new WeatherApiError(
      'Unable to reach the geocoding service. Check your internet connection and try again.',
      'network'
    );
  }

  if (!response.ok) {
    throw new WeatherApiError(
      `Location lookup failed with status ${response.status}. Please retry in a moment.`,
      'network'
    );
  }

  const data = (await response.json()) as GeocodingApiResponse;
  if (!data.results || data.results.length === 0) {
    throw new WeatherApiError(
      `No matching city found for "${trimmed}". Try checking the spelling or selecting a nearby major city.`,
      'not_found'
    );
  }

  return data.results;
}

export async function fetchForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<ForecastApiResponse> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max',
    timezone: 'auto',
  });

  const url = `${FORECAST_BASE}?${params.toString()}`;

  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw err;
    }
    throw new WeatherApiError(
      'Unable to reach Open-Meteo forecast servers. Verify your connection and retry.',
      'network'
    );
  }

  if (!response.ok) {
    throw new WeatherApiError(
      `Weather forecast request failed (HTTP ${response.status}). Please retry.`,
      'network'
    );
  }

  return (await response.json()) as ForecastApiResponse;
}
