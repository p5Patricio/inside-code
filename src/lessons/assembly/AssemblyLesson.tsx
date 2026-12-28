import { useRef, useState } from 'react';
import type * as THREE from 'three';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { ASSEMBLIES, type Assembly, type AssemblyId } from '@/domain/assembly';
import { SIGNAL } from '@/scene/draw';
import { Anodized, Box, Capacitors, Chip, Label, Metal, Pcb, Resin, Track, type MaskId } from '@/scene/hardware';
import { Glide, useSettle } from '@/scene/motion';
import { Stage } from '@/scene/Stage';
import { Choices, SecondaryButton } from '@/ui/controls';
import { Tradeoffs } from '@/ui/Tradeoffs';

const BOARD: [number, number] = [8.4, 3.9];
const SLOT_X = [-2.65, 0, 2.65];
const SLOT_Z = -0.85;
const HOST_Z = 1.0;
const CARD: [number, number] = [2.3, 1.5];

export default localized(AssemblyLesson);

function AssemblyLesson() {
  const t = useT();
  const [id, setId] = useState<AssemblyId>('library');
  const [removed, setRemoved] = useState(false);
  const assembly = ASSEMBLIES.find((a) => a.id === id)!;
  const state = t(removed ? assembly.removed : assembly.explanation);

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('Tipo de herramienta', 'Type of tool'))}
          options={ASSEMBLIES.map((a) => ({ value: a.id, label: t(a.name) }))}
          value={id}
          onChange={(next) => {
            setId(next);
            setRemoved(false);
          }}
        />
        <div className="result assembly__result" aria-live="polite">
          <h3>{t(assembly.rule)}</h3>
          <p>{state}</p>
          <p>{t(c('Por ejemplo', 'For example'))}: {assembly.examples}.</p>
        </div>
        <pre className="code code--output"><code>{t(assembly.code)}</code></pre>
        <SecondaryButton onClick={() => setRemoved((r) => !r)}>{t(removed ? assembly.putBack : assembly.takeAway)}</SecondaryButton>
        <Tradeoffs {...assembly.tradeoffs} />
      </div>
      <Stage
        world="white"
        studio
        className="lesson__stage"
        label={`${t(assembly.name)}. ${t(c('Placa base con tres tarjetas conectadas', 'Main board with three cards plugged in'))}: ${assembly.cards.map(t).join(', ')}. ${state}`}
        bounds={{ center: [0, 0.85, 0.1], size: [8.7, 1.9, 4] }}
        view={[-0.24, 0.62, 1]}
      >
        <AssemblyScene key={assembly.id} assembly={assembly} removed={removed} />
      </Stage>
    </div>
  );
}

function AssemblyScene({ assembly, removed }: { assembly: Assembly; removed: boolean }) {
  const t = useT();
  const framework = assembly.id === 'framework';
  const hostGone = framework && removed;
  const calls = removed ? [] : assembly.id === 'library' ? [1] : framework ? [0, 1, 2] : [];

  return (
    <>
      {/* Whoever owns the main board decides what runs. */}
      <Glide position={hostGone ? [0, -0.6, -2] : [0, 0, 0]} scale={hostGone ? 0 : 1} stiffness={70} damping={1}>
        <Pcb size={BOARD} mask={framework ? 'theirs' : 'yours'} px={150} seed={framework ? 9 : 21}>
          {SLOT_X.map((x) => <Slot key={x} x={x} />)}
          {SLOT_X.map((x, i) => (
            <Track key={x} points={[[x * 0.12, HOST_Z - 0.55], [x * 0.12, 0.12], [x, 0.12], [x, SLOT_Z + 0.2]]} color={calls.includes(i) ? SIGNAL.live : null} width={0.08} />
          ))}
          <Calls to={calls} />
          <Chip position={[0, 0, HOST_Z]} size={[2.7, 1.05]} height={0.2} label={t(assembly.host)} note={t(c('Decide qué se ejecuta', 'Decides what runs'))} state={framework ? 'live' : 'yours'} />
          <Capacitors from={[-3.7, 0, 1.55]} count={9} step={0.22} />
          <Capacitors from={[1.95, 0, 1.55]} count={9} step={0.22} />
          <Chip position={[-2.75, 0, 1.0]} size={[0.8, 0.55]} height={0.1} label="IC-1" />
          <Chip position={[2.75, 0, 1.0]} size={[0.8, 0.55]} height={0.1} label="IC-2" />
        </Pcb>
      </Glide>

      {assembly.cards.map((name, i) => {
        const borrowed = assembly.id === 'library' && i === 1;
        const out = borrowed && removed;
        const flat = hostGone;
        return (
          <Glide
            key={i}
            from={{ position: [SLOT_X[i]!, 2.2, SLOT_Z] }}
            position={flat ? [SLOT_X[i]! * 1.02, 0.05, 0.75 + (i % 2) * 0.35] : [SLOT_X[i]!, out ? 1.7 : 0.2, SLOT_Z]}
            tilt={flat ? -Math.PI / 2 : 0}
            turn={flat ? [0.12, -0.07, 0.09][i] : 0}
            scale={out ? 0 : 1}
            delay={flat ? 0.12 + i * 0.05 : i * 0.08}
            stiffness={80}
            damping={0.95}
          >
            <Card name={t(name)} mask={borrowed ? 'theirs' : 'yours'} running={calls.includes(i)} cover={assembly.id === 'styles' ? !removed : false} />
          </Glide>
        );
      })}
    </>
  );
}

