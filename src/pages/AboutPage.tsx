import {
  DEFAULT_ENVIRONMENT,
  MODEL,
  RAIN_OPTIMUM,
  THERMAL_OPTIMA,
  environmentFactors,
} from '../simulation/model';
import { Icon, type IconName } from '../components/Icons';

interface AboutPageProps {
  onOpenSimulation: () => void;
  onOpenExperiments: () => void;
}

interface ParameterRow {
  symbol: string;
  label: string;
  value: string;
  note: string;
}

interface ParameterGroup {
  title: string;
  tone: string;
  icon: IconName;
  rows: ParameterRow[];
}

const PARAMETER_GROUPS: ParameterGroup[] = [
  {
    title: 'Grass',
    tone: 'grass',
    icon: 'grass',
    rows: [
      {
        symbol: 'Kmax',
        label: 'Maximum grass biomass',
        value: `${MODEL.grassMaxBiomass} kg`,
        note: 'Biomass supported at full sun, ideal rain, and 22°C.',
      },
      {
        symbol: 'rG',
        label: 'Grass growth rate',
        value: `${MODEL.grassGrowthRate} / week`,
        note: 'Per-capita growth when far below carrying capacity.',
      },
      {
        symbol: 's',
        label: 'Seed inflow',
        value: `${MODEL.grassSeedInflow} kg / week`,
        note: 'Small seed-bank term that lets grass recover after heavy grazing.',
      },
      {
        symbol: 'Topt, tol',
        label: 'Thermal optimum and tolerance',
        value: `${THERMAL_OPTIMA.grass.optimum}°C, ±${THERMAL_OPTIMA.grass.tolerance}°C`,
        note: 'Gaussian performance curve for photosynthesis.',
      },
    ],
  },
  {
    title: 'Rabbits',
    tone: 'rabbit',
    icon: 'rabbit',
    rows: [
      {
        symbol: 'Imax,R',
        label: 'Maximum grass intake',
        value: `${MODEL.rabbitMaxIntake} kg / rabbit / week`,
        note: 'Asymptote of the saturating grazing response.',
      },
      {
        symbol: 'HR',
        label: 'Half-saturation grass biomass',
        value: `${MODEL.rabbitHalfSaturation} kg`,
        note: 'Grass level at which intake is half of Imax,R.',
      },
      {
        symbol: 'mR',
        label: 'Maintenance intake',
        value: `${MODEL.rabbitMaintenance} kg / rabbit / week`,
        note: 'Grass used for survival before any energy goes to reproduction.',
      },
      {
        symbol: 'cR',
        label: 'Reproductive conversion',
        value: `${MODEL.rabbitConversion} young / surplus kg`,
        note: 'Births produced per kilogram of grass above maintenance.',
      },
      {
        symbol: 'dR',
        label: 'Baseline death rate',
        value: `${MODEL.rabbitBaseDeath} / week`,
        note: 'Background mortality independent of food or temperature.',
      },
      {
        symbol: 'thermalR',
        label: 'Thermal death coefficient',
        value: `${MODEL.rabbitThermalDeath} / week`,
        note: 'Added at zero thermal performance, scaled by 1 − PR(T).',
      },
      {
        symbol: 'starvationR',
        label: 'Starvation death rate',
        value: `${MODEL.rabbitStarvationDeath} / week`,
        note: 'Additional mortality at zero grass intake, scaled by the energy deficit.',
      },
      {
        symbol: 'Topt, tol',
        label: 'Thermal optimum and tolerance',
        value: `${THERMAL_OPTIMA.rabbit.optimum}°C, ±${THERMAL_OPTIMA.rabbit.tolerance}°C`,
        note: 'Reduces births and raises deaths away from the optimum.',
      },
    ],
  },
  {
    title: 'Foxes',
    tone: 'fox',
    icon: 'fox',
    rows: [
      {
        symbol: 'Imax,F',
        label: 'Maximum kill rate',
        value: `${MODEL.foxMaxKill} rabbits / fox / week`,
        note: 'Asymptote of the saturating predation response.',
      },
      {
        symbol: 'HF',
        label: 'Half-saturation rabbit count',
        value: `${MODEL.foxHalfSaturation} rabbits`,
        note: 'Rabbit population at which each fox catches half of Imax,F.',
      },
      {
        symbol: 'mF',
        label: 'Maintenance intake',
        value: `${MODEL.foxMaintenance} rabbits / fox / week`,
        note: 'Prey needed for survival before reproduction.',
      },
      {
        symbol: 'cF',
        label: 'Reproductive conversion',
        value: `${MODEL.foxConversion} cubs / surplus rabbit`,
        note: 'Offspring produced per surplus rabbit caught.',
      },
      {
        symbol: 'dF',
        label: 'Baseline death rate',
        value: `${MODEL.foxBaseDeath} / week`,
        note: 'Background mortality for adult foxes.',
      },
      {
        symbol: 'thermalF',
        label: 'Thermal death coefficient',
        value: `${MODEL.foxThermalDeath} / week`,
        note: 'Added at zero thermal performance, scaled by 1 − PF(T).',
      },
      {
        symbol: 'starvationF',
        label: 'Starvation death rate',
        value: `${MODEL.foxStarvationDeath} / week`,
        note: 'Additional mortality when prey intake falls below maintenance.',
      },
      {
        symbol: 'δ',
        label: 'Density-dependent mortality',
        value: `${MODEL.foxDensityDeath} / (fox · week)`,
        note: 'Adds δ·F² deaths per week, representing territory and competition.',
      },
      {
        symbol: 'Topt, tol',
        label: 'Thermal optimum and tolerance',
        value: `${THERMAL_OPTIMA.fox.optimum}°C, ±${THERMAL_OPTIMA.fox.tolerance}°C`,
        note: 'Reduces births and raises deaths away from the optimum.',
      },
    ],
  },
  {
    title: 'Solver and rules',
    tone: 'forest',
    icon: 'layers',
    rows: [
      {
        symbol: 'Δt',
        label: 'Fixed timestep',
        value: `${MODEL.fixedStepWeeks} weeks`,
        note: 'Every model update uses this exact step size.',
      },
      {
        symbol: 'method',
        label: 'Integrator',
        value: 'Fourth-order Runge–Kutta',
        note: 'Four rate estimates are combined at each fixed step.',
      },
      {
        symbol: 'time',
        label: 'Simulation speed',
        value: `${MODEL.weeksPerSecond} week / second at 1×`,
        note: 'Speed changes steps per second, never step size.',
      },
      {
        symbol: 'mvp',
        label: 'Minimum viable population',
        value: `${MODEL.minimumViablePopulations} animals`,
        note: 'A lone animal below this count cannot find a mate and dies out.',
      },
    ],
  },
];

