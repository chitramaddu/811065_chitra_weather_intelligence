import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Loader2, MapPin, RefreshCw, Search } from 'lucide-react';
import { CurrentWeatherPanel } from './components/CurrentWeatherPanel';
import { ForecastGrid } from './components/ForecastGrid';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { PlanningPanel } from './components/PlanningPanel';
import { TrendChart } from './components/TrendChart';
import { fetchForecast, searchCities, WeatherApiError } from './services/openMeteo';
import type {
  ForecastApiResponse,
  GeocodingResult,
  TemperatureUnit,
} from './types/weather';
import { generatePlanningRecommendations } from './utils/planningEngine';
import { formatCoordinates, parseDailyForecast } from './utils/weatherCodes';

const SAMPLE_CITIES = ['Chennai', 'Tokyo', 'New York', 'London'] as const;

export default function App() {
  const [query, setQuery] = useState('Chennai');
  const [unit, setUnit] = useState<TemperatureUnit>('C');

  const [candidates, setCandidates] = useState<GeocodingResult[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<GeocodingResult | null>(null);
  const [forecast, setForecast] = useState<ForecastApiResponse | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{
    message: string;
    kind: 'not_found' | 'network' | 'invalid';
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const loadForecastForLocation = useCallback(
    async (location: GeocodingResult, signal?: AbortSignal) => {
      const data = await fetchForecast(location.latitude, location.longitude, signal);
      setSelectedLocation(location);
      setForecast(data);
      setSelectedDayIndex(0);
      setError(null);
    },
    []
  );

  const performCityLookup = useCallback(
    async (cityName: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        const results = await searchCities(cityName, controller.signal);
        setCandidates(results);
        await loadForecastForLocation(results[0], controller.signal);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        if (err instanceof WeatherApiError) {
          setError({ message: err.message, kind: err.kind });
        } else {
          setError({
            message: 'An unexpected error occurred while retrieving weather data.',
            kind: 'network',
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [loadForecastForLocation]
  );

  const handleSelectCandidate = useCallback(
    async (candidate: GeocodingResult) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        await loadForecastForLocation(candidate, controller.signal);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        if (err instanceof WeatherApiError) {
          setError({ message: err.message, kind: err.kind });
        } else {
          setError({
            message: 'Unable to fetch forecast for the selected location.',
            kind: 'network',
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [loadForecastForLocation]
  );

  const handleRefresh = useCallback(() => {
    if (selectedLocation) {
      void handleSelectCandidate(selectedLocation);
    } else {
      void performCityLookup(query || 'Chennai');
    }
  }, [handleSelectCandidate, performCityLookup, query, selectedLocation]);

  useEffect(() => {
    void performCityLookup('Chennai');
    return () => {
      abortRef.current?.abort();
    };
  }, [performCityLookup]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void performCityLookup(query);
  };

  const handleSampleClick = (city: string) => {
    setQuery(city);
    void performCityLookup(city);
  };

  const dailyItems = useMemo(
    () => (forecast ? parseDailyForecast(forecast.daily) : []),
    [forecast]
  );

  const recommendations = useMemo(
    () =>
      forecast
        ? generatePlanningRecommendations(forecast.current, dailyItems, unit)
        : [],
    [dailyItems, forecast, unit]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-slate-900">
      {/* Top Bar Contract: 3 clean zones */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Weather Intelligence
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              7-Day Forecast
            </a>
            <a
              href="#trends"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Trends
            </a>
            <a
              href="#planning"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Planning
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Search & Workspace Controls */}
        <section
          aria-label="Location search and display controls"
          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <form
              onSubmit={handleSubmit}
              className="flex-1 flex flex-col sm:flex-row gap-2.5"
              role="search"
            >
              <label htmlFor="city-search-input" className="sr-only">
                Search city name
              </label>
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="city-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter a city name (e.g., Chennai, Tokyo, New York, London)..."
                  className="w-full h-11 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="h-11 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Searching
                  </>
                ) : (
                  'Search Weather'
                )}
              </button>
            </form>

            {/* Temperature Unit Segmented Toggle */}
            <div
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start md:self-auto shrink-0"
              role="group"
              aria-label="Temperature unit"
            >
              <button
                type="button"
                onClick={() => setUnit('C')}
                aria-pressed={unit === 'C'}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  unit === 'C'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °C Celsius
              </button>
              <button
                type="button"
                onClick={() => setUnit('F')}
                aria-pressed={unit === 'F'}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  unit === 'F'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °F Fahrenheit
              </button>
            </div>
          </div>

          {/* Quick-Select Sample Cities & Disambiguation Matches */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">
                Quick select:
              </span>
              {SAMPLE_CITIES.map((city) => {
                const isActive =
                  selectedLocation?.name.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => handleSampleClick(city)}
                    disabled={isLoading}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>

            {candidates.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500 mr-1 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  Matches:
                </span>
                {candidates.map((cand) => {
                  const isCurrent = selectedLocation?.id === cand.id;
                  const label = [cand.name, cand.admin1, cand.country_code || cand.country]
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => void handleSelectCandidate(cand)}
                      disabled={isLoading}
                      title={`${label} (${formatCoordinates(cand.latitude, cand.longitude)})`}
                      className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap max-w-[190px] truncate ${
                        isCurrent
                          ? 'bg-slate-900 text-white font-medium'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-semibold text-rose-900">
                  {error.kind === 'not_found'
                    ? 'City Not Found'
                    : error.kind === 'invalid'
                      ? 'Invalid Search Query'
                      : 'Weather Data Unavailable'}
                </h2>
                <p className="text-sm text-rose-800 mt-0.5">{error.message}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void performCityLookup(query || 'Chennai')}
                className="px-3.5 py-2 text-xs font-semibold text-rose-900 bg-white border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Retry
              </button>
              {error.kind === 'not_found' && (
                <button
                  type="button"
                  onClick={() => handleSampleClick('Chennai')}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Load Chennai
                </button>
              )}
            </div>
          </div>
        )}

        {/* Loading State or Weather Content */}
        {isLoading ? (
          <LoadingSkeleton />
        ) : forecast && selectedLocation ? (
          <div className="space-y-6">
            <CurrentWeatherPanel
              location={selectedLocation}
              current={forecast.current}
              today={dailyItems[0]}
              timezone={forecast.timezone}
              unit={unit}
            />

            <ForecastGrid
              daily={dailyItems}
              unit={unit}
              selectedIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />

            <TrendChart
              daily={dailyItems}
              unit={unit}
              selectedIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />

            <PlanningPanel
              recommendations={recommendations}
              cityName={selectedLocation.name}
            />
          </div>
        ) : null}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Weather Intelligence App</span>
          <span>Live meteorological & geocoding data via Open-Meteo</span>
        </div>
      </footer>
    </div>
  );
}
