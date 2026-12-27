import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { KIND_LABEL, PACKAGED_APPS, type PackagedApp, type PartKind } from '@/domain/packaging';
import { Glide } from '@/scene/motion';
import { INK, MACHINE_CODE, YOURS } from '@/scene/palette';
import { Block, Engraving, HoledBlock } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Choices } from '@/ui/controls';

const GAP = 0.75;

const PLACED = (() => {
  const total = PACKAGED_APPS.reduce((sum, app) => sum + app.edge, 0) + GAP * (PACKAGED_APPS.length - 1);
  let x = -total / 2;
  return PACKAGED_APPS.map((app) => {
    const center = x + app.edge / 2;
    x += app.edge + GAP;
    return { app, x: center };
  });
})();

export default localized(PackagingLesson);

function PackagingLesson() {
  const t = useT();
  const [open, setOpen] = useState('electron');
  const app = PACKAGED_APPS.find((a) => a.id === open)!;
  const kinds = [...new Set(app.parts.map((p) => p.kind))];

  return (
    <div className="lesson lesson--wide">
      <Stage
        world="blue"
        className="packaging__stage"
        label={`${t(c('Cuatro cajas de distinto tamaño. Está abierta la de', 'Four boxes of different sizes. The open one is'))} ${t(app.name)}: ${app.parts.map((p) => t(p.label)).join(', ')}.`}
        bounds={{ center: [0, 2.45, 0], size: [9.4, 5.2, 2.6] }}
        view={[-0.3, 0.48, 1]}
      >
        {PLACED.map(({ app: item, x }) => (
          <Crate key={item.id} app={item} x={x} open={item.id === open} onOpen={() => setOpen(item.id)} />
        ))}
      </Stage>
      <div className="lesson__row">
        <Choices
          legend={t(c('Abre un .exe', 'Open an .exe'))}
          showLegend
          options={PACKAGED_APPS.map((a) => ({ value: a.id, label: t(a.name), hint: t(a.hint) }))}
          value={open}
          onChange={setOpen}
        />
        <div className="result" aria-live="polite">
          <ul className="parts">
            {app.parts.map((part) => (
              <li key={t(part.label)} className={`token token--${part.kind}`}>{t(part.label)}</li>
            ))}
          </ul>
          <p>{t(app.explanation)}</p>
          <ul className="key">
            {kinds.map((kind) => <li key={kind} data-kind={kind}>{t(KIND_LABEL[kind])}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Crate({ app, x, open, onOpen }: { app: PackagedApp; x: number; open: boolean; onOpen: () => void }) {
  const t = useT();
  const { colors } = useSceneInfo();
  const { edge } = app;
  const wall = Math.max(0.09, edge * 0.06);
  const inner = edge - wall * 2 - 0.06;
  const fills: Record<PartKind, string> = { yours: YOURS, machine: MACHINE_CODE, borrowed: colors.deep };
  // Contents rise just enough to be read above the rim.
  const lift = open ? edge * 0.5 : 0;
  let y = 0.08;

  return (
    <group position-x={x} onClick={onOpen}>
      <HoledBlock size={[edge, edge, edge]} color={colors.body} holes={[[0, 0]]} holeHalf={(edge - wall * 2) / 2} />
      <Engraving text={t(app.name)} position={[0, edge * 0.5, edge / 2 + 0.005]} size={0.3} maxWidth={edge * 0.8} color={INK} face="front" fixed />
      <Glide position={[0, lift, 0]} stiffness={70} damping={0.7}>
        {app.parts.map((part, i) => {
          const height = part.share * (edge - 0.16);
          const bottom = y;
          y += height;
          return (
            <Glide key={t(part.label)} position={[0, bottom + (open ? i * edge * 0.07 : 0), 0]} stiffness={90}>
              <Block size={[inner, height - 0.02, inner]} color={fills[part.kind]} radius={0.05} />
            </Glide>
          );
        })}
      </Glide>
      <Glide position={open ? [edge * 0.12, edge * 1.72 + 0.2, -edge * 0.1] : [0, edge, 0]} turn={open ? 0.35 : 0} stiffness={80} damping={0.65}>
        <Block size={[edge + 0.08, Math.max(0.12, edge * 0.08), edge + 0.08]} color={colors.body} radius={0.05} />
      </Glide>
    </group>
  );
}
