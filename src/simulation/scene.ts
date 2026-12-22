/**
 * Scene helpers for the illustrated meadow.
 *
 * Important: nothing in this file affects the ecological equations. A seeded
 * pseudo-random generator places and moves the drawn animals so the scene is
 * reproducible after every reset. These values only feed the rendering layer.
 */
import {
  MODEL,
  clamp,
  environmentFactors,
  type Environment,
  type Populations,
  type SpeciesKey,
} from './model';

export const SCENE_WIDTH = 800;
export const SCENE_HEIGHT = 500;

export interface SceneCircle {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export const POND: SceneCircle = { cx: 668, cy: 438, rx: 108, ry: 60 };

export interface TreeSpec {
  x: number;
  y: number;
  r: number;
  tone: 0 | 1 | 2;
}

export const TREES: TreeSpec[] = [
  { x: 72, y: 76, r: 58, tone: 0 },
  { x: 732, y: 80, r: 52, tone: 1 },
  { x: 58, y: 430, r: 60, tone: 1 },
  { x: 732, y: 384, r: 42, tone: 2 },
];

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const AGENT_BOUNDS: Record<'rabbit' | 'fox', Bounds> = {
  rabbit: { minX: 118, maxX: 678, minY: 112, maxY: 396 },
  fox: { minX: 104, maxX: 692, minY: 102, maxY: 402 },
};

export interface GrassPatch {
  id: number;
  x: number;
  y: number;
  scale: number;
  variant: 0 | 1 | 2;
}

export type Rng = () => number;

/** Small, fast, seeded PRNG (mulberry32). */
export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function insidePond(x: number, y: number, pad: number): boolean {
  const dx = (x - POND.cx) / (POND.rx * pad);
  const dy = (y - POND.cy) / (POND.ry * pad);
  return dx * dx + dy * dy < 1;
}

function insideTree(x: number, y: number, factor: number): boolean {
  return TREES.some((tree) => {
    const dx = x - tree.x;
    const dy = y - tree.y;
    const radius = tree.r * factor;
    return dx * dx + dy * dy < radius * radius;
  });
}

function buildGrassPatches(): GrassPatch[] {
  const rng = createRng(0x5eed1a);
  const patches: GrassPatch[] = [];
  let guard = 0;
  while (patches.length < 64 && guard < 6000) {
    guard += 1;
    const x = 40 + rng() * 720;
    const y = 44 + rng() * 412;
    const scale = 0.92 + rng() * 0.4;
    const variant = Math.floor(rng() * 3) as 0 | 1 | 2;
    if (insidePond(x, y, 1.12)) continue;
    if (insideTree(x, y, 0.76)) continue;
    if (patches.some((patch) => Math.hypot(patch.x - x, patch.y - y) < 22)) continue;
    patches.push({ id: patches.length + 1, x, y, scale, variant });
  }
  return patches;
}

export const GRASS_PATCHES: GrassPatch[] = buildGrassPatches();

export interface FlowerSpec {
  x: number;
  y: number;
  tone: 0 | 1 | 2;
  size: number;
}

function buildFlowers(): FlowerSpec[] {
  const rng = createRng(0xf10a3);
  const flowers: FlowerSpec[] = [];
  let guard = 0;
  while (flowers.length < 18 && guard < 600) {
    guard += 1;
    const x = 52 + rng() * 690;
    const y = 58 + rng() * 380;
    if (insidePond(x, y, 1.25)) continue;
    if (insideTree(x, y, 0.9)) continue;
    flowers.push({
      x,
      y,
      tone: Math.floor(rng() * 3) as 0 | 1 | 2,
      size: 0.8 + rng() * 0.45,
    });
  }
  return flowers;
}

export const FLOWERS: FlowerSpec[] = buildFlowers();

export interface MeadowMark {
  x: number;
  y: number;
  length: number;
  angle: number;
}

function buildMarks(): MeadowMark[] {
  const rng = createRng(0x7e47);
  return Array.from({ length: 86 }, () => ({
    x: rng() * SCENE_WIDTH,
    y: rng() * SCENE_HEIGHT,
    length: 3 + rng() * 5,
    angle: -0.5 + rng() * 1,
  }));
}

export const MEADOW_MARKS: MeadowMark[] = buildMarks();

export interface RainDrop {
  x: number;
  y: number;
  length: number;
  delay: number;
  duration: number;
}

function buildRain(): RainDrop[] {
  const rng = createRng(0x4a17);
  return Array.from({ length: 34 }, () => ({
    x: rng() * 900,
    y: -40 + rng() * 480,
    length: 13 + rng() * 12,
    delay: rng() * 1.4,
    duration: 0.7 + rng() * 0.5,
  }));
}

export const RAIN_DROPS: RainDrop[] = buildRain();

export const BUTTERFLIES: { x: number; y: number; tone: 0 | 1 | 2; delay: number }[] = [
  { x: 252, y: 154, tone: 0, delay: 0 },
  { x: 566, y: 122, tone: 1, delay: -3.4 },
  { x: 412, y: 322, tone: 2, delay: -6.1 },
];

export interface RabbitAgent {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  scale: number;
  tone: 0 | 1 | 2;
  energy: number;
  ageWeeks: number;
  pauseTimer: number;
  moveTimer: number;
  turnTimer: number;
  moving: boolean;
}

export interface FoxAgent {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  scale: number;
  tone: 0 | 1 | 2;
  energy: number;
  ageWeeks: number;
  pauseTimer: number;
  moveTimer: number;
  turnTimer: number;
  moving: boolean;
}

export type AgentKind = 'rabbit' | 'fox';

function randomAngle(rng: Rng): number {
  return rng() * Math.PI * 2;
}

function pickSpot(kind: AgentKind, rng: Rng, parent?: { x: number; y: number }): { x: number; y: number } {
  const bounds = AGENT_BOUNDS[kind];
  for (let attempt = 0; attempt < 30; attempt += 1) {
    let x: number;
    let y: number;
    if (parent && attempt < 18) {
      const radius = 14 + rng() * 26;
      const theta = rng() * Math.PI * 2;
      x = parent.x + Math.cos(theta) * radius;
      y = parent.y + Math.sin(theta) * radius;
    } else {
      x = bounds.minX + rng() * (bounds.maxX - bounds.minX);
      y = bounds.minY + rng() * (bounds.maxY - bounds.minY);
    }
    if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) continue;
    if (insidePond(x, y, 1.08)) continue;
    if (insideTree(x, y, 0.45)) continue;
    return { x, y };
  }
  return {
    x: bounds.minX + rng() * (bounds.maxX - bounds.minX),
    y: bounds.minY + rng() * (bounds.maxY - bounds.minY),
  };
}

