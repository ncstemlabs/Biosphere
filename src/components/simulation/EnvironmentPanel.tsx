import type { CSSProperties, ReactNode } from 'react';
import {
  ADD_REMOVE_STEPS,
  CONTROL_LIMITS,
  SPECIES,
  displayPopulations,
  habitatSummary,
  type Environment,
  type InitialPopulations,
  type Populations,
  type SpeciesKey,
} from '../../simulation/model';
import { Icon, type IconName } from '../Icons';

interface EnvironmentPanelProps {
  environment: Environment;
  initial: InitialPopulations;
  pendingInitial: boolean;
  populations: Populations;
  onEnvironmentChange: (key: keyof Environment, value: number) => void;
  onInitialChange: (key: keyof InitialPopulations, value: number) => void;
  onAdjust: (species: SpeciesKey, direction: 1 | -1) => void;
  canAdjust: (species: SpeciesKey, direction: 1 | -1) => boolean;
  onReset: () => void;
}

interface RangeFieldProps {
  id: string;
  label: string;
  icon: IconName;
  tone: 'amber' | 'green' | 'sage' | 'rabbit' | 'fox';
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  displayValue?: string;
  valueSuffix?: ReactNode;
  onChange: (value: number) => void;
  ariaValueText?: string;
  helper?: string;
  compact?: boolean;
  minLabel?: string;
  maxLabel?: string;
}

