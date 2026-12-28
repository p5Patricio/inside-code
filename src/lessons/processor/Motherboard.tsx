import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Box, Metal, Parts, Resin, type Vec3 } from '@/scene/hardware';
import { seeded, useFontReady, useSurface } from '@/scene/surfaces';

export const BOARD: [number, number] = [9.4, 6.6];
export const CPU: [number, number] = [-1.25, 0.35];
export const DIMM_X = [2.75, 3.3, 3.85];
export const DIMM_LENGTH = 5.2;
/** Height of the lanes the data travels on, from memory to processor. */
export const BUS_Z = [-0.36, -0.18, 0, 0.18, 0.36];
const PX = 220;

/** Board space to canvas space. */
const at = (x: number, z: number): [number, number] => [(x + BOARD[0] / 2) * PX, (z + BOARD[1] / 2) * PX];

function drawBoard(relief: boolean) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    const random = seeded(41);
    g.fillStyle = relief ? '#808080' : '#0a1831';
    g.fillRect(0, 0, w, h);
    const copper = relief ? '#b4b4b4' : '#15305a';
    const line = (points: [number, number][], width: number, color = copper) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineJoin = 'round';
      g.beginPath();
      points.forEach(([x, z], i) => (i ? g.lineTo(...at(x, z)) : g.moveTo(...at(x, z))));
      g.stroke();
    };
    const via = (x: number, z: number, r = 5) => {
      const [px, py] = at(x, z);
      g.fillStyle = relief ? '#c8c8c8' : '#b08d4c';
      g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
      g.fillStyle = relief ? '#404040' : '#050c1a';
      g.beginPath(); g.arc(px, py, r * 0.45, 0, 7); g.fill();
    };

    // Memory bus: length-matched pairs with 45 degree corners.
    for (let i = 0; i < 34; i++) {
      const z = -2 + i * 0.122;
      const end = CPU[1] + (i - 16.5) * 0.072;
      const bend = 0.95 + Math.abs(i - 16.5) * 0.018;
      line([[0.35, end], [bend, end], [bend + Math.abs(z - end), z], [DIMM_X[2]!, z]], 5);
    }
    // Bundles that leave the socket on the other sides.
    for (let i = 0; i < 22; i++) {
      const x = CPU[0] - 1.1 + i * 0.1;
      line([[x, CPU[1] + 1.7], [x, 2.5 - i * 0.012], [x - 0.5, 3 - i * 0.012], [x - 0.5, 3.3]], 5);
    }
    for (let i = 0; i < 16; i++) {
      const z = CPU[1] - 0.8 + i * 0.1;
      line([[CPU[0] - 1.7, z], [-3.6 - i * 0.02, z], [-4.1 - i * 0.02, z + 0.5], [-4.7, z + 0.5]], 5);
    }
    for (let i = 0; i < 260; i++) {
      const x = (random() - 0.5) * (BOARD[0] - 0.4);
      const z = (random() - 0.5) * (BOARD[1] - 0.4);
      if (Math.abs(x - CPU[0]) < 1.9 && Math.abs(z - CPU[1]) < 1.9) continue;
      via(x, z, 3.5 + random() * 2.5);
    }
    // Printed outlines and part numbers.
    const ink = relief ? '#a0a0a0' : '#9fb2d6';
    const box = (x: number, z: number, bw: number, bd: number) => {
      g.strokeStyle = ink; g.lineWidth = 3;
      const [px, py] = at(x - bw / 2, z - bd / 2);
      g.strokeRect(px, py, bw * PX, bd * PX);
    };
    box(CPU[0], CPU[1], 3.95, 3.95);
    DIMM_X.forEach((x) => box(x, 0, 0.42, DIMM_LENGTH + 0.5));
    g.fillStyle = ink;
    g.font = '600 26px "Mona Sans Variable", sans-serif';
    const text = (value: string, x: number, z: number) => g.fillText(value, ...at(x, z));
    text('CPU1', CPU[0] - 1.95, CPU[1] + 2.13);
    DIMM_X.forEach((x, i) => text(`RAM${i + 1}`, x - 0.18, 3.08));
    text('INSIDE CODE', 0.55, 3.0);
    for (let i = 0; i < 6; i++) text(`L${i + 1}`, -3.02 + i * 0.62, -2.42);
  };
}

