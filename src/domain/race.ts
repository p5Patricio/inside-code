/**
 * Timeline of a program going from source code to the processor.
 *
 * Pure model: the 3D lane only samples it. Durations are illustrative, chosen so
 * the order of events is right; they are not a benchmark.
 */

export type Strategy = 'interpreted' | 'jit' | 'transpiled' | 'bytecode' | 'native';
export type RunMode = 'first' | 'again';
export type Phase = 'waiting' | 'building' | 'running' | 'done';

/** Instructions each program has. */
export const PIECES = 6;

/** Lane layout, in scene units along x. */
export const GAP = 0.78;
export const START_FRONT = -3.5;
export const BUILD_X = -2.25;
export const TRAY_FRONT = 2.85;
export const GATE_X = 4.1;
export const CHIP_X = 6.1;

const SPEED = 7;
const FAST_SPEED = 10;
const DROP_TIME = 0.16;
const PAUSE = 0.3;

export interface PieceState {
  x: number;
  /** 0 = source code, 0.5 = bytecode, 1 = machine code. */
  form: number;
  /** 1 = still wearing its types, 0 = plain JavaScript. */
  shell: number;
  /** 0 = on the lane, 1 = inside the processor. */
  drop: number;
}

interface Keyframe extends PieceState {
  t: number;
}

export interface Visit {
  from: number;
  until: number;
}

export interface LanePlan {
  strategy: Strategy;
  pieces: Keyframe[][];
  buildVisits: Visit[];
  gateVisits: Visit[];
  buildEnd: number;
  runStart: number;
  arrivals: number[];
  finish: number;
}

interface Recipe {
  /** Seconds the build station spends on each piece; null when there is no build. */
  build: number | null;
  /** Shape after the build station. */
  builtForm: number;
  /** Seconds the runtime gate spends on each piece; null when there is no gate. */
  gate: number[] | null;
}

const JIT_GATE = [0.72, 0.72, 0.5, 0.18, 0.1, 0.1];

const RECIPES: Record<Strategy, Recipe> = {
  interpreted: { build: null, builtForm: 0, gate: Array(PIECES).fill(0.8) },
  jit: { build: null, builtForm: 0, gate: JIT_GATE },
  transpiled: { build: 0.16, builtForm: 0, gate: JIT_GATE },
  bytecode: { build: 0.32, builtForm: 0.5, gate: [0.3, 0.3, 0.2, 0.1, 0.1, 0.1] },
  native: { build: 0.62, builtForm: 1, gate: null },
};

export function planLane(strategy: Strategy, mode: RunMode): LanePlan {
  const recipe = RECIPES[strategy];
  const builds = recipe.build !== null;
  const shell = strategy === 'transpiled' ? 1 : 0;
  const pieces: Keyframe[][] = [];
  const buildVisits: Visit[] = [];
  const gateVisits: Visit[] = [];
  const arrivals: number[] = [];

  let buildEnd = 0;
  if (builds && mode === 'first') {
    let free = 0;
    for (let i = 0; i < PIECES; i++) {
      const slot = START_FRONT - i * GAP;
      const target = TRAY_FRONT - i * GAP;
      const travel = (BUILD_X - slot) / SPEED;
      const from = Math.max(free, travel);
      const until = from + recipe.build!;
      const settled = until + (target - BUILD_X) / SPEED;
      pieces.push([
        { t: from - travel, x: slot, form: 0, shell, drop: 0 },
        { t: from, x: BUILD_X, form: 0, shell, drop: 0 },
        { t: until, x: BUILD_X, form: recipe.builtForm, shell: 0, drop: 0 },
        { t: settled, x: target, form: recipe.builtForm, shell: 0, drop: 0 },
      ]);
      buildVisits.push({ from, until });
      free = until + GAP / SPEED;
      buildEnd = Math.max(buildEnd, settled);
    }
  } else {
    const front = builds ? TRAY_FRONT : START_FRONT;
    for (let i = 0; i < PIECES; i++) {
      pieces.push([{ t: 0, x: front - i * GAP, form: recipe.builtForm, shell: 0, drop: 0 }]);
    }
  }

  const runStart = buildEnd === 0 ? 0 : buildEnd + PAUSE;
  let gateFree = runStart;
  pieces.forEach((frames, i) => {
    const rest = frames.at(-1)!;
    let leave: number;
    let lastX: number;
    if (recipe.gate) {
      const travel = (GATE_X - rest.x) / SPEED;
      const from = Math.max(gateFree, runStart + travel);
      const until = from + recipe.gate[i]!;
      frames.push(
        { ...rest, t: from - travel },
        { ...rest, t: from, x: GATE_X },
        { ...rest, t: until, x: GATE_X, form: 1 },
      );
      gateVisits.push({ from, until });
      gateFree = until + GAP / SPEED;
      leave = until;
      lastX = GATE_X;
    } else {
      leave = runStart + i * 0.06;
      lastX = rest.x;
      frames.push({ ...rest, t: leave });
    }
    const speed = recipe.gate ? SPEED : FAST_SPEED;
    const arrival = leave + (CHIP_X - lastX) / speed;
    frames.push(
      { t: arrival, x: CHIP_X, form: 1, shell: 0, drop: 0 },
      { t: arrival + DROP_TIME, x: CHIP_X, form: 1, shell: 0, drop: 1 },
    );
    arrivals.push(arrival + DROP_TIME);
  });

  return {
    strategy,
    pieces,
    buildVisits,
    gateVisits,
    buildEnd,
    runStart,
    arrivals,
    finish: Math.max(...arrivals),
  };
}

export function sampleLane(plan: LanePlan, t: number): PieceState[] {
  return plan.pieces.map((frames) => samplePiece(frames, t));
}

function samplePiece(frames: Keyframe[], t: number): PieceState {
  const first = frames[0]!;
  if (t <= first.t) return pick(first);
  for (let i = 1; i < frames.length; i++) {
    const to = frames[i]!;
    if (t > to.t) continue;
    const from = frames[i - 1]!;
    const k = to.t === from.t ? 1 : (t - from.t) / (to.t - from.t);
    return {
      x: from.x + (to.x - from.x) * k,
      form: from.form + (to.form - from.form) * k,
      shell: from.shell + (to.shell - from.shell) * k,
      drop: from.drop + (to.drop - from.drop) * k,
    };
  }
  return pick(frames.at(-1)!);
}

const pick = ({ x, form, shell, drop }: Keyframe): PieceState => ({ x, form, shell, drop });

export function sampleStatus(plan: LanePlan, t: number): { phase: Phase; arrived: number } {
  if (t < 0) return { phase: 'waiting', arrived: 0 };
  const arrived = plan.arrivals.filter((at) => at <= t).length;
  if (t >= plan.finish) return { phase: 'done', arrived };
  return { phase: t < plan.runStart ? 'building' : 'running', arrived };
}

/** True while a station is working on a piece at time t. */
export const isBusy = (visits: Visit[], t: number) => visits.some((v) => t >= v.from && t < v.until);

/** Form to show: 0 source, 0.5 bytecode, 1 machine code. Only bytecode languages stop halfway. */
export function shownForm(form: number, strategy: Strategy): 0 | 0.5 | 1 {
  if (strategy === 'bytecode' && form > 0.25 && form < 0.75) return 0.5;
  return form > 0.5 ? 1 : 0;
}
