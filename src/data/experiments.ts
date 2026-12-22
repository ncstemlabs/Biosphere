import {
  DEFAULT_ENVIRONMENT,
  DEFAULT_INITIAL_POPULATIONS,
  type Environment,
  type InitialPopulations,
} from '../simulation/model';

export type ExperimentDifficulty = 'Foundation' | 'Intermediate' | 'Advanced';

export interface ExperimentSetup {
  environment: Environment;
  initial: InitialPopulations;
}

export interface ExperimentComparison {
  label: string;
  setup: ExperimentSetup;
  labPrompt: string;
}

export interface Experiment {
  id: string;
  number: string;
  title: string;
  concept: string;
  difficulty: ExperimentDifficulty;
  duration: string;
  runLength: string;
  summary: string;
  question: string;
  hypothesis: string;
  steps: string[];
  notice: string[];
  explanation: string;
  modelNote: string;
  setup: ExperimentSetup;
  labPrompt: string;
  comparison?: ExperimentComparison;
}

const DEFAULT_SETUP: ExperimentSetup = {
  environment: { ...DEFAULT_ENVIRONMENT },
  initial: { ...DEFAULT_INITIAL_POPULATIONS },
};

function withEnv(environment: Partial<Environment>): ExperimentSetup {
  return {
    environment: { ...DEFAULT_ENVIRONMENT, ...environment },
    initial: { ...DEFAULT_INITIAL_POPULATIONS },
  };
}

function withInitial(initial: Partial<InitialPopulations>): ExperimentSetup {
  return {
    environment: { ...DEFAULT_ENVIRONMENT },
    initial: { ...DEFAULT_INITIAL_POPULATIONS, ...initial },
  };
}

