import {
  SPECIES,
  displayPopulations,
  environmentFactors,
  habitatSummary,
  type Environment,
  type SpeciesKey,
} from '../../simulation/model';
import {
  GRASS_PATCHES,
  activityLabel,
  conditionFromEnergy,
  type GrassPatch,
} from '../../simulation/scene';
import type { Selection, Snapshot } from '../../hooks/useEcosystem';
import { Icon, type IconName } from '../Icons';

interface OrganismPanelProps {
  selection: Selection;
  snapshot: Snapshot;
  grassPatch: GrassPatch | null;
  environment: Environment;
  onClose: () => void;
}

const SPECIES_ICON: Record<SpeciesKey, IconName> = {
  grass: 'grass',
  rabbit: 'rabbit',
  fox: 'fox',
};

function ageLabel(ageWeeks: number): string {
  if (ageWeeks < 100) return `${Math.round(ageWeeks)} weeks`;
  return `${(ageWeeks / 52).toFixed(1)} years`;
}

function conditionClass(energy: number): string {
  if (energy >= 0.62) return 'is-good';
  if (energy >= 0.34) return 'is-fair';
  return 'is-poor';
}

const GRASS_SCALE_TOTAL = GRASS_PATCHES.reduce((sum, patch) => sum + patch.scale, 0);

