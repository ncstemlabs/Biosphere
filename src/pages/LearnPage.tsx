import { useEffect, useState } from 'react';
import {
  DEFAULT_ENVIRONMENT,
  RAIN_OPTIMUM,
  THERMAL_OPTIMA,
  environmentFactors,
} from '../simulation/model';
import { Icon } from '../components/Icons';

interface LearnPageProps {
  onOpenExperiment: (experimentId: string) => void;
  onOpenSimulation: () => void;
  onOpenExperiments: () => void;
}

const LEARN_SECTIONS = [
  { id: 'food-web', number: '01', label: 'A food web moves energy', short: 'Food webs' },
  { id: 'limiting-factors', number: '02', label: 'Growth has limits', short: 'Limiting factors' },
  { id: 'carrying-capacity', number: '03', label: 'Carrying capacity', short: 'Carrying capacity' },
  { id: 'predator-prey', number: '04', label: 'Predators and feedback', short: 'Predator–prey' },
  { id: 'trophic-cascades', number: '05', label: 'Trophic cascades', short: 'Trophic cascades' },
  { id: 'survival', number: '06', label: 'Energy and survival', short: 'Energy & survival' },
  { id: 'scientist', number: '07', label: 'Think like a scientist', short: 'Scientist habits' },
];

const defaultK = Math.round(environmentFactors(DEFAULT_ENVIRONMENT).grassCarryingCapacity);