const Slot = ({ x }: { x: number }) => (
  <group position={[x, 0, SLOT_Z]}>
    <Box size={[2.2, 0.2, 0.24]}><Resin color="#0c0f15" roughness={0.5} /></Box>
    <Box size={[0.16, 0.34, 0.3]} position={[1.16, 0, 0]}><Resin color="#dfe5ee" roughness={0.5} /></Box>
  </group>
);

/** Expansion card standing in its slot, seen from the component side. */
function Card({ name, mask, running, cover }: { name: string; mask: MaskId; running: boolean; cover: boolean }) {
  const [w, h] = CARD;
  return (
    <group>
      {/* A board lying down, stood up on its long edge. */}
      <group position={[0, h / 2, -0.04]} rotation-x={Math.PI / 2}>
        <Pcb
          size={CARD}
          mask={mask}
          thickness={0.07}
          px={190}
          seed={name.length * 5 + 2}
          draw={(g, at, px) => {
            for (let i = -w / 2 + 0.25; i < w / 2 - 0.2; i += 0.075) {
              const [cx, cy] = at(i, h / 2 - 0.15);
              g.fillStyle = '#d8b25c';
              g.fillRect(cx, cy, px * 0.05, px * 0.15);
            }
          }}
        >
          <Chip position={[0, 0, -0.12]} size={[1.6, 0.72]} height={0.12} label={name} state={running ? 'live' : 'idle'} />
          <Capacitors from={[-0.8, 0, 0.48]} count={8} step={0.22} />
        </Pcb>
      </group>
      <Box size={[0.05, h + 0.22, 0.42]} position={[-w / 2 - 0.02, 0, 0.02]}><Metal color="#b9c0ca" roughness={0.3} /></Box>
      {/* Casing: it changes the look and nothing behind it. */}
      <Glide position={[0, 0.2, cover ? 0.2 : 1.3]} scale={cover ? 1 : 0} from={{ position: [0, 0.2, 1.6], scale: 0.2 }} delay={0.35} stiffness={80} damping={0.95}>
        <Box size={[w - 0.12, h - 0.26, 0.16]} radius={0.06}><Anodized color="#0b57e8" roughness={0.36} /></Box>
        <Box size={[w - 0.12, 0.05, 0.02]} position={[0, 0.16, 0.08]} radius={0.005}><Metal color="#dfe6f2" roughness={0.25} /></Box>
        <Label text={name} position={[0, 0.66, 0.086]} size={0.27} maxWidth={1.8} color="#ffffff" face="front" />
      </Glide>
    </group>
  );
}

/** Pulses that leave the host chip and reach the cards it calls, a few times and then rest. */
function Calls({ to }: { to: number[] }) {
  const beads = useRef<(THREE.Mesh | null)[]>([]);
  const time = useRef(0);
  const key = to.join();
  const lastKey = useRef(key);
  useSettle((dt, jump) => {
    if (lastKey.current !== key) { lastKey.current = key; time.current = 0; }
    time.current = jump ? 9 : time.current + dt;
    const going = time.current < 7.2;
    SLOT_X.forEach((x, i) => {
      const bead = beads.current[i];
      if (!bead) return;
      const k = (time.current - 0.8 - i * 0.12) / 1.1;
      bead.visible = going && to.includes(i) && k > 0;
      if (!bead.visible) return;
      // Same corners as the copper track.
      const corners: [number, number][] = [[x * 0.12, HOST_Z - 0.55], [x * 0.12, 0.12], [x, 0.12], [x, SLOT_Z + 0.2]];
      const lengths = corners.slice(1).map((p, n) => Math.hypot(p[0] - corners[n]![0], p[1] - corners[n]![1]));
      let rest = (k % 1) * lengths.reduce((a, b) => a + b, 0);
      let n = 0;
      while (n < lengths.length - 1 && rest > lengths[n]!) rest -= lengths[n++]!;
      const f = lengths[n] ? rest / lengths[n]! : 0;
      bead.position.set(corners[n]![0] + (corners[n + 1]![0] - corners[n]![0]) * f, 0.05, corners[n]![1] + (corners[n + 1]![1] - corners[n]![1]) * f);
    });
    return going && to.length > 0;
  }, [key]);
  return (
    <>
      {SLOT_X.map((x, i) => (
        <mesh key={x} ref={(node) => { beads.current[i] = node; }} visible={false}>
          <boxGeometry args={[0.22, 0.06, 0.22]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}
