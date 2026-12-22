import { useCallback, useEffect, useState } from 'react';
import { Header, NAV_ITEMS, type PageId } from './components/Header';
import { BrandMark } from './components/Icons';
import { useEcosystem } from './hooks/useEcosystem';
import { DEFAULT_EXPERIMENT_ID, type Experiment } from './data/experiments';
import { AboutPage } from './pages/AboutPage';
import { ExperimentsPage } from './pages/ExperimentsPage';
import { LearnPage } from './pages/LearnPage';
import { SimulationPage, type ActiveExperiment } from './pages/SimulationPage';

const PAGES: PageId[] = ['simulation', 'experiments', 'learn', 'about'];

const PAGE_TITLES: Record<PageId, string> = {
  simulation: 'Biosphere — Interactive Ecology Lab',
  experiments: 'Experiments — Biosphere',
  learn: 'Learn Ecology — Biosphere',
  about: 'About the Model — Biosphere',
};

type Theme = 'light' | 'dark';

function pageFromHash(): PageId {
  const raw = window.location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  return (PAGES as string[]).includes(raw) ? (raw as PageId) : 'simulation';
}

function initialTheme(): Theme {
  const stored = document.documentElement.dataset.theme;
  return stored === 'dark' ? 'dark' : 'light';
}

export default function App() {
  const [page, setPage] = useState<PageId>(pageFromHash);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [selectedExperimentId, setSelectedExperimentId] = useState<string>(DEFAULT_EXPERIMENT_ID);
  const [activeExperiment, setActiveExperiment] = useState<ActiveExperiment | null>(null);
  const ecosystem = useEcosystem();
  const { applySetup, pause } = ecosystem;

  // Keep the URL hash and page state in sync so refresh and Back both work.
  useEffect(() => {
    const syncFromHash = () => {
      const next = pageFromHash();
      const hash = window.location.hash;
      if (!PAGES.some((id) => hash === `#/${id}`)) {
        window.history.replaceState(null, '', `#/${next}`);
      }
      setPage(next);
    };
    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.title = PAGE_TITLES[page];
  }, [page]);

  // Leaving the simulation pauses the model so no change happens unseen.
  useEffect(() => {
    if (page !== 'simulation') pause();
  }, [page, pause]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('biosphere-theme', theme);
    } catch {
      // Local storage can be unavailable in private browsing; the theme still applies.
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#121611' : '#F5F2EA');
  }, [theme]);

  const navigate = useCallback((target: PageId) => {
    const hash = `#/${target}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setPage(target);
  }, []);

  const handleSelectExperiment = useCallback((id: string) => {
    setSelectedExperimentId(id);
  }, []);

  const handleOpenExperimentGuide = useCallback(
    (experimentId: string) => {
      setSelectedExperimentId(experimentId);
      navigate('experiments');
    },
    [navigate],
  );

  const handleLoadExperiment = useCallback(
    (experiment: Experiment, mode: 'primary' | 'comparison') => {
      const comparison = mode === 'comparison' ? experiment.comparison : undefined;
      const setup = comparison ? comparison.setup : experiment.setup;
      applySetup({
        environment: { ...setup.environment },
        initial: { ...setup.initial },
      });
      setSelectedExperimentId(experiment.id);
      setActiveExperiment({
        experimentId: experiment.id,
        title: experiment.title,
        prompt: comparison ? comparison.labPrompt : experiment.labPrompt,
        variantLabel: comparison ? comparison.label : null,
      });
      navigate('simulation');
    },
    [applySetup, navigate],
  );

  const handleOpenSimulation = useCallback(() => navigate('simulation'), [navigate]);
  const handleOpenExperiments = useCallback(() => navigate('experiments'), [navigate]);

  const handleFooterNav = (event: React.MouseEvent<HTMLAnchorElement>, target: PageId) => {
    event.preventDefault();
    navigate(target);
  };

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main-content');
          main?.focus();
          main?.scrollIntoView({ block: 'start' });
        }}
      >
        Skip to main content
      </a>

      <Header
        page={page}
        theme={theme}
        onNavigate={navigate}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />

      <main id="main-content" className="app-main" tabIndex={-1}>
        <div className="page-transition" key={page}>
          {page === 'simulation' && (
            <SimulationPage
              ecosystem={ecosystem}
              activeExperiment={activeExperiment}
              onOpenExperimentGuide={handleOpenExperimentGuide}
              onDismissExperiment={() => setActiveExperiment(null)}
            />
          )}

          {page === 'experiments' && (
            <ExperimentsPage
              selectedId={selectedExperimentId}
              onSelect={handleSelectExperiment}
              onLoadExperiment={handleLoadExperiment}
            />
          )}

          {page === 'learn' && (
            <LearnPage
              onOpenExperiment={handleOpenExperimentGuide}
              onOpenSimulation={handleOpenSimulation}
              onOpenExperiments={handleOpenExperiments}
            />
          )}

          {page === 'about' && (
            <AboutPage
              onOpenSimulation={handleOpenSimulation}
              onOpenExperiments={handleOpenExperiments}
            />
          )}
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <BrandMark size={22} />
            <span className="footer-name">Biosphere</span>
            <span className="footer-dot" aria-hidden="true">
              ·
            </span>
            <span className="footer-tagline">A deterministic grassland model for learning ecology.</span>
          </div>
          <nav className="footer-nav" aria-label="Footer navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#/${item.id}`}
                className="footer-link"
                aria-current={page === item.id ? 'page' : undefined}
                onClick={(event) => handleFooterNav(event, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
