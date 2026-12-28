import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { REQUEST_STEPS, type Place } from '@/domain/request';
import { print, printBrowser, SIGNAL, type G } from '@/scene/draw';
import { Cable, Label, Laptop, RackFrame, RackUnit, UNIT, type Vec3 } from '@/scene/hardware';
import { drawShop, shopCopy } from '@/scene/shop';
import { Stage, type Bounds } from '@/scene/Stage';
import { Button } from '@/ui/controls';
import { useNarrow } from '@/ui/useNarrow';

const X: Record<Place, number> = { browser: -4.9, server: 0, database: 5.2 };
const ALL: Bounds = { center: [0.15, 1.2, 0.25], size: [14.2, 2.9, 2.8] };
const CLOSE: Record<Place, Bounds> = {
  browser: { center: [X.browser, 1.15, 0.1], size: [3.8, 2.7, 2.4] },
  server: { center: [X.server, 1.15, 0.2], size: [4.4, 2.6, 2.2] },
  database: { center: [X.database, 1.15, 0.2], size: [4.4, 2.6, 2.2] },
};
const NET: Vec3[] = [[X.browser + 1.72, 0.1, -0.5], [X.browser + 2.2, 0.06, -0.2], [X.server - 2.7, 0.06, 0.6], [X.server - 2.2, 0.35, 0.6], [X.server - 1.95, 0.75, 0.7]];
const LAN: Vec3[] = [[X.server + 1.95, 0.75, 0.7], [X.server + 2.2, 0.35, 0.6], [X.server + 2.35, 0.08, 0.6], [X.database - 2.2, 0.35, 0.6], [X.database - 1.95, 0.75, 0.7]];

export default localized(RequestLesson);

function RequestLesson() {
  const t = useT();
  const narrow = useNarrow();
  const [index, setIndex] = useState(0);
  const step = REQUEST_STEPS[index]!;
  const last = index === REQUEST_STEPS.length - 1;

  return (
    <div className="lesson lesson--wide request">
      <Stage
        world="white"
        studio
        className="request__stage"
        label={`${t(c('Laptop, servidor en su rack y base de datos, conectados por cable. Paso', 'Laptop, rack server and database, connected by cable. Step'))} ${index + 1}: ${t(step.title)}. ${t(step.text)}`}
        bounds={narrow ? CLOSE[step.at] : ALL}
        view={[-0.1, 0.34, 1]}
      >
        <Journey step={index} at={step.at} />
      </Stage>
      <ol className="walkthrough__steps request__steps">
        {REQUEST_STEPS.map((s, i) => (
          <li key={s.id}>
            <button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => setIndex(i)}>
              <span className="walkthrough__number">{i + 1}</span>
              {t(s.title)}
            </button>
          </li>
        ))}
      </ol>
      <div className="request__detail">
        <pre className="code code--output"><code>{t(step.message)}</code></pre>
        <p aria-live="polite">{t(step.text)}</p>
        <Button onClick={() => setIndex(last ? 0 : index + 1)} arrow={!last}>{t(last ? c('Volver al inicio', 'Back to the start') : c('Siguiente paso', 'Next step'))}</Button>
      </div>
    </div>
  );
}

function Journey({ step, at }: { step: number; at: Place }) {
  const t = useT();
  const copy = shopCopy(t);
  const painted = step === 4;
  const screen = (g: G, w: number, h: number) => {
    if (painted) return drawShop(g, w, h, copy, { html: true, css: true, js: true });
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    const top = printBrowser(g, w, copy.address, 0.8);
    g.fillStyle = '#005cfd';
    g.fillRect(0, top, w * (0.12 + step * 0.22), 7);
    print(g, copy.waiting, w / 2, h * 0.56, { size: 46, color: '#6f82a6', align: 'center', weight: 520 });
  };

  return (
    <>
      <Laptop position={[X.browser, 0, 0]} turn={0.08} screen={{ draw: screen, deps: [step, copy.address] }} />

      <group position-x={X.server}>
        <RackFrame units={4} />
        <RackUnit position={[0, 0.02, 0]} />
        <RackUnit position={[0, UNIT + 0.02, 0]} label={t(c('Aplicación', 'Application'))} note="Node.js, Python, Go, Java" accent={SIGNAL.yours} active={at === 'server'} />
        <RackUnit position={[0, UNIT * 2 + 0.02, 0]} label={t(c('Archivos', 'Files'))} note="HTML, CSS, JavaScript" active={step === 3} />
        <RackUnit position={[0, UNIT * 3 + 0.02, 0]} />
      </group>
      <group position-x={X.database}>
        <RackFrame units={4} />
        <RackUnit position={[0, 0.02, 0]} drives={8} active={at === 'database'} reading={at === 'database' ? [1, 4] : []} />
        <RackUnit position={[0, UNIT + 0.02, 0]} drives={8} active={at === 'database'} reading={at === 'database' ? [2, 6] : []} />
        <RackUnit position={[0, UNIT * 2 + 0.02, 0]} label="SQL" note={t(c('Productos, usuarios, pedidos', 'Products, users, orders'))} active={at === 'database'} />
        <RackUnit position={[0, UNIT * 3 + 0.02, 0]} />
      </group>

      {/* The request goes out in amber; the answer comes back in cyan. */}
      <Cable points={NET} run={step === 1 ? 1 : 0} signal={SIGNAL.yours} />
      <Cable points={NET} run={step === 4 ? 1 : 0} back signal={SIGNAL.live} />
      <Cable points={LAN} run={step === 2 ? 1 : 0} signal={SIGNAL.yours} />
      <Cable points={LAN} run={step === 3 ? 1 : 0} back signal={SIGNAL.live} />

      <Label text={t(c('Navegador', 'Browser'))} position={[X.browser, 0.01, 1.7]} size={0.34} />
      <Label text={t(c('Servidor', 'Server'))} position={[X.server, 0.01, 1.7]} size={0.34} />
      <Label text={t(c('Base de datos', 'Database'))} position={[X.database, 0.01, 1.7]} size={0.34} />
    </>
  );
}
