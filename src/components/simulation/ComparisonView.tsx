import {
  SPECIES,
  displayPopulations,
  type InitialPopulations,
  type SimState,
  type SpeciesKey,
} from '../../simulation/model';
import { Icon, type IconName } from '../Icons';
import { niceCeil } from './chartUtils';

interface ComparisonViewProps {
  state: SimState;
  initial: InitialPopulations;
}

const SPECIES_ICON: Record<SpeciesKey, IconName> = {
  grass: 'grass',
  rabbit: 'rabbit',
  fox: 'fox',
};

const VALUE_KEY: Record<SpeciesKey, 'grass' | 'rabbits' | 'foxes'> = {
  grass: 'grass',
  rabbit: 'rabbits',
  fox: 'foxes',
};

const UNIT: Record<SpeciesKey, string> = {
  grass: 'kg',
  rabbit: 'rabbits',
  fox: 'foxes',
};

/**
 * Build readable percent-of-start ticks for any scale. Ticks include the axis end
 * and the 100% start marker; when the scale is very large, the start marker
 * replaces the 0% label so the two never overlap.
 */
function buildComparisonTicks(scaleMax: number): number[] {
  const rawStep = scaleMax / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude;
  const ticks: number[] = [];
  for (let value = 0; value < scaleMax - 1e-9; value += step) ticks.push(value);
  ticks.push(scaleMax);
  if (!ticks.includes(100)) {
    if (100 / scaleMax >= 0.12) {
      ticks.push(100);
    } else {
      ticks.shift();
      ticks.push(100);
    }
  }
  return ticks.sort((a, b) => a - b);
}

export function ComparisonView({ state, initial }: ComparisonViewProps) {
  const current = displayPopulations(state);
  const rows = (['grass', 'rabbit', 'fox'] as SpeciesKey[]).map((key) => {
    const valueKey = VALUE_KEY[key];
    const startValue = initial[valueKey];
    const currentValue = current[valueKey];
    const index = startValue > 0 ? (currentValue / startValue) * 100 : null;
    const barPercent = index ?? (startValue === 0 && currentValue > 0 ? 100 : 0);
    const changePercent = index !== null ? Math.round(index - 100) : null;
    let descriptor: string;
    if (index !== null) {
      if (changePercent === 0) descriptor = 'Same as start';
      else if (changePercent !== null && changePercent > 0) descriptor = `${changePercent}% above start`;
      else descriptor = `${Math.abs(changePercent ?? 0)}% below start`;
    } else if (currentValue > 0) {
      descriptor = 'New since start';
    } else {
      descriptor = 'None at start';
    }
    return {
      key,
      name: SPECIES[key].plural,
      icon: SPECIES_ICON[key],
      startValue,
      currentValue,
      index,
      barPercent,
      changePercent,
      descriptor,
      unit: UNIT[key],
    };
  });

  const maxBar = Math.max(
    100,
    ...rows.map((row) => row.barPercent),
    50,
  );
  const scaleMax = Math.max(150, niceCeil(maxBar * 1.08));
  const axisTicks = buildComparisonTicks(scaleMax);
  const baselinePercent = (100 / scaleMax) * 100;

  const moved = rows
    .filter((row) => row.index !== null && Math.abs((row.changePercent ?? 0)) >= 1)
    .sort((a, b) => Math.abs(b.changePercent ?? 0) - Math.abs(a.changePercent ?? 0));
  const largest = moved[0];

  return (
    <div className="compare-view">
      <div className="compare-head">
        <div>
          <h3 className="compare-title">Change since the start</h3>
          <p className="compare-subtitle">
            Each bar shows one population compared with its own starting value.
          </p>
        </div>
        <span className="compare-key">
          <span className="compare-key-line" aria-hidden="true" />
          100 = start
        </span>
      </div>

      <div className="compare-rows" role="list" aria-label="Species population comparison">
        {rows.map((row) => {
          const width = Math.min(100, (row.barPercent / scaleMax) * 100);
          const isNew = row.index === null && row.currentValue > 0;
          return (
            <div className="compare-row" role="listitem" key={row.key}>
              <div className="compare-row-head">
                <span className="compare-species">
                  <span className={`compare-icon tone-${row.key}`}>
                    <Icon name={row.icon} size={15} />
                  </span>
                  <span className="compare-name">{row.name}</span>
                  <span className="compare-current">
                    {row.currentValue.toLocaleString('en-US')} {row.unit}
                  </span>
                </span>
                <span className="compare-change">
                  {row.index !== null ? (
                    <>
                      <strong>{Math.round(row.index)}%</strong> of start
                    </>
                  ) : (
                    row.descriptor
                  )}
                </span>
              </div>
              <div className="compare-track-wrap">
                <div
                  className="compare-track"
                  role="img"
                  aria-label={`${row.name}: ${row.currentValue} ${row.unit}, ${row.descriptor}. Starting value: ${row.startValue} ${row.unit}.`}
                >
                  <span
                    className={`compare-bar series-${row.key}-bg ${isNew ? 'is-new' : ''}`}
                    style={{ width: `${Math.max(width, row.currentValue > 0 && width < 1 ? 1 : 0)}%` }}
                  />
                  <span
                    className="compare-baseline"
                    style={{ left: `${baselinePercent}%` }}
                    aria-hidden="true"
                  />
                </div>
                <div className="compare-axis" aria-hidden="true">
                  {axisTicks.map((tick) => (
                    <span
                      key={tick}
                      className={`compare-axis-tick ${tick === 100 ? 'is-start' : ''} ${tick === scaleMax ? 'is-last' : ''}`}
                      style={{ left: `${(tick / scaleMax) * 100}%` }}
                    >
                      {tick === 100 ? 'Start' : `${tick}%`}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="compare-reading">
        <span className="compare-reading-icon">
          <Icon name="chart" size={16} />
        </span>
        <p>
          {largest ? (
            <>
              <strong>{largest.name}</strong> {largest.key === 'grass' ? 'shows' : 'show'} the largest
              shift so far: {Math.round(largest.index ?? 0)}% of{' '}
              {largest.key === 'grass' ? 'its' : 'their'} starting population
              {Math.abs(largest.changePercent ?? 0) >= 1
                ? ` (${(largest.changePercent ?? 0) > 0 ? '+' : '−'}${Math.abs(largest.changePercent ?? 0)}%).`
                : '.'}
            </>
          ) : (
            'All three populations are close to their starting levels.'
          )}{' '}
          A value of 100% means no change from week 0. Values below 100% mean fewer organisms than at
          the start.
        </p>
      </div>
    </div>
  );
}
