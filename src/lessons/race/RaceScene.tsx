import { useRef } from 'react';
import * as THREE from 'three';
import { useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { BUILD_X, CHIP_X, GATE_X, GAP, PIECES, START_FRONT, TRAY_FRONT, isBusy, sampleLane, shownForm, type LanePlan } from '@/domain/race';
import type { Language, Tool } from '@/domain/languages';
import { SIGNAL } from '@/scene/draw';
import { Box, Capacitors, Chip, Label, MASK, Metal, Pcb, printArea } from '@/scene/hardware';
import { useSettle } from '@/scene/motion';
import { useSceneInfo } from '@/scene/Stage';

export const LANE_SPACING = 2.1;
const LANE_FROM = -10.3;
const LANE_TO = 7.2;
const CENTER = (LANE_FROM + LANE_TO) / 2;
const TOP = 0.1;
const INK = MASK.theirs.ink;
const slots = Array.from({ length: PIECES }, (_, i) => i);

/** Where six packets rest in a row, given the first one. */
const zone = (front: number) => ({ x: front - ((PIECES - 1) * GAP) / 2, w: PIECES * GAP + 0.12 });
const SOURCE = zone(START_FRONT);
const OUTPUT = zone(TRAY_FRONT);

const FORMS = [SIGNAL.yours, SIGNAL.between, SIGNAL.live].map((color) => new THREE.Color(color));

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
  const { turned } = useSceneInfo();
  const clock = useRef({ run: 0, t: -1 });
  const finish = Math.max(...lanes.map((l) => l.plan.finish)) + 0.2;
  const updaters = useRef(new Map<string, (t: number) => void>());

  useSettle((dt, jump) => {
    const now = clock.current;
    if (now.run !== runId) {
      now.run = runId;
      now.t = runId === 0 ? -1 : 0;
    } else if (runId !== 0) {
      now.t = Math.min(finish, now.t + dt);
    }
    // Reduced motion: same story told in half-second steps instead of continuous travel.
    const time = jump && now.t > 0 && now.t < finish ? Math.floor(now.t * 2) / 2 : now.t;
    updaters.current.forEach((update) => update(time));
    onTick(time);
    return runId !== 0 && now.t < finish;
  }, [runId, lanes, turned]);

  const side = turned ? -1 : 1;
  const z = (i: number) => side * (i - (lanes.length - 1) / 2) * LANE_SPACING;

  return (
    <>
      {lanes.map((lane, i) => (
        <Lane key={lane.language.id} lane={lane} z={z(i)} cpu={t(c('Procesador', 'Processor'))} register={updaters.current} />
      ))}
    </>
  );
}

