import type { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { convertTemp, formatTemp, getWeatherMeta } from '../utils/weatherCodes';

interface TrendChartProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
  selectedIndex: number;
  onSelectDay: (index: number) => void;
}

export function TrendChart({
  daily,
  unit,
  selectedIndex,
  onSelectDay,
}: TrendChartProps) {
  if (daily.length === 0) return null;

  const width = 820;
  const height = 270;
  const padLeft = 48;
  const padRight = 48;
  const padTop = 26;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const highs = daily.map((d) => convertTemp(d.tempMaxC, unit));
  const lows = daily.map((d) => convertTemp(d.tempMinC, unit));
  const precips = daily.map((d) => d.precipitationMm);

  const rawMinTemp = Math.min(...lows);
  const rawMaxTemp = Math.max(...highs);
  const tempSpread = Math.max(rawMaxTemp - rawMinTemp, 6);
  const minTemp = Math.floor(rawMinTemp - tempSpread * 0.15);
  const maxTemp = Math.ceil(rawMaxTemp + tempSpread * 0.15);

  const maxPrecip = Math.max(...precips, 5);

  const xAt = (idx: number) =>
    daily.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (daily.length - 1)) * plotW;

  const yTempAt = (val: number) =>
    padTop + ((maxTemp - val) / Math.max(maxTemp - minTemp, 1)) * plotH;

  const barMaxHeight = plotH * 0.42;
  const barWidth = Math.min(28, plotW / (daily.length * 2.2));

  const highPoints = highs.map((val, idx) => ({ x: xAt(idx), y: yTempAt(val) }));
  const lowPoints = lows.map((val, idx) => ({ x: xAt(idx), y: yTempAt(val) }));

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cpX = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C ${cpX} ${p0.y.toFixed(1)}, ${cpX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  };

  const highPath = buildSmoothPath(highPoints);
  const lowPath = buildSmoothPath(lowPoints);

  const buildBandPath = () => {
    const reversedLow = [...lowPoints].reverse();
    let d = buildSmoothPath(highPoints);
    d += ` L ${reversedLow[0].x.toFixed(1)} ${reversedLow[0].y.toFixed(1)}`;
    for (let i = 0; i < reversedLow.length - 1; i++) {
      const p0 = reversedLow[i];
      const p1 = reversedLow[i + 1];
      const cpX = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C ${cpX} ${p0.y.toFixed(1)}, ${cpX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    d += ' Z';
    return d;
  };

  const tickCount = 4;
  const tempTicks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const t = minTemp + ((maxTemp - minTemp) * i) / tickCount;
    return Math.round(t);
  });

  const activeDay = daily[selectedIndex] ?? daily[0];
  const activeMeta = getWeatherMeta(activeDay.weatherCode);

  return (
    <section
      id="trends"
      aria-labelledby="trend-chart-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2
            id="trend-chart-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            7-Day Temperature & Precipitation Trend
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Select or hover any day column to inspect high/low range and rainfall volume.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="w-3 h-0.5 bg-sky-600 inline-block rounded" aria-hidden="true" />
            High (°{unit})
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="w-3 h-0.5 bg-slate-400 inline-block rounded" aria-hidden="true" />
            Low (°{unit})
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="w-2.5 h-2.5 bg-sky-200 border border-sky-400 inline-block rounded-xs" aria-hidden="true" />
            Precipitation (mm)
          </span>
        </div>
      </div>

      {/* Active Day Inspector Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-slate-50 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-2 text-slate-700">
          <span className="font-semibold text-slate-900">
            {activeDay.dayFull}, {activeDay.dateFormatted}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>{activeMeta.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums text-xs sm:text-sm">
          <span className="text-sky-700 font-semibold">
            H: {formatTemp(activeDay.tempMaxC, unit, 1)}
          </span>
          <span className="text-slate-600 font-medium">
            L: {formatTemp(activeDay.tempMinC, unit, 1)}
          </span>
          <span className="text-slate-700">
            Rain: {activeDay.precipitationMm.toFixed(1)} mm
          </span>
          <span className="text-slate-600">
            Wind: {activeDay.windMaxKmh.toFixed(0)} km/h
          </span>
        </div>
      </div>

      {/* Responsive SVG Plot */}
      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[540px] h-auto select-none"
          role="img"
          aria-label="7-day temperature and precipitation trend chart"
        >
          <defs>
            <linearGradient id="tempRangeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.04" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Temp Axis */}
          {tempTicks.map((tick, idx) => {
            const y = yTempAt(tick);
            return (
              <g key={`${tick}-${idx}`}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray={idx === 0 ? undefined : '3 3'}
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[11px] font-mono"
                >
                  {tick}°
                </text>
              </g>
            );
          })}

          {/* Right Axis Label for Precipitation */}
          <text
            x={width - padRight + 10}
            y={padTop + plotH + 4}
            textAnchor="start"
            className="fill-slate-400 text-[10px] font-mono"
          >
            0 mm
          </text>
          <text
            x={width - padRight + 10}
            y={padTop + plotH - barMaxHeight + 4}
            textAnchor="start"
            className="fill-sky-600 text-[10px] font-mono"
          >
            {maxPrecip.toFixed(0)} mm
          </text>

          {/* Selected Day Vertical Highlight Band */}
          <line
            x1={xAt(selectedIndex)}
            x2={xAt(selectedIndex)}
            y1={padTop}
            y2={padTop + plotH}
            stroke="#0284C7"
            strokeOpacity={0.22}
            strokeWidth={2}
          />

          {/* Precipitation Bars */}
          {daily.map((day, idx) => {
            const barH = (day.precipitationMm / maxPrecip) * barMaxHeight;
            const cx = xAt(idx);
            const isSelected = idx === selectedIndex;
            return (
              <rect
                key={day.date}
                x={cx - barWidth / 2}
                y={padTop + plotH - barH}
                width={barWidth}
                height={Math.max(barH, day.precipitationMm > 0 ? 3 : 0)}
                rx={3}
                fill={isSelected ? '#0284C7' : '#BAE6FD'}
                fillOpacity={isSelected ? 0.55 : 0.75}
                stroke={isSelected ? '#0369A1' : '#7DD3FC'}
                strokeWidth={1}
              />
            );
          })}

          {/* Temperature Envelope Fill */}
          <path d={buildBandPath()} fill="url(#tempRangeGrad)" />

          {/* Low & High Curves */}
          <path
            d={lowPath}
            fill="none"
            stroke="#94A3B8"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <path
            d={highPath}
            fill="none"
            stroke="#0284C7"
            strokeWidth={2.5}
            strokeLinecap="round"
          />

          {/* Interactive Data Nodes & Column Hit Targets */}
          {daily.map((day, idx) => {
            const cx = xAt(idx);
            const yHigh = highPoints[idx].y;
            const yLow = lowPoints[idx].y;
            const isSelected = idx === selectedIndex;
            const hitWidth = plotW / Math.max(daily.length - 1, 1);

            return (
              <g
                key={`node-${day.date}`}
                className="cursor-pointer"
                onMouseEnter={() => onSelectDay(idx)}
                onClick={() => onSelectDay(idx)}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${day.dayFull} ${day.dateFormatted}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDay(idx);
                  }
                }}
              >
                <rect
                  x={cx - hitWidth / 2}
                  y={padTop - 8}
                  width={hitWidth}
                  height={plotH + 38}
                  fill="transparent"
                />

                <circle
                  cx={cx}
                  cy={yHigh}
                  r={isSelected ? 5.5 : 3.5}
                  fill={isSelected ? '#0284C7' : '#FFFFFF'}
                  stroke="#0284C7"
                  strokeWidth={2}
                />
                <circle
                  cx={cx}
                  cy={yLow}
                  r={isSelected ? 4.5 : 3}
                  fill={isSelected ? '#64748B' : '#FFFFFF'}
                  stroke="#64748B"
                  strokeWidth={2}
                />

                {/* High temp label */}
                <text
                  x={cx}
                  y={yHigh - 10}
                  textAnchor="middle"
                  className={`font-mono text-[11px] ${
                    isSelected ? 'fill-sky-700 font-semibold' : 'fill-slate-700'
                  }`}
                >
                  {Math.round(highs[idx])}°
                </text>

                {/* X-axis Day Label */}
                <text
                  x={cx}
                  y={height - 16}
                  textAnchor="middle"
                  className={`text-[12px] font-medium ${
                    isSelected ? 'fill-sky-700 font-semibold' : 'fill-slate-600'
                  }`}
                >
                  {day.dayShort}
                </text>
                <text
                  x={cx}
                  y={height - 3}
                  textAnchor="middle"
                  className="text-[10px] fill-slate-400 font-mono"
                >
                  {day.dateFormatted}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
