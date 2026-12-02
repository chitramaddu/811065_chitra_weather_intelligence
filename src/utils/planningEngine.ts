import type {
  CurrentWeather,
  DailyForecastItem,
  PlanningRecommendation,
  TemperatureUnit,
} from '../types/weather';
import { formatTemp } from './weatherCodes';

export function generatePlanningRecommendations(
  current: CurrentWeather,
  daily: DailyForecastItem[],
  unit: TemperatureUnit
): PlanningRecommendation[] {
  const recommendations: PlanningRecommendation[] = [];

  // 1. Rain & Umbrella Alert (> 2mm current or upcoming 7 days)
  const rainyDays = daily.filter((day) => day.precipitationMm > 2);
  const currentRainy = current.precipitation > 2;

  if (currentRainy || rainyDays.length > 0) {
    const peakRainDay = rainyDays.reduce<DailyForecastItem | null>(
      (max, day) => (!max || day.precipitationMm > max.precipitationMm ? day : max),
      null
    );
    const dayLabels = rainyDays.slice(0, 3).map((d) => d.dayShort).join(', ');
    const extraCount = rainyDays.length > 3 ? ` (+${rainyDays.length - 3} more)` : '';

    recommendations.push({
      id: 'rain-umbrella',
      category: 'rain',
      severity: peakRainDay && peakRainDay.precipitationMm >= 10 ? 'alert' : 'advisory',
      title: 'Umbrella & Rain Protection',
      summary: currentRainy
        ? `Active rainfall measured at ${current.precipitation.toFixed(1)} mm right now, with ${rainyDays.length} wet day${rainyDays.length === 1 ? '' : 's'} in the 7-day outlook.`
        : `Significant rainfall (> 2 mm) expected on ${dayLabels}${extraCount}.`,
      actionTip:
        'Pack a compact umbrella or waterproof outer shell and allow extra transit buffer on wet days.',
      metricContext: peakRainDay
        ? `Peak: ${peakRainDay.precipitationMm.toFixed(1)} mm (${peakRainDay.dayShort})`
        : `Current: ${current.precipitation.toFixed(1)} mm`,
    });
  } else {
    const maxPrecip = Math.max(...daily.map((d) => d.precipitationMm), 0);
    recommendations.push({
      id: 'dry-week',
      category: 'rain',
      severity: 'info',
      title: 'Minimal Rain Risk',
      summary: `7-day precipitation stays below 2.0 mm daily across the entire forecast window.`,
      actionTip:
        'Commutes, outdoor errands, and uncovered logistics face low disruption from rainfall this week.',
      metricContext: `7-day max: ${maxPrecip.toFixed(1)} mm`,
    });
  }

  // 2. Heat & Hydration Advisory (> 32°C current, feels-like, or daily max)
  const hotDays = daily.filter((day) => day.tempMaxC > 32);
  const currentlyHot = current.temperature_2m > 32 || current.apparent_temperature > 32;

  if (currentlyHot || hotDays.length > 0) {
    const peakHeatDay = hotDays.reduce<DailyForecastItem | null>(
      (max, day) => (!max || day.tempMaxC > max.tempMaxC ? day : max),
      null
    );
    const peakTempC = peakHeatDay
      ? Math.max(peakHeatDay.tempMaxC, current.temperature_2m, current.apparent_temperature)
      : Math.max(current.temperature_2m, current.apparent_temperature);

    recommendations.push({
      id: 'heat-hydration',
      category: 'heat',
      severity: peakTempC >= 36 ? 'alert' : 'advisory',
      title: 'Hydration & Heat Advisory',
      summary:
        hotDays.length > 0
          ? `Temperatures exceed ${formatTemp(32, unit)} on ${hotDays.map((d) => d.dayShort).join(', ')}.`
          : `Current feels-like temperature reaches ${formatTemp(current.apparent_temperature, unit)}.`,
      actionTip:
        'Schedule strenuous outdoor tasks before 10:00 AM or after 5:00 PM, wear breathable sun protection, and increase water intake.',
      metricContext: `Peak: ${formatTemp(peakTempC, unit)}`,
    });
  } else {
    // Check for cold advisory (< 8°C min or current)
    const coldDays = daily.filter((day) => day.tempMinC < 8);
    if (current.temperature_2m < 8 || coldDays.length > 0) {
      const coldestDay = daily.reduce((min, day) =>
        day.tempMinC < min.tempMinC ? day : min
      );
      recommendations.push({
        id: 'cold-layering',
        category: 'cold',
        severity: coldestDay.tempMinC <= 0 ? 'alert' : 'advisory',
        title: 'Thermal Layering Advisory',
        summary: `Overnight or early morning lows dip below ${formatTemp(8, unit)} on ${coldDays.length} upcoming day${coldDays.length === 1 ? '' : 's'}.`,
        actionTip:
          coldestDay.tempMinC <= 0
            ? 'Expect sub-freezing mornings; insulate exposed pipes and watch for frost on early commutes.'
            : 'Bring an insulated mid-layer or windproof jacket for morning and evening outings.',
        metricContext: `7-day low: ${formatTemp(coldestDay.tempMinC, unit)} (${coldestDay.dayShort})`,
      });
    }
  }

  // 3. Wind Advisory (> 30 km/h current or daily max)
  const windyDays = daily.filter((day) => day.windMaxKmh > 30);
  const currentlyWindy = current.wind_speed_10m > 30;

  if (currentlyWindy || windyDays.length > 0) {
    const peakWindDay = daily.reduce((max, day) =>
      day.windMaxKmh > max.windMaxKmh ? day : max
    );
    const peakWind = Math.max(current.wind_speed_10m, peakWindDay.windMaxKmh);

    recommendations.push({
      id: 'wind-advisory',
      category: 'wind',
      severity: peakWind >= 45 ? 'alert' : 'advisory',
      title: 'High Wind Advisory',
      summary: `Sustained gusts surpass 30 km/h (${windyDays.map((d) => d.dayShort).join(', ') || 'currently'}).`,
      actionTip:
        'Secure lightweight patio items, anticipate crosswinds while cycling or driving, and prefer sheltered walking routes.',
      metricContext: `Max wind: ${peakWind.toFixed(0)} km/h (${peakWindDay.dayShort})`,
    });
  }

  // 4. Best Outdoor Activity Days (dry < 1.5mm, wind <= 28 km/h, comfortable temp 14-30°C)
  const scoredDays = daily
    .map((day) => {
      const avgTemp = (day.tempMaxC + day.tempMinC) / 2;
      let penalty = 0;
      if (day.precipitationMm > 2) penalty += 50 + day.precipitationMm * 3;
      else if (day.precipitationMm > 0.2) penalty += 12;

      if (day.windMaxKmh > 30) penalty += 30 + (day.windMaxKmh - 30);
      if (day.tempMaxC > 32) penalty += (day.tempMaxC - 32) * 5;
      if (day.tempMinC < 6) penalty += (6 - day.tempMinC) * 4;
      penalty += Math.abs(avgTemp - 21) * 1.1;

      return { day, penalty };
    })
    .sort((a, b) => a.penalty - b.penalty);

  const idealDays = scoredDays
    .filter((entry) => entry.day.precipitationMm <= 2 && entry.day.windMaxKmh <= 30)
    .slice(0, 3);

  if (idealDays.length > 0) {
    const best = idealDays[0].day;
    const listStr = idealDays.map((e) => `${e.day.dayShort} (${e.day.dateFormatted})`).join(', ');

    recommendations.push({
      id: 'best-outdoor',
      category: 'outdoor',
      severity: 'optimal',
      title: 'Best Outdoor Activity Windows',
      summary: `Top-ranked conditions fall on ${listStr}, combining dry skies and manageable wind.`,
      actionTip: `Prioritize outdoor exercise, photography, or weekend plans on ${best.dayFull} (${formatTemp(best.tempMinC, unit)}–${formatTemp(best.tempMaxC, unit)}, ${best.precipitationMm.toFixed(1)} mm rain).`,
      metricContext: `Top pick: ${best.dayShort} · ${best.windMaxKmh.toFixed(0)} km/h wind`,
    });
  } else {
    const fallbackBest = scoredDays[0]?.day;
    if (fallbackBest) {
      recommendations.push({
        id: 'indoor-preference',
        category: 'outdoor',
        severity: 'info',
        title: 'Indoor-First Scheduling Suggested',
        summary: `Active rain or elevated winds affect most of the 7-day window; ${fallbackBest.dayFull} offers the mildest break.`,
        actionTip: `Keep primary plans flexible or indoors, and use ${fallbackBest.dayShort} (${fallbackBest.dateFormatted}) for essential outdoor errands.`,
        metricContext: `Mildest day: ${fallbackBest.dayShort}`,
      });
    }
  }

  return recommendations;
}