function Board() {
  const ready = useFontReady();
  const w = BOARD[0] * PX;
  const h = BOARD[1] * PX;
  const map = useSurface(w, h, drawBoard(false), [ready]);
  const bump = useSurface(w, h, drawBoard(true), [ready], false);
  const [bw, bd] = BOARD;
  return (
    <>
      <Box size={[bw, 0.13, bd]} position={[0, 0, 0]} radius={0.04}><meshStandardMaterial color="#081226" roughness={0.6} /></Box>
      <mesh position-y={0.132} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[bw - 0.06, bd - 0.06]} />
        <meshPhysicalMaterial map={map} bumpMap={bump} bumpScale={1.2} roughness={0.42} metalness={0.15} clearcoat={0.35} clearcoatRoughness={0.4} />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x! * (bw / 2 - 0.28), 0.135, z! * (bd / 2 - 0.28)]} rotation-x={-Math.PI / 2} receiveShadow>
          <ringGeometry args={[0.09, 0.17, 40]} />
          <Metal color="#c9a45c" roughness={0.4} />
        </mesh>
      ))}
    </>
  );
}

/** Power stage: inductors, polymer capacitors and a finned heatsink. */
function PowerStage() {
  const inductors = useMemo(() => Array.from({ length: 6 }, (_, i) => ({ p: [-2.85 + i * 0.62, 0.13, -2.12] as Vec3 })), []);
  const cans = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ p: [-3.05 + i * 0.6, 0.13, -1.66] as Vec3 })), []);
  const choke = useMemo(() => new RoundedBoxGeometry(0.44, 0.34, 0.42, 3, 0.05).translate(0, 0.17, 0), []);
  const can = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.155, 0], [0.155, 0.05], [0.145, 0.07], [0.155, 0.09], [0.155, 0.4], [0.14, 0.42], [0, 0.42]].map(([x, y]) => new THREE.Vector2(x, y)), 36), []);
  const mark = useMemo(() => new THREE.CircleGeometry(0.135, 32, 0.3, 2.1).rotateX(-Math.PI / 2).translate(0, 0.422, 0), []);
  const fins = useMemo(() => Array.from({ length: 17 }, (_, i) => ({ p: [-2.95 + i * 0.225, 0.34, -2.82] as Vec3 })), []);
  const fin = useMemo(() => new RoundedBoxGeometry(0.07, 0.62, 0.7, 2, 0.02).translate(0, 0.31, 0), []);
  return (
    <>
      <Box size={[3.9, 0.24, 0.74]} position={[-1.15, 0.13, -2.82]} radius={0.04}><Metal color="#39424f" roughness={0.45} /></Box>
      <Parts at={fins} geometry={fin}><Metal color="#465160" roughness={0.42} /></Parts>
      <Parts at={inductors} geometry={choke}><meshStandardMaterial color="#343a44" roughness={0.7} metalness={0.35} /></Parts>
      <Parts at={cans} geometry={can}><Metal color="#aeb6c1" roughness={0.3} /></Parts>
      <Parts at={cans} geometry={mark}><meshStandardMaterial color="#16356e" roughness={0.5} /></Parts>
    </>
  );
}

function SmallParts() {
  const { ceramics, ends, chips } = useMemo(() => {
    const ceramics: { p: Vec3; turn?: number }[] = [];
    for (let i = 0; i < 13; i++) {
      ceramics.push({ p: [CPU[0] - 1.45 + i * 0.24, 0.13, CPU[1] + 2.35], turn: Math.PI / 2 });
      if (i < 11) ceramics.push({ p: [CPU[0] - 2.25, 0.13, CPU[1] - 1.2 + i * 0.24] });
    }
    for (let i = 0; i < 9; i++) ceramics.push({ p: [4.32, 0.13, -1.9 + i * 0.45] });
    for (let i = 0; i < 6; i++) ceramics.push({ p: [1.2 + i * 0.2, 0.13, 2.72], turn: Math.PI / 2 });
    return { ceramics, ends: ceramics, chips: [[-3.95, 2.3, 0.85, 0.85], [1.55, -2.55, 0.7, 0.5], [-3.95, -0.95, 0.5, 0.75]] };
  }, []);
  const body = useMemo(() => new RoundedBoxGeometry(0.16, 0.08, 0.1, 2, 0.015).translate(0, 0.04, 0), []);
  const cap = useMemo(() => {
    const shape = new THREE.BufferGeometry();
    const parts = [-0.09, 0.09].map((x) => new THREE.BoxGeometry(0.05, 0.085, 0.105).translate(x, 0.043, 0).toNonIndexed());
    for (const name of ['position', 'normal', 'uv']) {
      const all = parts.flatMap((p) => Array.from(p.attributes[name]!.array));
      shape.setAttribute(name, new THREE.Float32BufferAttribute(all, name === 'uv' ? 2 : 3));
    }
    return shape;
  }, []);
  return (
    <>
      <Parts at={ceramics} geometry={body}><meshStandardMaterial color="#9a7c5c" roughness={0.55} /></Parts>
      <Parts at={ends} geometry={cap}><Metal color="#d9dde2" roughness={0.3} /></Parts>
      {chips.map(([x, z, w, d]) => <Chip key={`${x}${z}`} position={[x!, 0.13, z!]} size={[w!, d!]} />)}
    </>
  );
}

