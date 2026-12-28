import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { ACCESS_LABEL, CAPABILITIES, RUNTIMES, type Access, type CapabilityId, type Runtime } from '@/domain/runtimes';
import { fillRound, SIGNAL } from '@/scene/draw';
import { Anodized, Box, Capacitors, Chip, Label, Led, MASK, Metal, Pcb, Resin, Screen, Track } from '@/scene/hardware';
import { Glide } from '@/scene/motion';
import { Stage } from '@/scene/Stage';
import { Choices } from '@/ui/controls';
import { Tradeoffs } from '@/ui/Tradeoffs';

/** [x, z] of each device on the board, around the engine. */
const SPOTS: Record<CapabilityId, [number, number]> = {
  page: [-3.5, -1.95], input: [-3.5, 0.05], network: [-3.5, 2.05],
  files: [3.5, -1.95], server: [3.5, 0.05], database: [3.5, 2.05],
};
const LIGHT: Record<Access, string | null> = { yes: SIGNAL.live, ask: '#ffa31a', no: null };

export default localized(RuntimeLesson);

function RuntimeLesson() {
  const t = useT();
  const [id, setId] = useState('browser');
  const runtime = RUNTIMES.find((r) => r.id === id)!;

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('Entorno de ejecución', 'Runtime environment'))}
          showLegend
          options={RUNTIMES.map((r) => ({ value: r.id, label: t(r.name) }))}
          value={id}
          onChange={setId}
        />
        <div className="result runtime__result" aria-live="polite">
          <h3>{t(runtime.name)}</h3>
          <p>{t(runtime.explanation)}</p>
          <dl className="access">
            {CAPABILITIES.map((item) => (
              <div key={item.id} data-access={runtime.access[item.id]}>
                <dt>{t(item.name)}</dt>
                <dd>{t(ACCESS_LABEL[runtime.access[item.id]])}</dd>
              </div>
            ))}
          </dl>
          <Tradeoffs {...runtime.tradeoffs} />
        </div>
      </div>
      <Stage
        world="blue"
        studio
        className="lesson__stage"
        label={t(c(`Placa con el motor ${runtime.engine} dentro de ${t(runtime.name)} y pistas hacia los dispositivos que puede usar.`, `Board with the ${runtime.engine} engine inside ${t(runtime.name)} and tracks to the devices it can use.`))}
        bounds={{ center: [0, 0.3, 0], size: [9.8, 0.9, 6.5] }}
        view={[-0.2, 1.3, 1]}
      >
        <RuntimeBoard runtime={runtime} />
      </Stage>
    </div>
  );
}

function RuntimeBoard({ runtime }: { runtime: Runtime }) {
  const t = useT();
  const ids = Object.keys(SPOTS) as CapabilityId[];
  return (
    <Pcb
      size={[9.7, 6.5]}
      px={140}
      seed={31}
      draw={(g, at, px) => {
        // Clear areas behind the devices so their names stay readable.
        g.fillStyle = MASK.theirs.base;
        for (const id of ids) {
          const [x, y] = at(SPOTS[id][0] - 1.15, SPOTS[id][1] - 0.72);
          g.fillRect(x, y, px * 2.3, px * 1.78);
        }
        const [x, y] = at(-2.2, -1.5);
        g.fillRect(x, y, px * 4.4, px * 3.6);
      }}
    >
      <Label text={t(runtime.name)} position={[0, 0.012, 2.55]} size={0.42} color="#ffffff" />
      <Box size={[2.75, 0.12, 2.75]} radius={0.04}><Resin color="#0d1015" /></Box>
      {[-1, 1].map((s) => <Box key={s} size={[2.7, 0.08, 0.13]} position={[0, 0.12, s * 1.27]}><Metal color="#aab1bc" roughness={0.3} /></Box>)}
      {['V8', 'JavaScriptCore'].map((engine) => (
        <Glide key={engine} position={[0, engine === runtime.engine ? 0.1 : 1.7, 0]} scale={engine === runtime.engine ? 1 : 0} stiffness={110} damping={0.95}>
          <Chip size={[2.2, 2.2]} height={0.24} label={engine} note={t(c('Motor JavaScript', 'JavaScript engine'))} state="live" legs={false} />
        </Glide>
      ))}
      <Capacitors from={[-1.1, 0, 1.72]} count={11} step={0.22} />
      <Capacitors from={[-1.1, 0, -1.72]} count={11} step={0.22} />
      {ids.map((id) => {
        const [x, z] = SPOTS[id];
        const access = runtime.access[id];
        const name = t(CAPABILITIES.find((item) => item.id === id)!.name);
        return (
          <group key={id}>
            <group position={[x, 0, z - 0.12]}><Device id={id} on={access !== 'no'} light={LIGHT[access]} /></group>
            <Label text={name} position={[x, 0.012, z + 0.75]} size={0.24} maxWidth={2.2} color={access === 'no' ? '#8496bd' : '#ffffff'} />
            <Route x={x} z={z} access={access} />
          </group>
        );
      })}
    </Pcb>
  );
}

