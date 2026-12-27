import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { ACCESS_LABEL, CAPABILITIES, RUNTIMES, type Access, type Runtime } from '@/domain/runtimes';
import { Glide } from '@/scene/motion';
import { INK, MACHINE_CODE } from '@/scene/palette';
import { Block, Engraving, Piece } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Choices } from '@/ui/controls';

/** [x, z] of each capability, on both sides of the engine. */
const SPOTS: [number, number][] = [
  [-3.3, -1.9], [-3.3, 0], [-3.3, 1.9],
  [3.3, -1.9], [3.3, 0], [3.3, 1.9],
];
const ORDER = ['page', 'input', 'network', 'files', 'server', 'database'] as const;
const LIFT: Record<Access, number> = { yes: 0.3, ask: 0.3, no: -0.42 };

export default localized(RuntimeLesson);

function RuntimeLesson() {
  const t = useT();
  const [id, setId] = useState('browser');
  const runtime = RUNTIMES.find((r) => r.id === id)!;

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('Pon JavaScript a correr en', 'Run JavaScript in'))}
          showLegend
          options={RUNTIMES.map((r) => ({ value: r.id, label: t(r.name) }))}
          value={id}
          onChange={setId}
        />
        <div className="result" aria-live="polite">
          <p>{t(runtime.explanation)}</p>
          <dl className="access">
            {CAPABILITIES.map((item) => (
              <div key={item.id} data-access={runtime.access[item.id]}>
                <dt>{t(item.name)}</dt>
                <dd>{t(ACCESS_LABEL[runtime.access[item.id]])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Stage
        world="blue"
        className="lesson__stage"
        label={t(c(`El motor ${runtime.engine} dentro de ${t(runtime.name)}, con cables hacia lo que puede usar.`, `The ${runtime.engine} engine inside ${t(runtime.name)}, with cables to what it can use.`))}
        bounds={{ center: [0, 0.75, 0.1], size: [9.4, 2.2, 6.4] }}
        view={[-0.3, 0.95, 1]}
      >
        <RuntimeScene runtime={runtime} />
      </Stage>
    </div>
  );
}

function RuntimeScene({ runtime }: { runtime: Runtime }) {
  const t = useT();
  const { colors } = useSceneInfo();
  const swapped = runtime.engine !== 'V8';
  return (
    <>
      <Block size={[9.2, 0.3, 6.2]} color={colors.base} radius={0.14} />
      <Engraving key={runtime.id} text={t(runtime.name)} position={[0, 0.31, 2.55]} size={0.52} fixed />

      {[false, true].map((other) => (
        <Glide key={String(other)} position={[0, other === swapped ? 0.3 : 0.3, 0]} scale={other === swapped ? 1 : 0} stiffness={140} damping={0.62}>
          <Block size={[2.3, 0.95, 2.3]} color={colors.body} radius={0.12} />
          <Engraving text={other ? 'JavaScriptCore' : 'V8'} position={[0, 0.48, 1.155]} size={0.46} maxWidth={2} color={INK} face="front" fixed />
        </Glide>
      ))}
      <Piece radius={0.52} position={[0, 1.76, 0]} />

      {ORDER.map((capability, i) => {
        const [x, z] = SPOTS[i]!;
        const access = runtime.access[capability];
        const on = access !== 'no';
        const side = Math.sign(x);
        const inner = side * 1.15;
        const outer = x - side * 0.95;
        const name = t(CAPABILITIES.find((item) => item.id === capability)!.name);
        return (
          <group key={capability}>
            <Glide position={[x, LIFT[access], z]} delay={i * 0.05} stiffness={130} damping={0.6}>
              <Block size={[2.1, 0.75, 1.45]} color={on ? colors.body : colors.deep} radius={0.1} />
              <Engraving text={name} position={[0, 0.755, 0]} size={0.32} maxWidth={1.85} color={on ? INK : '#9dbcf5'} fixed />
            </Glide>
            <Cable from={[inner, z * 0.42]} to={[outer, z]} state={access} delay={0.12 + i * 0.05} />
          </group>
        );
      })}
    </>
  );
}

/** Straight cable that grows from the engine. "ask" stops half way: it needs your permission. */
function Cable({ from, to, state, delay }: { from: [number, number]; to: [number, number]; state: Access; delay: number }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const reach = state === 'yes' ? 1 : state === 'ask' ? 0.55 : 0;
  return (
    <group position={[from[0], 0.42, from[1]]} rotation-y={-Math.atan2(dz, dx)}>
      <Glide scale={[Math.max(reach, 0.001), reach ? 1 : 0.001, reach ? 1 : 0.001]} delay={reach ? delay : 0} stiffness={90} damping={0.9}>
        <Block size={[length, 0.2, 0.26]} position={[length / 2, 0, 0]} color={MACHINE_CODE} radius={0.08} />
      </Glide>
    </group>
  );
}
