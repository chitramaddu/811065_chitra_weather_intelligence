import type {
  CurrentWeather,
  DailyForecastItem,
  GeocodingResult,
  TemperatureUnit,
} from '../types/weather';
import {
  formatCoordinates,
  formatTemp,
  formatTempValue,
  getWeatherMeta,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherPanelProps {
  location: GeocodingResult;
  current: CurrentWeather;
  today?: DailyForecastItem;
  timezone: string;
  unit: TemperatureUnit;
}

export function CurrentWeatherPanel({
  location,
  current,
  today,
  timezone,
  unit,
}: CurrentWeatherPanelProps) {
  const condition = getWeatherMeta(current.weather_code);
  const regionParts = [location.admin1, location.country].filter(Boolean);
  const observationTime = new Date(current.time).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <section
      id="overview"
      aria-labelledby="current-weather-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
            <span>{regionParts.join(', ')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatCoordinates(location.latitude, location.longitude)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{timezone}</span>
          </div>

          <div>
            <h1
              id="current-weather-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
            >
              {location.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Observed {observationTime} · {condition.detail}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-slate-50 border border-slate-200/80">
            <WeatherIcon code={current.weather_code} className="w-8 h-8" />
          </div>

          <div className="flex items-baseline gap-4">
            <div>
              <div className="flex items-start">
                <span className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
                  {formatTempValue(current.temperature_2m, unit, 0)}
                </span>
                <span className="font-display text-xl font-semibold text-slate-500 ml-1 mt-1">
                  °{unit}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-800">{condition.label}</p>
            </div>

            <div className="pl-4 border-l border-slate-200 text-sm">
              <div className="text-slate-500">Feels like</div>
              <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {formatTemp(current.apparent_temperature, unit, 1)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x-0 sm:divide-x divide-slate-200 bg-slate-50/60">
        <div className="px-6 py-4">
          <div className="text-xs font-medium text-slate-500">Relative Humidity</div>
          <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
            {current.relative_humidity_2m}%
          </div>
        </div>

        <div className="px-6 py-4 border-l border-slate-200 sm:border-l-0">
          <div className="text-xs font-medium text-slate-500">Wind Speed (10m)</div>
          <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
            {current.wind_speed_10m.toFixed(1)}{' '}
            <span className="text-xs font-sans font-medium text-slate-500">km/h</span>
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="text-xs font-medium text-slate-500">Current Precipitation</div>
          <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
            {current.precipitation.toFixed(1)}{' '}
            <span className="text-xs font-sans font-medium text-slate-500">mm</span>
          </div>
        </div>

        <div className="px-6 py-4 border-l border-slate-200 sm:border-l-0">
          <div className="text-xs font-medium text-slate-500">Today High / Low</div>
          <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
            {today ? (
              <>
                {formatTemp(today.tempMaxC, unit, 0)}{' '}
                <span className="text-slate-400 font-normal">/</span>{' '}
                <span className="text-slate-600">{formatTemp(today.tempMinC, unit, 0)}</span>
              </>
            ) : (
              '—'
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
