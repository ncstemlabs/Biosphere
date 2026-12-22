/**
 * Biosphere grassland model
 * -------------------------
 * A deterministic, fixed-step ecological model with three species:
 * grass (producer), rabbits (primary consumer), and foxes (secondary consumer).
 *
 * Time is measured in weeks. Grass is measured in kilograms of dry biomass
 * per plot. Rabbits and foxes are counts (continuous in the model, displayed
 * as whole animals). All rates are per week unless noted.
 *
 * The model is intentionally small enough to explain in a classroom. Every
 * term maps to a biological process: photosynthesis, logistic growth, grazing,
 * breeding, starvation, predation, and thermal stress.
 */

export type SpeciesKey = 'grass' | 'rabbit' | 'fox';

export interface Environment {
  /** Mean air temperature in degrees Celsius. */
  temperature: number;
  /** Rainfall in millimetres per week. */
  rainfall: number;
  /** Sunlight as a percentage of full sun. */
  sunlight: number;
}

export interface InitialPopulations {
  grass: number;
  rabbits: number;
  foxes: number;
}

export interface Populations {
  grass: number;
  rabbits: number;
  foxes: number;
}

export interface SimState extends Populations {
  /** Elapsed simulated time in weeks. */
  week: number;
}

export interface HistoryPoint extends Populations {
  week: number;
}

export interface EnvironmentFactors {
  /** Fraction of maximum grass growth supported by sunlight (0–1). */
  light: number;
  /** Rainfall multiplier for grass growth (0–1). */
  rain: number;
  /** Temperature performance for grass (0–1). */
  grassTemperature: number;
  /** Combined environmental factor for grass growth (0–1). */
  grassGrowth: number;
  /** Temperature performance for rabbits (0–1). */
  rabbitTemperature: number;
  /** Temperature performance for foxes (0–1). */
  foxTemperature: number;
  /** Environmental carrying capacity for grass in kg. */
  grassCarryingCapacity: number;
}

export interface ModelParameters {
  fixedStepWeeks: number;
  weeksPerSecond: number;
  /** Grass */
  grassMaxBiomass: number;
  grassGrowthRate: number;
  grassSeedInflow: number;
  /** Rabbits */
  rabbitMaxIntake: number;
  rabbitHalfSaturation: number;
  rabbitMaintenance: number;
  rabbitConversion: number;
  rabbitBaseDeath: number;
  rabbitThermalDeath: number;
  rabbitStarvationDeath: number;
  /** Foxes */
  foxMaxKill: number;
  foxHalfSaturation: number;
  foxMaintenance: number;
  foxConversion: number;
  foxBaseDeath: number;
  foxThermalDeath: number;
  foxStarvationDeath: number;
  foxDensityDeath: number;
  /** A lone animal below this count cannot find a mate and dies out. */
  minimumViablePopulations: number;
}

export const MODEL: ModelParameters = {
  fixedStepWeeks: 0.02,
  weeksPerSecond: 1,

  grassMaxBiomass: 750,
  grassGrowthRate: 0.4,
  grassSeedInflow: 0.6,

  rabbitMaxIntake: 2.42,
  rabbitHalfSaturation: 78,
  rabbitMaintenance: 0.77,
  rabbitConversion: 0.16,
  rabbitBaseDeath: 0.065,
  rabbitThermalDeath: 0.36,
  rabbitStarvationDeath: 0.9,

  foxMaxKill: 0.9,
  foxHalfSaturation: 18,
  foxMaintenance: 0.155,
  foxConversion: 0.18,
  foxBaseDeath: 0.025,
  foxThermalDeath: 0.36,
  foxStarvationDeath: 0.5,
  foxDensityDeath: 0.006,

  minimumViablePopulations: 0.5,
};

export const THERMAL_OPTIMA = {
  grass: { optimum: 22, tolerance: 15 },
  rabbit: { optimum: 18, tolerance: 13 },
  fox: { optimum: 16, tolerance: 13 },
} as const;

export const RAIN_OPTIMUM = 35;

export const DEFAULT_ENVIRONMENT: Environment = {
  temperature: 18,
  rainfall: 35,
  sunlight: 70,
};

