import { Droplets, Wind } from 'lucide-react';
import type { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { formatTemp, getWeatherMeta } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastGridProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
  selectedIndex: number;
  onSelectDay: (index: number) => void;
}

export function ForecastGrid({
  daily,
  unit,
  selectedIndex,
  onSelectDay,
}: ForecastGridProps) {
  return (
    <section id="forecast" aria-labelledby="forecast-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="forecast-heading"
          className="font-display text-lg font-semibold text-slate-900"
        >
          7-Day Forecast
        </h2>
        <p className="text-xs text-slate-500">
          Daily highs, lows, cumulative rainfall, and peak wind gusts
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {daily.map((day, idx) => {
          const meta = getWeatherMeta(day.weatherCode);
          const isSelected = idx === selectedIndex;

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDay(idx)}
              className={`text-left rounded-xl p-4 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                isSelected
                  ? 'bg-sky-50/70 border-sky-300'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{day.dayShort}</div>
                  <div className="text-xs text-slate-500 font-mono">{day.dateFormatted}</div>
                </div>
                <WeatherIcon code={day.weatherCode} className="w-6 h-6 shrink-0" />
              </div>

              <div className="mt-3 text-xs font-medium text-slate-700 truncate" title={meta.label}>
                {meta.label}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-baseline justify-between font-mono tabular-nums">
                <span className="text-base font-semibold text-slate-900">
                  {formatTemp(day.tempMaxC, unit, 0)}
                </span>
                <span className="text-sm text-slate-500">
                  {formatTemp(day.tempMinC, unit, 0)}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                <span className="inline-flex items-center gap-1" title="Daily precipitation">
                  <Droplets className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                  {day.precipitationMm.toFixed(1)}mm
                </span>
                <span className="inline-flex items-center gap-1" title="Max wind speed">
                  <Wind className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {day.windMaxKmh.toFixed(0)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