/** Three parallel tracks from the engine to a device. A switch keeps them open until you allow it. */
function Route({ x, z, access }: { x: number; z: number; access: Access }) {
  const side = Math.sign(x);
  const color = LIGHT[access];
  const start = side * 1.42;
  const gate = side * 1.72;
  const end = x - side * 1.02;
  return (
    <>
      {[-0.13, 0, 0.13].map((o) => {
        const from = z * 0.42 + o;
        const bend = gate + side * Math.min(0.75, Math.abs(z - z * 0.42));
        return (
          <group key={o}>
            {access !== 'no' && <Track points={[[start, from], [access === 'ask' ? gate - side * 0.12 : gate, from]]} color={color} width={0.055} />}
            <Track points={[[access === 'ask' ? gate + side * 0.12 : gate, from], [bend, z + o], [end, z + o]]} color={access === 'yes' ? color : null} width={0.055} />
          </group>
        );
      })}
      {access === 'ask' && (
        <group position={[gate, 0.02, z * 0.42]}>
          <Box size={[0.3, 0.1, 0.52]}><Resin color="#c96f00" /></Box>
          <mesh position={[0, 0.2, 0.04]} rotation-x={0.55} castShadow><capsuleGeometry args={[0.045, 0.24, 6, 12]} /><Metal color="#dfe4ea" roughness={0.25} /></mesh>
        </group>
      )}
    </>
  );
}

function Device({ id, on, light }: { id: CapabilityId; on: boolean; light: string | null }) {
  const led = <Led position={[0.82, 0.05, 0.42]} color={light ?? '#000'} on={on} size={0.05} />;
  if (id === 'page') return <>{led}<Display on={on} /></>;
  if (id === 'input') return <>{led}<Buttons /></>;
  if (id === 'network') return <>{led}<Jack /></>;
  if (id === 'files') return <>{led}<Drive /></>;
  if (id === 'server') return <>{led}<Ports /></>;
  return <>{led}<Disk /></>;
}

/** Small display showing a web page. */
function Display({ on }: { on: boolean }) {
  return (
    <>
      <Box size={[1.45, 0.12, 0.98]} radius={0.03}><Anodized color="#12161d" /></Box>
      <Screen
        flat
        size={[1.28, 0.82]}
        position={[0, 0.124, 0]}
        px={260}
        deps={[on]}
        draw={(g, w, h) => {
          g.fillStyle = on ? '#ffffff' : '#10151e';
          g.fillRect(0, 0, w, h);
          if (!on) return;
          fillRound(g, 0, 0, w, 34, 0, '#04122e');
          fillRound(g, 18, 56, 130, 134, 6, '#8fb4f3');
          fillRound(g, 168, 60, 140, 20, 4, '#04122e');
          fillRound(g, 168, 96, 110, 12, 4, '#9fb2d6');
          fillRound(g, 168, 118, 126, 12, 4, '#9fb2d6');
          fillRound(g, 168, 152, 92, 34, 6, '#005cfd');
        }}
      />
    </>
  );
}

