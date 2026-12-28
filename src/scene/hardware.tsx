import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { fillRound, MONO, print, SIGNAL, type G } from './draw';
import { useSettle } from './motion';
import { useSceneInfo } from './Stage';
import { seeded, useFontReady, useSurface } from './surfaces';

export type Vec3 = [number, number, number];
type Vec2 = [number, number];

/* ---------- Materials and small parts ---------- */

interface FinishProps {
  color?: string;
  roughness?: number;
  roughnessMap?: THREE.Texture | null;
  map?: THREE.Texture | null;
}

export const Metal = ({ color = '#c5cbd4', roughness = 0.34, ...rest }: FinishProps) => <meshStandardMaterial color={color} metalness={1} roughness={roughness} {...rest} />;
export const Resin = ({ color = '#11141a', roughness = 0.62 }: FinishProps) => <meshStandardMaterial color={color} roughness={roughness} metalness={0.05} />;
/** Painted aluminium: dark cases that still catch the light. */
export const Anodized = ({ color = '#2a313d', roughness = 0.42 }: FinishProps) => <meshStandardMaterial color={color} roughness={roughness} metalness={0.7} />;

interface BoxProps {
  size: Vec3;
  position?: Vec3;
  radius?: number;
  children: ReactNode;
}

/** Rounded box standing on y = 0, with its material as child. */
export function Box({ size, position = [0, 0, 0], radius = 0.03, children }: BoxProps) {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, h / 2.01, w / 2.01, d / 2.01)).translate(0, h / 2, 0), [w, h, d, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position={position} castShadow receiveShadow>{children}</mesh>;
}

export interface Place {
  p: Vec3;
  turn?: number;
}

/** Many copies of one small part in a single draw call. */
export function Parts({ at: places, geometry, children }: { at: Place[]; geometry: THREE.BufferGeometry; children: ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    places.forEach(({ p, turn = 0 }, i) => ref.current!.setMatrixAt(i, m.makeRotationY(turn).setPosition(...p)));
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [places]);
  return <instancedMesh ref={ref} args={[geometry, undefined, places.length]} castShadow receiveShadow>{children}</instancedMesh>;
}

/* ---------- Text and light ---------- */

interface LabelProps {
  text: string;
  position: Vec3;
  /** Letter height in scene units. */
  size: number;
  color?: string;
  face?: 'top' | 'front';
  maxWidth?: number;
  mono?: boolean;
}

/** Colour of text that lies straight on the page background. */
export function useFieldInk() {
  const { world, colors } = useSceneInfo();
  return world === 'blue' ? '#ffffff' : colors.strong;
}

