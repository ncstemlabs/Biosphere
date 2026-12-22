import { useState } from 'react';
import {
  MODEL,
  displayPopulations,
  formatWeek,
  type HistoryPoint,
  type InitialPopulations,
  type SimState,
  type SpeciesKey,
} from '../../simulation/model';
import { Icon, type IconName } from '../Icons';
import { ComparisonView } from './ComparisonView';
import { TimeSeriesChart } from './TimeSeriesChart';

interface StatsPanelProps {
  state: SimState;
  history: HistoryPoint[];
  appliedInitial: InitialPopulations;
}

type StatsView = 'trend' | 'compare';

const WINDOW_OPTIONS: { value: number; label: string }[] = [
  { value: 30, label: '30 wk' },
  { value: 60, label: '60 wk' },
  { value: 120, label: '120 wk' },
  { value: 0, label: 'All' },
];

interface MetricSpec {
  key: SpeciesKey;
  label: string;
  shortLabel: string;
  value: number;
  start: number;
  unit: string;
  unitSpoken: string;
  icon: IconName;
}

function DeltaBadge({ value, start, isAtStart }: { value: number; start: number; isAtStart: boolean }) {
  if (isAtStart && value === start) {
    return (
      <span className="metric-delta is-flat">
        <span aria-hidden="true">•</span> Starting level
      </span>
    );
  }
  if (start <= 0) {
    return (
      <span className={`metric-delta ${value > 0 ? 'is-up' : 'is-flat'}`}>
        <span aria-hidden="true">{value > 0 ? '↑' : '•'}</span>
        {value > 0 ? 'New since start' : 'None at start'}
      </span>
    );
  }
  const percent = Math.round(((value - start) / start) * 100);
  if (percent === 0) {
    return (
      <span className="metric-delta is-flat">
        <span aria-hidden="true">•</span> Same as start
      </span>
    );
  }
  return (
    <span className={`metric-delta ${percent > 0 ? 'is-up' : 'is-down'}`}>
      <span aria-hidden="true">{percent > 0 ? '↑' : '↓'}</span>
      {Math.abs(percent)}% {percent > 0 ? 'above' : 'below'} start
    </span>
  );
}

export function StatsPanel({ state, history, appliedInitial }: StatsPanelProps) {
  const [view, setView] = useState<StatsView>('trend');
  const [windowWeeks, setWindowWeeks] = useState<number>(120);

  const current = displayPopulations(state);
  const metrics: MetricSpec[] = [
    {
      key: 'grass',
      label: 'Grass biomass',
      shortLabel: 'Grass',
      value: current.grass,
      start: appliedInitial.grass,
      unit: 'kg',
      unitSpoken: 'kilograms',
      icon: 'grass',
    },
    {
      key: 'rabbit',
      label: 'Rabbit population',
      shortLabel: 'Rabbits',
      value: current.rabbits,
      start: appliedInitial.rabbits,
      unit: '',
      unitSpoken: 'rabbits',
      icon: 'rabbit',
    },
    {
      key: 'fox',
      label: 'Fox population',
      shortLabel: 'Foxes',
      value: current.foxes,
      start: appliedInitial.foxes,
      unit: '',
      unitSpoken: 'foxes',
      icon: 'fox',
    },
  ];

  return (
    <section className="stats-panel card" aria-labelledby="stats-heading">
      <div className="stats-head">
        <div>
          <span className="eyebrow">Data</span>
          <h2 id="stats-heading" className="panel-title">
            Population dynamics
          </h2>
        </div>
        <div className="segmented" role="group" aria-label="Statistics view">
          <button
            type="button"
            className={`segment ${view === 'trend' ? 'is-active' : ''}`}
            aria-pressed={view === 'trend'}
            onClick={() => setView('trend')}
          >
            Over time
          </button>
          <button
            type="button"
            className={`segment ${view === 'compare' ? 'is-active' : ''}`}
            aria-pressed={view === 'compare'}
            onClick={() => setView('compare')}
          >
            Comparison
          </button>
        </div>
      </div>

      <div className="metric-grid">
        {metrics.map((metric) => (
          <article
            key={metric.key}
            className={`metric-card tone-${metric.key}`}
            aria-label={`${metric.label}: ${metric.value} ${metric.unitSpoken}.`}
          >
            <div className="metric-head">
              <span className="metric-icon">
                <Icon name={metric.icon} size={16} />
              </span>
              <span className="metric-label">
                <span className="label-long">{metric.label}</span>
                <span className="label-short">{metric.shortLabel}</span>
              </span>
            </div>
            <div className="metric-value-row">
              <span className="metric-value">{metric.value.toLocaleString('en-US')}</span>
              {metric.unit && <span className="metric-unit">{metric.unit}</span>}
            </div>
            <DeltaBadge
              value={metric.value}
              start={metric.start}
              isAtStart={state.week < 0.05}
            />
          </article>
        ))}
      </div>

      <div className="stats-view">
        {view === 'trend' ? (
          <>
            <div className="chart-toolbar">
              <div className="chart-toolbar-title">
                <h3>Populations over time</h3>
                <span>
                  Week 0 to {formatWeek(state.week)} · fixed step {modelStepLabel}
                </span>
              </div>
              <div className="window-picker">
                <span className="window-label" id="window-label">
                  Window
                </span>
                <div className="segmented segmented-xs" role="group" aria-labelledby="window-label">
                  {WINDOW_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`segment ${windowWeeks === option.value ? 'is-active' : ''}`}
                      aria-pressed={windowWeeks === option.value}
                      onClick={() => setWindowWeeks(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <TimeSeriesChart history={history} state={state} windowWeeks={windowWeeks} />
          </>
        ) : (
          <ComparisonView state={state} initial={appliedInitial} />
        )}
      </div>
    </section>
  );
}

const modelStepLabel = `${MODEL.fixedStepWeeks} weeks`;