export function createRabbit(id: number, rng: Rng, parent?: { x: number; y: number }): RabbitAgent {
  const spot = pickSpot('rabbit', rng, parent);
  return {
    id,
    x: spot.x,
    y: spot.y,
    angle: randomAngle(rng),
    speed: 9 + rng() * 7,
    scale: 0.92 + rng() * 0.2,
    tone: Math.floor(rng() * 3) as 0 | 1 | 2,
    energy: 0.62 + rng() * 0.3,
    ageWeeks: 8 + rng() * 42,
    pauseTimer: 0.2 + rng() * 2.2,
    moveTimer: 1.8 + rng() * 3.4,
    turnTimer: 0.8 + rng() * 2.2,
    moving: false,
  };
}

export function createFox(id: number, rng: Rng, parent?: { x: number; y: number }): FoxAgent {
  const spot = pickSpot('fox', rng, parent);
  return {
    id,
    x: spot.x,
    y: spot.y,
    angle: randomAngle(rng),
    speed: 15 + rng() * 8,
    scale: 0.94 + rng() * 0.16,
    tone: Math.floor(rng() * 3) as 0 | 1 | 2,
    energy: 0.58 + rng() * 0.32,
    ageWeeks: 14 + rng() * 48,
    pauseTimer: 0.4 + rng() * 2,
    moveTimer: 2 + rng() * 3.8,
    turnTimer: 1 + rng() * 2.4,
    moving: false,
  };
}