/** Text printed on a surface. It turns to face the viewer when the scene is turned. */
export function Label({ text, position, size, color, face = 'top', maxWidth, mono = false }: LabelProps) {
  const { turned } = useSceneInfo();
  const field = useFieldInk();
  const ready = useFontReady();
  const { map, aspect } = useMemo(() => {
    const canvas = document.createElement('canvas');
    const g = canvas.getContext('2d')!;
    const font = mono ? `550 88px ${MONO}` : '650 88px "Mona Sans Variable", sans-serif';
    g.font = font;
    canvas.width = Math.ceil(g.measureText(text).width) + 16;
    canvas.height = 128;
    g.font = font;
    g.fillStyle = '#ffffff';
    g.textBaseline = 'middle';
    g.fillText(text, 8, 66);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return { map, aspect: canvas.width / 128 };
    // The page font may arrive after the first draw.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, mono, ready]);
  useEffect(() => () => map.dispose(), [map]);
  useSettle(() => false, [map, color]);
  let height = size * 1.45;
  if (maxWidth) height = Math.min(height, maxWidth / aspect);
  return (
    <group position={position} rotation-y={turned && face === 'top' ? Math.PI / 2 : 0}>
      <mesh rotation-x={face === 'top' ? -Math.PI / 2 : 0} renderOrder={2}>
        <planeGeometry args={[height * aspect, height]} />
        <meshBasicMaterial map={map} color={color ?? field} transparent toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
}

interface ScreenProps {
  size: Vec2;
  position?: Vec3;
  /** Pixels per scene unit. */
  px?: number;
  draw: (g: G, w: number, h: number) => void;
  deps: unknown[];
  flat?: boolean;
}

/** Lit display: shows exactly what `draw` paints, whatever the light in the scene. */
export function Screen({ size: [w, h], position = [0, 0, 0], px = 380, draw, deps, flat = false }: ScreenProps) {
  const ready = useFontReady();
  const map = useSurface(Math.round(w * px), Math.round(h * px), draw, [ready, ...deps]);
  useSettle(() => false, [map]);
  return (
    <mesh position={position} rotation-x={flat ? -Math.PI / 2 : 0}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}

export function Led({ position, color, on = true, size = 0.04 }: { position: Vec3; color: string; on?: boolean; size?: number }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 16, 12]} />
      {on ? <meshBasicMaterial color={color} toneMapped={false} /> : <meshStandardMaterial color="#39414f" roughness={0.4} />}
    </mesh>
  );
}

/* ---------- Circuit boards ---------- */

/** Solder mask: blue for parts someone else made, black with gold for the visitor's own. */
export const MASK = {
  theirs: { base: '#0a1f47', copper: '#1c4079', ink: '#b8c9ec', edge: '#071633' },
  yours: { base: '#17181c', copper: '#4d3f1c', ink: '#ffd672', edge: '#0d0e11' },
} as const;
export type MaskId = keyof typeof MASK;

interface PcbProps {
  /** Width and depth. */
  size: Vec2;
  position?: Vec3;
  mask?: MaskId;
  thickness?: number;
  px?: number;
  /** Prints on top of the base board. `at` turns board units, from its centre, into pixels. */
  draw?: (g: G, at: (x: number, z: number) => Vec2, px: number) => void;
  deps?: unknown[];
  seed?: number;
  children?: ReactNode;
}

/** Circuit board standing on y = 0. Children are placed on its top face. */
export function Pcb({ size: [w, d], position = [0, 0, 0], mask = 'theirs', thickness = 0.1, px = 150, draw, deps = [], seed = 5, children }: PcbProps) {
  const ready = useFontReady();
  const look = MASK[mask];
  const map = useSurface(Math.round(w * px), Math.round(d * px), (g, cw, ch) => {
    const random = seeded(seed);
    g.fillStyle = look.base;
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = look.copper;
    g.lineWidth = Math.max(1.5, px * 0.014);
    g.lineJoin = 'round';
    // Routed bundles with 45 degree corners.
    const bundles = Math.max(3, Math.round(w * d * 0.35));
    for (let b = 0; b < bundles; b++) {
      const x = random() * cw;
      const y = random() * ch;
      const run = (0.6 + random() * 1.6) * px;
      const jog = (random() > 0.5 ? 1 : -1) * (0.2 + random() * 0.4) * px;
      const lines = 3 + Math.floor(random() * 5);
      for (let i = 0; i < lines; i++) {
        const o = i * px * 0.045;
        g.beginPath();
        g.moveTo(x, y + o);
        g.lineTo(x + run, y + o);
        g.lineTo(x + run + Math.abs(jog), y + o + jog);
        g.lineTo(x + run * 1.8 + Math.abs(jog), y + o + jog);
        g.stroke();
      }
    }
    for (let i = 0; i < w * d * 5; i++) {
      const x = random() * cw;
      const y = random() * ch;
      g.fillStyle = '#b08d4c';
      g.beginPath(); g.arc(x, y, px * 0.02, 0, 7); g.fill();
      g.fillStyle = look.edge;
      g.beginPath(); g.arc(x, y, px * 0.009, 0, 7); g.fill();
    }
    draw?.(g, (x, z) => [(x + w / 2) * px, (z + d / 2) * px], px);
  }, [ready, mask, w, d, px, seed, ...deps]);
  const holes: Vec2[] = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [x! * (w / 2 - 0.16), z! * (d / 2 - 0.16)]);
  return (
    <group position={position}>
      <Box size={[w, thickness, d]} radius={0.03}><meshStandardMaterial color={look.edge} roughness={0.6} /></Box>
      <mesh position-y={thickness + 0.002} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[w - 0.04, d - 0.04]} />
        <meshPhysicalMaterial map={map} roughness={0.42} metalness={0.12} clearcoat={0.35} clearcoatRoughness={0.4} />
      </mesh>
      {holes.map(([x, z]) => (
        <mesh key={`${x},${z}`} position={[x, thickness + 0.005, z]} rotation-x={-Math.PI / 2} receiveShadow>
          <ringGeometry args={[0.045, 0.09, 28]} />
          <Metal color="#c9a45c" roughness={0.4} />
        </mesh>
      ))}
      <group position-y={thickness}>{children}</group>
    </group>
  );
}