const defaultCarryingCapacity = Math.round(
  environmentFactors(DEFAULT_ENVIRONMENT).grassCarryingCapacity,
);
const stepsPerSecondAt1x = Math.round(MODEL.weeksPerSecond / MODEL.fixedStepWeeks);
const stepsPerSecondAt4x = Math.round((4 * MODEL.weeksPerSecond) / MODEL.fixedStepWeeks);

export function AboutPage({ onOpenSimulation, onOpenExperiments }: AboutPageProps) {
  return (
    <div className="page-shell about-page">
      <header className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow">About Biosphere</span>
          <h1>A small model of a living system.</h1>
          <p>
            Biosphere is an interactive grassland simulator for learning ecology by experiment. It pairs
            a visible, living meadow with a transparent mathematical model — so every change you see has
            a reason you can trace.
          </p>
        </div>
        <div className="hero-meta" aria-label="Application details">
          <span>
            <Icon name="layers" size={15} /> Grassland model · v1.0
          </span>
          <span>
            <Icon name="target" size={15} /> Deterministic fixed-step engine
          </span>
          <span>
            <Icon name="eye" size={15} /> Runs entirely in your browser
          </span>
        </div>
      </header>

      <div className="about-principles">
        <article className="principle-card card">
          <span className="principle-icon tone-forest">
            <Icon name="flask" size={19} />
          </span>
          <h2>Explore by changing</h2>
          <p>
            Sliders are not decoration. They change the same variables the equations use. Move the
            rainfall down and grass growth drops on the next step.
          </p>
        </article>
        <article className="principle-card card">
          <span className="principle-icon tone-amber">
            <Icon name="target" size={19} />
          </span>
          <h2>Deterministic by design</h2>
          <p>
            Same starting conditions, same environment, same result. The model has no random population
            changes. Reset a run and you get the same trajectory again.
          </p>
        </article>
        <article className="principle-card card">
          <span className="principle-icon tone-grass">
            <Icon name="book" size={19} />
          </span>
          <h2>Built for the classroom</h2>
          <p>
            Five guided experiments, clear vocabulary, and a short list of model assumptions make it easy
            to predict, test, and critique.
          </p>
        </article>
      </div>

      <section className="about-section card" aria-labelledby="about-model-title">
        <div className="about-section-head">
          <span className="eyebrow">Scientific approach</span>
          <h2 id="about-model-title">How the model works</h2>
          <p>
            Biosphere adapts the classic resource–consumer–predator structure used in ecology teaching.
            Grass grows logistically toward an environment-limited carrying capacity. Rabbits and foxes
            gain energy from saturating feeding responses, reproduce only from surplus energy, and lose
            energy to metabolism, thermal stress, starvation, and predation.
          </p>
        </div>

        <div className="environment-formulas">
          <div className="formula-card">
            <span className="formula-label">Light</span>
            <code>L = 0.55·s + 0.45·√s</code>
            <p>s = sunlight fraction (0–1). Diminishing returns.</p>
          </div>
          <div className="formula-card">
            <span className="formula-label">Rain</span>
            <code>W = rain / {RAIN_OPTIMUM}</code>
            <p>
              For rain ≤ {RAIN_OPTIMUM} mm/wk. Above it, W declines mildly with excess water.
            </p>
          </div>
          <div className="formula-card">
            <span className="formula-label">Temperature</span>
            <code>P(T) = exp(−((T − Topt)/tolerance)²)</code>
            <p>1 at the species’ optimum, approaching 0 far from it.</p>
          </div>
          <div className="formula-card">
            <span className="formula-label">Grass carrying capacity</span>
            <code>K = Kmax · L · W · Pgrass(T)</code>
            <p>Kmax = {MODEL.grassMaxBiomass} kg. Default K ≈ {defaultCarryingCapacity} kg.</p>
          </div>
        </div>

        <div className="model-cards">
          <article className="model-card">
            <header className="model-card-head">
              <span className="model-icon tone-grass">
                <Icon name="grass" size={19} />
              </span>
              <div>
                <span className="eyebrow">Producer</span>
                <h3>Grass</h3>
              </div>
            </header>
            <div className="equation-lines">
              <code>dG/dt = rG·G·(1 − G/K) + s·E·max(0, 1 − G/K) − grazing</code>
              <code>grazing = R · Imax,R · G / (G + HR)</code>
            </div>
            <p>
              Logistic growth is limited by the environmental carrying capacity K. A small seed inflow
              allows recovery after overgrazing, while rabbits remove grass with a saturating response.
              The per-capita decline above K is capped at −2·rG for numerical stability.
            </p>
          </article>

          <article className="model-card">
            <header className="model-card-head">
              <span className="model-icon tone-rabbit">
                <Icon name="rabbit" size={19} />
              </span>
              <div>
                <span className="eyebrow">Primary consumer</span>
                <h3>Rabbits</h3>
              </div>
            </header>
            <div className="equation-lines">
              <code>CR = R · Imax,R · G / (G + HR)</code>
              <code>birthsR = cR · PR(T) · max(0, CR − mR·R)</code>
              <code>deathsR = R·(dR + thermal + starvation) + foxes·kills per fox</code>
              <code>dR/dt = birthsR − deathsR</code>
            </div>
            <p>
              Rabbits eat grass according to a Holling type II response. Only grass intake above
              maintenance supports births, and thermal performance reduces breeding. When intake falls
              below maintenance, starvation mortality rises. Fox predation is subtracted directly.
            </p>
          </article>

          <article className="model-card">
            <header className="model-card-head">
              <span className="model-icon tone-fox">
                <Icon name="fox" size={19} />
              </span>
              <div>
                <span className="eyebrow">Secondary consumer</span>
                <h3>Foxes</h3>
              </div>
            </header>
            <div className="equation-lines">
              <code>CF = F · Imax,F · R / (R + HF)</code>
              <code>birthsF = cF · PF(T) · max(0, CF − mF·F)</code>
              <code>deathsF = F·(dF + thermal + starvation) + δ·F²</code>
              <code>dF/dt = birthsF − deathsF</code>
            </div>
            <p>
              Foxes catch rabbits with the same saturating shape. Their births depend on surplus prey
              intake, and a density-dependent term δ·F² represents competition for territory. When
              rabbits are scarce, foxes starve.
            </p>
          </article>
        </div>

        <div className="callout">
          <Icon name="info" size={17} />
          <p>
            The full list of symbols and values is in the parameter table below. Every number is
            calibrated for teaching clear ecological relationships, not for predicting a real meadow.
          </p>
        </div>
      </section>

      <section className="about-section card" aria-labelledby="about-engine-title">
        <div className="about-section-head">
          <span className="eyebrow">Engine</span>
          <h2 id="about-engine-title">Time, determinism, and rendering</h2>
        </div>
        <div className="engine-grid">
          <div className="engine-point">
            <span className="engine-icon">
              <Icon name="clock" size={18} />
            </span>
            <div>
              <h3>A fixed clock</h3>
              <p>
                The model advances in fixed steps of {MODEL.fixedStepWeeks} simulated weeks using
                fourth-order Runge–Kutta integration. At 1× speed, one simulated week passes per second
                ({stepsPerSecondAt1x} steps). At 4× speed, four weeks pass per second ({stepsPerSecondAt4x}{' '}
                steps). The step size never changes, so results do not depend on screen refresh rate.
              </p>
            </div>
          </div>
          <div className="engine-point">
            <span className="engine-icon">
              <Icon name="layers" size={18} />
            </span>
            <div>
              <h3>Separate layers</h3>
              <p>
                Ecological calculations live in a pure module with no React or drawing code. The meadow
                reads a snapshot of the latest state about 20 times per second and draws each animal from
                a rounded population count. Pausing freezes the model and its visual motion together.
              </p>
            </div>
          </div>
          <div className="engine-point">
            <span className="engine-icon">
              <Icon name="target" size={18} />
            </span>
            <div>
              <h3>No random population changes</h3>
              <p>
                The equations contain no noise. A seeded generator places and steers the drawn animals,
                assigns their coat colours, and varies their walking paths. Those visuals never feed back
                into grass, rabbit, or fox numbers. Reset always rebuilds the same starting meadow.
              </p>
            </div>
          </div>
          <div className="engine-point">
            <span className="engine-icon">
              <Icon name="chart" size={18} />
            </span>
            <div>
              <h3>History in step with state</h3>
              <p>
                The chart records a sample roughly every simulated week and appends the current state
                live. Direct additions and removals are written into history at the current week, so the
                graph, the counters, and the meadow always describe the same run.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-section card" aria-labelledby="about-parameters-title">
        <div className="about-section-head">
          <span className="eyebrow">Reference</span>
          <h2 id="about-parameters-title">Model parameters</h2>
          <p>
            Rates are per simulated week. Symbols match the equations above. Values come directly from
            the simulation code.
          </p>
        </div>

        <div className="parameter-table-wrap">
          <table className="parameter-table">
            <caption className="sr-only">
              Biosphere model parameters, grouped by species, with values, units, and descriptions
            </caption>
            <thead>
              <tr>
                <th scope="col">Symbol</th>
                <th scope="col">Parameter</th>
                <th scope="col">Value</th>
                <th scope="col">What it does</th>
              </tr>
            </thead>
            {PARAMETER_GROUPS.map((group) => (
              <tbody key={group.title}>
                <tr className="parameter-group-row">
                  <th colSpan={4} scope="colgroup">
                    <span className={`param-group-icon tone-${group.tone}`}>
                      <Icon name={group.icon} size={15} />
                    </span>
                    {group.title}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={`${group.title}-${row.symbol}-${row.label}`}>
                    <td>
                      <code>{row.symbol}</code>
                    </td>
                    <td>{row.label}</td>
                    <td className="param-value">{row.value}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <div className="assumptions-grid">
        <section className="about-section card" aria-labelledby="about-includes-title">
          <div className="about-section-head">
            <span className="eyebrow">Scope</span>
            <h2 id="about-includes-title">What the model includes</h2>
          </div>
          <ul className="check-list">
            <li>Three species across three trophic levels in one grassland food chain.</li>
            <li>Environment-limited plant growth with light, rain, and temperature responses.</li>
            <li>Saturating grazing and predation (Holling type II functional responses).</li>
            <li>Energy-based reproduction: births only from intake above maintenance.</li>
            <li>Starvation, thermal stress, background death, and fox density dependence.</li>
            <li>A small grass seed bank, logistic growth, and a deterministic fixed-step solver.</li>
          </ul>
        </section>
        <section className="about-section card" aria-labelledby="about-omits-title">
          <div className="about-section-head">
            <span className="eyebrow">Limits</span>
            <h2 id="about-omits-title">What it simplifies</h2>
          </div>
          <ul className="check-list check-list-muted">
            <li>No age, sex, or stage structure. Each species is one pooled population.</li>
            <li>No spatial foraging in the equations. Animal movement is illustrative.</li>
            <li>No seasons, weather variability, fires, storms, or migration.</li>
            <li>No disease, parasites, genetics, evolution, or individual variation in fitness.</li>
            <li>No decomposers, soil nutrients, or other plants and animals.</li>
            <li>No random events. Real populations are influenced by chance.</li>
          </ul>
          <div className="callout callout-amber">
            <Icon name="info" size={17} />
            <p>
              Biosphere is a learning model, not a forecasting tool. Use it to reason about mechanisms,
              then ask which real-world factors the model leaves out.
            </p>
          </div>
        </section>
      </div>

      <section className="about-section classroom-section card" aria-labelledby="about-classroom-title">
        <div className="about-section-head">
          <span className="eyebrow">In the classroom</span>
          <h2 id="about-classroom-title">How to use Biosphere with students</h2>
          <p>
            The meadow works on a projector, a laptop, or a tablet. No account or setup is needed.
          </p>
        </div>
        <div className="classroom-grid">
          <div className="classroom-tip">
            <span className="classroom-number">01</span>
            <h3>Predict, observe, explain</h3>
            <p>
              Start each guided experiment by asking students to commit to a prediction in writing. Run
              the meadow, then compare evidence with the prediction.
            </p>
          </div>
          <div className="classroom-tip">
            <span className="classroom-number">02</span>
            <h3>Keep a fair test</h3>
            <p>
              Assign pairs to change one environmental slider or one starting population. Use the
              comparison view to check which population shifted most from its starting value.
            </p>
          </div>
          <div className="classroom-tip">
            <span className="classroom-number">03</span>
            <h3>Inspect the evidence</h3>
            <p>
              Pause at interesting moments. Click an organism to connect the species panel to the data,
              then drag the history slider to find when the trend changed.
            </p>
          </div>
          <div className="classroom-tip">
            <span className="classroom-number">04</span>
            <h3>Critique the model</h3>
            <p>
              Ask which missing factor — seasons, disease, another predator — would change the result.
              Good scientists know what a model leaves out.
            </p>
          </div>
        </div>
        <div className="about-cta-row">
          <div>
            <strong>Ready to run the meadow?</strong>
            <span>Start with the default grassland or pick a guided experiment.</span>
          </div>
          <div className="about-cta-actions">
            <button type="button" className="btn btn-primary" onClick={onOpenSimulation}>
              Open the simulation
              <Icon name="arrow-right" size={16} />
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenExperiments}>
              <Icon name="flask" size={16} />
              Browse experiments
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
