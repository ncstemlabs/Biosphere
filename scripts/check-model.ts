/**
 * Scientific checks for the Biosphere grassland model.
 * Run with: npm run check:model
 */
import {
  DEFAULT_ENVIRONMENT,
  DEFAULT_INITIAL_POPULATIONS,
  MODEL,
  adjustPopulation,
  createInitialState,
  displayPopulations,
  environmentFactors,
  stepEcosystem,
  type Environment,
  type InitialPopulations,
  type SimState,
} from '../src/simulation/model.ts';

interface RunSummary {
  end: SimState;
  minGrass: number;
  maxGrass: number;
  minRabbits: number;
  maxRabbits: number;
  minFoxes: number;
  maxFoxes: number;
  meanGrass: number;
  meanRabbits: number;
  meanFoxes: number;
  extinctAt: number;
}

function run(env: Environment, initial: InitialPopulations, weeks: number): RunSummary {
  let state = createInitialState(initial);
  const steps = Math.round(weeks / MODEL.fixedStepWeeks);
  const sampleEvery = Math.max(1, Math.round(1 / MODEL.fixedStepWeeks));
  const grass: number[] = [];
  const rabbits: number[] = [];
  const foxes: number[] = [];
  let extinctAt = 0;
  for (let i = 0; i < steps; i++) {
    state = stepEcosystem(state, env);
    if ((i + 1) % sampleEvery === 0) {
      grass.push(state.grass);
      rabbits.push(state.rabbits);
      foxes.push(state.foxes);
      if (!extinctAt && state.week > 5 && (state.rabbits === 0 || state.foxes === 0 || state.grass < 5)) {
        extinctAt = state.week;
      }
    }
  }
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  return {
    end: state,
    minGrass: Math.min(...grass),
    maxGrass: Math.max(...grass),
    minRabbits: Math.min(...rabbits),
    maxRabbits: Math.max(...rabbits),
    minFoxes: Math.min(...foxes),
    maxFoxes: Math.max(...foxes),
    meanGrass: mean(grass),
    meanRabbits: mean(rabbits),
    meanFoxes: mean(foxes),
    extinctAt,
  };
}

const failures: string[] = [];
function check(name: string, condition: boolean, detail: string) {
  if (condition) {
    console.log(`  PASS  ${name} — ${detail}`);
  } else {
    failures.push(`${name}: ${detail}`);
    console.log(`  FAIL  ${name} — ${detail}`);
  }
}

function n(value: number, digits = 1) {
  return value.toFixed(digits);
}

console.log('Environment multipliers at default conditions:');
const factors = environmentFactors(DEFAULT_ENVIRONMENT);
console.log(
  `  light ${n(factors.light, 2)}, rain ${n(factors.rain, 2)}, grass temperature ${n(factors.grassTemperature, 2)}, combined ${n(factors.grassGrowth, 2)}, K ${n(factors.grassCarryingCapacity, 0)} kg\n`,
);

console.log('Default grassland, 160 weeks:');
const baseline = run(DEFAULT_ENVIRONMENT, DEFAULT_INITIAL_POPULATIONS, 160);
console.log(
  `  end G ${n(baseline.end.grass, 0)} kg, R ${n(baseline.end.rabbits)}, F ${n(baseline.end.foxes)} | grass ${n(baseline.minGrass, 0)}–${n(baseline.maxGrass, 0)}, rabbits ${n(baseline.minRabbits, 1)}–${n(baseline.maxRabbits, 1)}, foxes ${n(baseline.minFoxes, 1)}–${n(baseline.maxFoxes, 1)}\n`,
);

console.log('Checks:');
check(
  'Default coexistence',
  baseline.minGrass > 50 && baseline.minRabbits > 5 && baseline.minFoxes > 2 && baseline.extinctAt === 0,
  `all three species survive 160 weeks with none extinct`,
);
check('Default dynamics', baseline.maxGrass - baseline.minGrass > 40, 'populations change over time instead of staying at a fixed point');
check('Display rounding', Number.isInteger(displayPopulations(baseline.end).rabbits), 'populations display as whole organisms');

// Determinism: identical state and inputs give identical outputs.
let a = createInitialState(DEFAULT_INITIAL_POPULATIONS);
let b = createInitialState(DEFAULT_INITIAL_POPULATIONS);
for (let i = 0; i < 4000; i++) {
  a = stepEcosystem(a, DEFAULT_ENVIRONMENT);
  b = stepEcosystem(b, DEFAULT_ENVIRONMENT);
}
check('Determinism', JSON.stringify(a) === JSON.stringify(b), 'two identical 80-week runs match exactly');
check(
  'Validity',
  [a.grass, a.rabbits, a.foxes].every((v) => Number.isFinite(v) && v >= 0),
  'biomass and populations are finite and never negative',
);

// Environmental effects.
const dry = run({ ...DEFAULT_ENVIRONMENT, rainfall: 15 }, DEFAULT_INITIAL_POPULATIONS, 60);
const baseline60 = run(DEFAULT_ENVIRONMENT, DEFAULT_INITIAL_POPULATIONS, 60);
check(
  'Less rain lowers grass',
  dry.meanGrass < baseline60.meanGrass * 0.85,
  `mean grass ${n(dry.meanGrass, 0)} kg vs ${n(baseline60.meanGrass, 0)} kg at 35 mm/week`,
);
check(
  'Drought lowers consumers',
  dry.meanRabbits < baseline60.meanRabbits * 0.75 && dry.meanFoxes < baseline60.meanFoxes,
  `mean rabbits ${n(dry.meanRabbits)} vs ${n(baseline60.meanRabbits)}, foxes ${n(dry.meanFoxes)} vs ${n(baseline60.meanFoxes)}`,
);

