import { formatWeek } from '../../simulation/model';
import {
  SPEED_OPTIONS,
  type SimulationSpeed,
} from '../../hooks/useEcosystem';
import { Icon } from '../Icons';

interface PlaybackBarProps {
  week: number;
  running: boolean;
  speed: SimulationSpeed;
  onToggleRunning: () => void;
  onReset: () => void;
  onSpeedChange: (speed: SimulationSpeed) => void;
}

export function PlaybackBar({
  week,
  running,
  speed,
  onToggleRunning,
  onReset,
  onSpeedChange,
}: PlaybackBarProps) {
  return (
    <section className="playback-bar card" aria-label="Simulation playback">
      <div className="playback-primary">
        <button
          type="button"
          className="btn btn-primary playback-toggle"
          onClick={onToggleRunning}
          aria-label={running ? 'Pause simulation' : 'Start simulation'}
          aria-pressed={running}
          title={running ? 'Pause simulation (Space)' : 'Start simulation (Space)'}
        >
          <Icon name={running ? 'pause' : 'play'} size={17} />
          <span>{running ? 'Pause' : 'Play'}</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          title="Reset to week 0 using the current starting populations"
        >
          <Icon name="reset" size={16} />
          <span>Reset</span>
        </button>
      </div>

      <div className="playback-clock">
        <span className={`status-dot ${running ? 'is-running' : ''}`} aria-hidden="true" />
        <div className="playback-clock-text">
          <span className="clock-label">{running ? 'Running' : 'Paused'}</span>
          <span className="clock-value">
            Week <strong>{formatWeek(week)}</strong>
          </span>
        </div>
      </div>

      <div className="playback-speed">
        <span className="speed-label" id="speed-label">
          Speed
        </span>
        <div className="segmented segmented-sm" role="group" aria-labelledby="speed-label">
          {SPEED_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`segment ${speed === option ? 'is-active' : ''}`}
              aria-pressed={speed === option}
              onClick={() => onSpeedChange(option)}
              title={`Run at ${option}× speed`}
            >
              {option}×
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