export function LearnPage({
  onOpenExperiment,
  onOpenSimulation,
  onOpenExperiments,
}: LearnPageProps) {
  const [activeSection, setActiveSection] = useState(LEARN_SECTIONS[0].id);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-96px 0px -62% 0px', threshold: 0 },
    );
    for (const section of LEARN_SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (!element) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="page-shell learn-page">
      <header className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow">Learn</span>
          <h1>Ecology, made visible.</h1>
          <p>
            Seven short ideas explain what you see in the meadow. Read them in order, or keep this page
            open beside the simulation while you experiment.
          </p>
        </div>
        <div className="hero-meta" aria-label="Reading details">
          <span>
            <Icon name="book" size={15} /> 7 short ideas
          </span>
          <span>
            <Icon name="clock" size={15} /> About 7 minutes
          </span>
          <span>
            <Icon name="target" size={15} /> No formulas required
          </span>
        </div>
      </header>

      <div className="learn-layout">
        <aside className="learn-toc" aria-label="On this page">
          <div className="toc-card card">
            <span className="eyebrow">On this page</span>
            <nav className="toc-nav" aria-label="Lesson sections">
              {LEARN_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  className={`toc-link ${activeSection === section.id ? 'is-active' : ''}`}
                  aria-current={activeSection === section.id ? 'location' : undefined}
                  onClick={() => scrollToSection(section.id)}
                >
                  <span className="toc-number">{section.number}</span>
                  <span>{section.label}</span>
                </button>
              ))}
            </nav>
            <div className="toc-divider" />
            <p className="toc-note">
              Every idea here maps to a real part of the Biosphere model.
            </p>
            <button type="button" className="btn btn-secondary btn-sm toc-cta" onClick={onOpenSimulation}>
              <Icon name="flask" size={15} />
              Open the lab
            </button>
          </div>
        </aside>

        <article className="learn-article">
          {/* 01 — Food web */}
          <section id="food-web" className="learn-section card" aria-labelledby="learn-food-web-title">
            <div className="learn-section-head">
              <span className="learn-index" aria-hidden="true">
                01
              </span>
              <div>
                <span className="eyebrow">Energy</span>
                <h2 id="learn-food-web-title">A food web moves energy</h2>
              </div>
            </div>
            <p>
              Every ecosystem runs on energy. Grass captures sunlight and stores it as chemical energy in
              sugar and new plant tissue. Rabbits get that energy by eating grass. Foxes get it by eating
              rabbits. Each feeding link is one step up a <strong>trophic level</strong>.
            </p>

            <div
              className="energy-flow"
              role="img"
              aria-label="Food chain: sunlight gives energy to grass, a producer; grass gives energy to rabbits, primary consumers; rabbits give energy to foxes, secondary consumers."
            >
              <div className="flow-node tone-sun">
                <span className="flow-icon">
                  <Icon name="sun" size={22} />
                </span>
                <strong>Sunlight</strong>
                <span>Energy source</span>
              </div>
              <span className="flow-arrow" aria-hidden="true">
                <Icon name="arrow-right" size={18} />
              </span>
              <div className="flow-node tone-grass">
                <span className="flow-icon">
                  <Icon name="grass" size={22} />
                </span>
                <strong>Grass</strong>
                <span>Producer · level 1</span>
              </div>
              <span className="flow-arrow" aria-hidden="true">
                <Icon name="arrow-right" size={18} />
              </span>
              <div className="flow-node tone-rabbit">
                <span className="flow-icon">
                  <Icon name="rabbit" size={22} />
                </span>
                <strong>Rabbit</strong>
                <span>Primary consumer · level 2</span>
              </div>
              <span className="flow-arrow" aria-hidden="true">
                <Icon name="arrow-right" size={18} />
              </span>
              <div className="flow-node tone-fox">
                <span className="flow-icon">
                  <Icon name="fox" size={22} />
                </span>
                <strong>Fox</strong>
                <span>Secondary consumer · level 3</span>
              </div>
            </div>
            <p className="visual-caption">
              Energy moves from left to right. At every step, most energy is spent on staying alive and is
              lost as heat, so each level supports less living tissue than the one below it.
            </p>

            <div className="callout">
              <Icon name="info" size={17} />
              <p>
                Biosphere leaves out decomposers and soil nutrients. They are essential in a real meadow,
                but this model focuses on one clear chain: grass, rabbits, foxes.
              </p>
            </div>
          </section>

          {/* 02 — Limiting factors */}
          <section
            id="limiting-factors"
            className="learn-section card"
            aria-labelledby="learn-limits-title"
          >
            <div className="learn-section-head">
              <span className="learn-index" aria-hidden="true">
                02
              </span>
              <div>
                <span className="eyebrow">Photosynthesis</span>
                <h2 id="learn-limits-title">Grass growth has limits</h2>
              </div>
            </div>
            <p>
              A plant cannot grow without light, water, and a workable temperature. When one of these is in
              short supply, it becomes a <strong>limiting factor</strong>: adding more of the others cannot
              make up for it. Change a slider in the lab and you are changing one of these limits.
            </p>

            <div className="factor-grid">
              <div className="factor-card">
                <span className="factor-icon tone-amber">
                  <Icon name="sun" size={18} />
                </span>
                <h3>Sunlight</h3>
                <span className="factor-value">Diminishing returns</span>
                <p>
                  The first light matters most. At 70% sun, grass reaches about 76% of its light-limited
                  potential; full sun adds only a little more.
                </p>
              </div>
              <div className="factor-card">
                <span className="factor-icon tone-sage">
                  <Icon name="droplet" size={18} />
                </span>
                <h3>Rainfall</h3>
                <span className="factor-value">Optimum ≈ {RAIN_OPTIMUM} mm/wk</span>
                <p>
                  Below {RAIN_OPTIMUM} mm per week, growth falls almost in proportion to rain. Very wet
                  conditions also slow growth slightly because nutrients wash away.
                </p>
              </div>
              <div className="factor-card">
                <span className="factor-icon tone-forest">
                  <Icon name="thermometer" size={18} />
                </span>
                <h3>Temperature</h3>
                <span className="factor-value">Peak at 22°C for grass</span>
                <p>
                  Enzymes work best near an optimum. Too cold or too hot, photosynthesis slows — and
                  animals face their own thermal limits.
                </p>
              </div>
            </div>

            <div className="callout callout-amber">
              <Icon name="lightbulb" size={17} />
              <p>
                Try it: lower only rainfall. Grass growth drops at once, even if sunlight and temperature
                stay perfect. That is a limiting factor at work.
              </p>
            </div>
          </section>

          {/* 03 — Carrying capacity */}
          <section
            id="carrying-capacity"
            className="learn-section card"
            aria-labelledby="learn-carrying-title"
          >
            <div className="learn-section-head">
              <span className="learn-index" aria-hidden="true">
                03
              </span>
              <div>
                <span className="eyebrow">Growth</span>
                <h2 id="learn-carrying-title">Carrying capacity is not fixed</h2>
              </div>
            </div>
            <p>
              With unlimited room and resources, a population grows faster and faster. In a real meadow,
              growth slows as plants compete for light, water, and space. The population levels off at the
              <strong> carrying capacity</strong> — the largest biomass the environment can support. This
              S-shaped pattern is called <strong>logistic growth</strong>.
            </p>

            <div className="logistic-grid">
              <figure className="diagram-card">
                <svg
                  viewBox="0 0 300 146"
                  className="logistic-svg"
                  role="img"
                  aria-label="Logistic growth curve: grass biomass rises quickly at first, then levels off at carrying capacity K."
                >
                  <line x1="34" y1="122" x2="286" y2="122" className="diagram-axis" />
                  <line x1="34" y1="122" x2="34" y2="20" className="diagram-axis" />
                  <line x1="34" y1="44" x2="286" y2="44" className="diagram-guide" />
                  <path
                    d="M36 118C84 117 88 92 118 66 146 42 188 45 228 45 252 45 272 44 284 44"
                    className="diagram-curve series-grass-stroke"
                  />
                  <circle cx="284" cy="44" r="4" className="diagram-dot series-grass-fill" />
                  <text x="282" y="35" textAnchor="end" className="diagram-label">
                    Carrying capacity (K)
                  </text>
                  <text x="34" y="13" textAnchor="start" className="diagram-label">
                    Grass biomass
                  </text>
                  <text x="286" y="140" textAnchor="end" className="diagram-label">
                    Time →
                  </text>
                </svg>
                <figcaption>
                  Logistic growth: fast at first, then slowing as biomass approaches K.
                </figcaption>
              </figure>

              <div className="equation-card">
                <span className="eyebrow">Grass growth</span>
                <div className="equation-main" aria-label="d G over d t equals r times G times one minus G over K, plus seeds, minus grazing">
                  dG/dt = r · G · (1 − G/K) + seeds − grazing
                </div>
                <ul className="equation-terms">
                  <li>
                    <span className="eq-sym">G</span>
                    <span>grass biomass (kg)</span>
                  </li>
                  <li>
                    <span className="eq-sym">r</span>
                    <span>how fast grass can grow</span>
                  </li>
                  <li>
                    <span className="eq-sym">K</span>
                    <span>carrying capacity set by the environment</span>
                  </li>
                </ul>
                <p className="equation-note">
                  In Biosphere, K = 750 kg × sunlight × rain × temperature. At default conditions,{' '}
                  <strong>K ≈ {defaultK} kg</strong>. Change the weather and K moves with it.
                </p>
              </div>
            </div>
            <p>
              Notice the term <em>(1 − G/K)</em>. When grass is scarce, this term is close to 1 and growth is
              fast. As grass approaches K, the term shrinks toward zero, so growth slows. If grass rises
              above K — after a wet spell, for example — growth becomes negative and biomass dies back
              toward K.
            </p>
          </section>

          {/* 04 — Predator-prey */}
          <section
            id="predator-prey"
            className="learn-section card"
            aria-labelledby="learn-predator-title"
          >
            <div className="learn-section-head">
              <span className="learn-index" aria-hidden="true">
                04
              </span>
              <div>
                <span className="eyebrow">Feedback</span>
                <h2 id="learn-predator-title">Predators, prey, and feedback loops</h2>
              </div>
            </div>
            <p>
              Predators and prey control each other through a <strong>negative feedback loop</strong>. When
              grass is plentiful, rabbits get more surplus energy and produce more young. More rabbits let
              foxes eat more and breed more. Then fox numbers rise, rabbits are eaten more often, and the
              rabbit population falls.
            </p>

            <div
              className="feedback-chain"
              role="img"
              aria-label="Feedback loop: more grass leads to more rabbits, which leads to more foxes, which leads to fewer rabbits, which leads to fewer foxes, which allows grass to recover."
            >
              <span className="feedback-step tone-grass">More grass</span>
              <Icon name="arrow-right" size={15} />
              <span className="feedback-step tone-rabbit">More rabbits</span>
              <Icon name="arrow-right" size={15} />
              <span className="feedback-step tone-fox">More foxes</span>
              <Icon name="arrow-right" size={15} />
              <span className="feedback-step">Fewer rabbits</span>
              <Icon name="arrow-right" size={15} />
              <span className="feedback-step">Fewer foxes</span>
              <Icon name="arrow-right" size={15} />
              <span className="feedback-step tone-grass">Grass recovers</span>
            </div>

            <p>
              The loop takes time to work. Foxes do not multiply the moment rabbits become common; they need
              surplus food first, and fox numbers rise only as new animals are born and survive. Grass also
              needs time to regrow after heavy grazing. That delay is why populations can rise and fall in
              cycles instead of settling at one number.
            </p>
            <p>
              Biosphere also uses <strong>saturating feeding</strong>. A fox can catch only so many rabbits
              each week. When rabbits are rare, each fox catches fewer; when rabbits are common, hunting
              levels off at a maximum. In ecology this is called a Holling type II response, and it keeps
              predation from becoming unrealistically explosive.
            </p>

            <div className="inline-cta">
              <span>Watch the feedback loop in action.</span>
              <button
                type="button"
                className="text-link"
                onClick={() => onOpenExperiment('predator-prey')}
              >
                Open “Predators and prey cycles”
                <Icon name="arrow-right" size={15} />
              </button>
            </div>
          </section>

          {/* 05 — Trophic cascades */}
          <section
            id="trophic-cascades"
            className="learn-section card"
            aria-labelledby="learn-cascade-title"
          >
            <div className="learn-section-head">
              <span className="learn-index" aria-hidden="true">
                05
              </span>
              <div>
                <span className="eyebrow">Indirect effects</span>
                <h2 id="learn-cascade-title">Trophic cascades</h2>
              </div>
            </div>
            <p>
              Some effects skip a link. A fox never eats grass, yet foxes can protect grass by keeping
              rabbits in check. When a change at the top of a food web ripples down through the middle to
              affect producers, ecologists call it a <strong>trophic cascade</strong>.
            </p>

            <div
              className="cascade-chain"
              role="img"
              aria-label="Trophic cascade: removing foxes lets rabbits increase, which reduces grass, which later causes rabbits to decline from starvation."
            >
              <span className="cascade-step cascade-start">Foxes removed</span>
              <span className="cascade-arrow" aria-hidden="true">
                →
              </span>
              <span className="cascade-step tone-rabbit">Rabbits increase</span>
              <span className="cascade-arrow" aria-hidden="true">
                →
              </span>
              <span className="cascade-step tone-grass">Grass declines</span>
              <span className="cascade-arrow" aria-hidden="true">
                →
              </span>
              <span className="cascade-step">Rabbits crash</span>
            </div>

            <p>
              The final step matters. Removing foxes does not create a permanent rabbit paradise. With
              fewer predators, rabbits overshoot their food supply, then starve. Grass slowly recovers, and
              the cycle can begin again. A cascade is a chain of causes, not a single result.
            </p>

            <div className="inline-cta">
              <span>Remove a predator yourself, midway through a run.</span>
              <button
                type="button"
                className="text-link"
                onClick={() => onOpenExperiment('trophic-cascade')}
              >
                Open “A trophic cascade”
                <Icon name="arrow-right" size={15} />
              </button>
            </div>
          </section>

          {/* 06 — Survival */}
          <section id="survival" className="learn-section card" aria-labelledby="learn-survival-title">
            <div className="learn-section-head">
              <span className="learn-index" aria-hidden="true">
                06
              </span>
              <div>
                <span className="eyebrow">Energy budgets</span>
                <h2 id="learn-survival-title">Energy, survival, and stress</h2>
              </div>
            </div>
            <p>
              An animal’s food intake is an energy budget. Some energy pays for everyday survival — moving,
              breathing, staying warm. Only the <strong>surplus</strong> above that maintenance cost can
              fuel reproduction. This one rule shapes the whole animal side of the model.
            </p>

            <div className="concept-grid">
              <div className="concept-card">
                <span className="concept-icon tone-rabbit">
                  <Icon name="rabbit" size={18} />
                </span>
                <h3>Births need a surplus</h3>
                <p>
                  Rabbits and foxes breed only when their food intake is above maintenance. If grass or
                  rabbits become scarce, births stop before adults start to starve.
                </p>
                <div className="mini-formula">births ∝ (intake − maintenance) × thermal performance</div>
              </div>
              <div className="concept-card">
                <span className="concept-icon tone-amber">
                  <Icon name="thermometer" size={18} />
                </span>
                <h3>Temperature has an optimum</h3>
                <p>
                  Each species performs best near one temperature. Far from it, births fall and deaths
                  rise. Grass tolerates a wider range than the animals that depend on it.
                </p>
                <div className="optima-row">
                  <span className="tone-grass">Grass {THERMAL_OPTIMA.grass.optimum}°C</span>
                  <span className="tone-rabbit">Rabbits {THERMAL_OPTIMA.rabbit.optimum}°C</span>
                  <span className="tone-fox">Foxes {THERMAL_OPTIMA.fox.optimum}°C</span>
                </div>
              </div>
            </div>
            <p>
              When food runs very short, starvation adds to normal deaths. When temperature moves far from
              the optimum, thermal stress adds to deaths and lowers births at the same time. That double
              effect is why extreme heat or cold can remove a species from the meadow quickly.
            </p>
          </section>

          {/* 07 — Scientist habits */}
          <section id="scientist" className="learn-section card" aria-labelledby="learn-scientist-title">
            <div className="learn-section-head">
              <span className="learn-index" aria-hidden="true">
                07
              </span>
              <div>
                <span className="eyebrow">Practice</span>
                <h2 id="learn-scientist-title">Read the model like a scientist</h2>
              </div>
            </div>
            <p>
              A simulation is an experiment only when you use it carefully. Three habits turn watching a
              meadow into ecological thinking.
            </p>

            <div className="habits-grid">
              <div className="habit-card">
                <span className="habit-number">1</span>
                <h3>Change one thing</h3>
                <p>
                  If you lower rainfall and add foxes at the same time, you cannot tell which change
                  caused the result. Keep every other slider fixed.
                </p>
              </div>
              <div className="habit-card">
                <span className="habit-number">2</span>
                <h3>Use a baseline</h3>
                <p>
                  Every experiment is easier to read next to a comparison. Run the default meadow first,
                  then change one condition and compare.
                </p>
              </div>
              <div className="habit-card">
                <span className="habit-number">3</span>
                <h3>Read the trend</h3>
                <p>
                  One number at one moment can mislead. Pause and inspect the history. Ask when a change
                  began, how large it was, and what happened next.
                </p>
              </div>
            </div>

            <div className="check-understanding">
              <div className="check-head">
                <span className="check-icon">
                  <Icon name="target" size={19} />
                </span>
                <div>
                  <h3>Check your understanding</h3>
                  <p>Choose a question, think first, then reveal the answer.</p>
                </div>
              </div>
              <details className="faq-item">
                <summary>
                  <span>Why can grass survive at 36°C while rabbits and foxes die?</span>
                  <Icon name="chevron-down" size={17} className="faq-chevron" />
                </summary>
                <p>
                  Each species has its own thermal optimum and tolerance. Grass peaks near 22°C and keeps
                  growing, slowly, at 36°C. Rabbits (optimum 18°C) and foxes (optimum 16°C) are far from
                  their optima at 36°C. Their birth rates collapse, and thermal death rises sharply. Grass
                  is stressed too, so its carrying capacity is lower, but it persists.
                </p>
              </details>
              <details className="faq-item">
                <summary>
                  <span>Rain falls to 15 mm per week. Why do fox numbers drop?</span>
                  <Icon name="chevron-down" size={17} className="faq-chevron" />
                </summary>
                <p>
                  The effect travels through the food chain. Less rain lowers grass growth and carrying
                  capacity. Rabbits then find less food, so fewer are born and more starve. With fewer
                  rabbits, each fox has less surplus energy for breeding and more risk of starvation, so the
                  fox population declines. The fox never touches the rain or the grass directly.
                </p>
              </details>
              <details className="faq-item">
                <summary>
                  <span>Why does removing all foxes not produce a stable, large rabbit population?</span>
                  <Icon name="chevron-down" size={17} className="faq-chevron" />
                </summary>
                <p>
                  Without predation, rabbits grow quickly and eat grass faster than it can regrow. Grass
                  biomass falls, rabbit births stop, and starvation causes a population crash. Grass then
                  recovers, and rabbits begin to grow again. Food supply becomes the limiting feedback,
                  producing large cycles instead of a stable high population.
                </p>
              </details>
            </div>
          </section>

          <section className="learn-cta" aria-labelledby="learn-cta-title">
            <div>
              <span className="eyebrow">Now try it</span>
              <h2 id="learn-cta-title">Change one thing. Watch what follows.</h2>
              <p>
                Open the meadow, choose a starting condition, and use the history chart to see the effect
                over time.
              </p>
            </div>
            <div className="learn-cta-actions">
              <button type="button" className="btn btn-primary" onClick={onOpenSimulation}>
                Open the simulation
                <Icon name="arrow-right" size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={onOpenExperiments}>
                Browse experiments
              </button>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