function Buttons() {
  return (
    <>
      {[-0.42, 0.16].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Box size={[0.48, 0.16, 0.48]} radius={0.02}><Resin color="#191d25" /></Box>
          <Box size={[0.44, 0.03, 0.44]} position={[0, 0.16, 0]} radius={0.01}><Metal color="#c5cbd4" roughness={0.3} /></Box>
          <mesh position={[0, 0.23, 0]} castShadow><cylinderGeometry args={[0.12, 0.13, 0.1, 32]} /><Resin color="#2f3745" roughness={0.4} /></mesh>
        </group>
      ))}
    </>
  );
}

/** Shielded connector with dark openings and gold contacts. */
function Shell({ width, openings }: { width: number; openings: number }) {
  const w = width / openings;
  return (
    <>
      <Box size={[width, 0.56, 0.86]} radius={0.02}><Metal color="#b9c0ca" roughness={0.3} /></Box>
      {Array.from({ length: openings }, (_, i) => {
        const x = -width / 2 + (i + 0.5) * w;
        return (
          <group key={i} position={[x, 0.27, 0.432]}>
            <mesh><planeGeometry args={[w * 0.76, 0.36]} /><meshStandardMaterial color="#05070a" roughness={0.8} /></mesh>
            {Array.from({ length: 6 }, (_, p) => (
              <mesh key={p} position={[(p - 2.5) * w * 0.1, 0.09, 0.004]}><planeGeometry args={[w * 0.045, 0.14]} /><Metal color="#e0b95a" roughness={0.3} /></mesh>
            ))}
          </group>
        );
      })}
    </>
  );
}
const Jack = () => <Shell width={0.8} openings={1} />;
const Ports = () => <Shell width={1.5} openings={3} />;

/** Solid state drive in its slot. */
function Drive() {
  return (
    <>
      <Box size={[0.16, 0.2, 0.7]} position={[-0.74, 0, 0]}><Resin color="#0d1016" /></Box>
      <Box size={[1.42, 0.05, 0.6]} position={[0.02, 0.09, 0]} radius={0.01}><meshStandardMaterial color="#0b2f2a" roughness={0.5} /></Box>
      <group position={[-0.3, 0.12, 0]}><Chip size={[0.46, 0.42]} height={0.07} label="NAND" legs={false} /></group>
      <group position={[0.28, 0.12, 0]}><Chip size={[0.46, 0.42]} height={0.07} label="NAND" legs={false} /></group>
    </>
  );
}

/** Hard disk without its cover: platter, spindle and arm. */
function Disk() {
  const arm = useMemo(() => new THREE.BoxGeometry(0.5, 0.03, 0.07).translate(-0.22, 0, 0), []);
  return (
    <>
      <Box size={[1.42, 0.16, 1]} radius={0.04}><Anodized color="#4b5462" /></Box>
      <mesh position={[-0.2, 0.19, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 0.03, 64]} /><Metal color="#eef1f5" roughness={0.12} /></mesh>
      <mesh position={[-0.2, 0.22, 0]}><cylinderGeometry args={[0.12, 0.12, 0.05, 32]} /><Metal color="#8d96a4" /></mesh>
      <mesh geometry={arm} position={[0.5, 0.235, 0.3]} rotation-y={-0.42} castShadow><Metal color="#b9c0ca" roughness={0.3} /></mesh>
      <mesh position={[0.5, 0.21, 0.3]}><cylinderGeometry args={[0.09, 0.09, 0.09, 24]} /><Metal color="#7d8694" /></mesh>
    </>
  );
}
