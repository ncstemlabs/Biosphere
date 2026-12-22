import { useMemo, useRef, useState } from 'react';
import {
  displayPopulations,
  environmentFactors,
  formatWeek,
  type Environment,
} from '../../simulation/model';
import {
  BUTTERFLIES,
  FLOWERS,
  GRASS_PATCHES,
  MEADOW_MARKS,
  POND,
  RAIN_DROPS,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  TREES,
  type FoxAgent,
  type GrassPatch,
  type RabbitAgent,
  type TreeSpec,
} from '../../simulation/scene';
import type { Selection, Snapshot } from '../../hooks/useEcosystem';
import { Icon } from '../Icons';

interface EcosystemCanvasProps {
  snapshot: Snapshot;
  environment: Environment;
  running: boolean;
  selection: Selection | null;
  onSelect: (selection: Selection | null) => void;
}

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function mixHex(from: string, to: string, amount: number): string {
  const t = clampUnit(amount);
  const parse = (hex: string) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const a = parse(from);
  const b = parse(to);
  const mix = a.map((channel, index) => Math.round(channel + (b[index] - channel) * t));
  return `rgb(${mix[0]}, ${mix[1]}, ${mix[2]})`;
}

const GRASS_PALETTES = [
  { light: '#93B078', mid: '#74975F', dark: '#577B4D' },
  { light: '#9DB47F', mid: '#7F9E68', dark: '#618251' },
  { light: '#88A871', mid: '#6B8F5B', dark: '#4F7246' },
];

const STRAW = { light: '#C9B98D', mid: '#B5A374', dark: '#98875F' };

const TREE_PALETTES = [
  { dark: '#325640', mid: '#446F58', light: '#5B8867', trunk: '#4D4132' },
  { dark: '#3B5D45', mid: '#507459', light: '#6B906D', trunk: '#4E4233' },
  { dark: '#2F523E', mid: '#406951', light: '#568069', trunk: '#473D32' },
];

const RABBIT_TONES = [
  { body: '#D4BD9D', shade: '#B79B7A', light: '#EDE0CC', ear: '#E4C8BB' },
  { body: '#C5AA8A', shade: '#A78B6B', light: '#E4D2B9', ear: '#DDBFB1' },
  { body: '#B9B1A2', shade: '#999181', light: '#DFD9CD', ear: '#D9C3B8' },
];

const FOX_TONES = [
  { body: '#C6703F', shade: '#A7532C', light: '#EDC9A8', ear: '#8E4727' },
  { body: '#BB6337', shade: '#9A4B27', light: '#E7BD98', ear: '#854224' },
  { body: '#CF7C49', shade: '#AC5A31', light: '#F0D0B2', ear: '#95502E' },
];

const FLOWER_PALETTES = [
  { petal: '#F6EFDC', center: '#D8A84C' },
  { petal: '#ECD28C', center: '#A06F30' },
  { petal: '#CDC5DD', center: '#D8A84C' },
];

const BUTTERFLY_TONES = ['#EAD9AA', '#DFB27A', '#C9C3DD'];

function Tree({ tree }: { tree: TreeSpec }) {
  const { x, y, r, tone } = tree;
  const palette = TREE_PALETTES[tone];
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <ellipse cx={r * 0.16} cy={r * 0.22} rx={r * 1.02} ry={r * 0.82} fill="#263B2C" opacity="0.14" />
      <circle cx={-r * 0.38} cy={r * 0.08} r={r * 0.55} fill={palette.dark} />
      <circle cx={r * 0.34} cy={r * 0.2} r={r * 0.52} fill={palette.dark} />
      <circle cx={-r * 0.04} cy={-r * 0.3} r={r * 0.62} fill={palette.mid} />
      <circle cx={-r * 0.36} cy={-r * 0.08} r={r * 0.45} fill={palette.mid} />
      <circle cx={r * 0.26} cy={-r * 0.14} r={r * 0.5} fill={palette.mid} />
      <circle cx={-r * 0.22} cy={-r * 0.32} r={r * 0.34} fill={palette.light} />
      <circle cx={r * 0.2} cy={-r * 0.25} r={r * 0.27} fill={palette.light} opacity="0.72" />
      <g className="ambient tree-sway">
        <circle cx={r * 0.08} cy={-r * 0.46} r={r * 0.26} fill={palette.light} opacity="0.7" />
        <circle cx={-r * 0.36} cy={-r * 0.1} r={r * 0.14} fill={palette.light} opacity="0.5" />
      </g>
      <circle cx={-r * 0.02} cy={-r * 0.02} r={r * 0.1} fill={palette.trunk} opacity="0.6" />
    </g>
  );
}