export function OrganismPanel({
  selection,
  snapshot,
  grassPatch,
  environment,
  onClose,
}: OrganismPanelProps) {
  const { state, rabbits, foxes } = snapshot;
  const info = SPECIES[selection.species];
  const display = displayPopulations(state);

  const rabbit = selection.species === 'rabbit' ? rabbits.find((a) => a.id === selection.id) : undefined;
  const fox = selection.species === 'fox' ? foxes.find((a) => a.id === selection.id) : undefined;
  const agent = rabbit ?? fox;

  const hasSelection = selection.species === 'grass' ? Boolean(grassPatch) : Boolean(agent);
  if (!hasSelection) {
    return (
      <div className="panel-content empty-inspector" data-testid="organism-panel">
        <span className="empty-icon">
          <Icon name="eye" size={22} />
        </span>
        <h2 className="panel-title">Organism not found</h2>
        <p className="panel-subtitle">
          This organism is no longer in the meadow. Select another one, or reset the ecosystem.
        </p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
          Close inspector
        </button>
      </div>
    );
  }

  const title =
    selection.species === 'grass'
      ? `Grass patch #${selection.id}`
      : `${info.name} #${selection.id}`;

  const currentPopulation =
    selection.species === 'grass'
      ? `${display.grass} kg`
      : selection.species === 'rabbit'
        ? `${display.rabbits} rabbits`
        : `${display.foxes} foxes`;

  const factors = environmentFactors(environment);
  const grassSummary = habitatSummary(environment);
  const patchBiomass = grassPatch ? Math.round((state.grass * grassPatch.scale) / GRASS_SCALE_TOTAL) : 0;
  const growthPercent = Math.round(factors.grassGrowth * 100);

  return (
    <div className="panel-content organism-panel" data-testid="organism-panel">
      <div className="inspector-head">
        <div className="inspector-title-row">
          <span className={`species-emblem tone-${selection.species}`}>
            <Icon name={SPECIES_ICON[selection.species]} size={22} />
          </span>
          <div>
            <span className="eyebrow">Selected organism</span>
            <h2 className="panel-title">{title}</h2>
          </div>
        </div>
        <button
          type="button"
          className="icon-button icon-button-sm"
          onClick={onClose}
          aria-label="Close inspector and return to environment controls"
          title="Close inspector"
        >
          <Icon name="close" size={17} />
        </button>
      </div>

      {agent && (
        <div className="individual-card">
          <div className="individual-top">
            <span className="individual-label">Individual snapshot</span>
            <span className={`condition-badge ${conditionClass(agent.energy)}`}>
              {conditionFromEnergy(agent.energy)}
            </span>
          </div>
          <div className="energy-row">
            <span className="energy-label">Body condition</span>
            <div
              className="energy-track"
              role="meter"
              aria-label="Body condition"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(agent.energy * 100)}
            >
              <span
                className={`energy-fill ${conditionClass(agent.energy)}`}
                style={{ width: `${Math.round(agent.energy * 100)}%` }}
              />
            </div>
          </div>
          <div className="individual-facts">
            <div>
              <span>Activity</span>
              <strong>{activityLabel(agent, selection.species)}</strong>
            </div>
            <div>
              <span>Age</span>
              <strong>{ageLabel(agent.ageWeeks)}</strong>
            </div>
          </div>
          <p className="individual-note">
            Individuals are drawn to represent the population. Condition and age are illustrative
            snapshots; the equations track each species as a whole.
          </p>
        </div>
      )}

      {grassPatch && (
        <div className="individual-card">
          <div className="individual-top">
            <span className="individual-label">Patch snapshot</span>
            <span className={`condition-badge ${grassSummary.tone === 'good' ? 'is-good' : grassSummary.tone === 'fair' ? 'is-fair' : 'is-poor'}`}>
              {grassSummary.label}
            </span>
          </div>
          <div className="energy-row">
            <span className="energy-label">Growth conditions</span>
            <div
              className="energy-track"
              role="meter"
              aria-label="Grass growth conditions"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={growthPercent}
            >
              <span className="energy-fill is-good" style={{ width: `${growthPercent}%` }} />
            </div>
          </div>
          <div className="individual-facts">
            <div>
              <span>Estimated biomass</span>
              <strong>{patchBiomass} kg</strong>
            </div>
            <div>
              <span>Meadow total</span>
              <strong>{display.grass} kg</strong>
            </div>
          </div>
          <p className="individual-note">
            Grass patches are visual clusters. The model tracks total grass biomass across the whole
            meadow, not individual blades.
          </p>
        </div>
      )}

      <dl className="info-grid">
        <div className="info-cell">
          <dt>Trophic level</dt>
          <dd>
            <strong>{info.trophicLevel}</strong>
            <span>{info.trophicRank}</span>
          </dd>
        </div>
        <div className="info-cell">
          <dt>Current population</dt>
          <dd>
            <strong>{currentPopulation}</strong>
            <span>Live count in the meadow</span>
          </dd>
        </div>
      </dl>

      <div className="info-block">
        <h3>Role in the ecosystem</h3>
        <p>{info.role}</p>
      </div>

      <div className="info-block">
        <h3>Main food sources</h3>
        <ul className="food-list">
          {info.foods.map((food) => (
            <li key={food}>
              <span className={`food-dot tone-${selection.species}`} aria-hidden="true" />
              {food}
            </li>
          ))}
        </ul>
      </div>

      <div className="info-block">
        <h3>Ecological relationships</h3>
        <ul className="relationship-list">
          {info.relationships.map((relationship) => (
            <li key={relationship}>{relationship}</li>
          ))}
        </ul>
      </div>

      <p className="inspector-footnote">
        <Icon name="info" size={14} />
        <span>Populations update live as the simulation runs.</span>
      </p>
    </div>
  );
}

export function EmptyInspector({ onOpenEnvironment }: { onOpenEnvironment: () => void }) {
  return (
    <div className="panel-content empty-inspector">
      <span className="empty-icon">
        <Icon name="eye" size={22} />
      </span>
      <h2 className="panel-title">Inspect an organism</h2>
      <p className="panel-subtitle">
        Select any rabbit, fox, or grass patch in the meadow to see its trophic level, role, food
        sources, and relationships.
      </p>
      <div className="empty-legend" aria-hidden="true">
        <span className="legend-chip tone-grass">
          <Icon name="grass" size={15} /> Grass
        </span>
        <span className="legend-chip tone-rabbit">
          <Icon name="rabbit" size={15} /> Rabbit
        </span>
        <span className="legend-chip tone-fox">
          <Icon name="fox" size={15} /> Fox
        </span>
      </div>
      <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenEnvironment}>
        Back to environment
      </button>
    </div>
  );
}
