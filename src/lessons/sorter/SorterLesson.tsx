import { useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Block, Engraving, HoledBlock, Plastic, holeFor } from '@/scene/parts';
import { pieceGeometry, shapePiece } from '@/scene/pieceGeometry';
import { useSettle } from '@/scene/motion';
import { MACHINE_CODE } from '@/scene/palette';
import { MachineButton, RunButton } from '@/ui/controls';
import { CPU_HEIGHT, PUSH_TIME, RADIUS, TRANSLATE_TIME, sorterPose, type SorterPhase } from './pose';

const CAPTIONS: Record<SorterPhase, string> = {
  resting: 'Esta esfera es una línea de código. Intenta meterla en el procesador.',
  pushing: 'No entra. El procesador no sabe leer Python, JavaScript ni Rust.',
  translating: 'Un traductor la convierte en código máquina…',
  inside: 'Encaja. Es la misma instrucción, escrita como la entiende un procesador Intel: guarda un 5.',
};

export default function SorterLesson() {
  const [phase, setPhase] = useState<SorterPhase>('resting');
  const [tried, setTried] = useState(false);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 60rem)');
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const push = () => {
    if (phase !== 'resting') return;
    setTried(true);
    setPhase('pushing');
  };
  const finish = (ended: SorterPhase) => setPhase(ended === 'translating' ? 'inside' : 'resting');
  const caption = phase === 'resting' && tried ? 'Rebotó. Hace falta alguien que la traduzca antes.' : CAPTIONS[phase];
  const translated = phase === 'inside';

  return (
    <div className="sorter">
      <Stage
        world="blue"
        className="sorter__stage"
        label={translated ? 'Un cubo cian encajado en el hueco cuadrado del procesador.' : 'Una esfera amarilla atorada sobre el hueco cuadrado de un procesador.'}
        bounds={{ center: [0, 1.35, 0], size: [4.3, 3.2, 4.3] }}
        view={[-0.5, 0.62, 1]}
        shift={narrow ? [0, 0.02] : [0.21, 0.06]}
      >
        <SorterScene phase={phase} onPush={push} onEnd={finish} />
      </Stage>
      <div className="sorter__panel">
        <p className={`token ${translated ? 'token--machine' : 'token--yours'}`}>
          {translated ? '10111000 00000101 00000000 00000000 00000000' : 'total = 2 + 3'}
        </p>
        <p className="sorter__caption" aria-live="polite">{caption}</p>
        <div className="actions">
          {translated ? (
            <RunButton onClick={() => { setPhase('resting'); setTried(false); }}>Sacar y repetir</RunButton>
          ) : (
            <>
              <RunButton onClick={push} disabled={phase !== 'resting'}>Empujar la esfera</RunButton>
              <MachineButton onClick={() => setPhase('translating')} disabled={phase !== 'resting'}>Traducirla</MachineButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const DURATION: Partial<Record<SorterPhase, number>> = { pushing: PUSH_TIME, translating: TRANSLATE_TIME };
const PIN_SLOTS = [-1.08, -0.54, 0, 0.54, 1.08];
const HALF = 1.7;

function SorterScene({ phase, onPush, onEnd }: { phase: SorterPhase; onPush: () => void; onEnd: (phase: SorterPhase) => void }) {
  const { colors } = useSceneInfo();
  const piece = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Group>(null);
  const glow = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const time = useRef(0);
  const current = useRef(phase);

  useSettle((dt, jump) => {
    if (current.current !== phase) {
      current.current = phase;
      time.current = 0;
    }
    const duration = DURATION[phase] ?? 0;
    time.current = jump ? duration : Math.min(duration, time.current + dt);
    const pose = sorterPose(phase, time.current);
    if (piece.current) {
      piece.current.position.y = pose.y;
      piece.current.scale.set(RADIUS * (1 + pose.squash * 0.5), RADIUS * (1 - pose.squash), RADIUS * (1 + pose.squash * 0.5));
      shapePiece(piece.current, pose.form);
    }
    if (ring.current) {
      ring.current.position.y = pose.ringY;
      ring.current.visible = pose.ringY < 6.3;
    }
    for (const material of glow.current) if (material) material.emissiveIntensity = pose.power * 0.9;
    if (duration > 0 && time.current >= duration) onEnd(phase);
    return time.current < duration;
  }, [phase]);

  return (
    <>
      <Block size={[4.1, 0.22, 4.1]} color={colors.base} radius={0.1} />
      <HoledBlock size={[HALF * 2, CPU_HEIGHT - 0.22, HALF * 2]} position={[0, 0.22, 0]} color={colors.body} holes={[[0, 0]]} holeHalf={holeFor(RADIUS)} />
      <Engraving text="Procesador" position={[0, 0.8, HALF + 0.005]} size={0.34} color={colors.deep} face="front" fixed />
      {[0, 1, 2, 3].map((side) => (
        <group key={side} rotation-y={(side * Math.PI) / 2}>
          {PIN_SLOTS.map((x, i) => (
            <mesh key={x} position={[x, 0.3, HALF + 0.14]} castShadow>
              <boxGeometry args={[0.24, 0.16, 0.36]} />
              <Plastic
                color={MACHINE_CODE}
                emissive={MACHINE_CODE}
                emissiveIntensity={0}
                ref={(material: THREE.MeshStandardMaterial | null) => { glow.current[side * PIN_SLOTS.length + i] = material; }}
              />
            </mesh>
          ))}
        </group>
      ))}
      <mesh
        ref={piece}
        geometry={pieceGeometry()}
        castShadow
        receiveShadow
        onClick={onPush}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
      >
        <Plastic roughness={0.28} />
      </mesh>
      <group ref={ring}>
        <HoledBlock size={[2.5, 0.62, 2.5]} color={colors.deep} holes={[[0, 0]]} holeHalf={0.9} pit={null} />
        <Engraving text="Traductor" position={[0, 0.3, 1.26]} size={0.3} face="front" fixed />
      </group>
    </>
  );
}
