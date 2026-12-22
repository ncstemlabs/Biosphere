import { BrandMark, Icon } from './Icons';

export type PageId = 'simulation' | 'experiments' | 'learn' | 'about';

export const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'simulation', label: 'Simulation' },
  { id: 'experiments', label: 'Experiments' },
  { id: 'learn', label: 'Learn' },
  { id: 'about', label: 'About' },
];

interface HeaderProps {
  page: PageId;
  theme: 'light' | 'dark';
  onNavigate: (page: PageId) => void;
  onToggleTheme: () => void;
}

export function Header({ page, theme, onNavigate, onToggleTheme }: HeaderProps) {
  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, target: PageId) => {
    event.preventDefault();
    onNavigate(target);
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          className="brand"
          href="#/simulation"
          onClick={(event) => handleNav(event, 'simulation')}
          aria-label="Biosphere — open the simulation"
        >
          <BrandMark size={32} />
          <span className="brand-name">Biosphere</span>
        </a>

        <nav className="primary-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#/${item.id}`}
              className="nav-link"
              aria-current={page === item.id ? 'page' : undefined}
              onClick={(event) => handleNav(event, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-button theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
