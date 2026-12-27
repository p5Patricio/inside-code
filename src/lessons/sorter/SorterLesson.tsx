import { useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import { localized, useT } from '@/i18n/react';
import { c, type Copy } from '@/i18n/text';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Block, Engraving, HoledBlock, Plastic, holeFor } from '@/scene/parts';
import { pieceGeometry, shapePiece } from '@/scene/pieceGeometry';
import { useSettle } from '@/scene/motion';
import { MACHINE_CODE } from '@/scene/palette';
import { MachineButton, RunButton } from '@/ui/controls';
import { CPU_HEIGHT, PUSH_TIME, RADIUS, TRANSLATE_TIME, sorterPose, type SorterPhase } from './pose';

const CAPTIONS: Record<SorterPhase, Copy> = {
  resting: c('Esta esfera es una línea de código. Intenta meterla en el procesador.', 'This sphere is a line of code. Try to push it into the processor.'),
  pushing: c('No entra. El procesador no sabe leer Python, JavaScript ni Rust.', 'It does not fit. The processor cannot read Python, JavaScript or Rust.'),
  translating: c('Un traductor la convierte en código máquina…', 'A translator turns it into machine code…'),
  inside: c('Encaja. Es la misma instrucción, escrita como la entiende un procesador Intel: guarda un 5.', 'It fits. It is the same instruction, written the way an Intel processor understands it: store a 5.'),
};

const BOUNCED = c('Rebotó. Hace falta alguien que la traduzca antes.', 'It bounced. Someone has to translate it first.');

export default localized(SorterLesson);

function SorterLesson() {
  const t = useT();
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
  const caption = t(phase === 'resting' && tried ? BOUNCED : CAPTIONS[phase]);
  const translated = phase === 'inside';

  return (
    <div className="sorter">
      <Stage
        world="blue"
        className="sorter__stage"
        label={t(translated ? c('Un cubo cian encajado en el hueco cuadrado del procesador.', 'A cyan cube fitted into the square hole of the processor.') : c('Una esfera amarilla atorada sobre el hueco cuadrado de un procesador.', 'A yellow sphere stuck on top of the square hole of a processor.'))}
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
            <RunButton onClick={() => { setPhase('resting'); setTried(false); }}>{t(c('Sacar y repetir', 'Take it out and repeat'))}</RunButton>
          ) : (
            <>
              <RunButton onClick={push} disabled={phase !== 'resting'}>{t(c('Empujar la esfera', 'Push the sphere'))}</RunButton>
              <MachineButton onClick={() => setPhase('translating')} disabled={phase !== 'resting'}>{t(c('Traducirla', 'Translate it'))}</MachineButton>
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
  const t = useT();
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
      <Engraving text={t(c('Procesador', 'Processor'))} position={[0, 0.8, HALF + 0.005]} size={0.34} color={colors.deep} face="front" fixed />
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
        <Engraving text={t(c('Traductor', 'Translator'))} position={[0, 0.3, 1.26]} size={0.3} face="front" fixed />
      </group>
    </>
  );
}
