import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { ROLE_LABEL, STACKS, type LayerRole, type Stack } from '@/domain/stacks';
import { Glide } from '@/scene/motion';
import { INK, type WorldPalette } from '@/scene/palette';
import { Block, Engraving, Piece } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Choices } from '@/ui/controls';

const lookOf = (colors: WorldPalette): Record<LayerRole, { color: string; ink: string }> => ({
  runtime: { color: colors.strong, ink: colors.onStrong },
  language: { color: '#bcd2f7', ink: INK },
  ui: { color: '#1463f5', ink: '#ffffff' },
  framework: { color: '#0038ad', ink: '#ffffff' },
  optional: { color: '#ffffff', ink: INK },
});
const GAP = 0.05;

export default localized(StackLesson);

function StackLesson() {
  const t = useT();
  const [id, setId] = useState('next');
  const stack = STACKS.find((s) => s.id === id)!;

  return (
    <div className="lesson lesson--side lesson--reverse">
      <Stage
        world="white"
        className="lesson__stage"
        label={t(c(`Torre de ${stack.name}, de abajo hacia arriba: ${stack.layers.map((l) => l.name).join(', ')}, y tu código en la cima.`, `${stack.name} tower, from bottom to top: ${stack.layers.map((l) => l.name).join(', ')}, and your code at the top.`))}
        bounds={{ center: [0, 2.3, 0], size: [4.4, 4.9, 3] }}
        view={[-0.5, 0.42, 1]}
      >
        <Tower stack={stack} />
      </Stage>
      <div className="lesson__panel">
        <Choices legend={t(c('Arma la torre de', 'Build the tower of'))} showLegend options={STACKS.map((s) => ({ value: s.id, label: s.name }))} value={id} onChange={setId} />
        <div className="result stack__result" aria-live="polite">
          <h3>{t(stack.kind)}</h3>
          <p>{t(stack.explanation)}</p>
          <p><strong>{t(c('Conviene para', 'Good for'))}:</strong> {t(stack.bestFor)}</p>
          <ol className="tower-key">
            <li data-role="yours">{t(c('Tu código', 'Your code'))}</li>
            {stack.layers.toReversed().map((layer) => (
              <li key={layer.name} data-role={layer.role}>{layer.name}<span>{t(ROLE_LABEL[layer.role])}</span></li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function Tower({ stack }: { stack: Stack }) {
  const { colors } = useSceneInfo();
  const look = lookOf(colors);
  let y = 0;
  const placed = stack.layers.map((layer) => {
    const bottom = y;
    y += layer.height + GAP;
    return { layer, bottom };
  });
  return (
    <>
      {placed.map(({ layer, bottom }, i) => {
        const { color, ink } = look[layer.role];
        const small = layer.role === 'optional';
        const w = small ? 1.7 : 3.6;
        const d = small ? 1.6 : 2.5;
        return (
          // Shared layers keep their key, so only what differs falls into place.
          <Glide key={`${i}-${layer.name}`} from={{ position: [0, bottom + 3.2, 0], scale: 0.6 }} position={[small ? -0.6 : 0, bottom, small ? 0.3 : 0]} delay={i * 0.07} stiffness={130} damping={0.62}>
            <Block size={[w, layer.height, d]} color={color} radius={0.08} />
            <Engraving text={layer.name} position={[0, layer.height / 2, d / 2 + 0.006]} size={Math.min(0.52, layer.height * 0.72)} maxWidth={w * 0.8} color={ink} face="front" fixed />
          </Glide>
        );
      })}
      <Glide position={[stack.id === 'astro' ? 0.95 : 0, stack.id === 'astro' ? y - 0.45 - GAP : y, 0.1]} stiffness={90} damping={0.5} delay={0.2}>
        <Piece radius={0.5} position={[0, 0.5, 0]} />
      </Glide>
    </>
  );
}