/** Outline and name printed on a board, around the place where something goes. */
export function printArea(g: G, at: (x: number, z: number) => Vec2, px: number, area: { x: number; z: number; w: number; d: number }, color: string) {
  const [x, y] = at(area.x - area.w / 2, area.z - area.d / 2);
  g.strokeStyle = color;
  g.lineWidth = px * 0.018;
  g.strokeRect(x, y, area.w * px, area.d * px);
}

export type ChipState = 'idle' | 'live' | 'yours' | 'ask' | 'off' | 'bad';
const CHIP_LIGHT: Record<ChipState, string | null> = { idle: null, live: SIGNAL.live, yours: SIGNAL.yours, ask: '#ffa31a', off: null, bad: SIGNAL.bad };

interface ChipProps {
  /** Width and depth of the package, without legs. */
  size: Vec2;
  position?: Vec3;
  height?: number;
  label: string;
  note?: string;
  state?: ChipState;
  legs?: boolean;
}

/** Surface-mounted chip with its name etched on top. A lit frame shows that it is working. */
export function Chip({ size: [w, d], position = [0, 0, 0], height = 0.16, label, note, state = 'idle', legs = true }: ChipProps) {
  const { turned } = useSceneInfo();
  const ready = useFontReady();
  const light = CHIP_LIGHT[state];
  // The etching reads left to right for the viewer, so it follows the turn of the scene.
  const [tw, td] = turned ? [d, w] : [w, d];
  const px = 230;
  const map = useSurface(Math.round(tw * px), Math.round(td * px), (g, cw, ch) => {
    g.fillStyle = '#171b23';
    g.fillRect(0, 0, cw, ch);
    const random = seeded(11);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgb(255 255 255 / ${random() * 0.035})`;
      g.fillRect(random() * cw, random() * ch, 3, 3);
    }
    const unit = Math.min(cw * 0.2, ch * (note ? 0.27 : 0.34));
    const ink = state === 'off' ? '#7d879a' : '#eef3ff';
    print(g, label, cw / 2, ch * (note ? 0.4 : 0.52), { size: unit, color: ink, align: 'center', weight: 680, max: cw * 0.84 });
    if (note) print(g, note, cw / 2, ch * 0.71, { size: unit * 0.58, color: state === 'off' ? '#6c7587' : '#b3c0db', align: 'center', weight: 520, max: cw * 0.84 });
    g.fillStyle = '#59637a';
    g.beginPath(); g.arc(px * 0.09, ch - px * 0.09, px * 0.032, 0, 7); g.fill();
    if (light) {
      g.strokeStyle = light;
      g.lineWidth = px * 0.05;
      g.strokeRect(px * 0.025, px * 0.025, cw - px * 0.05, ch - px * 0.05);
    }
  }, [ready, label, note, state, tw, td]);
  const pins = useMemo<Place[]>(() => {
    if (!legs) return [];
    const list: Place[] = [];
    const nx = Math.floor(w / 0.13);
    const nz = Math.floor(d / 0.13);
    for (let i = 0; i < nx; i++) for (const s of [-1, 1]) list.push({ p: [(i - (nx - 1) / 2) * 0.13, 0, s * (d / 2 + 0.04)], turn: Math.PI / 2 });
    for (let i = 0; i < nz; i++) for (const s of [-1, 1]) list.push({ p: [s * (w / 2 + 0.04), 0, (i - (nz - 1) / 2) * 0.13] });
    return list;
  }, [w, d, legs]);
  const pin = useMemo(() => new THREE.BoxGeometry(0.15, 0.04, 0.065).translate(0, 0.02, 0), []);
  return (
    <group position={position}>
      <Box size={[w, height, d]} position={[0, 0.025, 0]} radius={0.025}><Resin /></Box>
      <mesh position-y={height + 0.028} rotation-x={-Math.PI / 2} rotation-z={turned ? Math.PI / 2 : 0} receiveShadow>
        <planeGeometry args={[tw - 0.03, td - 0.03]} />
        <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={light ? 0.7 : 0.28} roughness={0.6} />
      </mesh>
      {pins.length > 0 && <Parts at={pins} geometry={pin}><Metal color="#cfd4da" roughness={0.35} /></Parts>}
    </group>
  );
}

/** Row of ceramic capacitors, for the edges of a board. */
export function Capacitors({ from, count, step = 0.2, along = 'x' }: { from: Vec3; count: number; step?: number; along?: 'x' | 'z' }) {
  const places = useMemo<Place[]>(() => Array.from({ length: count }, (_, i) => ({
    p: along === 'x' ? [from[0] + i * step, from[1], from[2]] : [from[0], from[1], from[2] + i * step],
    turn: along === 'x' ? Math.PI / 2 : 0,
  })), [from[0], from[1], from[2], count, step, along]); // eslint-disable-line react-hooks/exhaustive-deps
  const body = useMemo(() => new THREE.BoxGeometry(0.13, 0.08, 0.1).translate(0, 0.04, 0), []);
  const ends = useMemo(() => new THREE.BoxGeometry(0.2, 0.072, 0.092).translate(0, 0.038, 0), []);
  return (
    <>
      <Parts at={places} geometry={ends}><Metal color="#d9dde2" roughness={0.3} /></Parts>
      <Parts at={places} geometry={body}><meshStandardMaterial color="#9a7c5c" roughness={0.55} /></Parts>
    </>
  );
}

/** Copper track in straight segments. Lit tracks carry a signal. */
export function Track({ points, color, width = 0.07, y = 0.012 }: { points: Vec2[]; color: string | null; width?: number; y?: number }) {
  return (
    <>
      {points.slice(1).map(([x, z], i) => {
        const [px, pz] = points[i]!;
        const length = Math.hypot(x - px, z - pz) + width * 0.6;
        return (
          <mesh key={i} position={[(x + px) / 2, y, (z + pz) / 2]} rotation-y={-Math.atan2(z - pz, x - px)} receiveShadow>
            <boxGeometry args={[length, 0.02, width]} />
            {color ? <meshBasicMaterial color={color} toneMapped={false} /> : <Metal color="#6b5a34" roughness={0.5} />}
          </mesh>
        );
      })}
    </>
  );
}

/* ---------- Cables ---------- */

interface CableProps {
  points: Vec3[];
  color?: string;
  /** Sends a packet along the cable each time it changes. 0 stays quiet. */
  run?: number;
  /** Travels from the last point to the first. */
  back?: boolean;
  signal?: string;
  delay?: number;
  thickness?: number;
}

/** Cable with a lit packet that crosses it once per run. */
export function Cable({ points, color = '#1d2430', run = 0, back = false, signal = SIGNAL.live, delay = 0, thickness = 0.05 }: CableProps) {
  const key = points.join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.35), [key]);
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 72, thickness, 12), [curve, thickness]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const beads = useRef<(THREE.Mesh | null)[]>([]);
  const state = useRef({ run: 0, t: 1 });
  useSettle((dt, jump) => {
    const s = state.current;
    if (s.run !== run) Object.assign(s, { run, t: run && !jump ? -delay : 1.2 });
    s.t = Math.min(1.2, s.t + dt * 0.95);
    beads.current.forEach((bead, i) => {
      if (!bead) return;
      const k = s.t - i * 0.045;
      bead.visible = k > 0 && k < 1;
      if (!bead.visible) return;
      const eased = k * k * (3 - 2 * k);
      curve.getPointAt(back ? 1 - eased : eased, bead.position);
    });
    return s.t < 1.2;
  }, [run, curve]);
  return (
    <>
      <mesh geometry={geometry} castShadow><meshStandardMaterial color={color} roughness={0.55} /></mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(node) => { beads.current[i] = node; }} visible={false}>
          <sphereGeometry args={[thickness * (2.5 - i * 0.45), 20, 14]} />
          <meshBasicMaterial color={signal} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

/* ---------- Computers ---------- */

type DrawScreen = Pick<ScreenProps, 'draw' | 'deps'>;

function drawKeyboard(g: G, w: number, h: number) {
  g.fillStyle = '#12161d';
  g.fillRect(0, 0, w, h);
  const rows = [14, 14, 13, 12, 9];
  const gap = 7;
  const rh = (h - gap) / rows.length;
  rows.forEach((count, r) => {
    const widths = Array.from({ length: count }, (_, i) => (r === 4 ? (i === 4 ? 5.2 : 1.1) : r > 0 && (i === 0 || i === count - 1) ? 1 + r * 0.35 : 1));
    const unit = (w - gap * (count + 1)) / widths.reduce((a, b) => a + b, 0);
    let x = gap;
    widths.forEach((k) => {
      fillRound(g, x, gap + r * rh, k * unit, rh - gap, 6, '#2b323e');
      fillRound(g, x + k * unit * 0.3, gap + r * rh + rh * 0.36, Math.min(12, k * unit * 0.2), 4, 1, '#98a4ba');
      x += k * unit + gap;
    });
  });
}

/** Laptop, 3.4 wide, open towards the viewer. */
export function Laptop({ position = [0, 0, 0], turn = 0, screen }: { position?: Vec3; turn?: number; screen: DrawScreen }) {
  const keys = useSurface(1000, 380, drawKeyboard, []);
  return (
    <group position={position} rotation-y={turn}>
      <Box size={[3.4, 0.13, 2.3]} position={[0, 0.03, 0]} radius={0.06}><Metal color="#9aa3b1" roughness={0.42} /></Box>
      <mesh position={[0, 0.163, -0.32]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[2.95, 1.12]} /><meshStandardMaterial map={keys} roughness={0.55} /></mesh>
      <mesh position={[0, 0.163, 0.72]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[1.25, 0.62]} /><Metal color="#7f8896" roughness={0.3} /></mesh>
      <mesh position={[0, 0.14, -1.13]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.055, 0.055, 2.7, 20]} /><Metal color="#333b48" /></mesh>
      <group position={[0, 0.15, -1.13]} rotation-x={-0.24}>
        <Box size={[3.4, 2.28, 0.075]} radius={0.035}><Metal color="#8f98a7" roughness={0.42} /></Box>
        <mesh position={[0, 1.14, 0.039]}><planeGeometry args={[3.32, 2.2]} /><meshStandardMaterial color="#07090d" roughness={0.3} /></mesh>
        <Screen size={[3.16, 2.0]} position={[0, 1.15, 0.042]} {...screen} />
      </group>
    </group>
  );
}

/** Desktop monitor on its stand. `size` is the visible screen. */
export function Monitor({ size: [w, h], position = [0, 0, 0], turn = 0, lift = 0.75, screen }: { size: Vec2; position?: Vec3; turn?: number; lift?: number; screen: DrawScreen }) {
  return (
    <group position={position} rotation-y={turn}>
      <Box size={[w * 0.36, 0.06, 0.95]} position={[0, 0, -0.05]} radius={0.03}><Metal color="#7d8694" roughness={0.38} /></Box>
      <Box size={[0.42, lift + h * 0.5, 0.09]} position={[0, 0.04, -0.3]} radius={0.03}><Metal color="#8d96a4" roughness={0.38} /></Box>
      <group position={[0, lift, 0]}>
        <Box size={[w * 0.6, h * 0.55, 0.14]} position={[0, h * 0.2, -0.14]} radius={0.06}><Anodized /></Box>
        <Box size={[w + 0.14, h + 0.2, 0.1]} position={[0, -0.12, 0]} radius={0.04}><Anodized color="#1a1f28" /></Box>
        <Screen size={[w, h]} position={[0, h / 2, 0.053]} {...screen} />
        <Led position={[w / 2 - 0.05, -0.06, 0.052]} color={SIGNAL.live} size={0.016} />
      </group>
    </group>
  );
}

/** Phone standing on a small dock. */
export function Phone({ size: [w, h], position = [0, 0, 0], turn = 0, screen }: { size: Vec2; position?: Vec3; turn?: number; screen: DrawScreen }) {
  return (
    <group position={position} rotation-y={turn}>
      <Box size={[w * 0.9, 0.16, 0.8]} radius={0.06}><Anodized color="#343c4a" /></Box>
      <group position={[0, 0.1, 0]} rotation-x={-0.16}>
        <Box size={[w + 0.12, h + 0.12, 0.12]} radius={0.055}><Metal color="#6f7887" roughness={0.32} /></Box>
        <mesh position={[0, h / 2 + 0.06, 0.0605]}><planeGeometry args={[w + 0.05, h + 0.05]} /><meshStandardMaterial color="#05070a" roughness={0.25} /></mesh>
        <Screen size={[w, h]} position={[0, h / 2 + 0.06, 0.063]} px={460} {...screen} />
      </group>
    </group>
  );
}

/* ---------- Servers ---------- */

export const UNIT = 0.52;

interface RackUnitProps {
  /** Height in rack units. */
  units?: number;
  width?: number;
  depth?: number;
  position?: Vec3;
  label?: string;
  note?: string;
  color?: string;
  ink?: string;
  /** Stripe on the left edge that names the kind of part. */
  accent?: string;
  /** Drive caddies instead of a vent. */
  drives?: number;
  active?: boolean;
  /** Drives that are being read. */
  reading?: number[];
}

/** Rack server: steel body, handles, vent or drive bays, and its name on the front. */
export function RackUnit({ units = 1, width = 3.6, depth = 1.9, position = [0, 0, 0], label, note, color = '#20262f', ink = '#eef3ff', accent, drives = 0, active = false, reading = [] }: RackUnitProps) {
  const ready = useFontReady();
  const h = units * UNIT - 0.035;
  const px = 330;
  const face = useSurface(Math.round(width * px), Math.round(h * px), (g, w, ch) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, ch);
    const left = 0.3 * px;
    const bare = !drives;
    if (bare) {
      // Hexagonal vent on the free side of the name.
      const start = label ? w * 0.6 : left;
      for (let r = 0, y = 0.08 * px; y < ch - 0.06 * px; r++, y += 0.052 * px) {
        for (let x = start + (r % 2) * 0.03 * px; x < w - 0.34 * px; x += 0.06 * px) {
          g.fillStyle = 'rgb(0 0 0 / 0.62)';
          g.beginPath(); g.arc(x, y, 0.021 * px, 0, 7); g.fill();
        }
      }
    }
    if (accent) { g.fillStyle = accent; g.fillRect(0.2 * px, 0.06 * px, 0.045 * px, ch - 0.12 * px); }
    if (label) {
      const size = Math.min(0.2 * px, ch * 0.5);
      const room = w * (drives ? 0.2 : 0.56) - left;
      print(g, label, left + 0.04 * px, ch * (note ? 0.38 : 0.52), { size, color: ink, weight: 650, max: room });
      if (note) print(g, note, left + 0.04 * px, ch * 0.72, { size: size * 0.6, color: ink, weight: 480, max: room });
    }
  }, [ready, label, note, color, ink, accent, drives, width, h]);
  const bays = useMemo(() => Array.from({ length: drives }, (_, i) => -width / 2 + width * 0.27 + (i + 0.5) * ((width * 0.67) / drives)), [drives, width]);
  const bw = (width * 0.67) / Math.max(1, drives) - 0.05;
  return (
    <group position={position}>
      <Box size={[width, h, depth]} radius={0.02}><Metal color="#6d7684" roughness={0.45} /></Box>
      <Box size={[width + 0.34, h, 0.05]} position={[0, 0, depth / 2]} radius={0.015}><Anodized color={color} /></Box>
      <mesh position={[0, h / 2, depth / 2 + 0.027]} receiveShadow>
        <planeGeometry args={[width, h - 0.02]} />
        <meshStandardMaterial map={face} emissiveMap={face} emissive="#ffffff" emissiveIntensity={0.22} roughness={0.55} metalness={0.25} />
      </mesh>
      {bays.map((x, i) => (
        <group key={x} position={[x, 0.06, depth / 2 + 0.03]}>
          <Box size={[bw, h - 0.12, 0.05]} radius={0.015}><Anodized color="#39424f" /></Box>
          <Box size={[bw * 0.62, (h - 0.12) * 0.5, 0.03]} position={[0, (h - 0.12) * 0.3, 0.02]} radius={0.01}><Resin color="#12161d" /></Box>
          <Led position={[0, 0.055, 0.03]} size={0.022} color={reading.includes(i) ? SIGNAL.yours : SIGNAL.live} on={active || reading.includes(i)} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (width / 2 + 0.085), h / 2, depth / 2 + 0.05]}>
          <mesh castShadow><capsuleGeometry args={[0.028, h * 0.42, 6, 12]} /><Metal color="#b9c0ca" roughness={0.28} /></mesh>
        </group>
      ))}
      <Led position={[width / 2 - 0.12, h / 2 + 0.06, depth / 2 + 0.03]} color={SIGNAL.live} on={active} size={0.026} />
      <Led position={[width / 2 - 0.12, h / 2 - 0.06, depth / 2 + 0.03]} color="#6ef08c" size={0.026} />
    </group>
  );
}

/** Open frame of four posts for units stacked from y = 0. */
export function RackFrame({ units, width = 3.6, depth = 1.9 }: { units: number; width?: number; depth?: number }) {
  const h = units * UNIT + 0.1;
  const holes = useSurface(32, Math.round(units * 96), (g, w, ch) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, ch);
    g.fillStyle = '#0c0f14';
    for (let y = 16; y < ch; y += 32) g.fillRect(9, y - 6, 14, 12);
  }, [units]);
  return (
    <>
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => (
        <group key={`${x}${z}`} position={[x * (width / 2 + 0.26), 0, z * (depth / 2) + (z > 0 ? 0 : 0.05)]}>
          <Box size={[0.16, h, 0.12]} radius={0.015}><Anodized color="#2c3440" /></Box>
          {z > 0 && <mesh position={[0, h / 2, 0.062]}><planeGeometry args={[0.13, h - 0.06]} /><Metal map={holes} color="#79828f" roughness={0.5} /></mesh>}
        </group>
      )))}
      <Box size={[width + 0.7, 0.07, depth + 0.2]} position={[0, -0.07, 0]} radius={0.02}><Anodized color="#2c3440" /></Box>
    </>
  );
}

/* ---------- Glass ---------- */

/** Sheet of glass with printing on it, for exploded views. */
export function GlassSheet({ size: [w, h], draw, deps, flat = false, tint = '#9cc4ff', opacity = 0.16, px = 260 }: ScreenProps & { tint?: string; opacity?: number }) {
  const ready = useFontReady();
  const map = useSurface(Math.round(w * px), Math.round(h * px), draw, [ready, ...deps]);
  useSettle(() => false, [map, opacity]);
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, 0.045, 3, 0.02), [w, h]);
  return (
    <group rotation-x={flat ? -Math.PI / 2 : 0}>
      <mesh geometry={geometry} renderOrder={3}>
        <meshPhysicalMaterial color={tint} transparent opacity={opacity} roughness={0.08} metalness={0} clearcoat={1} depthWrite={false} />
      </mesh>
      <mesh position-z={0.026} renderOrder={4}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}
