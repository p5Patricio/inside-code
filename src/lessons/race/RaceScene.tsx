import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useT } from '@/i18n/react';
import { c, type Copy } from '@/i18n/text';
import { BUILD_X, CHIP_X, GATE_X, PIECES, isBusy, sampleLane, type LanePlan, type Strategy } from '@/domain/race';
import type { Language } from '@/domain/languages';
import { useSettle } from '@/scene/motion';
import { MACHINE_CODE } from '@/scene/palette';
import { Arch, Block, Engraving, HoledBlock, Plastic, holeFor } from '@/scene/parts';
import { CUBE_HALF, pieceGeometry, shapePiece } from '@/scene/pieceGeometry';
import { useSceneInfo } from '@/scene/Stage';

export const LANE_SPACING = 2.1;
const RADIUS = 0.36;
const SURFACE = 0.55;
const LANE_FROM = -10.1;
const LANE_TO = 5.12;
const ARCH: [number, number, number] = [1.6, 1.2, 1.5];

const BUILD_NAME: Partial<Record<Strategy, Copy>> = { native: c('Compilador', 'Compiler'), bytecode: c('Compilador', 'Compiler'), transpiled: c('Quita tipos', 'Type remover') };
const GATE_NAME: Partial<Record<Strategy, Copy>> = { interpreted: c('Intérprete', 'Interpreter'), jit: c('Motor JS', 'JS engine'), transpiled: c('Motor JS', 'JS engine'), bytecode: c('Máquina virtual', 'Virtual machine') };

export interface RaceLane {
  language: Language;
  plan: LanePlan;
}

interface RaceSceneProps {
  lanes: RaceLane[];
  /** Changes on every start; 0 means waiting at the start line. */
  runId: number;
  onTick: (t: number) => void;
}

export function RaceScene({ lanes, runId, onTick }: RaceSceneProps) {
  const t = useT();
  const { turned, colors } = useSceneInfo();
  const clock = useRef({ run: 0, t: -1 });
  const finish = Math.max(...lanes.map((l) => l.plan.finish)) + 0.2;
  const updaters = useRef(new Map<string, (t: number) => void>());

  useSettle((dt, jump) => {
    const c = clock.current;
    if (c.run !== runId) {
      c.run = runId;
      c.t = runId === 0 ? -1 : 0;
    } else if (runId !== 0) {
      c.t = Math.min(finish, c.t + dt);
    }
    // Reduced motion: same story told in half-second steps instead of continuous travel.
    const time = jump && c.t > 0 && c.t < finish ? Math.floor(c.t * 2) / 2 : c.t;
    updaters.current.forEach((update) => update(time));
    onTick(time);
    return runId !== 0 && c.t < finish;
  }, [runId, lanes, turned]);

  const side = turned ? -1 : 1;
  const z = (i: number) => side * (i - (lanes.length - 1) / 2) * LANE_SPACING;

  return (
    <>
      {lanes.map((lane, i) => (
        <Lane key={lane.language.id} lane={lane} z={z(i)} register={updaters.current} />
      ))}
      <HoledBlock
        size={[1.9, SURFACE, lanes.length * LANE_SPACING - 0.1]}
        position={[CHIP_X, 0, 0]}
        color={colors.strong}
        holes={lanes.map((_, i) => [0, z(i)])}
        holeHalf={holeFor(RADIUS)}
        pit="#000814"
      />
      <Engraving
        text={t(c('Procesador', 'Processor'))}
        position={turned ? [CHIP_X + 0.7, SURFACE + 0.01, 0] : [CHIP_X, 0.27, (lanes.length * LANE_SPACING) / 2 - 0.04]}
        size={0.26}
        color={MACHINE_CODE}
        face={turned ? 'top' : 'front'}
      />
    </>
  );
}

function Lane({ lane, z, register }: { lane: RaceLane; z: number; register: Map<string, (t: number) => void> }) {
  const t = useT();
  const { colors, turned } = useSceneInfo();
  const { language, plan } = lane;
  const pieces = useRef<(THREE.Mesh | null)[]>([]);
  const shells = useRef<(THREE.Mesh | null)[]>([]);
  const buildPress = useRef<THREE.Group>(null);
  const gatePress = useRef<THREE.Group>(null);
  const buildName = BUILD_NAME[language.strategy];
  const gateName = GATE_NAME[language.strategy];
  const slots = useMemo(() => Array.from({ length: PIECES }, (_, i) => i), []);

  register.set(language.id, (t) => {
    sampleLane(plan, Math.max(0, t)).forEach((state, i) => {
      const mesh = pieces.current[i];
      if (!mesh) return;
      const half = THREE.MathUtils.lerp(1, CUBE_HALF, state.form) * RADIUS;
      mesh.position.set(state.x, SURFACE + half - state.drop * 2 * half, 0);
      // The last cube stays flush in the slot as proof that the lane finished.
      mesh.visible = state.drop < 1 || i === PIECES - 1;
      shapePiece(mesh, state.form);
      const shell = shells.current[i];
      if (shell) {
        shell.position.set(state.x, SURFACE + RADIUS, 0);
        shell.visible = state.shell > 0.02;
        shell.scale.setScalar(1 + (1 - state.shell) * 0.5);
      }
    });
    press(buildPress.current, t >= 0 && isBusy(plan.buildVisits, t), t);
    press(gatePress.current, t >= 0 && isBusy(plan.gateVisits, t), t);
  });

  return (
    <group position-z={z}>
      <Block size={[LANE_TO - LANE_FROM, SURFACE, 1.62]} position={[(LANE_FROM + LANE_TO) / 2, 0, 0]} color={colors.base} radius={0.1} />
      <Engraving text={language.name} position={[turned ? LANE_FROM + 0.8 : LANE_FROM + 1.1, SURFACE + 0.01, 0]} size={0.42} maxWidth={turned ? 1.45 : 1.85} />
      {buildName && <Station x={BUILD_X} name={t(buildName)} press={buildPress} />}
      {gateName && <Station x={GATE_X} name={t(gateName)} press={gatePress} />}
      {slots.map((i) => (
        <group key={i}>
          <mesh ref={(node) => { pieces.current[i] = node; }} geometry={pieceGeometry()} scale={RADIUS} castShadow receiveShadow>
            <Plastic roughness={0.3} />
          </mesh>
          {language.strategy === 'transpiled' && (
            <mesh ref={(node) => { shells.current[i] = node; }} rotation-x={Math.PI / 2 - 0.35}>
              <torusGeometry args={[RADIUS * 1.08, 0.055, 12, 40]} />
              <Plastic color="#ffffff" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function press(group: THREE.Group | null, busy: boolean, t: number) {
  if (group) group.position.y = SURFACE + ARCH[1] + (busy ? -0.02 + Math.abs(Math.sin(t * 14)) * 0.12 : 0.12);
}

function Station({ x, name, press: ref }: { x: number; name: string; press: React.RefObject<THREE.Group | null> }) {
  const { colors } = useSceneInfo();
  return (
    <group position-x={x}>
      <Arch size={ARCH} opening={0.84} position={[0, SURFACE, 0]} color={colors.body} />
      <group ref={ref} position-y={SURFACE + ARCH[1] + 0.12}>
        <Block size={[1.44, 0.24, 1.3]} color={colors.deep} radius={0.06} />
        <Engraving text={name} position={[0, 0.245, 0]} size={0.27} maxWidth={1.28} />
      </group>
    </group>
  );
}
