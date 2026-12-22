import { useRef } from 'react';
import {
  EXPERIMENTS,
  getExperiment,
  type Experiment,
} from '../data/experiments';
import { Icon } from '../components/Icons';

interface ExperimentsPageProps {
  selectedId: string;
  onSelect: (id: string) => void;
  onLoadExperiment: (experiment: Experiment, mode: 'primary' | 'comparison') => void;
}

export function ExperimentsPage({
  selectedId,
  onSelect,
  onLoadExperiment,
}: ExperimentsPageProps) {
  const selected = getExperiment(selectedId) ?? EXPERIMENTS[0];
  const detailRef = useRef<HTMLElement | null>(null);

  const handleSelect = (id: string) => {
    if (id === selected.id) return;
    onSelect(id);
    if (typeof window !== 'undefined' && window.innerWidth < 980) {
      requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  return (
    <div className="page-shell experiments-page">
      <header className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow">Guided experiments</span>
          <h1>Ask better questions. Watch ecosystems answer.</h1>
          <p>
            Each study sets up a real scenario in the grassland model. Predict what will happen, run the
            meadow, change one thing, and compare the evidence.
          </p>
        </div>
        <div className="hero-meta" aria-label="Experiment collection details">
          <span>
            <Icon name="flask" size={15} /> {EXPERIMENTS.length} guided studies
          </span>
          <span>
            <Icon name="clock" size={15} /> 5–12 minutes each
          </span>
          <span>
            <Icon name="target" size={15} /> No setup needed
          </span>
        </div>
      </header>

      <div className="experiment-layout">
        <aside className="experiment-list" aria-label="Experiment studies">
          <div className="list-heading">
            <span className="eyebrow">Choose a study</span>
            <span className="list-count">{EXPERIMENTS.length}</span>
          </div>
          <div className="experiment-list-items">
            {EXPERIMENTS.map((experiment) => {
              const active = experiment.id === selected.id;
              return (
                <button
                  key={experiment.id}
                  type="button"
                  className={`experiment-list-item ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => handleSelect(experiment.id)}
                >
                  <span className="list-item-number">{experiment.number}</span>
                  <span className="list-item-copy">
                    <span className="list-item-title">{experiment.title}</span>
                    <span className="list-item-meta">
                      {experiment.concept} · {experiment.duration}
                    </span>
                  </span>
                  <Icon name="arrow-right" size={15} className="list-item-arrow" />
                </button>
              );
            })}
          </div>

          <div className="list-tip">
            <span className="tip-icon">
              <Icon name="lightbulb" size={17} />
            </span>
            <div>
              <strong>A scientist’s habit</strong>
              <p>Change one variable at a time. Compare the result with a baseline before you explain it.</p>
            </div>
          </div>
        </aside>

        <article className="experiment-detail card" ref={detailRef} aria-labelledby="experiment-title">
          <header className="experiment-detail-head">
            <div className="experiment-number" aria-hidden="true">
              {selected.number}
            </div>
            <div className="experiment-title-block">
              <div className="experiment-kicker">
                <span>{selected.concept}</span>
                <span className="kicker-separator" aria-hidden="true">
                  ·
                </span>
                <span>{selected.difficulty}</span>
              </div>
              <h2 id="experiment-title">{selected.title}</h2>
              <p className="experiment-summary">{selected.summary}</p>
            </div>
          </header>

          <div className="experiment-meta-row">
            <span>
              <Icon name="clock" size={15} /> {selected.duration}
            </span>
            <span>
              <Icon name="chart" size={15} /> Run for {selected.runLength.toLowerCase()}
            </span>
            <span>
              <Icon name="layers" size={15} /> {selected.difficulty}
            </span>
          </div>

          <div className="experiment-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onLoadExperiment(selected, 'primary')}
            >
              <Icon name="flask" size={17} />
              <span>Load into lab</span>
              <Icon name="arrow-right" size={16} />
            </button>
            {selected.comparison && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onLoadExperiment(selected, 'comparison')}
              >
                <Icon name="reset" size={16} />
                <span>{selected.comparison.label}</span>
              </button>
            )}
            <span className="experiment-action-note">Loads paused at week 0 with the right conditions.</span>
          </div>

          <div className="question-card">
            <span className="eyebrow">Your question</span>
            <p>{selected.question}</p>
          </div>

          <section className="experiment-section">
            <h3>
              <span className="section-letter">A</span>
              Predict
            </h3>
            <div className="hypothesis-box">
              <span className="hypothesis-label">Working hypothesis</span>
              <p>{selected.hypothesis}</p>
            </div>
          </section>

          <section className="experiment-section">
            <h3>
              <span className="section-letter">B</span>
              Investigate
            </h3>
            <ol className="procedure-list">
              {selected.steps.map((step, index) => (
                <li key={index}>
                  <span className="step-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className="experiment-two-col">
            <section className="experiment-section notice-section">
              <h3>
                <Icon name="eye" size={18} />
                What to notice
              </h3>
              <ul className="notice-list">
                {selected.notice.map((item) => (
                  <li key={item}>
                    <span className="notice-mark" aria-hidden="true">
                      <Icon name="check" size={13} />
                    </span>
                    <p>{item}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section className="experiment-section explanation-section">
              <h3>
                <Icon name="lightbulb" size={18} />
                Why it happens
              </h3>
              <p>{selected.explanation}</p>
            </section>
          </div>

          <details className="model-note">
            <summary>
              <span>
                <Icon name="layers" size={16} />
                Inside the model
              </span>
              <Icon name="chevron-down" size={16} className="model-note-chevron" />
            </summary>
            <p>{selected.modelNote}</p>
          </details>
        </article>
      </div>
    </div>
  );
}
