import {
  CheckCircle2,
  CloudRain,
  Snowflake,
  Sun,
  ThermometerSun,
  Wind,
} from 'lucide-react';
import type {
  PlanningCategory,
  PlanningRecommendation,
  PlanningSeverity,
} from '../types/weather';

interface PlanningPanelProps {
  recommendations: PlanningRecommendation[];
  cityName: string;
}

function getCategoryIcon(category: PlanningCategory) {
  switch (category) {
    case 'rain':
      return CloudRain;
    case 'heat':
      return ThermometerSun;
    case 'cold':
      return Snowflake;
    case 'wind':
      return Wind;
    case 'outdoor':
      return Sun;
  }
}

function getSeverityStyles(severity: PlanningSeverity): {
  label: string;
  badgeText: string;
  iconBg: string;
} {
  switch (severity) {
    case 'alert':
      return {
        label: 'High Priority',
        badgeText: 'text-rose-700',
        iconBg: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'advisory':
      return {
        label: 'Advisory',
        badgeText: 'text-amber-700',
        iconBg: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    case 'optimal':
      return {
        label: 'Recommended',
        badgeText: 'text-emerald-700',
        iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'info':
      return {
        label: 'Outlook',
        badgeText: 'text-sky-700',
        iconBg: 'bg-sky-50 text-sky-700 border-sky-200',
      };
  }
}

export function PlanningPanel({ recommendations, cityName }: PlanningPanelProps) {
  return (
    <section
      id="planning"
      aria-labelledby="planning-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2
            id="planning-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            Weather Intelligence & Planning
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Rule-based scheduling guidance derived from live observations and 7-day thresholds for{' '}
            {cityName}.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          <span>Threshold rules active</span>
        </div>
      </div>

      <div className="divide-y divide-slate-200">
        {recommendations.map((item) => {
          const Icon = getCategoryIcon(item.category);
          const styles = getSeverityStyles(item.severity);

          return (
            <div
              key={item.id}
              className="p-6 flex flex-col sm:flex-row sm:items-start gap-4"
            >
              <div
                className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${styles.iconBg}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className={`text-xs font-semibold ${styles.badgeText}`}>
                      {styles.label}
                    </span>
                  </div>

                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {item.metricContext}
                  </span>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{item.summary}</p>
                <p className="text-sm text-slate-500 leading-relaxed">{item.actionTip}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
