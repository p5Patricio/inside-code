import { useRef, useState } from 'react';
import type * as THREE from 'three';
import { MACHINE_CODE_BYTES, STEPS, type Step } from '@/domain/processor';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { useSettle } from '@/scene/motion';
import { MACHINE_CODE } from '@/scene/palette';
import { Stage, type Bounds } from '@/scene/Stage';
import { Button } from '@/ui/controls';
import { Cpu } from './Cpu';
import { BUS_Z, CPU, DIMM_X, Motherboard } from './Motherboard';

/** What the camera frames: the whole board, the path from memory, or the open chip. */
const SHOTS: Record<Step['shot'], Bounds> = {
  board: { center: [0, 0.6, -0.1], size: [9.3, 1.6, 6.5] },
  bus: { center: [0.5, 0.5, 0.2], size: [6.6, 1, 4] },
  die: { center: [CPU[0], 0.6, CPU[1] - 0.15], size: [3.3, 0.7, 2.9] },
};

export default localized(ProcessorLesson);

function ProcessorLesson() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const step = STEPS[index]!;
  const last = index === STEPS.length - 1;

  return (
    <div className="walkthrough">
      <Stage
        world="blue"
        studio
        className="walkthrough__stage"
        label={`${t(c('Placa base con procesador y memoria RAM', 'Motherboard with processor and RAM'))}. ${t(step.name)}: ${t(step.text)}`}
        bounds={SHOTS[step.shot]}
        view={[-0.3, 1.05, 1]}
      >
        <Scene index={index} />
      </Stage>
      <div className="walkthrough__panel">
        <h2 className="walkthrough__title">{t(c('Recorrido de una instrucción', 'The path of one instruction'))}</h2>
        <ol className="walkthrough__steps">
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => setIndex(i)}>
                <span className="walkthrough__number">{i + 1}</span>
                {t(s.name)}
              </button>
            </li>
          ))}
        </ol>
        <div className="walkthrough__detail" aria-live="polite">
          <p className="code code--output">{step.form}</p>
          <p>{t(step.text)}</p>
        </div>
        <div className="actions">
          <Button onClick={() => setIndex(last ? 0 : index + 1)} arrow={!last}>{last ? t(c('Volver al inicio', 'Back to the start')) : t(c('Siguiente paso', 'Next step'))}</Button>
        </div>
      </div>
      <p className="walkthrough__note">{t(c('Esquema simplificado de un núcleo x86-64. En un chip real el núcleo es mucho más pequeño.', 'Simplified diagram of an x86-64 core. On a real chip the core is much smaller.'))}</p>
    </div>
  );
}

const FROM_X = DIMM_X[0]! - 0.1;
const TO_X = CPU[0] + 1.25;
const TRAVEL = 1.5;

function Scene({ index }: { index: number }) {
  const step = STEPS[index]!;
  const memory = useRef<THREE.MeshStandardMaterial>(null);
  const lanes = useRef<(THREE.Mesh | null)[]>([]);
  const clock = useRef({ index, t: 0, glow: 0 });
  const [arrived, setArrived] = useState(false);
  const fetching = step.id === 'fetch';

  useSettle((dt, jump) => {
    const now = clock.current;
    if (now.index !== index) {
      now.index = index;
      now.t = 0;
      setArrived(false);
    }
    now.t = jump ? TRAVEL : Math.min(TRAVEL, now.t + dt);
    const goal = step.id === 'compile' || (fetching && now.t < TRAVEL) ? 1 : 0;
    now.glow = jump ? goal : now.glow + (goal - now.glow) * (1 - Math.exp(-7 * dt));
    if (Math.abs(goal - now.glow) < 0.01) now.glow = goal;
    if (memory.current) memory.current.emissiveIntensity = now.glow * 0.85;
    lanes.current.forEach((mesh, i) => {
      if (!mesh) return;
      // Each byte leaves a moment after the previous one.
      const k = Math.min(1, Math.max(0, (now.t - 0.45 - i * 0.09) / 0.65));
      mesh.visible = fetching && k > 0 && k < 1;
      mesh.position.x = FROM_X + (TO_X - FROM_X) * k * k * (3 - 2 * k);
    });
    if (now.t >= TRAVEL && !arrived) setArrived(true);
    return now.t < TRAVEL || now.glow !== goal;
  }, [index, arrived]);

  return (
    <>
      <Motherboard memoryLight={memory} />
      <Cpu open={step.open} block={fetching && !arrived ? undefined : step.block} />
      {MACHINE_CODE_BYTES.map((_, i) => (
        <mesh key={i} ref={(mesh) => { lanes.current[i] = mesh; }} position={[FROM_X, 0.17, CPU[1] + BUS_Z[i]!]} visible={false}>
          <boxGeometry args={[0.34, 0.05, 0.09]} />
          <meshBasicMaterial color={MACHINE_CODE} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}
