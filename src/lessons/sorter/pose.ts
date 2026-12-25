import { CUBE_HALF, HOLE_HALF } from '@/scene/pieceGeometry';

export type SorterPhase = 'resting' | 'pushing' | 'translating' | 'inside';

export const RADIUS = 0.82;
export const CPU_HEIGHT = 1.5;
export const PUSH_TIME = 1.25;
export const TRANSLATE_TIME = 2.7;

/** Height at which the sphere rests on the square hole without going in. */
const SPHERE_REST = CPU_HEIGHT + RADIUS * Math.sqrt(1 - HOLE_HALF ** 2);
const CUBE_REST = CPU_HEIGHT + CUBE_HALF * RADIUS;
/** The cube ends flush with the top of the processor. */
const CUBE_INSIDE = CPU_HEIGHT - CUBE_HALF * RADIUS + 0.03;
const RING_UP = 6.4;

export interface SorterPose {
  y: number;
  squash: number;
  form: number;
  ringY: number;
  /** 0 = processor idle, 1 = working. */
  power: number;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const smooth = (k: number) => k * k * (3 - 2 * k);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export function sorterPose(phase: SorterPhase, t: number): SorterPose {
  const rest: SorterPose = { y: SPHERE_REST, squash: 0, form: 0, ringY: RING_UP, power: 0 };

  if (phase === 'pushing') {
    const press = Math.sin(span(t, 0, 0.32) * Math.PI);
    const hop = Math.sin(span(t, 0.3, 0.82) * Math.PI);
    const landing = Math.sin(span(t, 0.82, 1.2) * Math.PI);
    return { ...rest, y: SPHERE_REST - press * 0.14 + hop * 0.95, squash: press * 0.24 + landing * 0.1 - hop * 0.06 };
  }

  if (phase === 'translating') {
    const down = smooth(span(t, 0, 0.8));
    const up = smooth(span(t, 1.55, 2.4));
    const form = smooth(span(t, 0.75, 1.45));
    const fall = span(t, 1.6, 1.85) ** 2;
    return {
      y: mix(mix(SPHERE_REST, CUBE_REST, form), CUBE_INSIDE, fall),
      squash: 0,
      form,
      ringY: mix(mix(RING_UP, CPU_HEIGHT + 0.3, down), RING_UP, up),
      power: span(t, 1.85, 2.3),
    };
  }

  if (phase === 'inside') return { ...rest, y: CUBE_INSIDE, form: 1, power: 1 };
  return rest;
}
