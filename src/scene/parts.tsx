import { type ThreeElements } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { HOLE_HALF, pieceGeometry, shapePiece } from './pieceGeometry';
import { useSettle } from './motion';
import { useSceneInfo } from './Stage';

type Vec3 = [number, number, number];

export const Plastic = ({ color, roughness = 0.55, ...rest }: ThreeElements['meshStandardMaterial']) => (
  <meshStandardMaterial color={color} roughness={roughness} metalness={0} {...rest} />
);

interface BlockProps extends Omit<ThreeElements['mesh'], 'args'> {
  size: Vec3;
  color: string;
  radius?: number;
  roughness?: number;
  children?: ReactNode;
}

/** Rounded box standing on y = 0, so stacking parts is plain addition. */
export function Block({ size, color, radius = 0.08, roughness, children, position = [0, 0, 0], ...rest }: BlockProps) {
  const { colors } = useSceneInfo();
  // Supports are matte so they stay saturated and the shiny pieces stand out.
  const matte = color === colors.base || color === colors.deep;
  const [w, h, d] = size;
  const geometry = useMemo(
    () => new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)).translate(0, h / 2, 0),
    [w, h, d, radius],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} castShadow receiveShadow position={position} {...rest}>
      {matte ? <meshLambertMaterial color={color} /> : <Plastic color={color} roughness={roughness} />}
      {children}
    </mesh>
  );
}

interface HoledBlockProps extends Omit<ThreeElements['group'], 'ref'> {
  size: Vec3;
  color: string;
  /** Centers of the square holes, [x, z]. */
  holes: [number, number][];
  holeHalf: number;
  /** Colour at the bottom of each hole; null leaves the holes open. */
  pit?: string | null;
}

/** Block with square holes on top: the only entrance to the processor. */
export function HoledBlock({ size, color, holes, holeHalf, pit = '#04122e', ...rest }: HoledBlockProps) {
  const [w, h, d] = size;
  const key = holes.join('|');
  const geometry = useMemo(() => {
    const bevel = 0.05;
    const shape = roundedRect(w - bevel * 2, d - bevel * 2, 0.12);
    for (const [x, z] of holes) {
      const half = holeHalf + bevel;
      const hole = new THREE.Path();
      hole.moveTo(x - half, -z - half);
      hole.lineTo(x - half, -z + half);
      hole.lineTo(x + half, -z + half);
      hole.lineTo(x + half, -z - half);
      hole.closePath();
      shape.holes.push(hole);
    }
    return new THREE.ExtrudeGeometry(shape, { depth: h - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 })
      .rotateX(-Math.PI / 2)
      .translate(0, bevel, 0);
    // `key` stands for `holes`, which is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, d, holeHalf, key]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group {...rest}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <Plastic color={color} />
      </mesh>
      {pit && holes.map(([x, z]) => (
        <mesh key={`${x},${z}`} position={[x, 0.06, z]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[holeHalf * 2.2, holeHalf * 2.2]} />
          <meshBasicMaterial color={pit} />
        </mesh>
      ))}
    </group>
  );
}

function roundedRect(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

interface ArchProps extends Omit<ThreeElements['mesh'], 'args'> {
  /** [along the lane, height, across the lane] */
  size: Vec3;
  opening: number;
  color: string;
}

/** Station that straddles a lane. The opening faces the direction of travel (x). */
export function Arch({ size, opening, color, children, ...rest }: ArchProps) {
  const [length, h, d] = size;
  const geometry = useMemo(() => {
    const bevel = 0.05;
    const w = d - bevel * 2;
    const top = h - bevel;
    const half = opening / 2 + bevel;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(-w / 2, top);
    shape.lineTo(w / 2, top);
    shape.lineTo(w / 2, 0);
    shape.lineTo(half, 0);
    shape.lineTo(half, opening + bevel);
    shape.lineTo(-half, opening + bevel);
    shape.lineTo(-half, 0);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: length - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 })
      .translate(0, 0, -(length - bevel * 2) / 2)
      .rotateY(Math.PI / 2);
  }, [length, h, d, opening]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...rest}>
      <Plastic color={color} />
      {children}
    </mesh>
  );
}

interface PieceProps extends Omit<ThreeElements['group'], 'ref' | 'scale'> {
  radius: number;
  /** 0 = your code, 1 = machine code. */
  form?: number;
}

/** The recurring piece. Springs between sphere and cube when `form` changes. */
export function Piece({ radius, form = 0, ...rest }: PieceProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const value = useRef(form);
  useSettle((dt, jump) => {
    const gap = form - value.current;
    value.current = jump || Math.abs(gap) < 0.002 ? form : value.current + gap * (1 - Math.exp(-9 * dt));
    if (mesh.current) shapePiece(mesh.current, value.current);
    return value.current !== form;
  }, [form]);
  return (
    <group {...rest}>
      <mesh ref={mesh} geometry={pieceGeometry()} scale={radius} castShadow receiveShadow>
        <Plastic color="#ffc21a" roughness={0.3} />
      </mesh>
    </group>
  );
}

export const holeFor = (radius: number) => HOLE_HALF * radius;

interface EngravingProps {
  text: string;
  position: Vec3;
  /** Letter height in scene units. */
  size: number;
  color?: string;
  /** Face the text lies on. */
  face?: 'top' | 'front';
  /** Shrinks the text to this width. */
  maxWidth?: number;
  opacity?: number;
  /** Set when the text already sits in a group that follows the viewer. */
  fixed?: boolean;
}

/** Flat text on a face, drawn with the page font so no extra font file is loaded. */
export function Engraving({ text, position, size, color = '#ffffff', face = 'top', maxWidth, opacity = 1, fixed = false }: EngravingProps) {
  const { turned } = useSceneInfo();
  const texture = useTextTexture(text);
  const invalidateOn = texture?.map;
  useSettle(() => false, [invalidateOn]);
  if (!texture) return null;
  const natural = size * texture.aspect;
  const fit = maxWidth && natural > maxWidth ? maxWidth / natural : 1;
  const height = size * fit * 1.4;
  // Compensates the foreshortening of each face so letters keep their proportions.
  const stretch = face === 'top' ? 1.4 : 1.12;
  const spin = turned && !fixed ? Math.PI / 2 : 0;
  return (
    <group position={position} rotation-y={spin}>
      <mesh rotation-x={face === 'top' ? -Math.PI / 2 : 0} scale-y={stretch} renderOrder={2}>
        <planeGeometry args={[height * (texture.aspect / 1.4), height]} />
        <meshBasicMaterial map={texture.map} color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
}

const FONT = '720 semi-expanded 120px "Mona Sans Variable", sans-serif';

function useTextTexture(text: string) {
  const [texture, setTexture] = useState<{ map: THREE.CanvasTexture; aspect: number } | null>(null);
  useEffect(() => {
    let alive = true;
    let map: THREE.CanvasTexture | undefined;
    document.fonts.load(FONT, text).catch(() => []).then(() => {
      if (!alive) return;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      context.font = FONT;
      canvas.width = Math.ceil(context.measureText(text).width) + 24;
      canvas.height = 168;
      context.font = FONT;
      context.fillStyle = '#ffffff';
      context.textBaseline = 'middle';
      context.fillText(text, 12, 88);
      map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      setTexture({ map, aspect: canvas.width / 120 });
    });
    return () => {
      alive = false;
      map?.dispose();
    };
  }, [text]);
  return texture;
}