function keepInScene(agent: RabbitAgent | FoxAgent, kind: AgentKind, rng: Rng): void {
  const bounds = AGENT_BOUNDS[kind];

  if (agent.x < bounds.minX || agent.x > bounds.maxX) {
    agent.x = clamp(agent.x, bounds.minX, bounds.maxX);
    agent.angle = Math.PI - agent.angle;
  }
  if (agent.y < bounds.minY || agent.y > bounds.maxY) {
    agent.y = clamp(agent.y, bounds.minY, bounds.maxY);
    agent.angle = -agent.angle;
  }

  // Steer around the pond instead of walking through open water.
  const pad = 1.1;
  const dx = (agent.x - POND.cx) / (POND.rx * pad);
  const dy = (agent.y - POND.cy) / (POND.ry * pad);
  const d2 = dx * dx + dy * dy;
  if (d2 < 1) {
    const d = Math.sqrt(d2) || 0.001;
    const px = POND.cx + (dx / d) * POND.rx * pad;
    const py = POND.cy + (dy / d) * POND.ry * pad;
    agent.x = clamp(px, bounds.minX, bounds.maxX);
    agent.y = clamp(py, bounds.minY, bounds.maxY);
    agent.angle = Math.atan2(py - POND.cy, px - POND.cx) + (rng() - 0.5) * 0.9;
    agent.pauseTimer = 0;
  }
}

/** Advance one animal's drawn position. Motion is visual, not ecological. */
export function moveAgent(
  agent: RabbitAgent | FoxAgent,
  kind: AgentKind,
  dtSeconds: number,
  visualSpeed: number,
  rng: Rng,
): void {
  if (agent.pauseTimer > 0) {
    agent.pauseTimer = Math.max(0, agent.pauseTimer - dtSeconds);
    agent.moving = false;
    return;
  }

  if (!agent.moving) {
    agent.moving = true;
  }

  agent.moveTimer -= dtSeconds;
  if (agent.moveTimer <= 0) {
    agent.pauseTimer = 0.7 + rng() * (kind === 'rabbit' ? 3 : 2.2);
    agent.moveTimer = 1.8 + rng() * (kind === 'rabbit' ? 3.6 : 4.2);
    agent.moving = false;
    return;
  }

  agent.turnTimer -= dtSeconds;
  if (agent.turnTimer <= 0) {
    agent.angle += (rng() - 0.5) * 1.3;
    agent.turnTimer = 1.1 + rng() * 2.6;
  }

  const stepLength = agent.speed * visualSpeed * dtSeconds;
  agent.x += Math.cos(agent.angle) * stepLength;
  agent.y += Math.sin(agent.angle) * stepLength;
  keepInScene(agent, kind, rng);

  if (Math.abs(agent.angle) > Math.PI * 4) {
    agent.angle = Math.atan2(Math.sin(agent.angle), Math.cos(agent.angle));
  }
}

export interface EnergyTargets {
  rabbit: number;
  fox: number;
}

/** Illustrative body condition, derived from feeding conditions in the model. */
export function energyTargets(state: Populations, env: Environment): EnergyTargets {
  const factors = environmentFactors(env);
  const grass = Math.max(0, state.grass);
  const rabbits = Math.max(0, state.rabbits);

  const rabbitIntake = (MODEL.rabbitMaxIntake * grass) / (grass + MODEL.rabbitHalfSaturation);
  const rabbitSurplus = Math.max(0, rabbitIntake - MODEL.rabbitMaintenance);
  const rabbitMaxSurplus = Math.max(1e-6, MODEL.rabbitMaxIntake - MODEL.rabbitMaintenance);
  const rabbit =
    (0.12 + 0.88 * (rabbitSurplus / rabbitMaxSurplus) * (0.65 + 0.35 * factors.rabbitTemperature));

  const foxKills = (MODEL.foxMaxKill * rabbits) / (rabbits + MODEL.foxHalfSaturation);
  const foxSurplus = Math.max(0, foxKills - MODEL.foxMaintenance);
  const foxMaxSurplus = Math.max(1e-6, MODEL.foxMaxKill - MODEL.foxMaintenance);
  const fox = (0.12 + 0.88 * (foxSurplus / foxMaxSurplus) * (0.65 + 0.35 * factors.foxTemperature));

  return { rabbit: clamp(rabbit, 0.05, 1), fox: clamp(fox, 0.05, 1) };
}

export function conditionFromEnergy(energy: number): 'Thriving' | 'Coping' | 'Struggling' {
  if (energy >= 0.62) return 'Thriving';
  if (energy >= 0.34) return 'Coping';
  return 'Struggling';
}

export function activityLabel(agent: RabbitAgent | FoxAgent, kind: SpeciesKey): string {
  if (kind === 'rabbit') return agent.pauseTimer > 0 ? 'Resting / grazing' : 'Exploring';
  return agent.pauseTimer > 0 ? 'Resting' : 'Hunting';
}
