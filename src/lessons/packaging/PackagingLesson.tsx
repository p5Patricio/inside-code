import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { KIND_LABEL, PACKAGED_APPS, type PackagedApp, type PartKind } from '@/domain/packaging';
import { print } from '@/scene/draw';
import { Capacitors, Chip, Label, MASK, Pcb, type ChipState } from '@/scene/hardware';
import { Glide } from '@/scene/motion';
import { Stage, type Bounds } from '@/scene/Stage';
import { Choices } from '@/ui/controls';
import { Tradeoffs } from '@/ui/Tradeoffs';
import { useNarrow } from '@/ui/useNarrow';

const GAP = 0.6;
const LIFT = 0.42;
const STATE: Record<PartKind, ChipState> = { yours: 'yours', machine: 'live', borrowed: 'idle' };

const PLACED = (() => {
  let x = 0;
  const list = PACKAGED_APPS.map((app) => {
    const center = x + app.board[0] / 2;
    x += app.board[0] + GAP;
    return { app, x: center };
  });
  const middle = (x - GAP) / 2;
  return list.map((item) => ({ ...item, x: item.x - middle }));
})();
const WIDTH = PACKAGED_APPS.reduce((sum, app) => sum + app.board[0] + GAP, -GAP);

export default localized(PackagingLesson);

function PackagingLesson() {
  const t = useT();
  const narrow = useNarrow();
  const [open, setOpen] = useState('electron');
  const { app, x } = PLACED.find((item) => item.app.id === open)!;
  const all: Bounds = { center: [0, 0.2, 0.1], size: [WIDTH, 0.6, 4] };
  const close: Bounds = { center: [x, LIFT, 0.15], size: [Math.max(app.board[0], 2.6) + 0.4, 0.4, app.board[1] + 0.9] };

  return (
    <div className="lesson lesson--wide">
      <Stage
        world="blue"
        studio
        className="packaging__stage"
        label={`${t(c('Cuatro ejecutables representados como tarjetas de circuito. Seleccionado', 'Four executables drawn as circuit boards. Selected'))}: ${t(app.name)}, ${t(c('con', 'with'))} ${app.parts.map((p) => t(p.label)).join(', ')}.`}
        bounds={narrow ? close : all}
        view={[-0.14, 1.5, 1]}
      >
        {PLACED.map((item) => (
          <Executable key={item.app.id} app={item.app} x={item.x} open={item.app.id === open} onOpen={() => setOpen(item.app.id)} />
        ))}
      </Stage>
      <ul className="legend">
        {(['yours', 'machine', 'borrowed'] as const).map((kind) => <li key={kind} data-kind={kind}>{t(KIND_LABEL[kind])}</li>)}
      </ul>
      <div className="lesson__row">
        <Choices
          legend={t(c('Inspeccionar un ejecutable', 'Inspect an executable'))}
          showLegend
          layout="stack"
          options={PACKAGED_APPS.map((a) => ({ value: a.id, label: t(a.name), hint: t(a.hint) }))}
          value={open}
          onChange={setOpen}
        />
        <div className="result" aria-live="polite">
          <h3>{t(app.name)}</h3>
          <p>{t(app.explanation)}</p>
          <Tradeoffs {...app.tradeoffs} />
        </div>
      </div>
    </div>
  );
}

function Executable({ app, x, open, onOpen }: { app: PackagedApp; x: number; open: boolean; onOpen: () => void }) {
  const t = useT();
  const [w, d] = app.board;
  return (
    <group position-x={x} onClick={onOpen}>
      <Glide position={[0, open ? LIFT : 0, 0]} stiffness={90} damping={0.9}>
        <Pcb
          size={app.board}
          px={170}
          seed={app.id.length * 13}
          draw={(g, at, px) => {
            // Contacts of the edge connector, and the file name.
            for (let i = -w / 2 + 0.32; i < w / 2 - 0.3; i += 0.085) {
              g.fillStyle = '#d8b25c';
              const [cx, cy] = at(i, -d / 2 + 0.02);
              g.fillRect(cx, cy, px * 0.055, px * 0.14);
            }
            const [nx, ny] = at(-w / 2 + 0.3, d / 2 - 0.17);
            g.fillStyle = MASK.theirs.base;
            g.fillRect(nx - px * 0.04, ny - px * 0.09, px * 0.62, px * 0.18);
            print(g, 'app.exe', nx, ny, { size: px * 0.13, color: MASK.theirs.ink });
          }}
        >
          {app.parts.map((part) => {
            const [px, pz, pw, pd] = part.area;
            return <Chip key={t(part.label)} position={[px, 0, pz]} size={[pw, pd]} height={0.18} label={t(part.label)} note={t(part.note)} state={open ? STATE[part.kind] : 'off'} />;
          })}
          <Capacitors from={[w / 2 - 0.42, 0, d / 2 - 0.17]} count={2} step={0.2} />
        </Pcb>
      </Glide>
      <Label text={t(app.name)} position={[0, 0.01, d / 2 + 0.38]} size={0.27} />
    </group>
  );
}