export const DEFAULT_INITIAL_POPULATIONS: InitialPopulations = {
  grass: 420,
  rabbits: 24,
  foxes: 6,
};

export const CONTROL_LIMITS = {
  temperature: { min: -5, max: 40, step: 1, unit: '°C' },
  rainfall: { min: 0, max: 80, step: 1, unit: 'mm / week' },
  sunlight: { min: 0, max: 100, step: 1, unit: '%' },
  initialGrass: { min: 60, max: 600, step: 10, unit: 'kg' },
  initialRabbits: { min: 0, max: 60, step: 1, unit: 'rabbits' },
  initialFoxes: { min: 0, max: 20, step: 1, unit: 'foxes' },
} as const;

export const ADD_REMOVE_STEPS = {
  grass: 50,
  rabbit: 1,
  fox: 1,
} as const;

export interface SpeciesInfo {
  key: SpeciesKey;
  name: string;
  plural: string;
  trophicLevel: string;
  trophicRank: string;
  role: string;
  foods: string[];
  relationships: string[];
  unit: string;
  chartLabel: string;
}

export const SPECIES: Record<SpeciesKey, SpeciesInfo> = {
  grass: {
    key: 'grass',
    name: 'Grass',
    plural: 'Grass',
    trophicLevel: 'Producer',
    trophicRank: 'Trophic level 1',
    role: 'Grass captures sunlight and converts it into biomass through photosynthesis. It forms the energy base of the whole food web and shelters small animals.',
    foods: ['Sunlight', 'Water', 'Nutrients from the soil'],
    relationships: [
      'Competes with other grass for light, water, and space.',
      'Is eaten by rabbits — the main food source for the herbivore population.',
      'Its growth is limited by sunlight, rainfall, and temperature.',
    ],
    unit: 'kg biomass',
    chartLabel: 'Grass (kg)',
  },
  rabbit: {
    key: 'rabbit',
    name: 'Rabbit',
    plural: 'Rabbits',
    trophicLevel: 'Primary consumer',
    trophicRank: 'Trophic level 2',
    role: 'Rabbits are herbivores that turn grass into animal tissue. They breed quickly when food is plentiful and become the main prey for foxes.',
    foods: ['Grass (leaves and stems)'],
    relationships: [
      'Eats grass; heavy grazing can keep grass biomass low.',
      'Hunted by foxes — the main cause of rabbit mortality here.',
      'Reproduces faster when grass is abundant and temperatures are mild.',
    ],
    unit: 'rabbits',
    chartLabel: 'Rabbits',
  },
  fox: {
    key: 'fox',
    name: 'Fox',
    plural: 'Foxes',
    trophicLevel: 'Secondary consumer',
    trophicRank: 'Trophic level 3',
    role: 'Foxes are carnivores that hunt rabbits. They keep herbivore numbers in check and depend on a steady supply of prey to breed.',
    foods: ['Rabbits'],
    relationships: [
      'Hunts rabbits; this predation limits the rabbit population.',
      'Depends on rabbits for energy — too few rabbits cause foxes to starve.',
      'Can cause a trophic cascade: fewer foxes may mean more rabbits and less grass.',
    ],
    unit: 'foxes',
    chartLabel: 'Foxes',
  },
};

export const SPECIES_ORDER: SpeciesKey[] = ['grass', 'rabbit', 'fox'];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Gaussian performance curve: 1 at the optimum, falling toward 0 away from it. */
export function thermalPerformance(
  temperature: number,
  optimum: number,
  tolerance: number,
): number {
  const z = (temperature - optimum) / tolerance;
  return Math.exp(-z * z);
}

/** Sunlight response with diminishing returns. Full sun = 1, darkness = 0. */
export function lightResponse(sunlightPercent: number): number {
  const s = clamp(sunlightPercent, 0, 100) / 100;
  return 0.55 * s + 0.45 * Math.sqrt(s);
}

/** Rain response for grass: dry below 35 mm/wk, slightly leached above it. */
export function rainResponse(rainfall: number): number {
  const rain = Math.max(0, rainfall);
  if (rain <= RAIN_OPTIMUM) return rain / RAIN_OPTIMUM;
  return 1 - 0.35 * Math.pow((rain - RAIN_OPTIMUM) / 45, 1.4);
}

