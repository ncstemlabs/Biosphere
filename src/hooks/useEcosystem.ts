import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ADD_REMOVE_STEPS,
  DEFAULT_ENVIRONMENT,
  DEFAULT_INITIAL_POPULATIONS,
  MODEL,
  adjustPopulation,
  createInitialState,
  stepEcosystem,
  toHistoryPoint,
  type Environment,
  type HistoryPoint,
  type InitialPopulations,
  type SimState,
  type SpeciesKey,
} from '../simulation/model';
import {
  GRASS_PATCHES,
  createFox,
  createRabbit,
  createRng,
  energyTargets,
  moveAgent,
  type FoxAgent,
  type RabbitAgent,
  type Rng,
} from '../simulation/scene';

export type SimulationSpeed = 0.5 | 1 | 2 | 4;
export const SPEED_OPTIONS: SimulationSpeed[] = [0.5, 1, 2, 4];

export interface Selection {
  species: SpeciesKey;
  id: number;
}

export interface Snapshot {
  state: SimState;
  history: HistoryPoint[];
  rabbits: RabbitAgent[];
  foxes: FoxAgent[];
}

export interface EcosystemSetup {
  environment: Environment;
  initial: InitialPopulations;
}

export const MAX_HISTORY_POINTS = 1000;

interface World {
  state: SimState;
  history: HistoryPoint[];
  rabbits: RabbitAgent[];
  foxes: FoxAgent[];
  rng: Rng;
  nextRabbitId: number;
  nextFoxId: number;
}

function spawnAnimals(
  world: World,
  rabbitCount: number,
  foxCount: number,
): void {
  for (let i = 0; i < rabbitCount; i += 1) {
    world.rabbits.push(createRabbit(world.nextRabbitId, world.rng));
    world.nextRabbitId += 1;
  }
  for (let i = 0; i < foxCount; i += 1) {
    world.foxes.push(createFox(world.nextFoxId, world.rng));
    world.nextFoxId += 1;
  }
}

function buildWorld(initial: InitialPopulations): World {
  const state = createInitialState(initial);
  const world: World = {
    state,
    history: [toHistoryPoint(state)],
    rabbits: [],
    foxes: [],
    rng: createRng(0x51a7e),
    nextRabbitId: 1,
    nextFoxId: 1,
  };
  spawnAnimals(world, Math.round(state.rabbits), Math.round(state.foxes));
  return world;
}

function copySnapshot(world: World): Snapshot {
  return {
    state: { ...world.state },
    history: world.history.slice(),
    rabbits: world.rabbits.map((agent) => ({ ...agent })),
    foxes: world.foxes.map((agent) => ({ ...agent })),
  };
}

function pushHistory(world: World, force = false): void {
  const last = world.history[world.history.length - 1];
  const point = toHistoryPoint(world.state);
  if (force && last && Math.abs(last.week - point.week) < 1e-6) {
    world.history[world.history.length - 1] = point;
  } else {
    world.history.push(point);
  }
  if (world.history.length > MAX_HISTORY_POINTS) {
    world.history.splice(0, world.history.length - MAX_HISTORY_POINTS);
  }
}

export interface EcosystemController {
  snapshot: Snapshot;
  environment: Environment;
  initial: InitialPopulations;
  appliedInitial: InitialPopulations;
  pendingInitial: boolean;
  running: boolean;
  speed: SimulationSpeed;
  selection: Selection | null;
  selectedGrassPatch: (typeof GRASS_PATCHES)[number] | null;
  setEnvironmentValue: (key: keyof Environment, value: number) => void;
  setInitialValue: (key: keyof InitialPopulations, value: number) => void;
  setSpeed: (speed: SimulationSpeed) => void;
  play: () => void;
  pause: () => void;
  toggleRunning: () => void;
  reset: () => void;
  applySetup: (setup: EcosystemSetup) => void;
  adjust: (species: SpeciesKey, direction: 1 | -1) => void;
  canAdjust: (species: SpeciesKey, direction: 1 | -1) => boolean;
  select: (selection: Selection | null) => void;
}

