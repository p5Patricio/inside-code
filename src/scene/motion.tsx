import { useFrame, useThree, type ThreeElements } from '@react-three/fiber';
import { useEffect, useRef, type ReactNode } from 'react';
import type * as THREE from 'three';
import { useReducedMotion } from './useReducedMotion';

/**
 * Runs `step` while it returns true (still moving). Stages render on demand, so
 * a scene at rest costs nothing. `wake` lists the values that restart it.
 */
export function useSettle(step: (dt: number, jump: boolean) => boolean, wake: unknown[]) {
  const invalidate = useThree((s) => s.invalidate);
  const jump = useReducedMotion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => invalidate(), wake);
  useFrame((_, dt) => {
    if (step(Math.min(dt, 0.1), jump)) invalidate();
  });
}

type Vec3 = [number, number, number];

interface GlideProps extends Omit<ThreeElements['group'], 'position' | 'scale' | 'rotation' | 'ref'> {
  position?: Vec3;
  scale?: number | Vec3;
  turn?: number;
  /** Rotation around x: parts that fall flat. */
  tilt?: number;
  /** Starting pose, for pieces that enter the scene. */
  from?: { position?: Vec3; scale?: number };
  delay?: number;
  /** Higher settles faster. */
  stiffness?: number;
  /** 1 = no overshoot. */
  damping?: number;
  children?: ReactNode;
}

/** A group that springs to its target pose whenever the props change. */
export function Glide({ position = [0, 0, 0], scale = 1, turn = 0, tilt = 0, from, delay = 0, stiffness = 120, damping = 0.72, children, ...rest }: GlideProps) {
  const group = useRef<THREE.Group>(null);
  const s: Vec3 = typeof scale === 'number' ? [scale, scale, scale] : scale;
  const target = [...position, ...s, turn, tilt];
  const start = from
    ? [...(from.position ?? position), ...(from.scale === undefined ? s : [from.scale, from.scale, from.scale]), turn, tilt]
    : target;
  const value = useRef<number[]>(start.slice());
  const speed = useRef<number[]>(start.map(() => 0));
  const wait = useRef(delay);
  const key = target.join();
  const lastKey = useRef(from ? '' : key);

  useSettle((dt, jump) => {
    if (lastKey.current !== key) {
      lastKey.current = key;
      wait.current = delay;
    }
    let moving = false;
    if (jump) {
      value.current = target.slice();
      speed.current.fill(0);
    } else if (wait.current > 0) {
      wait.current -= dt;
      moving = true;
    } else {
      const drag = 2 * Math.sqrt(stiffness) * damping;
      // Small fixed steps keep the spring stable when the frame rate drops.
      const steps = Math.ceil(dt / 0.012);
      const h = dt / steps;
      target.forEach((goal, i) => {
        for (let n = 0; n < steps; n++) {
          speed.current[i]! += ((goal - value.current[i]!) * stiffness - speed.current[i]! * drag) * h;
          value.current[i]! += speed.current[i]! * h;
        }
        if (Math.abs(goal - value.current[i]!) > 0.0008 || Math.abs(speed.current[i]!) > 0.004) moving = true;
      });
      if (!moving) value.current = target.slice();
    }
    apply(group.current, value.current);
    return moving;
  }, [key]);

  return (
    <group
      ref={(node) => {
        group.current = node;
        apply(node, value.current);
      }}
      {...rest}
    >
      {children}
    </group>
  );
}

function apply(group: THREE.Group | null, v: number[]) {
  if (!group) return;
  group.position.set(v[0]!, v[1]!, v[2]!);
  group.scale.set(Math.max(v[3]!, 0.0001), Math.max(v[4]!, 0.0001), Math.max(v[5]!, 0.0001));
  group.rotation.set(v[7]!, v[6]!, 0);
  group.visible = v[3]! > 0.002;
}
