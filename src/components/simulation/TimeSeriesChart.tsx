import { useEffect, useId, useMemo, useState, type CSSProperties, type PointerEvent } from 'react';
import {
  SPECIES,
  SPECIES_ORDER,
  type HistoryPoint,
  type SimState,
  type SpeciesKey,
} from '../../simulation/model';
import { useElementWidth } from '../../hooks/useElementWidth';
import {
  buildDisplaySeries,
  clampNumber,
  formatAxisTick,
  formatWeekTick,
  niceCeil,
  type DisplayPoint,
} from './chartUtils';

interface TimeSeriesChartProps {
  history: HistoryPoint[];
  state: SimState;
  windowWeeks: number;
}

const CHART_HEIGHT_DESKTOP = 244;
const CHART_HEIGHT_COMPACT = 214;

function seriesValue(point: DisplayPoint, key: SpeciesKey): number {
  if (key === 'grass') return point.grass;
  if (key === 'rabbit') return point.rabbits;
  return point.foxes;
}

export function TimeSeriesChart({ history, state, windowWeeks }: TimeSeriesChartProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>(640);
  const [hidden, setHidden] = useState<Set<SpeciesKey>>(() => new Set<SpeciesKey>());
  const [hoverWeek, setHoverWeek] = useState<number | null>(null);
  const [pinnedWeek, setPinnedWeek] = useState<number | null>(null);
  const clipId = useId().replace(/:/g, '');

  const all = useMemo(() => buildDisplaySeries(history, state), [history, state]);
  const endWeek = all[all.length - 1]?.week ?? 0;
  const startWeek = windowWeeks > 0 ? Math.max(0, endWeek - windowWeeks) : 0;

  const view = useMemo(() => {
    const filtered = all.filter((point) => point.week >= startWeek - 1e-9);
    return filtered.length > 0 ? filtered : [all[all.length - 1]];
  }, [all, startWeek]);

  const count = view.length;
  const lastPoint = view[count - 1];
  const firstPoint = view[0];
  const xMin = firstPoint.week;
  const xMax = lastPoint.week;
  const domainSpan = xMax - xMin || 1;

  // Release a pinned inspection when the sliding window moves past it.
  useEffect(() => {
    if (pinnedWeek !== null && (pinnedWeek < xMin - 1e-6 || pinnedWeek > xMax + 1e-6)) {
      setPinnedWeek(null);
    }
  }, [pinnedWeek, xMin, xMax]);

  const chartWidth = Math.max(280, Math.round(width));
  const compact = chartWidth < 560;
  const height = compact ? CHART_HEIGHT_COMPACT : CHART_HEIGHT_DESKTOP;
  const margin = compact
    ? { top: 22, right: 34, bottom: 34, left: 36 }
    : { top: 24, right: 44, bottom: 36, left: 46 };
  const plotW = chartWidth - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  const plotBottom = margin.top + plotH;

  const grassVisible = !hidden.has('grass');
  const rabbitsVisible = !hidden.has('rabbit');
  const foxesVisible = !hidden.has('fox');
  const anyVisible = grassVisible || rabbitsVisible || foxesVisible;
  const anyAnimalVisible = rabbitsVisible || foxesVisible;

  const maxGrass = view.reduce((max, point) => Math.max(max, point.grass), 0);
  const maxAnimals = view.reduce(
    (max, point) =>
      Math.max(
        max,
        rabbitsVisible ? point.rabbits : 0,
        foxesVisible ? point.foxes : 0,
      ),
    0,
  );
  const leftMax = grassVisible ? niceCeil(Math.max(maxGrass * 1.08, 20)) : 100;
  const rightMax = anyAnimalVisible ? niceCeil(Math.max(maxAnimals * 1.12, 4)) : 10;

  const xFor = (week: number) => margin.left + ((week - xMin) / domainSpan) * plotW;
  const yForGrass = (value: number) =>
    margin.top + plotH - (clampNumber(value, 0, leftMax) / leftMax) * plotH;
  const yForAnimal = (value: number) =>
    margin.top + plotH - (clampNumber(value, 0, rightMax) / rightMax) * plotH;

  const findNearest = (week: number): DisplayPoint => {
    let best = view[0];
    let bestDistance = Math.abs(best.week - week);
    for (let i = 1; i < view.length; i += 1) {
      const distance = Math.abs(view[i].week - week);
      if (distance < bestDistance) {
        best = view[i];
        bestDistance = distance;
      }
    }
    return best;
  };

  const activeWeek = hoverWeek ?? pinnedWeek;
  const activePoint = activeWeek !== null ? findNearest(activeWeek) : null;
  const activeIndex = activePoint ? view.indexOf(activePoint) : count - 1;
  const activeX = activePoint ? xFor(activePoint.week) : 0;

  const visibleKeys = SPECIES_ORDER.filter((key) => !hidden.has(key));

  const buildPath = (key: SpeciesKey, getY: (value: number) => number): string =>
    view
      .map((point, index) => {
        const x = xFor(point.week).toFixed(2);
        const y = getY(seriesValue(point, key)).toFixed(2);
        return `${index === 0 ? 'M' : 'L'}${x} ${y}`;
      })
      .join(' ');

  const grassPath = buildPath('grass', yForGrass);
  const rabbitPath = buildPath('rabbit', yForAnimal);
  const foxPath = buildPath('fox', yForAnimal);

  const toggleSeries = (key: SpeciesKey) => {
    setHidden((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const pointerWeek = (event: PointerEvent<SVGRectElement>): DisplayPoint => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = clampNumber((event.clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
    return findNearest(xMin + ratio * domainSpan);
  };

  const handlePointerMove = (event: PointerEvent<SVGRectElement>) => {
    if (event.pointerType === 'touch') return;
    setHoverWeek(pointerWeek(event).week);
  };

  const handlePointerDown = (event: PointerEvent<SVGRectElement>) => {
    const point = pointerWeek(event);
    setPinnedWeek(point.week);
    setHoverWeek(null);
  };

  const singlePoint = count < 2;
  const xTickCount = singlePoint ? 1 : domainSpan < 0.5 ? 3 : compact ? 4 : 5;
  const xTicks = singlePoint
    ? [{ week: xMin, x: margin.left }]
    : Array.from({ length: xTickCount }, (_, index) => {
        const fraction = index / (xTickCount - 1);
        return {
          week: xMin + fraction * domainSpan,
          x: margin.left + fraction * plotW,
        };
      });

  const yTickFractions = [0, 0.25, 0.5, 0.75, 1];

  const tooltipLeft = activePoint
    ? clampNumber(
        activeX > chartWidth * 0.6 ? activeX - 168 : activeX + 14,
        6,
        Math.max(6, chartWidth - 158),
      )
    : 0;

  const sliderValue = clampNumber(activeIndex, 0, Math.max(0, count - 1));
  const sliderFill = count > 1 ? (sliderValue / (count - 1)) * 100 : 100;
  const sliderPoint = activePoint ?? lastPoint;
  const sliderAria = `Inspect history. Week ${sliderPoint.week.toFixed(1)}: grass ${sliderPoint.grass} kilograms, rabbits ${sliderPoint.rabbits}, foxes ${sliderPoint.foxes}.`;

  const atStart = state.week < 0.05 && count <= 1;
  const showHint = !anyVisible || atStart;
  const hintText = !anyVisible
    ? 'All series are hidden. Select a legend item to show it again.'
    : 'Press Play to begin recording population history.';

  const ariaSummary = `Line chart from week ${xMin.toFixed(1)} to week ${xMax.toFixed(1)}. Latest values: grass ${lastPoint.grass} kilograms, rabbits ${lastPoint.rabbits}, foxes ${lastPoint.foxes}.`;

  return (
    <div className="time-chart">
      <div className="chart-legend" role="group" aria-label="Chart series">
        {SPECIES_ORDER.map((key) => {
          const isOff = hidden.has(key);
          return (
            <button
              key={key}
              type="button"
              className={`legend-item ${isOff ? 'is-off' : ''}`}
              aria-pressed={!isOff}
              onClick={() => toggleSeries(key)}
              title={isOff ? `Show ${SPECIES[key].chartLabel}` : `Hide ${SPECIES[key].chartLabel}`}
            >
              <span className={`legend-swatch series-${key}`} aria-hidden="true" />
              <span>{SPECIES[key].chartLabel}</span>
            </button>
          );
        })}
        <span className="legend-note" aria-hidden="true">
          Grass uses the left axis · animals use the right
        </span>
      </div>

      <div className="chart-canvas" ref={ref} style={{ height }}>
        <svg
          width={chartWidth}
          height={height}
          viewBox={`0 0 ${chartWidth} ${height}`}
          role="img"
          aria-label={ariaSummary}
          className="chart-svg"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={margin.left} y={margin.top - 2} width={plotW} height={plotH + 4} />
            </clipPath>
          </defs>

          {/* Horizontal grid and dual axes */}
          {yTickFractions.map((fraction) => {
            const y = margin.top + plotH * (1 - fraction);
            return (
              <g key={fraction}>
                <line
                  x1={margin.left}
                  x2={margin.left + plotW}
                  y1={y}
                  y2={y}
                  className={`chart-grid-line ${fraction === 0 ? 'is-base' : ''}`}
                />
                {grassVisible && (
                  <text x={margin.left - 8} y={y + 3.5} textAnchor="end" className="chart-tick-label">
                    {formatAxisTick(leftMax * fraction)}
                  </text>
                )}
                {anyAnimalVisible && (
                  <text
                    x={margin.left + plotW + 8}
                    y={y + 3.5}
                    textAnchor="start"
                    className="chart-tick-label"
                  >
                    {formatAxisTick(rightMax * fraction)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Axis titles */}
          {grassVisible && (
            <text x={margin.left - 4} y={11} textAnchor="start" className="chart-axis-title series-grass-text">
              Grass (kg)
            </text>
          )}
          {anyAnimalVisible && (
            <text
              x={margin.left + plotW + 4}
              y={11}
              textAnchor="end"
              className="chart-axis-title"
            >
              Animals (count)
            </text>
          )}

          {/* X axis ticks */}
          {xTicks.map((tick, index) => (
            <g key={index}>
              <line
                x1={tick.x}
                x2={tick.x}
                y1={plotBottom}
                y2={plotBottom + 4}
                className="chart-axis-line"
              />
              <text
                x={tick.x}
                y={plotBottom + 18}
                textAnchor={index === 0 ? 'start' : index === xTicks.length - 1 ? 'end' : 'middle'}
                className="chart-tick-label"
              >
                {formatWeekTick(tick.week, domainSpan)}
              </text>
            </g>
          ))}
          <text x={margin.left + plotW} y={height - 3} textAnchor="end" className="chart-axis-caption">
            Simulated time (weeks)
          </text>

          {/* Series lines */}
          <g clipPath={`url(#${clipId})`}>
            {grassVisible && view.length > 1 && (
              <path d={grassPath} className="chart-line series-grass" />
            )}
            {rabbitsVisible && view.length > 1 && (
              <path d={rabbitPath} className="chart-line series-rabbit" />
            )}
            {foxesVisible && view.length > 1 && (
              <path d={foxPath} className="chart-line series-fox" />
            )}

            {activePoint && anyVisible && (
              <line
                x1={activeX}
                x2={activeX}
                y1={margin.top}
                y2={plotBottom}
                className="chart-crosshair"
              />
            )}
          </g>

          {/* Latest point markers */}
          {grassVisible && (
            <circle
              cx={xFor(lastPoint.week)}
              cy={yForGrass(lastPoint.grass)}
              r={activePoint && activePoint.week === lastPoint.week ? 4.6 : 3.3}
              className="chart-dot series-grass"
            />
          )}
          {rabbitsVisible && (
            <circle
              cx={xFor(lastPoint.week)}
              cy={yForAnimal(lastPoint.rabbits)}
              r={activePoint && activePoint.week === lastPoint.week ? 4.6 : 3.3}
              className="chart-dot series-rabbit"
            />
          )}
          {foxesVisible && (
            <circle
              cx={xFor(lastPoint.week)}
              cy={yForAnimal(lastPoint.foxes)}
              r={activePoint && activePoint.week === lastPoint.week ? 4.6 : 3.3}
              className="chart-dot series-fox"
            />
          )}

          {/* Inspected point markers */}
          {activePoint && activePoint.week !== lastPoint.week && (
            <>
              {grassVisible && (
                <circle
                  cx={activeX}
                  cy={yForGrass(activePoint.grass)}
                  r={4.3}
                  className="chart-dot series-grass"
                />
              )}
              {rabbitsVisible && (
                <circle
                  cx={activeX}
                  cy={yForAnimal(activePoint.rabbits)}
                  r={4.3}
                  className="chart-dot series-rabbit"
                />
              )}
              {foxesVisible && (
                <circle
                  cx={activeX}
                  cy={yForAnimal(activePoint.foxes)}
                  r={4.3}
                  className="chart-dot series-fox"
                />
              )}
            </>
          )}

          {/* Interaction layer */}
          <rect
            x={margin.left}
            y={margin.top}
            width={plotW}
            height={plotH}
            fill="transparent"
            pointerEvents="all"
            className="chart-hit-area"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverWeek(null)}
            onPointerDown={handlePointerDown}
          />
        </svg>

        {showHint && (
          <div className="chart-hint" style={{ left: margin.left + 12, top: margin.top + 14 }}>
            {hintText}
          </div>
        )}

        {activePoint && anyVisible && (
          <div
            className="chart-tooltip"
            style={{ left: tooltipLeft, top: 6 }}
            role="status"
            aria-live="off"
          >
            <div className="tooltip-week">Week {activePoint.week.toFixed(1)}</div>
            {visibleKeys.map((key) => (
              <div className="tooltip-row" key={key}>
                <span className="tooltip-name">
                  <span className={`tooltip-dot series-${key}`} aria-hidden="true" />
                  {key === 'grass' ? 'Grass' : key === 'rabbit' ? 'Rabbits' : 'Foxes'}
                </span>
                <span className="tooltip-value">
                  {seriesValue(activePoint, key)}
                  {key === 'grass' ? ' kg' : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="chart-inspector">
        <div className="inspector-row">
          <label htmlFor="history-inspector" className="inspector-label">
            Inspect history
          </label>
          <span className="inspector-readout">
            {activePoint ? `Week ${activePoint.week.toFixed(1)}` : `Live · Week ${state.week.toFixed(1)}`}
          </span>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setPinnedWeek(null);
              setHoverWeek(null);
            }}
            disabled={pinnedWeek === null}
          >
            Return to live
          </button>
        </div>
        <input
          id="history-inspector"
          className="range-input inspector-range"
          type="range"
          min={0}
          max={Math.max(0, count - 1)}
          step={1}
          value={sliderValue}
          disabled={count < 2}
          style={{ '--fill': `${sliderFill}%` } as CSSProperties}
          aria-valuetext={sliderAria}
          onChange={(event) => {
            const index = Number(event.target.value);
            const point = view[index];
            if (point) {
              setPinnedWeek(point.week);
              setHoverWeek(null);
            }
          }}
        />
        <div className="inspector-bounds" aria-hidden="true">
          <span>Week {xMin.toFixed(0)}</span>
          <span>Hover or tap the chart, or drag the slider, to read past values.</span>
          <span>Week {xMax.toFixed(0)}</span>
        </div>
      </div>
    </div>
  );
}
