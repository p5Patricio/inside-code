import { useMemo } from 'react';
import * as THREE from 'three';
import { DIE_BLOCKS } from '@/domain/processor';
import { useT } from '@/i18n/react';
import { Box, Metal, Resin } from '@/scene/hardware';
import { Glide } from '@/scene/motion';
import { seeded, useFontReady, useSurface } from '@/scene/surfaces';
import { CPU } from './Motherboard';

const DIE: [number, number] = [2.35, 1.95];
const TINTS = ['#2f5f8f', '#5a4f93', '#2b7a78', '#7a5a7e', '#35548c', '#3d6c86'];

function label(g: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, height: number, color: string, big = 50) {
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = big;
  const words = text.split(' ');
  let lines: string[] = [];
  const wrap = () => {
    g.font = `700 ${size}px "Mona Sans Variable", sans-serif`;
    lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (g.measureText(next).width > width * 0.86 && line) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line);
    return lines.some((l) => g.measureText(l).width > width * 0.9) || lines.length * size * 1.1 > height * 0.85;
  };
  while (wrap() && size > 20) size -= 2;
  lines.forEach((l, i) => g.fillText(l, x + width / 2, y + height / 2 + (i - (lines.length - 1) / 2) * size * 1.12));
}

/** Silicon: every block has the texture of its kind, cache arrays regular and logic irregular. */
function drawDie(names: string[], active: string | undefined) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    const random = seeded(7);
    g.fillStyle = '#141d33';
    g.fillRect(0, 0, w, h);
    DIE_BLOCKS.forEach((block, i) => {
      const [x, y, bw, bh] = [block.area[0] * w, block.area[1] * h, block.area[2] * w, block.area[3] * h];
      const on = block.id === active;
      g.save();
      g.beginPath(); g.rect(x, y, bw, bh); g.clip();
      g.fillStyle = on ? '#0e93ab' : TINTS[i]!;
      g.fillRect(x, y, bw, bh);
      const cache = block.id.startsWith('l');
      for (let cy = y; cy < y + bh; cy += cache ? 14 : 9) {
        for (let cx = x; cx < x + bw; cx += cache ? 26 : 9 + random() * 16) {
          g.fillStyle = random() > 0.5 ? 'rgb(255 255 255 / 0.10)' : 'rgb(0 0 0 / 0.20)';
          g.fillRect(cx, cy, cache ? 22 : 5 + random() * 9, cache ? 9 : 5);
        }
      }
      // Quiet band under the name so it stays readable.
      g.fillStyle = on ? 'rgb(2 40 52 / 0.62)' : 'rgb(6 12 28 / 0.6)';
      g.fillRect(x, y + bh * 0.2, bw, bh * 0.6);
      g.restore();
      g.strokeStyle = on ? '#8ff3ff' : 'rgb(255 255 255 / 0.28)';
      g.lineWidth = on ? 8 : 3;
      g.strokeRect(x, y, bw, bh);
      label(g, names[i]!, x, y + bh * 0.1, bw, bh * 0.8, on ? '#ffffff' : '#dbe5fb');
    });
  };
}

function drawLid(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  const random = seeded(19);
  for (let y = 0; y < h; y += 2) {
    g.fillStyle = `rgb(70 78 92 / ${random() * 0.12})`;
    g.fillRect(0, y, w, 1 + random() * 2);
  }
  g.fillStyle = '#2f3743';
  g.textAlign = 'center';
  g.font = '750 92px "Mona Sans Variable", sans-serif';
  g.fillText('INSIDE CODE', w / 2, h * 0.44);
  g.font = '600 54px "Mona Sans Variable", sans-serif';
  g.fillText('x86-64', w / 2, h * 0.56);
  g.beginPath(); g.moveTo(40, h - 40); g.lineTo(100, h - 40); g.lineTo(40, h - 100); g.fill();
}

function brushed(g: CanvasRenderingContext2D, w: number, h: number) {
  const random = seeded(3);
  for (let y = 0; y < h; y++) {
    const v = 150 + random() * 105;
    g.fillStyle = `rgb(${v} ${v} ${v})`;
    g.fillRect(0, y, w, 1);
  }
}

export function Cpu({ open, block }: { open: boolean; block?: string }) {
  const t = useT();
  const ready = useFontReady();
  const names = DIE_BLOCKS.map((b) => t(b.name));
  const die = useSurface(1180, 980, drawDie(names, block), [ready, block, names.join()]);
  const lid = useSurface(1024, 1024, drawLid, [ready]);
  const grain = useSurface(256, 512, brushed, [], false);
  const pads = useMemo(() => {
    const list: [number, number][] = [];
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) list.push([(i - 5.5) * 0.17, s * 1.24]);
    return list;
  }, []);
  const cell = useMemo(() => new THREE.BoxGeometry(0.1, 0.05, 0.06).translate(0, 0.025, 0), []);

  return (
    <group position={[CPU[0], 0.13, CPU[1]]}>
      {/* Socket and its steel frame */}
      <Box size={[3.6, 0.14, 3.6]} radius={0.05}><Resin color="#0d1015" roughness={0.55} /></Box>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[3.5, 0.09, 0.2]} position={[0, 0.14, s * 1.62]} radius={0.03}><Metal color="#aab1bc" roughness={0.3} roughnessMap={grain} /></Box>
          <Box size={[0.2, 0.09, 3.1]} position={[s * 1.62, 0.14, 0]} radius={0.03}><Metal color="#aab1bc" roughness={0.3} roughnessMap={grain} /></Box>
        </group>
      ))}
      <mesh position={[1.84, 0.2, 0.1]} rotation-x={Math.PI / 2} castShadow><capsuleGeometry args={[0.035, 3.2, 6, 16]} /><Metal color="#c5cbd4" roughness={0.22} /></mesh>
      {/* Package substrate */}
      <Box size={[2.98, 0.1, 2.98]} position={[0, 0.14, 0]} radius={0.03}><meshPhysicalMaterial color="#0f3f4c" roughness={0.4} clearcoat={0.5} clearcoatRoughness={0.3} /></Box>
      {pads.map(([x, z]) => (
        <mesh key={`${x},${z}`} geometry={cell} position={[x, 0.24, z]} castShadow><meshStandardMaterial color="#b39a77" roughness={0.45} metalness={0.3} /></mesh>
      ))}
      {/* Die */}
      <Box size={[DIE[0], 0.07, DIE[1]]} position={[0, 0.24, 0]} radius={0.01}><Metal color="#39455f" roughness={0.25} /></Box>
      <mesh position={[0, 0.312, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={DIE} />
        <meshPhysicalMaterial map={die} emissiveMap={die} emissive="#ffffff" emissiveIntensity={0.32} roughness={0.3} metalness={0.35} iridescence={0.5} iridescenceIOR={1.6} />
      </mesh>
      {/* Heat spreader */}
      <Glide position={open ? [-0.25, 2.35, -1.35] : [0, 0.32, 0]} stiffness={46} damping={1}>
        <Box size={[2.78, 0.09, 2.78]} radius={0.04}><Metal color="#9aa3b0" roughness={0.4} roughnessMap={grain} /></Box>
        <Box size={[2.36, 0.24, 2.36]} position={[0, 0.02, 0]} radius={0.06}><Metal color="#9aa3b0" roughness={0.4} roughnessMap={grain} /></Box>
        <mesh position-y={0.262} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[2.24, 2.24]} />
          <Metal map={lid} color="#a3acb9" roughness={0.45} roughnessMap={grain} />
        </mesh>
      </Glide>
    </group>
  );
}
