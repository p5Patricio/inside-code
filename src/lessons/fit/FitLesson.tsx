import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { FIT_LABEL, USES, type FitLevel, type Use } from '@/domain/fit';
import { LANGUAGES } from '@/domain/languages';
import { fillRound, print, SIGNAL } from '@/scene/draw';
import { Anodized, Box, Metal, Resin } from '@/scene/hardware';
import { useSettle } from '@/scene/motion';
import { Stage } from '@/scene/Stage';
import { seeded, useFontReady, useSurface } from '@/scene/surfaces';
import { Choices } from '@/ui/controls';

const SEGMENTS = 12;
/** Segments lit by each level. */
const LIT: Record<FitLevel, number> = { 0: 0, 1: 4, 2: 8, 3: 12 };
const W = 9.4;
const H = 5.1;
const STEP = 1.08;
const FIRST = -2.55;
const BOTTOM = 1.02;
const SEG = 0.235;

export default localized(FitLesson);

function FitLesson() {
  const t = useT();
  const [useId, setUseId] = useState(USES[0]!.id);
  const use = USES.find((u) => u.id === useId)!;
  const named = (level: FitLevel) => LANGUAGES.filter((l) => use.levels[l.id] === level).map((l) => l.name).join(', ');

  return (
    <div className="lesson lesson--side lesson--reverse">
      <Stage
        world="blue"
        studio
        className="lesson__stage"
        label={`${t(c('Instrumento con un medidor por lenguaje', 'Instrument with one meter per language'))}. ${t(use.name)}. ${t(FIT_LABEL[3])}: ${named(3)}.`}
        bounds={{ center: [0, 2.6, 0], size: [9.8, 5.2, 1] }}
        view={[-0.2, 0.22, 1]}
      >
        <Panel use={use} />
      </Stage>
      <div className="lesson__panel">
        <Choices
          legend={t(c('Tipo de proyecto', 'Type of project'))}
          showLegend
          layout="stack"
          options={USES.map((u) => ({ value: u.id, label: t(u.name) }))}
          value={useId}
          onChange={setUseId}
        />
        <div className="result fit__result" aria-live="polite">
          <dl className="levels">
            {([3, 2, 1, 0] as const).filter((level) => named(level)).map((level) => (
              <div key={level}>
                <dt>{t(FIT_LABEL[level])}</dt>
                <dd>{named(level)}</dd>
              </div>
            ))}
          </dl>
          <p>{t(use.why)}{use.beyond ? ` ${t(use.beyond)}` : ''}</p>
        </div>
      </div>
    </div>
  );
}

/** Bench instrument: one LED meter per language and a display with the project. */
function Panel({ use }: { use: Use }) {
  const t = useT();
  const ready = useFontReady();
  const levels = ([1, 2, 3] as const).map((level) => t(FIT_LABEL[level]));
  const px = 170;
  const face = useSurface(W * px, H * px, (g, w, h) => {
    g.fillStyle = '#232a35';
    g.fillRect(0, 0, w, h);
    const random = seeded(23);
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = `rgb(255 255 255 / ${random() * 0.035})`;
      g.fillRect(0, y, w, 1);
    }
    const at = (x: number, y: number): [number, number] => [(x + W / 2) * px, (H - y) * px];
    // Scale engraved on the left, with a line across every meter.
    levels.forEach((name, i) => {
      const [x, y] = at(-W / 2 + 0.32, BOTTOM + LIT[(i + 1) as FitLevel] * SEG - 0.02);
      print(g, name, x, y + px * 0.13, { size: px * 0.15, color: '#c4d0e8', weight: 550, max: px * 1.32 });
      g.fillStyle = 'rgb(196 208 232 / 0.4)';
      g.fillRect(x, y, w - px * 0.64, 2.5);
    });
    LANGUAGES.forEach((language, i) => {
      const [x, y] = at(FIRST + i * STEP, 0.62);
      print(g, language.name, x, y, { size: px * 0.21, color: '#ffffff', align: 'center', weight: 650, max: px * 1.0 });
    });
  }, [ready, ...levels]);
  const name = t(use.name);
  const display = useSurface(1100, 110, (g, w, h) => {
    g.fillStyle = '#04101f';
    g.fillRect(0, 0, w, h);
    fillRound(g, 14, 14, w - 28, h - 28, 6, '#062036');
    print(g, name, 44, h / 2 + 2, { size: 50, color: SIGNAL.live, weight: 600, max: w - 88 });
  }, [ready, name]);
  const screw = useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 0.06, 28).rotateX(Math.PI / 2), []);

  return (
    <group rotation-x={-0.1}>
      <Box size={[W, H, 1.1]} position={[0, 0, -0.56]} radius={0.05}><Anodized color="#151a22" /></Box>
      <mesh position={[0, H / 2, 0.002]} receiveShadow>
        <planeGeometry args={[W - 0.08, H - 0.08]} />
        <meshStandardMaterial map={face} emissiveMap={face} emissive="#ffffff" emissiveIntensity={0.18} roughness={0.42} metalness={0.45} />
      </mesh>
      {[-1, 1].flatMap((x) => [0.22, H - 0.22].map((y) => (
        <group key={`${x}${y}`} position={[x * (W / 2 - 0.22), y, 0.03]}>
          <mesh geometry={screw} castShadow><Metal color="#aab2be" roughness={0.3} /></mesh>
          <mesh position-z={0.031} rotation-z={x + y}><planeGeometry args={[0.13, 0.022]} /><meshBasicMaterial color="#20262f" /></mesh>
        </group>
      )))}
      <mesh position={[0, H - 0.46, 0.03]}><planeGeometry args={[W - 1.1, (W - 1.1) * 0.066]} /><meshBasicMaterial map={display} toneMapped={false} /></mesh>
      {LANGUAGES.map((language, i) => (
        <group key={language.id} position={[FIRST + i * STEP, BOTTOM - 0.03, 0]}>
          <Box size={[0.66, SEGMENTS * SEG + 0.06, 0.07]} radius={0.03}><Resin color="#07090d" /></Box>
          <Meter level={use.levels[language.id]} />
        </group>
      ))}
    </group>
  );
}

/** Column of LEDs that climbs or falls to its level. */
function Meter({ level }: { level: FitLevel }) {
  const lit = useRef<(THREE.Mesh | null)[]>([]);
  const value = useRef(0);
  const goal = LIT[level];
  useSettle((dt, jump) => {
    const gap = goal - value.current;
    value.current = jump ? goal : value.current + Math.sign(gap) * Math.min(Math.abs(gap), dt * 22);
    lit.current.forEach((mesh, i) => { if (mesh) mesh.visible = i < Math.round(value.current); });
    return value.current !== goal;
  }, [goal]);
  return (
    <>
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <group key={i} position={[0, 0.03 + (i + 0.5) * SEG, 0.045]}>
          <mesh><boxGeometry args={[0.5, SEG * 0.68, 0.03]} /><meshStandardMaterial color="#242c38" roughness={0.35} /></mesh>
          <mesh ref={(node) => { lit.current[i] = node; }} visible={false} position-z={0.004}>
            <boxGeometry args={[0.5, SEG * 0.68, 0.032]} />
            <meshBasicMaterial color={level === 3 ? SIGNAL.live : level === 2 ? '#7fb0ff' : '#93a4c6'} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}