export function useEcosystem(): EcosystemController {
  const [environment, setEnvironment] = useState<Environment>({ ...DEFAULT_ENVIRONMENT });
  const [initial, setInitial] = useState<InitialPopulations>({ ...DEFAULT_INITIAL_POPULATIONS });
  const [appliedInitial, setAppliedInitial] = useState<InitialPopulations>({
    ...DEFAULT_INITIAL_POPULATIONS,
  });
  const [speed, setSpeedState] = useState<SimulationSpeed>(1);
  const [running, setRunning] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);

  const worldRef = useRef<World | null>(null);
  if (!worldRef.current) {
    worldRef.current = buildWorld(DEFAULT_INITIAL_POPULATIONS);
  }
  const [snapshot, setSnapshot] = useState<Snapshot>(() => copySnapshot(worldRef.current!));
  const snapshotRef = useRef(snapshot);

  const envRef = useRef(environment);
  envRef.current = environment;
  const initialRef = useRef(initial);
  initialRef.current = initial;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const runningRef = useRef(running);
  runningRef.current = running;
  const selectionRef = useRef(selection);
  selectionRef.current = selection;

  const publish = useCallback(() => {
    const world = worldRef.current;
    if (!world) return;
    const next = copySnapshot(world);
    snapshotRef.current = next;
    setSnapshot(next);
  }, []);

  const updateSelection = useCallback((next: Selection | null) => {
    selectionRef.current = next;
    setSelection(next);
  }, []);

  /** Keep the number of drawn animals equal to the rounded model population. */
  const syncRoster = useCallback((world: World) => {
    const targetRabbits = Math.max(0, Math.round(world.state.rabbits));
    const targetFoxes = Math.max(0, Math.round(world.state.foxes));

    while (world.rabbits.length < targetRabbits) {
      const parent =
        world.rabbits.length > 0
          ? world.rabbits[Math.floor(world.rng() * world.rabbits.length)]
          : undefined;
      world.rabbits.push(
        createRabbit(world.nextRabbitId, world.rng, parent ? { x: parent.x, y: parent.y } : undefined),
      );
      world.nextRabbitId += 1;
    }
    while (world.foxes.length < targetFoxes) {
      const parent =
        world.foxes.length > 0 ? world.foxes[Math.floor(world.rng() * world.foxes.length)] : undefined;
      world.foxes.push(
        createFox(world.nextFoxId, world.rng, parent ? { x: parent.x, y: parent.y } : undefined),
      );
      world.nextFoxId += 1;
    }

    // Remove animals from the end, but keep the animal the student is inspecting
    // on screen for as long as the population still includes it.
    const prune = <T extends { id: number }>(
      animals: T[],
      target: number,
      species: 'rabbit' | 'fox',
    ): void => {
      for (let i = animals.length - 1; i >= 0 && animals.length > target; i -= 1) {
        const current = selectionRef.current;
        if (current && current.species === species && animals[i].id === current.id) continue;
        animals.splice(i, 1);
      }
      while (animals.length > target) {
        animals.pop();
      }
    };
    prune(world.rabbits, targetRabbits, 'rabbit');
    prune(world.foxes, targetFoxes, 'fox');

    const current = selectionRef.current;
    if (current) {
      if (current.species === 'rabbit' && !world.rabbits.some((a) => a.id === current.id)) {
        updateSelection(null);
      } else if (current.species === 'fox' && !world.foxes.some((a) => a.id === current.id)) {
        updateSelection(null);
      } else if (
        current.species === 'grass' &&
        (world.state.grass < 0.5 || !GRASS_PATCHES.some((p) => p.id === current.id))
      ) {
        updateSelection(null);
      }
    }
  }, [updateSelection]);

  const advanceWorld = useCallback(
    (world: World, dtSim: number, dtReal: number, visualSpeed: number) => {
      const env = envRef.current;

      // Sample the history about once per simulated week.
      let lastSample = world.history[world.history.length - 1];
      if (!lastSample || world.state.week - lastSample.week >= 0.999) {
        pushHistory(world);
      }

      // Update illustrative individual condition and age.
      const targets = energyTargets(world.state, env);
      const energyRate = 1 - Math.exp(-0.55 * dtSim);
      for (const rabbit of world.rabbits) {
        rabbit.ageWeeks += dtSim;
        rabbit.energy += (targets.rabbit - rabbit.energy) * energyRate;
      }
      for (const fox of world.foxes) {
        fox.ageWeeks += dtSim;
        fox.energy += (targets.fox - fox.energy) * energyRate;
      }

      syncRoster(world);

      for (const rabbit of world.rabbits) {
        moveAgent(rabbit, 'rabbit', dtReal, visualSpeed, world.rng);
      }
      for (const fox of world.foxes) {
        moveAgent(fox, 'fox', dtReal, visualSpeed, world.rng);
      }
    },
    [syncRoster],
  );

  // The simulation loop: fixed-step model updates, decoupled from slow UI snapshots.
  useEffect(() => {
    if (!running) return undefined;
    let frame = 0;
    let lastTime = performance.now();
    let lastPublish = lastTime;
    let accumulator = 0;

    const tick = (now: number) => {
      const world = worldRef.current;
      if (!world) return;
      const dtReal = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const currentSpeed = speedRef.current;
      accumulator += dtReal * currentSpeed * MODEL.weeksPerSecond;
      if (accumulator > 0.35) accumulator = 0.35;

      let steps = 0;
      while (accumulator >= MODEL.fixedStepWeeks && steps < 80) {
        world.state = stepEcosystem(world.state, envRef.current, MODEL.fixedStepWeeks);
        accumulator -= MODEL.fixedStepWeeks;
        steps += 1;
      }

      const visualSpeed = Math.min(1.9, 0.55 + currentSpeed * 0.45);
      advanceWorld(world, steps * MODEL.fixedStepWeeks, dtReal, visualSpeed);

      if (now - lastPublish >= 50) {
        lastPublish = now;
        publish();
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, advanceWorld, publish]);

  const play = useCallback(() => {
    runningRef.current = true;
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    runningRef.current = false;
    setRunning(false);
    publish();
  }, [publish]);

  const toggleRunning = useCallback(() => {
    if (runningRef.current) {
      pause();
    } else {
      play();
    }
  }, [pause, play]);

  const resetTo = useCallback(
    (nextInitial: InitialPopulations) => {
      runningRef.current = false;
      setRunning(false);
      const world = buildWorld(nextInitial);
      worldRef.current = world;
      setAppliedInitial({ ...nextInitial });
      updateSelection(null);
      publish();
    },
    [publish, updateSelection],
  );

  const reset = useCallback(() => {
    resetTo(initialRef.current);
  }, [resetTo]);

  const applySetup = useCallback(
    (setup: EcosystemSetup) => {
      const nextEnv = { ...setup.environment };
      const nextInitial = { ...setup.initial };
      envRef.current = nextEnv;
      initialRef.current = nextInitial;
      setEnvironment(nextEnv);
      setInitial(nextInitial);
      resetTo(nextInitial);
    },
    [resetTo],
  );

  const setEnvironmentValue = useCallback((key: keyof Environment, value: number) => {
    setEnvironment((previous) => {
      const next = { ...previous, [key]: value };
      envRef.current = next;
      return next;
    });
  }, []);

  const setInitialValue = useCallback((key: keyof InitialPopulations, value: number) => {
    setInitial((previous) => {
      const next = { ...previous, [key]: Math.round(value) };
      initialRef.current = next;
      return next;
    });
  }, []);

  const setSpeed = useCallback((nextSpeed: SimulationSpeed) => {
    speedRef.current = nextSpeed;
    setSpeedState(nextSpeed);
  }, []);

  const adjust = useCallback(
    (species: SpeciesKey, direction: 1 | -1) => {
      const world = worldRef.current;
      if (!world) return;
      const delta = ADD_REMOVE_STEPS[species] * direction;
      world.state = adjustPopulation(world.state, species, delta);

      // Removing the last blade of grass also clears a grass selection.
      const current = selectionRef.current;
      if (current?.species === 'grass' && world.state.grass < 0.5) {
        updateSelection(null);
      }
      syncRoster(world);
      pushHistory(world, true);
      publish();
    },
    [publish, syncRoster, updateSelection],
  );

  const canAdjust = useCallback(
    (species: SpeciesKey, direction: 1 | -1) => {
      const state = snapshotRef.current.state;
      if (species === 'grass') {
        return direction === 1 ? state.grass < 1599.5 : state.grass > 0.5;
      }
      const population = species === 'rabbit' ? state.rabbits : state.foxes;
      const max = species === 'rabbit' ? 120 : 40;
      return direction === 1 ? population < max - 1e-6 : Math.round(population) > 0;
    },
    [],
  );

  const selectedGrassPatch = useMemo(() => {
    if (selection?.species !== 'grass') return null;
    return GRASS_PATCHES.find((patch) => patch.id === selection.id) ?? null;
  }, [selection]);

  const pendingInitial = useMemo(
    () =>
      initial.grass !== appliedInitial.grass ||
      initial.rabbits !== appliedInitial.rabbits ||
      initial.foxes !== appliedInitial.foxes,
    [initial, appliedInitial],
  );

  // Displayed snapshot for UI consumers.
  const publicSnapshot = useMemo<Snapshot>(() => {
    // Keep snapshot values finite and rounded only where the UI chooses to.
    return {
      ...snapshot,
      state: {
        ...snapshot.state,
        grass: Math.max(0, snapshot.state.grass),
        rabbits: Math.max(0, snapshot.state.rabbits),
        foxes: Math.max(0, snapshot.state.foxes),
      },
    };
  }, [snapshot]);

  return {
    snapshot: publicSnapshot,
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
    play,
    pause,
    toggleRunning,
    reset,
    applySetup,
    adjust,
    canAdjust,
    select: updateSelection,
  };
}