/** Surface-mounted chip with its row of legs. */
function Chip({ position, size: [w, d] }: { position: Vec3; size: [number, number] }) {
  const legs = useMemo(() => {
    const list: { p: Vec3; turn?: number }[] = [];
    const nx = Math.floor(w / 0.09);
    const nz = Math.floor(d / 0.09);
    for (let i = 0; i < nx; i++) for (const s of [-1, 1]) list.push({ p: [(i - (nx - 1) / 2) * 0.09, 0, s * (d / 2 + 0.03)], turn: Math.PI / 2 });
    for (let i = 0; i < nz; i++) for (const s of [-1, 1]) list.push({ p: [s * (w / 2 + 0.03), 0, (i - (nz - 1) / 2) * 0.09] });
    return list;
  }, [w, d]);
  const leg = useMemo(() => new THREE.BoxGeometry(0.11, 0.03, 0.045).translate(0, 0.02, 0), []);
  return (
    <group position={position}>
      <Box size={[w, 0.11, d]} position={[0, 0.02, 0]} radius={0.02}><Resin /></Box>
      <mesh position={[-w / 2 + 0.09, 0.132, d / 2 - 0.09]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.03, 20]} /><Resin color="#2b303a" /></mesh>
      <Parts at={legs} geometry={leg}><Metal color="#cfd4da" roughness={0.35} /></Parts>
    </group>
  );
}

function drawModule(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#0b1d3c';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#183a6c';
  g.lineWidth = 3;
  for (let i = 0; i < 92; i++) {
    const x = 20 + i * ((w - 40) / 92);
    g.beginPath(); g.moveTo(x, h - 46); g.lineTo(x, h - 80 - (i % 7) * 9); g.lineTo(x + 24, h - 104 - (i % 7) * 9); g.stroke();
  }
  // Gold edge contacts.
  for (let x = 14; x < w - 14; x += 13) {
    if (Math.abs(x - w * 0.54) < 12) continue;
    g.fillStyle = '#d8b25c';
    g.fillRect(x, h - 40, 9, 40);
  }
}

function MemoryModule({ x, lit }: { x: number; lit?: React.Ref<THREE.MeshStandardMaterial> }) {
  const map = useSurface(1200, 280, drawModule, []);
  const chips = [-2.02, -1.38, -0.74, -0.1, 0.72, 1.36, 2.0];
  return (
    <group position={[x, 0.13, 0]}>
      <Box size={[0.3, 0.26, DIMM_LENGTH + 0.36]} radius={0.03}><Resin color="#0d1016" roughness={0.5} /></Box>
      {[-1, 1].map((s) => <Box key={s} size={[0.2, 0.62, 0.16]} position={[0, 0, s * (DIMM_LENGTH / 2 + 0.17)]} radius={0.03}><Resin color="#dfe5ee" roughness={0.5} /></Box>)}
      <Box size={[0.07, 1.16, DIMM_LENGTH]} position={[0, 0.12, 0]} radius={0.01}><meshStandardMaterial color="#0b1d3c" roughness={0.5} /></Box>
      <mesh position={[-0.037, 0.7, 0]} rotation-y={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[DIMM_LENGTH - 0.02, 1.14]} />
        <meshStandardMaterial map={map} roughness={0.45} metalness={0.2} />
      </mesh>
      {chips.map((z, i) => (
        <Box key={z} size={[0.07, 0.62, 0.5]} position={[-0.065, 0.5, z]} radius={0.012}>
          {lit && i === 3
            ? <meshStandardMaterial ref={lit} color="#11141a" roughness={0.55} emissive="#12d9f5" emissiveIntensity={0} />
            : <Resin roughness={0.55} />}
        </Box>
      ))}
    </group>
  );
}

export function Motherboard({ memoryLight }: { memoryLight: React.Ref<THREE.MeshStandardMaterial> }) {
  return (
    <>
      <Board />
      <PowerStage />
      <SmallParts />
      {DIMM_X.map((x, i) => <MemoryModule key={x} x={x} lit={i === 0 ? memoryLight : undefined} />)}
    </>
  );
}