interface GrassColors {
  light: string;
  mid: string;
  dark: string;
}

interface OrganismInteractionProps {
  tabbable: boolean;
  onFocus: () => void;
  onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => void;
}

function GrassTuft({
  patch,
  scale,
  opacity,
  colors,
  selected,
  onSelect,
  tabbable,
  onFocus,
  onKeyDown,
}: {
  patch: GrassPatch;
  scale: number;
  opacity: number;
  colors: GrassColors;
  selected: boolean;
  onSelect: () => void;
} & OrganismInteractionProps) {
  return (
    <g
      className="grass-patch"
      transform={`translate(${patch.x} ${patch.y}) scale(${scale.toFixed(3)})`}
      opacity={opacity.toFixed(2)}
      data-org={`grass-${patch.id}`}
      role="button"
      tabIndex={tabbable ? 0 : -1}
      aria-label={`Grass patch ${patch.id}. Select to inspect grass.`}
      aria-pressed={selected}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      <ellipse cx="0" cy="3" rx="15" ry="5" fill="#293D2A" opacity="0.13" />
      {selected && (
        <ellipse
          className="canvas-selection"
          cx="0"
          cy="-7"
          rx="27"
          ry="23"
          fill="none"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
      )}
      <g className="ambient grass-sway">
        {patch.variant === 0 && (
          <>
            <path d="M0 2C-1-6-4-12-10-17-4-12-1-6 2 2Z" fill={colors.dark} />
            <path d="M-2 2C-4-5-8-10-15-12-8-7-4-2 0 2Z" fill={colors.mid} />
            <path d="M-1 2C-2-7-3-14-5-21 0-14 2-7 2 2Z" fill={colors.dark} />
            <path d="M1 2C2-6 5-11 10-17 7-9 5-3 4 2Z" fill={colors.light} />
            <path d="M2 2C4-4 8-8 15-10 9-5 6-1 5 2Z" fill={colors.mid} />
            <path d="M0 2C0-8 2-16 4-22 4-13 4-6 3 2Z" fill={colors.light} />
            <path d="M-3 2C-6-3-10-5-16-5-10-2-7 1-3 2Z" fill={colors.light} />
          </>
        )}
        {patch.variant === 1 && (
          <>
            <path d="M0 2C-2-6-7-11-13-14-7-10-3-5 1 2Z" fill={colors.mid} />
            <path d="M-1 2C-2-8-3-15-3-20 2-14 3-6 2 2Z" fill={colors.dark} />
            <path d="M1 2C2-5 6-10 12-13 7-7 4-2 4 2Z" fill={colors.dark} />
            <path d="M0 2C2-7 6-14 12-20 8-12 6-4 4 2Z" fill={colors.light} />
            <path d="M-3 2C-7-2-11-3-17-3-11-1-7 1-3 2Z" fill={colors.mid} />
            <path d="M2 2C5-3 10-5 16-5 11-2 7 1 4 2Z" fill={colors.light} />
          </>
        )}
        {patch.variant === 2 && (
          <>
            <path d="M0 2C-1-7-5-13-11-18-5-12-1-5 2 2Z" fill={colors.light} />
            <path d="M-2 2C-5-4-9-7-16-9-9-5-5-1-1 2Z" fill={colors.dark} />
            <path d="M0 2C0-8-1-15 0-22 3-14 3-6 2 2Z" fill={colors.mid} />
            <path d="M1 2C3-6 8-12 14-16 9-9 6-3 4 2Z" fill={colors.light} />
            <path d="M2 2C5-3 10-6 17-6 11-3 7 0 4 2Z" fill={colors.dark} />
            <path d="M-3 2C-6-3-11-5-17-4-11-2-7 1-3 2Z" fill={colors.light} />
          </>
        )}
      </g>
      <circle cx="0" cy="-6" r="23" fill="transparent" pointerEvents="all" />
    </g>
  );
}