/** One circuit board per language: source on the left, processor on the right. */
function Lane({ lane: { language, plan }, z, cpu, register }: { lane: RaceLane; z: number; cpu: string; register: Map<string, (t: number) => void> }) {
  const { turned } = useSceneInfo();
  const packets = useRef<(THREE.Group | null)[]>([]);
  const bodies = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const types = useRef<(THREE.Mesh | null)[]>([]);
  const lights = useRef<Record<'build' | 'gate' | 'cpu', THREE.Mesh | null>>({ build: null, gate: null, cpu: null });

  register.set(language.id, (time) => {
    sampleLane(plan, Math.max(0, time)).forEach((state, i) => {
      const packet = packets.current[i];
      if (!packet) return;
      packet.position.x = state.x;
      packet.visible = state.drop < 1;
      bodies.current[i]?.color.copy(FORMS[shownForm(state.form, language.strategy) * 2]!);
      const shell = types.current[i];
      if (shell) shell.visible = state.shell > 0.5;
    });
    const { build, gate, cpu: core } = lights.current;
    if (build) build.visible = time >= 0 && isBusy(plan.buildVisits, time);
    if (gate) gate.visible = time >= 0 && isBusy(plan.gateVisits, time);
    if (core) core.visible = plan.arrivals.some((at) => time >= at - 0.12 && time < at + 0.25);
  });

  return (
    <group position-z={z}>
      <Pcb
        size={[LANE_TO - LANE_FROM, 1.86]}
        position={[CENTER, 0, 0]}
        px={105}
        seed={language.name.length * 7 + 3}
        deps={[language.id]}
        draw={(g, at, px) => {
          const board = (x: number, dz: number) => at(x - CENTER, dz);
          // Quiet strip where the packets travel, with the copper bus under them.
          const [x0, y0] = board(SOURCE.x - SOURCE.w / 2, -0.36);
          const [x1] = board(CHIP_X, 0);
          g.fillStyle = MASK.theirs.base;
          g.fillRect(x0 - px * 0.1, y0 - px * 0.08, x1 - x0, px * 0.88);
          g.strokeStyle = '#8f7336';
          g.lineWidth = px * 0.022;
          for (let i = 0; i < 6; i++) {
            const y = y0 + px * (0.1 + i * 0.104);
            g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
          }
          printArea(g, board, px, { ...SOURCE, z: 0, d: 0.76 }, INK);
          if (language.output) printArea(g, board, px, { ...OUTPUT, z: 0, d: 0.76 }, INK);
          const [nx, ny] = board(LANE_FROM + 0.12, -0.62);
          g.fillStyle = MASK.theirs.edge;
          g.fillRect(nx, ny, px * 2.45, px * 1.24);
        }}
      >
        <Label text={language.name} position={[(turned ? LANE_FROM + 0.95 : LANE_FROM + 1.35) - CENTER, 0.012, 0]} size={0.4} maxWidth={turned ? 1.6 : 2.2} color="#ffffff" />
        <Label text={language.source} position={[(turned ? SOURCE.x - SOURCE.w / 2 - 0.2 : SOURCE.x) - CENTER, 0.012, turned ? 0 : 0.62]} size={0.23} mono color={INK} />
        {language.output && <Label text={language.output} position={[(turned ? OUTPUT.x - OUTPUT.w / 2 - 0.04 : OUTPUT.x) - CENTER, 0.012, turned ? 0 : 0.62]} size={0.23} mono color={INK} />}
        <Capacitors from={[LANE_FROM + 3.1 - CENTER, 0, -0.72]} count={9} step={0.24} />
        <Capacitors from={[OUTPUT.x - 1.5 - CENTER, 0, -0.72]} count={12} step={0.24} />
      </Pcb>

      {language.builder && <Station x={BUILD_X} tool={language.builder} light={(node) => { lights.current.build = node; }} />}
      {language.runner && <Station x={GATE_X} tool={language.runner} light={(node) => { lights.current.gate = node; }} />}

      {/* Processor: socket, substrate and heat spreader. */}
      <group position={[CHIP_X, TOP, 0]}>
        <Glow size={[1.72, 1.66]} ref={(node) => { lights.current.cpu = node; }} />
        <Box size={[1.58, 0.1, 1.52]}><meshStandardMaterial color="#0f3f4c" roughness={0.45} /></Box>
        <Box size={[1.36, 0.3, 1.3]} position={[0, 0.08, 0]} radius={0.06}><Metal color="#9aa3b0" roughness={0.38} /></Box>
        <Label text={cpu} position={[0, 0.386, 0]} size={0.23} maxWidth={1.16} color="#1b2230" />
      </group>

      {slots.map((i) => (
        <group key={i} ref={(node) => { packets.current[i] = node; }} position={[0, TOP + 0.02, 0]}>
          <Box size={[0.5, 0.1, 0.4]} radius={0.02}>
            <meshBasicMaterial ref={(node) => { bodies.current[i] = node; }} toneMapped={false} />
          </Box>
          {language.strategy === 'transpiled' && (
            <mesh ref={(node) => { types.current[i] = node; }} position-y={0.04}>
              <boxGeometry args={[0.62, 0.06, 0.54]} />
              <meshBasicMaterial color="#ffffff" toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function Station({ x, tool, light }: { x: number; tool: Tool; light: React.Ref<THREE.Mesh> }) {
  const t = useT();
  return (
    <group position={[x, TOP, 0]}>
      <Glow size={[1.68, 1.42]} ref={light} />
      <Chip size={[1.5, 1.22]} height={0.36} label={tool.name} note={t(tool.job)} />
    </group>
  );
}

/** Lit frame under a part: on while it works. */
const Glow = ({ size: [w, d], ref }: { size: [number, number]; ref: React.Ref<THREE.Mesh> }) => (
  <mesh ref={ref} position-y={0.02} visible={false}>
    <boxGeometry args={[w, 0.06, d]} />
    <meshBasicMaterial color={SIGNAL.live} toneMapped={false} />
  </mesh>
);