const dim = run({ ...DEFAULT_ENVIRONMENT, sunlight: 25 }, DEFAULT_INITIAL_POPULATIONS, 60);
check(
  'Less sun lowers grass and consumers',
  dim.meanGrass < baseline60.meanGrass * 0.85 && dim.meanRabbits < baseline60.meanRabbits,
  `mean grass ${n(dim.meanGrass, 0)} kg vs ${n(baseline60.meanGrass, 0)} kg; rabbits ${n(dim.meanRabbits)} vs ${n(baseline60.meanRabbits)}`,
);

const hot = run({ ...DEFAULT_ENVIRONMENT, temperature: 36 }, DEFAULT_INITIAL_POPULATIONS, 40);
check(
  'Extreme heat harms survival',
  hot.end.rabbits === 0 && hot.end.foxes === 0 && hot.extinctAt > 0 && hot.minGrass > 0,
  `rabbits and foxes die out by week ${n(hot.extinctAt, 0)}; grass remains at ${n(hot.end.grass, 0)} kg`,
);

const cold = run({ ...DEFAULT_ENVIRONMENT, temperature: 0 }, DEFAULT_INITIAL_POPULATIONS, 40);
check(
  'Extreme cold harms survival and growth',
  cold.end.rabbits === 0 && cold.end.foxes === 0 && cold.meanGrass < baseline60.meanGrass * 0.6,
  `consumers die out by week ${n(cold.extinctAt, 0)}; mean grass ${n(cold.meanGrass, 0)} kg`,
);

// Species interactions.
const noFoxes = run(DEFAULT_ENVIRONMENT, { ...DEFAULT_INITIAL_POPULATIONS, foxes: 0 }, 25);
const withFoxes = run(DEFAULT_ENVIRONMENT, DEFAULT_INITIAL_POPULATIONS, 25);
check(
  'Foxes limit rabbits',
  noFoxes.maxRabbits > withFoxes.maxRabbits * 1.5,
  `without foxes rabbits peak at ${n(noFoxes.maxRabbits, 1)} vs ${n(withFoxes.maxRabbits, 1)} with foxes`,
);
check(
  'No foxes causes overgrazing',
  noFoxes.minGrass < withFoxes.minGrass * 0.5,
  `grass falls to ${n(noFoxes.minGrass, 0)} kg without foxes vs ${n(withFoxes.minGrass, 0)} kg with foxes`,
);

const noRabbits = run(DEFAULT_ENVIRONMENT, { ...DEFAULT_INITIAL_POPULATIONS, rabbits: 0 }, 40);
check(
  'Foxes depend on rabbits',
  noRabbits.end.foxes === 0 && noRabbits.extinctAt > 0 && noRabbits.extinctAt < 25,
  `foxes starve out by week ${n(noRabbits.extinctAt, 0)} when rabbits are absent`,
);

const noRabbitsNoFoxes = run(DEFAULT_ENVIRONMENT, { grass: 120, rabbits: 0, foxes: 0 }, 40);
check(
  'Grass grows toward carrying capacity',
  noRabbitsNoFoxes.end.grass > factors.grassCarryingCapacity * 0.95 && noRabbitsNoFoxes.end.grass <= factors.grassCarryingCapacity + 1,
  `grass reaches ${n(noRabbitsNoFoxes.end.grass, 0)} kg, near K = ${n(factors.grassCarryingCapacity, 0)} kg`,
);

// Timestep independence check: halving dt should change the 80-week outcome only slightly.
let fine = createInitialState(DEFAULT_INITIAL_POPULATIONS);
let coarse = createInitialState(DEFAULT_INITIAL_POPULATIONS);
for (let i = 0; i < 2000; i++) fine = stepEcosystem(fine, DEFAULT_ENVIRONMENT, 0.01);
for (let i = 0; i < 1000; i++) coarse = stepEcosystem(coarse, DEFAULT_ENVIRONMENT, 0.02);
const relR = Math.abs(fine.rabbits - coarse.rabbits) / Math.max(fine.rabbits, 1);
const relF = Math.abs(fine.foxes - coarse.foxes) / Math.max(fine.foxes, 1);
check(
  'Timestep accuracy',
  relR < 0.05 && relF < 0.05,
  `halving the step changes rabbits by ${(relR * 100).toFixed(2)}% and foxes by ${(relF * 100).toFixed(2)}% at 40 weeks`,
);

// Direct manipulation helpers.
const edited = adjustPopulation(adjustPopulation(createInitialState(DEFAULT_INITIAL_POPULATIONS), 'rabbit', 1), 'fox', -2);
check(
  'Direct add and remove',
  edited.rabbits === 25 && edited.foxes === 4 && adjustPopulation(edited, 'grass', -500).grass === 0,
  'helpers add and remove animals immediately and clamp at zero',
);

if (failures.length > 0) {
  console.error(`\n${failures.length} model check(s) failed.`);
  process.exitCode = 1;
} else {
  console.log('\nAll model checks passed.');
}