function Rabbit({
  agent,
  selected,
  onSelect,
  tabbable,
  onFocus,
  onKeyDown,
}: {
  agent: RabbitAgent;
  selected: boolean;
  onSelect: () => void;
} & OrganismInteractionProps) {
  const tone = RABBIT_TONES[agent.tone];
  const degrees = (agent.angle * 180) / Math.PI;

  return (
    <g
      className={`animal rabbit-agent ${agent.moving ? 'is-moving' : ''}`}
      transform={`translate(${agent.x.toFixed(2)} ${agent.y.toFixed(2)}) rotate(${degrees.toFixed(1)}) scale(${agent.scale.toFixed(3)})`}
      data-org={`rabbit-${agent.id}`}
      role="button"
      tabIndex={tabbable ? 0 : -1}
      aria-label={`Rabbit ${agent.id}. Select to inspect this rabbit.`}
      aria-pressed={selected}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      <title>{`Rabbit ${agent.id} — select to inspect`}</title>
      <ellipse cx="1" cy="4.5" rx="13" ry="8" fill="#263627" opacity="0.17" />
      {selected && (
        <ellipse
          className="canvas-selection"
          cx="1"
          cy="-1"
          rx="26"
          ry="21"
          fill="none"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
      )}
      <g className="ambient rabbit-hop">
        {/* Tail and hindquarters */}
        <circle cx="-12" cy="3.5" r="3.5" fill="#F4EEE3" />
        <circle cx="-12" cy="3.5" r="3.5" fill="none" stroke={tone.shade} strokeWidth="0.8" opacity="0.5" />
        <ellipse cx="-5.5" cy="-5.6" rx="4.2" ry="2.8" fill={tone.shade} />
        <ellipse cx="-5.5" cy="5.6" rx="4.2" ry="2.8" fill={tone.shade} />
        <ellipse cx="-1" cy="0" rx="10.4" ry="7.8" fill={tone.body} />
        <path d="M-8 2.5C-5 5.5 1 6 5.5 3.5 1 4.2-4 3.5-8 2.5Z" fill={tone.shade} opacity="0.55" />
        <path d="M-7-3.6C-4-5.8 0-6.3 3-5.2-0.5-4.6-4-3.6-7-3.6Z" fill={tone.light} opacity="0.65" />
        {/* Front paws */}
        <ellipse cx="6.2" cy="-5.2" rx="3.2" ry="2" fill={tone.light} />
        <ellipse cx="6.2" cy="5.2" rx="3.2" ry="2" fill={tone.light} />
        {/* Ears */}
        <g transform="rotate(-13 10 -3)">
          <ellipse cx="14.2" cy="-4.6" rx="8.2" ry="2.9" fill={tone.body} />
          <ellipse cx="14.6" cy="-4.6" rx="5.8" ry="1.5" fill={tone.ear} />
        </g>
        <g transform="rotate(13 10 3)">
          <ellipse cx="14.2" cy="4.6" rx="8.2" ry="2.9" fill={tone.body} />
          <ellipse cx="14.6" cy="4.6" rx="5.8" ry="1.5" fill={tone.ear} />
        </g>
        {/* Head */}
        <circle cx="8" cy="0" r="5.7" fill={tone.body} />
        <path d="M6-4.4C8-5.6 10.2-5.3 11.6-4 9.5-4.6 7.6-4.3 6-4.4Z" fill={tone.light} opacity="0.7" />
        <circle cx="11" cy="-3.2" r="1.05" fill="#2A2620" />
        <circle cx="11" cy="3.2" r="1.05" fill="#2A2620" />
        <circle cx="11.3" cy="-3.45" r="0.32" fill="#FFFFFF" opacity="0.8" />
        <circle cx="11.3" cy="2.95" r="0.32" fill="#FFFFFF" opacity="0.8" />
        <ellipse cx="13.7" cy="0" rx="1.05" ry="0.85" fill="#8F6251" />
      </g>
      <ellipse cx="1" cy="-1" rx="30" ry="23" fill="transparent" pointerEvents="all" />
    </g>
  );
}