/** All environmental multipliers implied by the current conditions. */
export function environmentFactors(env: Environment): EnvironmentFactors {
  const light = lightResponse(env.sunlight);
  const rain = rainResponse(env.rainfall);
  const grassTemperature = thermalPerformance(
    env.temperature,
    THERMAL_OPTIMA.grass.optimum,
    THERMAL_OPTIMA.grass.tolerance,
  );
  const grassGrowth = light * rain * grassTemperature;
  return {
    light,
    rain,
    grassTemperature,
    grassGrowth,
    rabbitTemperature: thermalPerformance(
      env.temperature,
      THERMAL_OPTIMA.rabbit.optimum,
      THERMAL_OPTIMA.rabbit.tolerance,
    ),
    foxTemperature: thermalPerformance(
      env.temperature,
      THERMAL_OPTIMA.fox.optimum,
      THERMAL_OPTIMA.fox.tolerance,
    ),
    grassCarryingCapacity: MODEL.grassMaxBiomass * grassGrowth,
  };
}

/** Continuous rates of change (per week) at a given population state. */
export function populationRates(state: Populations, env: Environment): Populations {
  const f = environmentFactors(env);
  const grass = Math.max(0, state.grass);
  const rabbits = Math.max(0, state.rabbits);
  const foxes = Math.max(0, state.foxes);

  // --- Grass: logistic growth toward an environment-limited carrying capacity ---
  // K = Kmax × (light × rain × temperature). Growth slows smoothly as grass
  // approaches K and reverses when biomass is above K. The per-capita decline
  // is capped so a sudden shortage never makes the numerical model unstable.
  const carryingCapacity = Math.max(MODEL.grassMaxBiomass * f.grassGrowth, 0.5);
  const rawPerCapitaGrowth = MODEL.grassGrowthRate * (1 - grass / carryingCapacity);
  const perCapitaGrowth = clamp(
    rawPerCapitaGrowth,
    -MODEL.grassGrowthRate * 2,
    MODEL.grassGrowthRate,
  );
  const logistic = grass * perCapitaGrowth;
  // A small seed bank lets grass recolonise after heavy grazing or drought,
  // but only while environmental conditions allow growth.
  const seedRain =
    MODEL.grassSeedInflow * f.grassGrowth * Math.max(0, 1 - grass / carryingCapacity);

  // --- Rabbits: Holling type II grazing, surplus-energy breeding ---
  const perRabbitIntake = (MODEL.rabbitMaxIntake * grass) / (grass + MODEL.rabbitHalfSaturation);
  const grassEaten = rabbits * perRabbitIntake;
  const rabbitSurplus = Math.max(0, grassEaten - rabbits * MODEL.rabbitMaintenance);
  const rabbitBirths = MODEL.rabbitConversion * rabbitSurplus * f.rabbitTemperature;
  const rabbitEnergyDeficit = clamp(
    (MODEL.rabbitMaintenance - perRabbitIntake) / MODEL.rabbitMaintenance,
    0,
    1,
  );
  const rabbitDeaths =
    rabbits *
    (MODEL.rabbitBaseDeath +
      MODEL.rabbitThermalDeath * (1 - f.rabbitTemperature) +
      MODEL.rabbitStarvationDeath * rabbitEnergyDeficit);

  // --- Foxes: Holling type II predation on rabbits, surplus-energy breeding ---
  const killsPerFox = (MODEL.foxMaxKill * rabbits) / (rabbits + MODEL.foxHalfSaturation);
  const rabbitsKilled = foxes * killsPerFox;
  const foxSurplus = Math.max(0, rabbitsKilled - foxes * MODEL.foxMaintenance);
  const foxBirths = MODEL.foxConversion * foxSurplus * f.foxTemperature;
  const foxEnergyDeficit = clamp(
    (MODEL.foxMaintenance - killsPerFox) / MODEL.foxMaintenance,
    0,
    1,
  );
  const foxDeaths =
    foxes *
      (MODEL.foxBaseDeath +
        MODEL.foxThermalDeath * (1 - f.foxTemperature) +
        MODEL.foxStarvationDeath * foxEnergyDeficit) +
    MODEL.foxDensityDeath * foxes * foxes;

  return {
    grass: logistic + seedRain - grassEaten,
    rabbits: rabbitBirths - rabbitDeaths - rabbitsKilled,
    foxes: foxBirths - foxDeaths,
  };
}

