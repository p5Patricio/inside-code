import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { ROLE_LABEL, STACKS, type LayerRole, type Stack } from '@/domain/stacks';
import { SIGNAL } from '@/scene/draw';
import { RackFrame, RackUnit, UNIT } from '@/scene/hardware';
import { Glide } from '@/scene/motion';
import { Stage } from '@/scene/Stage';
import { Choices } from '@/ui/controls';
import { Tradeoffs } from '@/ui/Tradeoffs';

const UNITS = 6;
const LOOK: Record<LayerRole, { color: string; accent: string }> = {
  runtime: { color: '#20262f', accent: '#8d9ab3' },
  language: { color: '#2b3a55', accent: '#a9c0ea' },
  ui: { color: '#0a55e0', accent: '#a9c7ff' },
  framework: { color: '#0a2f86', accent: SIGNAL.live },
  optional: { color: '#3b4656', accent: '#ffffff' },
};

export default localized(StackLesson);

function StackLesson() {
  const t = useT();
  const [id, setId] = useState('next');
  const stack = STACKS.find((s) => s.id === id)!;

  return (
    <div className="lesson lesson--side lesson--reverse">
      <Stage
        world="white"
        studio
        className="lesson__stage"
        label={t(c(`Rack con las capas de ${stack.name}, de abajo hacia arriba: ${stack.layers.map((l) => l.name).join(', ')} y tu código.`, `Rack with the layers of ${stack.name}, from bottom to top: ${stack.layers.map((l) => l.name).join(', ')} and your code.`))}
        bounds={{ center: [0, (UNITS * UNIT) / 2, 0], size: [4.7, UNITS * UNIT + 0.3, 2.1] }}
        view={[-0.38, 0.3, 1]}
      >
        <Rack stack={stack} />
      </Stage>
      <div className="lesson__panel">
        <Choices legend={t(c('Tecnología', 'Technology'))} showLegend options={STACKS.map((s) => ({ value: s.id, label: s.name }))} value={id} onChange={setId} />
        <div className="result stack__result" aria-live="polite">
          <h3>{t(stack.kind)}</h3>
          <p>{t(stack.explanation)}</p>
          <p><strong>{t(c('Recomendado para', 'Recommended for'))}:</strong> {t(stack.bestFor)}</p>
          <Tradeoffs {...stack.tradeoffs} />
        </div>
      </div>
    </div>
  );
}

/** Every layer is a unit of the rack. Taller units cover more of the work. */
function Rack({ stack }: { stack: Stack }) {
  const t = useT();
  let at = 0;
  const placed = stack.layers.map((layer) => {
    const bottom = at;
    at += layer.units;
    return { layer, bottom };
  });
  const blanks = UNITS - at - 1;
  const slide = (y: number) => ({ from: { position: [0, y, 2.6] as [number, number, number] }, position: [0, y, 0] as [number, number, number], stiffness: 75, damping: 1 });
  return (
    <>
      <RackFrame units={UNITS} />
      {placed.map(({ layer, bottom }, i) => (
        // Shared layers keep their key, so only what differs slides in.
        <Glide key={`${bottom}-${layer.name}`} {...slide(bottom * UNIT + 0.02)} delay={i * 0.07}>
          <RackUnit units={layer.units} label={layer.name} note={t(ROLE_LABEL[layer.role])} active={layer.role !== 'language'} {...LOOK[layer.role]} />
        </Glide>
      ))}
      <Glide key={`yours-${at}`} {...slide(at * UNIT + 0.02)} delay={0.3}>
        <RackUnit label={t(c('Tu código', 'Your code'))} note={t(c('Lo que hace único al producto', 'What makes the product unique'))} color="#17181c" ink="#ffd672" accent={SIGNAL.yours} active />
      </Glide>
      {Array.from({ length: blanks }, (_, i) => <RackUnit key={i} position={[0, (at + 1 + i) * UNIT + 0.02, 0]} color="#2a313c" />)}
    </>
  );
}