function Fox({
  agent,
  selected,
  onSelect,
  tabbable,
  onFocus,
  onKeyDown,
}: {
  agent: FoxAgent;
  selected: boolean;
  onSelect: () => void;
} & OrganismInteractionProps) {
  const tone = FOX_TONES[agent.tone];
  const degrees = (agent.angle * 180) / Math.PI;

  return (
    <g
      className={`animal fox-agent ${agent.moving ? 'is-moving' : ''}`}
      transform={`translate(${agent.x.toFixed(2)} ${agent.y.toFixed(2)}) rotate(${degrees.toFixed(1)}) scale(${agent.scale.toFixed(3)})`}
      data-org={`fox-${agent.id}`}
      role="button"
      tabIndex={tabbable ? 0 : -1}
      aria-label={`Fox ${agent.id}. Select to inspect this fox.`}
      aria-pressed={selected}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      <title>{`Fox ${agent.id} — select to inspect`}</title>
      <ellipse cx="2" cy="5" rx="26" ry="11" fill="#263627" opacity="0.17" />
      {selected && (
        <ellipse
          className="canvas-selection"
          cx="-2"
          cy="0"
          rx="39"
          ry="24"
          fill="none"
          strokeWidth="2.2"
          strokeDasharray="6 5"
        />
      )}
      {/* Tail */}
      <g className="ambient fox-tail">
        <path
          d="M-11-3C-20-7-30-4-36 6c-2 4 0 7 4 6 7-4 13-4 21-1Z"
          fill={tone.body}
        />
        <path d="M-35 5c-2 3-1 7 3 7 1-2 2-4 4-6-2-1-4-2-5-3Z" fill={tone.light} />
        <path d="M-28 1c2 2 4 4 5 6" stroke={tone.shade} strokeWidth="1" fill="none" opacity="0.45" />
      </g>
      {/* Legs */}
      <ellipse cx="7" cy="-9.2" rx="4.2" ry="2.3" fill={tone.shade} transform="rotate(-24 7 -9.2)" />
      <ellipse cx="7" cy="9.2" rx="4.2" ry="2.3" fill={tone.shade} transform="rotate(24 7 9.2)" />
      <ellipse cx="-6" cy="-9" rx="4.2" ry="2.3" fill={tone.shade} transform="rotate(18 -6 -9)" />
      <ellipse cx="-6" cy="9" rx="4.2" ry="2.3" fill={tone.shade} transform="rotate(-18 -6 9)" />
      {/* Body */}
      <ellipse cx="-2" cy="0" rx="15.5" ry="9.6" fill={tone.body} />
      <path d="M-12 3C-7 7 1 8 8 4 2 5.5-5 5-12 3Z" fill={tone.shade} opacity="0.55" />
      <path d="M-10-4.2C-6-7-1-7.6 4-6.2-0.5-5.6-5-4.8-10-4.2Z" fill={tone.light} opacity="0.5" />
      {/* Ears */}
      <path d="M8-7.4 6.4-15.4 15-9.8Z" fill={tone.shade} />
      <path d="M8 7.4 6.4 15.4 15 9.8Z" fill={tone.shade} />
      <path d="M9.2-7.8 8.2-12.2 12.4-9.5Z" fill={tone.ear} />
      <path d="M9.2 7.8 8.2 12.2 12.4 9.5Z" fill={tone.ear} />
      {/* Head and muzzle */}
      <path d="M7-7c5-2 11-1.2 15 2.2L26.5-5 31 0l-4.5 5-4.5 0C18 8.6 12 9.4 7 7 5 3 5-3 7-7Z" fill={tone.body} />
      <path d="M18-4.2 30.6 0 18 4.2c-1.8-2.6-1.8-5.7 0-8.4Z" fill={tone.light} />
      <circle cx="31.2" cy="0" r="1.7" fill="#2B2924" />
      <path d="M20.5-1.2c-1.4 1-1.4 2.4 0 3.4" stroke={tone.shade} strokeWidth="0.9" fill="none" opacity="0.6" />
      <circle cx="17.4" cy="-3.6" r="1.2" fill="#29251F" />
      <circle cx="17.4" cy="3.6" r="1.2" fill="#29251F" />
      <circle cx="17.7" cy="-3.9" r="0.34" fill="#FFFFFF" opacity="0.8" />
      <circle cx="17.7" cy="3.3" r="0.34" fill="#FFFFFF" opacity="0.8" />
      <ellipse cx="-2" cy="0" rx="38" ry="26" fill="transparent" pointerEvents="all" />
    </g>
  );
}