function addScaled(state: Populations, rates: Populations, scale: number): Populations {
  return {
    grass: state.grass + rates.grass * scale,
    rabbits: state.rabbits + rates.rabbits * scale,
    foxes: state.foxes + rates.foxes * scale,
  };
}

/**
 * Advance the model by one fixed step using fourth-order Runge–Kutta.
 * The result depends only on the previous state, environment, and dt.
 */
export function stepEcosystem(
  state: SimState,
  env: Environment,
  dt: number = MODEL.fixedStepWeeks,
): SimState {
  const base: Populations = {
    grass: Math.max(0, state.grass),
    rabbits: Math.max(0, state.rabbits),
    foxes: Math.max(0, state.foxes),
  };
  const k1 = populationRates(base, env);
  const k2 = populationRates(addScaled(base, k1, dt / 2), env);
  const k3 = populationRates(addScaled(base, k2, dt / 2), env);
  const k4 = populationRates(addScaled(base, k3, dt), env);

  const next: SimState = {
    week: state.week + dt,
    grass: base.grass + (dt / 6) * (k1.grass + 2 * k2.grass + 2 * k3.grass + k4.grass),
    rabbits:
      base.rabbits + (dt / 6) * (k1.rabbits + 2 * k2.rabbits + 2 * k3.rabbits + k4.rabbits),
    foxes: base.foxes + (dt / 6) * (k1.foxes + 2 * k2.foxes + 2 * k3.foxes + k4.foxes),
  };

  // Clamp to zero. A lone surviving animal cannot find a mate (Allee effect).
  next.grass = Math.max(0, next.grass);
  next.rabbits = Math.max(0, next.rabbits);
  next.foxes = Math.max(0, next.foxes);
  const mvp = MODEL.minimumViablePopulations;
  if (next.rabbits < mvp) next.rabbits = 0;
  if (next.foxes < mvp) next.foxes = 0;

  return next;
}

/** Create the starting state from initial populations. */
export function createInitialState(initial: InitialPopulations): SimState {
  return {
    week: 0,
    grass: Math.max(0, initial.grass),
    rabbits: Math.max(0, Math.round(initial.rabbits)),
    foxes: Math.max(0, Math.round(initial.foxes)),
  };
}

export function toHistoryPoint(state: SimState): HistoryPoint {
  return {
    week: state.week,
    grass: state.grass,
    rabbits: state.rabbits,
    foxes: state.foxes,
  };
}

/** Display counts are rounded, but the model keeps fractional animals. */
export function displayPopulations(state: Populations): Populations {
  return {
    grass: Math.max(0, Math.round(state.grass)),
    rabbits: Math.max(0, Math.round(state.rabbits)),
    foxes: Math.max(0, Math.round(state.foxes)),
  };
}

/** Add or remove organisms immediately. Grass changes are biomass, others are animals. */
export function adjustPopulation(
  state: SimState,
  species: SpeciesKey,
  delta: number,
): SimState {
  if (species === 'grass') {
    return { ...state, grass: clamp(state.grass + delta, 0, 1600) };
  }
  if (species === 'rabbit') {
    return { ...state, rabbits: clamp(state.rabbits + delta, 0, 120) };
  }
  return { ...state, foxes: clamp(state.foxes + delta, 0, 40) };
}

/** A short, human-readable interpretation of current conditions. */
export function habitatSummary(env: Environment): {
  label: string;
  tone: 'good' | 'fair' | 'poor';
  grassGrowthPercent: number;
} {
  const factors = environmentFactors(env);
  const percent = Math.round(factors.grassGrowth * 100);
  if (percent >= 62) return { label: 'Favourable', tone: 'good', grassGrowthPercent: percent };
  if (percent >= 32) return { label: 'Stressed', tone: 'fair', grassGrowthPercent: percent };
  return { label: 'Harsh', tone: 'poor', grassGrowthPercent: percent };
}

export function formatWeek(week: number): string {
  if (week >= 100) return week.toFixed(0);
  return week.toFixed(1);
}