export const EXPERIMENTS: Experiment[] = [
  {
    id: 'predator-prey',
    number: '01',
    title: 'Predators and prey cycles',
    concept: 'Predator–prey feedback',
    difficulty: 'Foundation',
    duration: '8–10 min',
    runLength: 'Up to 100 weeks',
    summary:
      'Remove the top predator and watch what happens to rabbits and grass. Then bring foxes back and compare the two runs.',
    question: 'How do foxes change the size and stability of a rabbit population?',
    hypothesis:
      'Without foxes, rabbits will grow quickly, eat more grass, and then crash when food runs short. With foxes, rabbit numbers should stay lower and the grassland should keep more cover.',
    steps: [
      'Load the no-fox grassland. Before you press Play, predict what will happen to rabbits and grass over the next 40 weeks.',
      'Start the simulation at 1× speed. Watch until rabbits reach a clear peak or until about 40 weeks have passed. Pause and note the highest rabbit count and the lowest grass biomass.',
      'Open Experiments again and load “Compare with 6 foxes” from this guide. This resets the meadow with the same conditions, but adds six foxes.',
      'Run the comparison for the same number of weeks. Compare the rabbit peaks and the amount of grass in both runs. Use the “Comparison” chart to check the change from each run’s starting point.',
    ],
    notice: [
      'Without foxes, rabbits overshoot the food supply. Grass falls sharply, and the rabbit population crashes soon after.',
      'With foxes, rabbits are eaten before their population can reach the same peak. Grass keeps more biomass, so the system is less likely to collapse.',
      'Predator and prey numbers rise and fall with a delay. The delay is what creates cycles rather than a flat line.',
    ],
    explanation:
      'Foxes are a density-dependent check on rabbits: when rabbits are common, each fox catches more prey, so foxes breed more and remove more rabbits. This negative feedback keeps the herbivore population below the level where it would strip the grassland bare. Without that check, rabbits can overshoot the grass supply. Their population then crashes through starvation, and the meadow has to recover before rabbits can build up again.',
    modelNote:
      'Fox predation follows a saturating (Holling type II) response: a fox can only eat so many rabbits per week. Foxes breed only when their prey intake exceeds maintenance needs. Rabbit births respond in the same way to grass intake.',
    setup: withInitial({ foxes: 0 }),
    labPrompt:
      'Press Play and watch rabbits and grass for about 40 weeks. Then open the guide again to load the comparison with foxes.',
    comparison: {
      label: 'Compare with 6 foxes',
      setup: DEFAULT_SETUP,
      labPrompt:
        'Press Play and run for about 40 weeks. Compare the rabbit peaks and the grass lows with your no-fox run.',
    },
  },
  {
    id: 'rainfall',
    number: '02',
    title: 'When rain becomes the limit',
    concept: 'Limiting factors · rainfall',
    difficulty: 'Foundation',
    duration: '6–8 min',
    runLength: 'Up to 80 weeks',
    summary:
      'Reduce rainfall and trace the effect from grass growth to rabbits and foxes. Then compare the dry meadow with the default climate.',
    question: 'How does a drier climate change the meadow from the bottom of the food web upward?',
    hypothesis:
      'Less rain will lower the amount of grass the meadow can support. Rabbits will have less food, and foxes will have fewer rabbits to hunt.',
    steps: [
      'Load the dry grassland (15 mm of rain per week, compared with 35 mm in the default climate).',
      'Run the simulation at 2× for about 40 weeks. Pause and record grass biomass, rabbits, and foxes. Look at the trend, not only the final number.',
      'Load “Compare with 35 mm/week” from this guide and run for the same 40 weeks.',
      'Place the two charts side by side in your notes. Which species responds first? Which responds most strongly?',
    ],
    notice: [
      'Grass biomass settles at a much lower level in the dry meadow.',
      'Rabbits are fewer, and foxes decline as their prey becomes scarce.',
      'A change in an abiotic factor (rain) becomes a change in the living community through food and energy.',
    ],
    explanation:
      'Water limits photosynthesis. In this model, the grass carrying capacity is multiplied by a rain response that rises to 1 at 35 mm per week and falls toward 0 as rain approaches 0. With a smaller standing crop of grass, each rabbit finds less food, so births fall and starvation deaths rise. Foxes then face fewer prey, so their numbers decline as well. The effect travels up the food web.',
    modelNote:
      'Below 35 mm per week, the rain multiplier is rain ÷ 35. Above 35 mm per week, growth declines slightly because of leaching and waterlogging, reaching about 0.65 at 80 mm per week.',
    setup: withEnv({ rainfall: 15 }),
    labPrompt:
      'Press Play at 2× speed and observe for about 40 weeks. Then load the comparison from the guide.',
    comparison: {
      label: 'Compare with 35 mm/week',
      setup: DEFAULT_SETUP,
      labPrompt:
        'Press Play and run for about 40 weeks. Compare grass biomass, rabbits, and foxes with the dry run.',
    },
  },
  {
    id: 'sunlight',
    number: '03',
    title: 'Light as a limiting factor',
    concept: 'Limiting factors · sunlight',
    difficulty: 'Foundation',
    duration: '6–8 min',
    runLength: 'Up to 80 weeks',
    summary:
      'Shade the meadow by reducing sunlight to 25%. See how the food web responds when the energy supply at its base shrinks.',
    question: 'What happens to a grassland when plants receive much less sunlight?',
    hypothesis:
      'With less sunlight, grass grows more slowly and reaches a lower biomass. Consumers should decline because the energy entering the food web is reduced.',
    steps: [
      'Load the low-light grassland (25% sunlight).',
      'Run at 2× for 40–60 weeks. Pause when you have a clear picture of the trend for each species.',
      'Load “Compare with 70% sunlight” and run for the same length of time.',
      'Use the chart legend to hide rabbits for a moment. Does that make the grass trend easier to read?',
    ],
    notice: [
      'Grass carrying capacity falls when sunlight falls. There is less energy entering the ecosystem.',
      'Rabbit numbers drop, and foxes decline too. The whole food web is smaller.',
      'Even 40–50% sunlight reduces grass growth compared with 70%, because the response has diminishing returns, not a straight-line relationship.',
    ],
    explanation:
      'Sunlight drives photosynthesis, so it sets how fast grass can add biomass. In the model, the light multiplier uses a curved response: the first units of light matter most, and each extra unit adds less. Lower light therefore lowers grass carrying capacity even though the grass is not completely dark. Less grass means lower rabbit births and more starvation, which then limits foxes through predation.',
    modelNote:
      'Light multiplier = 0.55 × s + 0.45 × √s, where s is sunlight as a fraction of full sun. At 25% sunlight the multiplier is about 0.36; at 70% it is about 0.76.',
    setup: withEnv({ sunlight: 25 }),
    labPrompt:
      'Press Play at 2× speed and observe for about 40–60 weeks. Then load the sunlight comparison from the guide.',
    comparison: {
      label: 'Compare with 70% sunlight',
      setup: DEFAULT_SETUP,
      labPrompt:
        'Press Play and run for the same length of time. Compare grass and consumer numbers with the low-light run.',
    },
  },
  {
    id: 'heat',
    number: '04',
    title: 'Too hot to thrive',
    concept: 'Thermal tolerance',
    difficulty: 'Intermediate',
    duration: '6–8 min',
    runLength: 'Up to 50 weeks',
    summary:
      'Push the meadow to 36°C. Compare the heat wave with a mild 18°C climate and discover why animals can disappear before plants do.',
    question: 'Why can extreme heat remove consumers while producers survive?',
    hypothesis:
      'At 36°C, rabbits and foxes will suffer high mortality and stop reproducing. Grass will grow more slowly but may persist because its thermal optimum is higher.',
    steps: [
      'Load the hot meadow (36°C) and note the habitat badge in the environment panel.',
      'Run at 2× speed. Watch rabbits and foxes for the first 15–20 weeks. Pause when a species disappears.',
      'Load “Compare with 18°C” and run for the same number of weeks.',
      'Explain why grass remains after both animal species are gone.',
    ],
    notice: [
      'Rabbits and foxes disappear within the first few simulated weeks at 36°C.',
      'Grass persists at a lower biomass. Its growth is reduced, but its thermal tolerance is wider because its optimum is 22°C.',
      'Temperature affects survival directly (thermal death) and indirectly (fewer births and less grass growth).',
    ],
    explanation:
      'Each species has a thermal performance curve that peaks at its preferred temperature: about 22°C for grass, 18°C for rabbits, and 16°C for foxes. Away from the optimum, performance falls smoothly toward zero. The model uses that curve twice: it reduces births and increases deaths. At 36°C, foxes and rabbits are far from their optima, so their death rates rise sharply and their birth rates collapse. Grass is more tolerant, although its growth and carrying capacity are lower.',
    modelNote:
      'Thermal performance = exp(−((T − optimum) ÷ tolerance)²). Tolerance is 15°C for grass, 13°C for rabbits and foxes. Thermal death increases linearly as performance falls from 1 toward 0.',
    setup: withEnv({ temperature: 36 }),
    labPrompt:
      'Press Play at 2× speed. Watch rabbits and foxes over the first 15–20 weeks, then load the mild-climate comparison from the guide.',
    comparison: {
      label: 'Compare with 18°C',
      setup: DEFAULT_SETUP,
      labPrompt:
        'Press Play and run for the same number of weeks. Compare the fate of each species with the hot meadow.',
    },
  },
  {
    id: 'trophic-cascade',
    number: '05',
    title: 'A trophic cascade',
    concept: 'Indirect effects · food webs',
    difficulty: 'Advanced',
    duration: '10–12 min',
    runLength: 'About 80 weeks',
    summary:
      'Start with a balanced meadow. Remove the foxes midway through the run and follow the effects as they ripple down to the grass.',
    question: 'How can removing a predator change a population of plants that the predator never eats?',
    hypothesis:
      'After foxes are removed, rabbits will rise quickly because fewer are eaten. More rabbits will graze more grass, so grass biomass will fall. The effect jumps across two links of the food chain.',
    steps: [
      'Load the balanced meadow. Run at 1× speed for about 20 weeks and note the typical range of rabbits and grass while foxes are present.',
      'Pause the simulation. Open the Environment tab and find “Field tools”. Press the minus (−) button next to Foxes until the fox count reaches zero.',
      'Return the speed to 1× or 2× and run for another 50–60 weeks. Watch rabbits, grass, and the conditions of the remaining animals.',
      'Describe the chain of events in your own words: foxes → rabbits → grass. This indirect chain is a trophic cascade.',
    ],
    notice: [
      'Soon after foxes disappear, rabbit numbers climb because predation has stopped.',
      'Grass biomass drops under heavier grazing. This is an indirect effect: foxes do not eat grass, but they protect it by limiting rabbits.',
      'Rabbits later crash from starvation, and grass begins to recover. Removing a predator does not create a stable rabbit paradise.',
    ],
    explanation:
      'A trophic cascade happens when a change at the top of a food web spreads through consumers to producers. Foxes reduce rabbit numbers, which releases grass from heavy grazing. Remove foxes and that pressure disappears: rabbits increase, grass declines, and the rabbit population eventually overshoots its food supply. The cascade shows why conserving a predator can also protect plants it never eats.',
    modelNote:
      'You can also repeat the removal at different times. Removing foxes when rabbits are already low has a weaker effect; removing them when grass is abundant gives rabbits the most room to grow. The outcome depends on the state of the system when the disturbance happens.',
    setup: DEFAULT_SETUP,
    labPrompt:
      'Press Play at 1× for about 20 weeks. Pause, then remove all foxes with the − button in Field tools. Run for 50–60 more weeks.',
  },
];

export const DEFAULT_EXPERIMENT_ID = EXPERIMENTS[0].id;

export function getExperiment(id: string | null | undefined): Experiment | undefined {
  return EXPERIMENTS.find((experiment) => experiment.id === id);
}