function RangeField({
  id,
  label,
  icon,
  tone,
  value,
  min,
  max,
  step,
  unit,
  displayValue,
  onChange,
  ariaValueText,
  helper,
  compact = false,
  minLabel,
  maxLabel,
}: RangeFieldProps) {
  const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
  const style = { '--fill': `${Math.min(100, Math.max(0, percent))}%` } as CSSProperties;
  const valueId = `${id}-value`;

  return (
    <div className={`range-field ${compact ? 'is-compact' : ''}`}>
      <div className="range-head">
        <label htmlFor={id} className="range-label">
          <span className={`control-icon tone-${tone}`}>
            <Icon name={icon} size={15} strokeWidth={1.9} />
          </span>
          <span>{label}</span>
        </label>
        <output id={valueId} htmlFor={id} className="range-value">
          {displayValue ?? value}
          <span className="range-unit">{unit}</span>
        </output>
      </div>
      <input
        id={id}
        className="range-input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={style}
        aria-valuetext={ariaValueText ?? `${value} ${unit}`}
        aria-describedby={helper ? `${id}-help` : undefined}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {!compact && (minLabel || maxLabel) && (
        <div className="range-bounds" aria-hidden="true">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
      {!compact && helper && (
        <p className="range-help" id={`${id}-help`}>
          {helper}
        </p>
      )}
    </div>
  );
}

function temperatureHelp(temperature: number): string {
  if (temperature <= 6) return 'Cold stress: animals struggle to stay warm, and grass growth slows.';
  if (temperature >= 29) return 'Heat stress: birth rates fall and deaths rise sharply.';
  if (temperature >= 23) return 'Warm for grass; rabbits and foxes begin to feel heat stress.';
  if (temperature <= 12) return 'Cool: grass grows slowly and animals use more energy.';
  return 'Mild: close to the animals’ thermal optimum.';
}

function rainfallHelp(rainfall: number): string {
  if (rainfall < 18) return 'Dry: water limits photosynthesis and lowers grass yield.';
  if (rainfall > 52) return 'Wet: grass grows well, though excess rain causes some leaching.';
  if (rainfall < 28) return 'Below the grass optimum; each millimetre still adds growth.';
  return 'Near the grass optimum of about 35 mm per week.';
}

function sunlightHelp(sunlight: number): string {
  if (sunlight < 30) return 'Low light strongly limits photosynthesis and grass yield.';
  if (sunlight > 85) return 'Bright: near full photosynthetic capacity; extra light adds little.';
  if (sunlight < 55) return 'Moderate light: growth is possible, but below its potential.';
  return 'Good light. Extra sunlight gives diminishing returns for grass.';
}

const ADJUST_ICON: Record<SpeciesKey, IconName> = {
  grass: 'grass',
  rabbit: 'rabbit',
  fox: 'fox',
};

const ADJUST_TONE: Record<SpeciesKey, string> = {
  grass: 'grass',
  rabbit: 'rabbit',
  fox: 'fox',
};

export function EnvironmentPanel({
  environment,
  initial,
  pendingInitial,
  populations,
  onEnvironmentChange,
  onInitialChange,
  onAdjust,
  canAdjust,
  onReset,
}: EnvironmentPanelProps) {
  const summary = habitatSummary(environment);
  const display = displayPopulations(populations);

  return (
    <div className="panel-content environment-panel">
      <div className="panel-intro">
        <div>
          <h2 className="panel-title">Environment</h2>
          <p className="panel-subtitle">Changes apply to the meadow right away.</p>
        </div>
        <div className={`habitat-badge tone-${summary.tone}`} title="Grass growth potential from sunlight, rain, and temperature">
          <span className="habitat-dot" aria-hidden="true" />
          <span>{summary.label}</span>
          <span className="habitat-percent">{summary.grassGrowthPercent}%</span>
        </div>
      </div>

      <div className="panel-section">
        <RangeField
          id="env-temperature"
          label="Temperature"
          icon="thermometer"
          tone="amber"
          value={environment.temperature}
          min={CONTROL_LIMITS.temperature.min}
          max={CONTROL_LIMITS.temperature.max}
          step={CONTROL_LIMITS.temperature.step}
          unit="°C"
          onChange={(value) => onEnvironmentChange('temperature', value)}
          ariaValueText={`${environment.temperature} degrees Celsius. ${temperatureHelp(environment.temperature)}`}
          helper={temperatureHelp(environment.temperature)}
          minLabel="−5°C"
          maxLabel="40°C"
        />
        <RangeField
          id="env-rainfall"
          label="Rainfall"
          icon="droplet"
          tone="sage"
          value={environment.rainfall}
          min={CONTROL_LIMITS.rainfall.min}
          max={CONTROL_LIMITS.rainfall.max}
          step={CONTROL_LIMITS.rainfall.step}
          unit="mm/wk"
          onChange={(value) => onEnvironmentChange('rainfall', value)}
          ariaValueText={`${environment.rainfall} millimetres per week. ${rainfallHelp(environment.rainfall)}`}
          helper={rainfallHelp(environment.rainfall)}
          minLabel="0 mm"
          maxLabel="80 mm"
        />
        <RangeField
          id="env-sunlight"
          label="Sunlight"
          icon="sun"
          tone="amber"
          value={environment.sunlight}
          min={CONTROL_LIMITS.sunlight.min}
          max={CONTROL_LIMITS.sunlight.max}
          step={CONTROL_LIMITS.sunlight.step}
          unit="%"
          onChange={(value) => onEnvironmentChange('sunlight', value)}
          ariaValueText={`${environment.sunlight} percent sunlight. ${sunlightHelp(environment.sunlight)}`}
          helper={sunlightHelp(environment.sunlight)}
          minLabel="0%"
          maxLabel="100%"
        />
      </div>

      <div className="panel-divider" />

      <div className="panel-section">
        <div className="section-heading-row">
          <div>
            <h3 className="section-heading">Starting populations</h3>
            <p className="section-caption">Used when you reset the ecosystem.</p>
          </div>
          {pendingInitial && (
            <button type="button" className="btn-tiny btn-amber" onClick={onReset}>
              <Icon name="reset" size={13} />
              Reset to apply
            </button>
          )}
        </div>

        <RangeField
          id="init-grass"
          label="Grass"
          icon="grass"
          tone="green"
          value={initial.grass}
          min={CONTROL_LIMITS.initialGrass.min}
          max={CONTROL_LIMITS.initialGrass.max}
          step={CONTROL_LIMITS.initialGrass.step}
          unit="kg"
          compact
          onChange={(value) => onInitialChange('grass', value)}
          ariaValueText={`${initial.grass} kilograms of grass at the start`}
        />
        <RangeField
          id="init-rabbits"
          label="Rabbits"
          icon="rabbit"
          tone="rabbit"
          value={initial.rabbits}
          min={CONTROL_LIMITS.initialRabbits.min}
          max={CONTROL_LIMITS.initialRabbits.max}
          step={CONTROL_LIMITS.initialRabbits.step}
          unit="rabbits"
          compact
          onChange={(value) => onInitialChange('rabbits', value)}
          ariaValueText={`${initial.rabbits} rabbits at the start`}
        />
        <RangeField
          id="init-foxes"
          label="Foxes"
          icon="fox"
          tone="fox"
          value={initial.foxes}
          min={CONTROL_LIMITS.initialFoxes.min}
          max={CONTROL_LIMITS.initialFoxes.max}
          step={CONTROL_LIMITS.initialFoxes.step}
          unit="foxes"
          compact
          onChange={(value) => onInitialChange('foxes', value)}
          ariaValueText={`${initial.foxes} foxes at the start`}
        />
      </div>

      <div className="panel-divider" />

      <div className="panel-section">
        <div className="section-heading-row">
          <div>
            <h3 className="section-heading">Field tools</h3>
            <p className="section-caption">Add or remove organisms at any time.</p>
          </div>
        </div>

        <div className="tool-list">
          {(['grass', 'rabbit', 'fox'] as SpeciesKey[]).map((species) => {
            const info = SPECIES[species];
            const step = ADD_REMOVE_STEPS[species];
            const population =
              species === 'grass'
                ? display.grass
                : species === 'rabbit'
                  ? display.rabbits
                  : display.foxes;
            const unit = species === 'grass' ? 'kg' : species === 'rabbit' ? 'rabbits' : 'foxes';
            const stepLabel = species === 'grass' ? `${step} kg of grass` : species === 'rabbit' ? '1 rabbit' : '1 fox';
            return (
              <div className="tool-row" key={species}>
                <div className="tool-identity">
                  <span className={`tool-icon tone-${ADJUST_TONE[species]}`}>
                    <Icon name={ADJUST_ICON[species]} size={17} />
                  </span>
                  <div className="tool-text">
                    <span className="tool-name">{info.plural}</span>
                    <span className="tool-value">
                      {population} <span>{unit}</span>
                    </span>
                  </div>
                </div>
                <div className="stepper" role="group" aria-label={`Add or remove ${info.plural}`}>
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label={`Remove ${stepLabel}`}
                    disabled={!canAdjust(species, -1)}
                    onClick={() => onAdjust(species, -1)}
                  >
                    <Icon name="minus" size={15} />
                  </button>
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label={`Add ${stepLabel}`}
                    disabled={!canAdjust(species, 1)}
                    onClick={() => onAdjust(species, 1)}
                  >
                    <Icon name="plus" size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="field-note">
          Grass changes are live biomass. Animal changes take effect immediately. Use Reset to return
          to week 0.
        </p>
      </div>
    </div>
  );
}
