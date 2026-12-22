import type { HistoryPoint, SimState } from '../../simulation/model';

export interface DisplayPoint {
  week: number;
  grass: number;
  rabbits: number;
  foxes: number;
}

/** Round populations for display and append the live simulation point. */
export function buildDisplaySeries(history: HistoryPoint[], state: SimState): DisplayPoint[] {
  const points: DisplayPoint[] = [];
  for (const point of history) {
    const rounded: DisplayPoint = {
      week: point.week,
      grass: Math.max(0, Math.round(point.grass)),
      rabbits: Math.max(0, Math.round(point.rabbits)),
      foxes: Math.max(0, Math.round(point.foxes)),
    };
    const last = points[points.length - 1];
    if (!last) {
      points.push(rounded);
    } else if (rounded.week > last.week + 1e-6) {
      points.push(rounded);
    } else {
      points[points.length - 1] = { ...rounded, week: last.week };
    }
  }

  const live: DisplayPoint = {
    week: state.week,
    grass: Math.max(0, Math.round(state.grass)),
    rabbits: Math.max(0, Math.round(state.rabbits)),
    foxes: Math.max(0, Math.round(state.foxes)),
  };
  const last = points[points.length - 1];
  if (!last) {
    points.push(live);
  } else if (live.week - last.week > 0.04) {
    points.push(live);
  } else {
    points[points.length - 1] = { ...live, week: Math.max(last.week, live.week) };
  }
  return points;
}

/** Round an axis maximum up to a clean number. */
export function niceCeil(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const exponent = Math.floor(Math.log10(value));
  const base = 10 ** exponent;
  const fraction = value / base;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const next = steps.find((step) => fraction <= step + 1e-9) ?? 10;
  return next * base;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatAxisTick(value: number): string {
  if (Math.abs(value - Math.round(value)) < 1e-6) return String(Math.round(value));
  return value.toFixed(1).replace(/\.0$/, '');
}

export function formatWeekTick(week: number, span: number): string {
  if (span < 0.5) return week.toFixed(2);
  if (span < 8) {
    const rounded = Math.round(week * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  }
  return String(Math.round(week));
}
