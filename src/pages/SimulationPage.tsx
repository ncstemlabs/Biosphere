import { useEffect, useRef, useState } from 'react';
import type { EcosystemController } from '../hooks/useEcosystem';
import { MODEL } from '../simulation/model';
import { EcosystemCanvas } from '../components/simulation/EcosystemCanvas';
import { EnvironmentPanel } from '../components/simulation/EnvironmentPanel';
import { EmptyInspector, OrganismPanel } from '../components/simulation/OrganismPanel';
import { PlaybackBar } from '../components/simulation/PlaybackBar';
import { StatsPanel } from '../components/simulation/StatsPanel';
import { Icon } from '../components/Icons';

export interface ActiveExperiment {
  experimentId: string;
  title: string;
  prompt: string;
  variantLabel: string | null;
}

interface SimulationPageProps {
  ecosystem: EcosystemController;
  activeExperiment: ActiveExperiment | null;
  onOpenExperimentGuide: (experimentId: string) => void;
  onDismissExperiment: () => void;
}

type SidebarTab = 'environment' | 'inspect';

export function SimulationPage({
  ecosystem,
  activeExperiment,
  onOpenExperimentGuide,
  onDismissExperiment,
}: SimulationPageProps) {
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('environment');
  const sidebarBodyRef = useRef<HTMLDivElement>(null);
  const {
    snapshot,
    environment,
    initial,
    appliedInitial,
    pendingInitial,
    running,
    speed,
    selection,
    selectedGrassPatch,
    setEnvironmentValue,
    setInitialValue,
    setSpeed,
    toggleRunning,
    reset,
    adjust,
    canAdjust,
    select,
  } = ecosystem;

  // Space plays or pauses unless the student is typing or focused on a control.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const interactive =
        target instanceof Element &&
        target.closest(
          'input, button, a, select, textarea, [contenteditable="true"], [role="button"]',
        );

      if (
        event.key === ' ' &&
        !interactive &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        toggleRunning();
      }

      if (event.key === 'Escape' && selection) {
        select(null);
        setSidebarTab('environment');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleRunning, select, selection]);

  useEffect(() => {
    if (activeExperiment) {
      setSidebarTab('environment');
    }
    // Only react when a new guided setup is loaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExperiment?.experimentId, activeExperiment?.variantLabel, activeExperiment?.prompt]);

  // Start each sidebar panel at its top, even if the previous panel was scrolled.
  useEffect(() => {
    sidebarBodyRef.current?.scrollTo({ top: 0 });
  }, [sidebarTab, selection?.species, selection?.id]);

  const handleSelect = (next: { species: 'grass' | 'rabbit' | 'fox'; id: number } | null) => {
    select(next);
    if (next) setSidebarTab('inspect');
  };

  const handleCloseInspector = () => {
    select(null);
    setSidebarTab('environment');
  };

  const handleReset = () => {
    reset();
    setSidebarTab('environment');
  };

  return (
    <div className="sim-page">
      <h1 className="sr-only">Biosphere grassland simulation</h1>

      {activeExperiment && (
        <div className="experiment-banner" role="status">
          <span className="banner-icon" aria-hidden="true">
            <Icon name="flask" size={19} />
          </span>
          <div className="banner-copy">
            <div className="banner-title-row">
              <span className="eyebrow">Guided experiment</span>
              {activeExperiment.variantLabel && (
                <span className="banner-variant">{activeExperiment.variantLabel}</span>
              )}
            </div>
            <strong>{activeExperiment.title}</strong>
            <p>{activeExperiment.prompt}</p>
          </div>
          <div className="banner-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenExperimentGuide(activeExperiment.experimentId)}
            >
              <span>View guide</span>
              <Icon name="arrow-right" size={15} />
            </button>
            <button
              type="button"
              className="icon-button icon-button-sm"
              aria-label="Dismiss experiment banner"
              title="Dismiss"
              onClick={onDismissExperiment}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="sim-layout">
        <section className="world-card card" aria-label="Ecosystem view">
          <EcosystemCanvas
            snapshot={snapshot}
            environment={environment}
            running={running}
            selection={selection}
            onSelect={handleSelect}
          />
        </section>

        <PlaybackBar
          week={snapshot.state.week}
          running={running}
          speed={speed}
          onToggleRunning={toggleRunning}
          onReset={handleReset}
          onSpeedChange={setSpeed}
        />

        <aside className="sim-sidebar card" aria-label="Environment controls and organism inspector">
          <div className="sidebar-tabs" role="tablist" aria-label="Sidebar panels">
            <button
              type="button"
              role="tab"
              id="sidebar-tab-environment"
              aria-selected={sidebarTab === 'environment'}
              aria-controls="sidebar-panel"
              className={`sidebar-tab ${sidebarTab === 'environment' ? 'is-active' : ''}`}
              onClick={() => setSidebarTab('environment')}
            >
              <Icon name="thermometer" size={16} />
              <span>Environment</span>
            </button>
            <button
              type="button"
              role="tab"
              id="sidebar-tab-inspect"
              aria-selected={sidebarTab === 'inspect'}
              aria-controls="sidebar-panel"
              className={`sidebar-tab ${sidebarTab === 'inspect' ? 'is-active' : ''}`}
              onClick={() => setSidebarTab('inspect')}
            >
              <Icon name="eye" size={16} />
              <span>Inspect</span>
              {selection && <span className="tab-dot" aria-label="Organism selected" />}
            </button>
          </div>
          <div
            className="sidebar-body"
            id="sidebar-panel"
            role="tabpanel"
            aria-labelledby={`sidebar-tab-${sidebarTab}`}
            ref={sidebarBodyRef}
          >
            {sidebarTab === 'environment' ? (
              <EnvironmentPanel
                environment={environment}
                initial={initial}
                pendingInitial={pendingInitial}
                populations={snapshot.state}
                onEnvironmentChange={setEnvironmentValue}
                onInitialChange={setInitialValue}
                onAdjust={adjust}
                canAdjust={canAdjust}
                onReset={handleReset}
              />
            ) : selection ? (
              <OrganismPanel
                selection={selection}
                snapshot={snapshot}
                grassPatch={selectedGrassPatch}
                environment={environment}
                onClose={handleCloseInspector}
              />
            ) : (
              <EmptyInspector onOpenEnvironment={() => setSidebarTab('environment')} />
            )}
          </div>
        </aside>

        <StatsPanel
          state={snapshot.state}
          history={snapshot.history}
          appliedInitial={appliedInitial}
        />
      </div>

      <p className="sim-footnote">
        <Icon name="info" size={14} />
        <span>
          Fixed-step model: {MODEL.fixedStepWeeks} simulated weeks per step. Speed changes how fast time
          runs, never the result. Press <kbd>Space</kbd> to play or pause.
        </span>
      </p>
    </div>
  );
}