export function EcosystemCanvas({
  snapshot,
  environment,
  running,
  selection,
  onSelect,
}: EcosystemCanvasProps) {
  const { state, rabbits, foxes } = snapshot;
  const display = displayPopulations(state);
  const factors = useMemo(() => environmentFactors(environment), [environment]);

  const grassDensity = clampUnit(state.grass / 540);
  const stress = clampUnit((0.74 - factors.grassGrowth) / 0.62);
  const paletteShift = stress * 0.72;
  const grassPalettes = useMemo(
    () =>
      GRASS_PALETTES.map((palette) => ({
        light: mixHex(palette.light, STRAW.light, paletteShift),
        mid: mixHex(palette.mid, STRAW.mid, paletteShift),
        dark: mixHex(palette.dark, STRAW.dark, paletteShift),
      })),
    [paletteShift],
  );

  const sun = clampUnit(environment.sunlight / 100);
  const rain = environment.rainfall;
  const temperature = environment.temperature;
  const rainVisual = clampUnit((rain - 38) / 36);
  const dryness = clampUnit((20 - rain) / 20);
  const wetness = clampUnit((rain - 40) / 40);
  const heat = clampUnit((temperature - 26) / 14);
  const cold = clampUnit((8 - temperature) / 13);
  const shade = 1 - sun;
  const sunOpacity = 0.3 + 0.7 * sun;
  const cloudOpacity = 0.05 + 0.07 * sun;

  const patchScaleBase = 0.86 + 0.36 * Math.min(1, grassDensity);

  const selectedPatchId = selection?.species === 'grass' ? selection.id : null;

  const visibleGrass = GRASS_PATCHES.map((patch, index) => {
    const selected = selectedPatchId === patch.id;
    const threshold = index / GRASS_PATCHES.length;
    const fade = clampUnit((grassDensity - threshold) * GRASS_PATCHES.length * 1.35);
    const visible = selected || fade > 0.02;
    const opacity = selected ? Math.max(0.72, fade) : fade;
    const baseScale = selected ? Math.max(0.78, patchScaleBase) : patchScaleBase;
    const scale = patch.scale * baseScale * (0.9 + 0.1 * Math.min(1, state.grass / 60));
    return { patch, selected, visible, opacity, scale };
  }).filter((entry) => entry.visible);

  // One tab stop for the meadow: arrow keys move between every visible organism.
  const organismKeys = [
    ...rabbits.map((agent) => `rabbit-${agent.id}`),
    ...foxes.map((agent) => `fox-${agent.id}`),
    ...visibleGrass.map((entry) => `grass-${entry.patch.id}`),
  ];
  const [focusKey, setFocusKey] = useState('rabbit-1');
  const svgRef = useRef<SVGSVGElement>(null);
  const tabbableKey = organismKeys.includes(focusKey) ? focusKey : (organismKeys[0] ?? null);

  const focusOrganism = (key: string) => {
    setFocusKey(key);
    const root = svgRef.current;
    if (!root) return;
    const target = Array.from(root.querySelectorAll<SVGGElement>('[data-org]')).find(
      (element) => element.getAttribute('data-org') === key,
    );
    target?.focus();
  };

  const handleOrganismKey = (
    event: React.KeyboardEvent<SVGGElement>,
    key: string,
    select: () => void,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      select();
      return;
    }
    let delta = 0;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') delta = 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') delta = -1;
    if (delta === 0 && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    event.stopPropagation();
    if (organismKeys.length === 0) return;
    if (event.key === 'Home') {
      focusOrganism(organismKeys[0]);
      return;
    }
    if (event.key === 'End') {
      focusOrganism(organismKeys[organismKeys.length - 1]);
      return;
    }
    const index = organismKeys.indexOf(key);
    if (index === -1) return;
    const nextIndex = (index + delta + organismKeys.length) % organismKeys.length;
    focusOrganism(organismKeys[nextIndex]);
  };

  const selectOrganism = (key: string, next: Selection) => {
    setFocusKey(key);
    onSelect(next);
  };

  const weatherItems = [
    { icon: 'thermometer' as const, text: `${environment.temperature}°C` },
    { icon: 'droplet' as const, text: `${environment.rainfall} mm/wk` },
    { icon: 'sun' as const, text: `${environment.sunlight}% sun` },
  ];

  return (
    <div className="ecosystem-frame" data-testid="ecosystem-canvas">
      <svg
        ref={svgRef}
        className={`ecosystem-svg ${running ? 'is-running' : 'is-paused'}`}
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        role="group"
        aria-labelledby="ecosystem-title ecosystem-desc"
        onClick={() => onSelect(null)}
      >
        <title id="ecosystem-title">Interactive grassland ecosystem</title>
        <desc id="ecosystem-desc">
          An illustrated meadow with grass, rabbits, and foxes. Select any grass patch, rabbit, or fox to
          inspect it. With a keyboard, use the arrow keys to move between organisms and Enter to inspect
          one. The current conditions are {environment.temperature} degrees Celsius, {rain} millimetres of
          rain per week, and {environment.sunlight} percent sunlight.
        </desc>
        <defs>
          <radialGradient id="sunWash" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F8E9B5" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#F8E9B5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F8E9B5" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#E3E6D0" pointerEvents="none" />

        {/* Organic ground layers */}
        <g pointerEvents="none">
          <path
            d="M-30 132C80 48 226 76 358 42 500 6 646 52 838 112V-20H-30Z"
            fill="#D4DEC0"
            opacity="0.9"
          />
          <path
            d="M-30 386C96 334 212 360 330 420 452 482 570 436 838 352V520H-30Z"
            fill="#D6DEBF"
            opacity="0.92"
          />
          <path
            d="M204 154C276 92 380 108 452 140 534 174 562 252 510 302 432 370 288 350 218 300 168 250 158 192 204 154Z"
            fill="#EEF0DE"
            opacity="0.72"
          />
          <path
            d="M512 68C580 58 658 78 704 130 644 164 568 152 512 68Z"
            fill="#CBD8B4"
            opacity="0.65"
          />
          <path
            d="M454 420C506 398 566 402 604 426 566 452 500 456 454 420Z"
            fill="#CCD8B6"
            opacity="0.58"
          />
          <path
            d="M118 208C158 178 224 178 262 204 234 236 160 244 118 208Z"
            fill="#D2DCBE"
            opacity="0.5"
          />
          {/* Worn footpath */}
          <path
            d="M118-24C182 88 122 208 258 278S494 338 588 524"
            fill="none"
            stroke="#DDD1B3"
            strokeWidth="32"
            strokeLinecap="round"
            opacity="0.42"
          />
          <path
            d="M118-24C182 88 122 208 258 278S494 338 588 524"
            fill="none"
            stroke="#EBE2CA"
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.5"
            strokeDasharray="34 18"
          />
        </g>

        {/* Subtle grass texture marks */}
        <g pointerEvents="none" stroke="#7B9270" strokeWidth="1.15" strokeLinecap="round" opacity="0.28">
          {MEADOW_MARKS.map((mark, index) => (
            <line
              key={index}
              x1={mark.x}
              y1={mark.y}
              x2={mark.x + Math.cos(mark.angle) * mark.length}
              y2={mark.y - Math.abs(Math.sin(mark.angle)) * mark.length - 1}
            />
          ))}
        </g>

        {/* Pond */}
        <g pointerEvents="none" aria-hidden="true">
          <ellipse cx={POND.cx} cy={POND.cy + 2} rx={POND.rx + 11} ry={POND.ry + 8} fill="#D5CEB5" opacity="0.9" />
          <path
            d="M556 444C560 402 612 380 666 378 724 376 774 400 780 440 786 478 740 500 676 500 610 500 556 482 556 444Z"
            fill="#BFD8D0"
          />
          <path
            d="M578 446C584 414 626 398 670 398 716 398 756 414 760 444 764 472 726 488 676 488 628 488 578 472 578 446Z"
            fill="#A8CAC4"
          />
          <path
            d="M602 438C618 422 646 419 668 424"
            fill="none"
            stroke="#D8E9E4"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M690 462C710 460 728 450 738 436"
            fill="none"
            stroke="#D8E9E4"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.55"
          />
          <ellipse
            className="ambient pond-ripple"
            cx="668"
            cy="448"
            rx="29"
            ry="8"
            fill="none"
            stroke="#E3F0EB"
            strokeWidth="1.5"
            opacity="0.55"
          />
          <ellipse cx="706" cy="430" rx="10" ry="4.4" fill="#86A77A" transform="rotate(-14 706 430)" />
          <ellipse cx="722" cy="444" rx="7" ry="3.4" fill="#7B9D70" transform="rotate(10 722 444)" />
          <ellipse cx="696" cy="428" rx="2" ry="1.4" fill="#E9D9A8" />
          {/* Reeds on the bank */}
          <g fill="none" strokeLinecap="round">
            <path d="M564 438C558 428 558 414 564 402" stroke="#6E8D5E" strokeWidth="2.3" />
            <path d="M570 440C570 428 574 414 582 402" stroke="#7E9C69" strokeWidth="2.2" />
            <path d="M578 446C580 436 588 426 596 420" stroke="#648557" strokeWidth="2" />
            <path d="M610 388C612 378 618 370 626 364" stroke="#789765" strokeWidth="2.2" />
            <path d="M626 384C630 374 638 368 648 366" stroke="#648557" strokeWidth="2" />
          </g>
          <g fill="#836445">
            <rect x="561.5" y="398" width="4.6" height="11" rx="2.3" transform="rotate(-10 564 404)" />
            <rect x="581" y="398" width="4.4" height="10.5" rx="2.2" transform="rotate(14 583 403)" />
            <rect x="624.5" y="360" width="4" height="9.5" rx="2" transform="rotate(16 626 365)" />
          </g>
        </g>

        {/* Tree canopies */}
        <g pointerEvents="none" aria-hidden="true">
          {TREES.map((tree, index) => (
            <Tree key={index} tree={tree} />
          ))}
        </g>

        {/* Grass patches: density follows biomass, colour follows growing conditions */}
        <g className="grass-layer">
          {visibleGrass.map(({ patch, selected, opacity, scale }) => {
            const key = `grass-${patch.id}`;
            return (
              <GrassTuft
                key={patch.id}
                patch={patch}
                scale={scale}
                opacity={opacity}
                colors={grassPalettes[patch.variant]}
                selected={selected}
                tabbable={tabbableKey === key}
                onFocus={() => setFocusKey(key)}
                onSelect={() => selectOrganism(key, { species: 'grass', id: patch.id })}
                onKeyDown={(event) =>
                  handleOrganismKey(event, key, () =>
                    selectOrganism(key, { species: 'grass', id: patch.id }),
                  )
                }
              />
            );
          })}
        </g>

        {/* Wildflowers */}
        <g pointerEvents="none" aria-hidden="true" opacity={clampUnit(state.grass / 160) * 0.95}>
          {FLOWERS.map((flower, index) => {
            const palette = FLOWER_PALETTES[flower.tone];
            return (
              <g key={index} transform={`translate(${flower.x} ${flower.y}) scale(${flower.size})`}>
                <circle cx="-3.2" cy="-1.6" r="2.7" fill={palette.petal} />
                <circle cx="3.2" cy="-1.6" r="2.7" fill={palette.petal} />
                <circle cx="-3.2" cy="3.2" r="2.7" fill={palette.petal} />
                <circle cx="3.2" cy="3.2" r="2.7" fill={palette.petal} />
                <circle cx="0" cy="0.8" r="2.3" fill={palette.center} />
              </g>
            );
          })}
        </g>

        {/* Atmosphere: sunlight, shade, drought, heat and cold tints */}
        <g pointerEvents="none" aria-hidden="true">
          <ellipse cx="96" cy="36" rx="390" ry="300" fill="url(#sunWash)" opacity={sunOpacity} />
          {shade > 0.01 && <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#1E2E26" opacity={shade * 0.17} />}
          {dryness > 0.01 && <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#CFB27A" opacity={dryness * 0.11} />}
          {wetness > 0.01 && <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#6B8C95" opacity={wetness * 0.08} />}
          {heat > 0.01 && <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#DD9854" opacity={heat * 0.14} />}
          {cold > 0.01 && <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#A9CBD7" opacity={cold * 0.16} />}
        </g>

        {/* Drifting cloud shadows */}
        <g pointerEvents="none" aria-hidden="true" opacity={cloudOpacity}>
          <g className="ambient cloud-shadow cloud-a">
            <ellipse cx="0" cy="104" rx="118" ry="30" fill="#365040" />
            <ellipse cx="-62" cy="112" rx="72" ry="24" fill="#365040" />
            <ellipse cx="66" cy="112" rx="78" ry="25" fill="#365040" />
          </g>
          <g className="ambient cloud-shadow cloud-b">
            <ellipse cx="0" cy="300" rx="94" ry="24" fill="#365040" />
            <ellipse cx="62" cy="308" rx="68" ry="20" fill="#365040" />
          </g>
        </g>

        {/* Animals: rabbits first, foxes on top */}
        <g className="animals-layer">
          {rabbits.map((agent) => {
            const key = `rabbit-${agent.id}`;
            const select = () => selectOrganism(key, { species: 'rabbit', id: agent.id });
            return (
              <Rabbit
                key={agent.id}
                agent={agent}
                selected={selection?.species === 'rabbit' && selection.id === agent.id}
                tabbable={tabbableKey === key}
                onFocus={() => setFocusKey(key)}
                onSelect={select}
                onKeyDown={(event) => handleOrganismKey(event, key, select)}
              />
            );
          })}
          {foxes.map((agent) => {
            const key = `fox-${agent.id}`;
            const select = () => selectOrganism(key, { species: 'fox', id: agent.id });
            return (
              <Fox
                key={agent.id}
                agent={agent}
                selected={selection?.species === 'fox' && selection.id === agent.id}
                tabbable={tabbableKey === key}
                onFocus={() => setFocusKey(key)}
                onSelect={select}
                onKeyDown={(event) => handleOrganismKey(event, key, select)}
              />
            );
          })}
        </g>

        {/* Rain */}
        <g pointerEvents="none" aria-hidden="true">
          <g
            className="rain-layer"
            opacity={Math.max(rainVisual * 0.75, rainVisual > 0.01 ? 0.28 : 0)}
            style={{ display: rainVisual > 0.005 ? undefined : 'none' }}
          >
            {RAIN_DROPS.map((drop, index) => (
              <line
                key={index}
                className="ambient rain-drop"
                x1={drop.x}
                y1={drop.y}
                x2={drop.x - 4.5}
                y2={drop.y + drop.length}
                stroke="#EDF4F5"
                strokeWidth="1.35"
                strokeLinecap="round"
                style={{
                  animationDelay: `-${drop.delay}s`,
                  animationDuration: `${drop.duration}s`,
                }}
              />
            ))}
          </g>
        </g>

        {/* Butterflies */}
        <g pointerEvents="none" aria-hidden="true" opacity={0.78}>
          {BUTTERFLIES.map((butterfly, index) => (
            <g key={index} transform={`translate(${butterfly.x} ${butterfly.y})`}>
              <g className="ambient butterfly" style={{ animationDelay: `${butterfly.delay}s` }}>
                <g className="ambient butterfly-wings" style={{ animationDelay: `${butterfly.delay * 0.17}s` }}>
                  <path
                    d="M0 0C-6-8-11-4-7 1-10 5-4 7 0 2Z"
                    fill={BUTTERFLY_TONES[butterfly.tone]}
                  />
                  <path
                    d="M0 0C6-8 11-4 7 1 10 5 4 7 0 2Z"
                    fill={BUTTERFLY_TONES[butterfly.tone]}
                    opacity="0.88"
                  />
                </g>
                <ellipse cx="0" cy="0.6" rx="1.1" ry="3.4" fill="#5C5444" opacity="0.7" />
              </g>
            </g>
          ))}
        </g>
      </svg>

      {/* Overlay chips */}
      <div className="canvas-topbar">
        <div className="canvas-chip canvas-weather" aria-label="Current weather conditions">
          {weatherItems.map((item) => (
            <span key={item.icon} className="weather-item">
              <Icon name={item.icon} size={13} strokeWidth={2} />
              {item.text}
            </span>
          ))}
        </div>
        <div className="canvas-chip canvas-week" aria-label={`Week ${formatWeek(state.week)}, ${running ? 'running' : 'paused'}`}>
          <span className={`status-dot ${running ? 'is-running' : ''}`} aria-hidden="true" />
          <span>Week {formatWeek(state.week)}</span>
        </div>
      </div>

      {(() => {
        const alerts: string[] = [];
        if (display.rabbits === 0 && display.foxes === 0) {
          alerts.push('Rabbits and foxes are locally extinct. Reset or add animals to continue.');
        } else if (display.rabbits === 0) {
          alerts.push('Rabbits are locally extinct. Foxes will starve without prey.');
        } else if (display.foxes === 0) {
          alerts.push('Foxes are locally extinct. Rabbits now face no predation.');
        }
        if (display.grass < 8 && display.rabbits > 0) {
          alerts.push('Grass is almost gone. Rabbits face starvation.');
        }
        if (alerts.length === 0) return null;
        return (
          <div className="canvas-alert" role="status">
            <Icon name="info" size={15} />
            <span>{alerts[0]}</span>
          </div>
        );
      })()}

      <div className="canvas-hint" aria-hidden="true">
        <Icon name="eye" size={14} />
        <span>Select an organism to inspect it</span>
      </div>
    </div>
  );
}
