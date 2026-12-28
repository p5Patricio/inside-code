import { useEffect, useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { LANGUAGES, languageById, type LanguageId } from '@/domain/languages';
import { CATCH_LABEL, TYPING_CASES, type Catch, type TypingCase } from '@/domain/typing';
import { fillRound, MONO, print, printCode, printWrapped, SIGNAL, type G } from '@/scene/draw';
import { Cable, Label, Laptop, Monitor, Phone, RackUnit, UNIT } from '@/scene/hardware';
import { Stage, type Bounds } from '@/scene/Stage';
import { Button, Choices } from '@/ui/controls';
import { useNarrow } from '@/ui/useNarrow';

/** Stops of the mistake, in order: the editor, the server and the customer. */
const STOPS: Catch[] = ['build', 'run', 'never'];
const X = [-4, 0, 3.4];
const STEP_MS = 1150;
const ALL: Bounds = { center: [-0.75, 1.4, 0.3], size: [10.3, 3.4, 2.6] };
const CLOSE: Bounds[] = [
  { center: [X[0]!, 1.25, -0.4], size: [3.9, 2.9, 1.8] },
  { center: [X[1]!, 1.75, 0], size: [3.9, 3.3, 1.4] },
  { center: [X[2]!, 1.5, 0.1], size: [2.6, 3.7, 1.2] },
];

export default localized(TypingLesson);

function TypingLesson() {
  const t = useT();
  const narrow = useNarrow();
  const [language, setLanguage] = useState<LanguageId>('javascript');
  /** Last stop the mistake reached; -1 before running. */
  const [reached, setReached] = useState(-1);
  const current = TYPING_CASES.find((item) => item.language === language)!;
  const goal = STOPS.indexOf(current.caught);
  const done = reached === goal;

  useEffect(() => {
    if (reached < 0 || done) return;
    const next = setTimeout(() => setReached((n) => n + 1), STEP_MS);
    return () => clearTimeout(next);
  }, [reached, done]);

  const choose = (next: LanguageId) => {
    setLanguage(next);
    setReached(-1);
  };
  const place = reached < 0 ? t(c('Sin ejecutar', 'Not run yet')) : t([c('Entorno de desarrollo', 'Development environment'), c('Servidor en producción', 'Production server'), c('Pantalla del cliente', 'Customer screen')][reached]!);

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('El mismo error escrito en', 'The same mistake written in'))}
          showLegend
          options={TYPING_CASES.map((item) => ({ value: item.language, label: languageById(item.language).name }))}
          value={language}
          onChange={choose}
        />
        <pre className="code code--yours"><code>{t(current.code)}</code></pre>
        <Button onClick={() => setReached(0)}>{t(reached < 0 ? c('Compilar y ejecutar', 'Compile and run') : c('Repetir', 'Run again'))}</Button>
        <div className="result typing__result" aria-live="polite">
          {done ? (
            <>
              <h3>{t(CATCH_LABEL[current.caught])}</h3>
              <p className="code code--output">{current.output}</p>
              <p>{t(current.meaning)}</p>
            </>
          ) : (
            <p>{t(c('El precio debe ser un número, pero se guardó como texto. Ejecútalo y observa en qué punto se detecta: en tu equipo, en producción o frente al cliente.', 'The price must be a number, but it was stored as text. Run it and see where it gets detected: on your machine, in production or in front of the customer.'))}</p>
          )}
        </div>
      </div>
      <Stage
        world="blue"
        studio
        className="lesson__stage"
        label={`${t(c('Laptop de desarrollo, servidor y teléfono del cliente', 'Development laptop, server and customer phone'))}. ${place}${done ? `: ${current.output}` : ''}.`}
        bounds={reached >= 0 ? CLOSE[reached]! : narrow ? CLOSE[0]! : ALL}
        view={[-0.12, 0.4, 1]}
      >
        <TypingScene current={current} reached={reached} done={done} />
      </Stage>
    </div>
  );
}

function TypingScene({ current, reached, done }: { current: TypingCase; reached: number; done: boolean }) {
  const t = useT();
  const code = t(current.code);
  const file = LANGUAGES.find((l) => l.id === current.language)!.source;
  const caughtHere = done && reached === 0;
  const crashed = done && reached === 1;
  const text = {
    problems: t(c('Problemas', 'Problems')),
    clean: t(reached < 0 ? c('Sin ejecutar', 'Not run yet') : c('Sin errores. Publicado en el servidor.', 'No errors. Deployed to the server.')),
    waiting: t(c('En espera de una versión', 'Waiting for a release')),
    started: t(c('Aplicación iniciada', 'Application started')),
    failed: t(c('Error 500: la compra falló', 'Error 500: the purchase failed')),
    fine: t(c('200 OK: compra registrada', '200 OK: purchase recorded')),
    store: t(c('Tu compra', 'Your order')),
    item: t(c('Producto', 'Product')),
    shipping: t(c('Envío', 'Shipping')),
    pay: t(c('Pagar', 'Pay')),
    wrong: t(c('El total correcto es $25', 'The correct total is $25')),
    idle: t(c('Sin pedido', 'No order yet')),
  };

  const editor = (g: G, w: number, h: number) => {
    g.fillStyle = '#0f1523';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#0a0f1a';
    g.fillRect(0, 0, w, 62);
    g.fillRect(0, 0, 70, h);
    fillRound(g, 70, 0, 330, 62, 0, '#0f1523');
    print(g, file, 100, 33, { size: 27, color: '#dfe8fb', font: MONO, weight: 500 });
    const lines = code.split('\n');
    lines.forEach((_, i) => print(g, String(i + 1), 118, 150 + i * 72, { size: 32, color: '#55658a', font: MONO, weight: 500, align: 'right' }));
    const { size } = printCode(g, code, 150, 150, 45, { max: w - 190 });
    if (caughtHere) {
      // Wavy underline below the wrong value, as an editor draws it.
      g.font = `500 ${size}px ${MONO}`;
      const start = lines[0]!.indexOf('"');
      const x0 = 150 + g.measureText(lines[0]!.slice(0, start)).width;
      const x1 = x0 + g.measureText('"20"').width;
      g.strokeStyle = SIGNAL.bad;
      g.lineWidth = 5;
      g.beginPath();
      for (let x = x0; x <= x1; x += 2) g.lineTo(x, 150 + size * 0.72 + Math.sin((x - x0) / 5) * 5);
      g.stroke();
    }
    const top = h * 0.52;
    g.fillStyle = '#0a0f1a';
    g.fillRect(70, top, w - 70, h - top);
    print(g, text.problems, 110, top + 42, { size: 28, color: '#aebddc' });
    fillRound(g, 110 + 150, top + 22, 44, 40, 20, caughtHere ? SIGNAL.bad : '#25324f');
    print(g, caughtHere ? '1' : '0', 282, top + 43, { size: 26, color: caughtHere ? '#1c0505' : '#dfe8fb', align: 'center', weight: 700 });
    if (caughtHere) printWrapped(g, current.output, 110, top + 112, w - 170, { size: 37, color: '#ffb4b4', font: MONO, weight: 500 });
    else print(g, text.clean, 110, top + 112, { size: 32, color: reached < 0 ? '#7f93b8' : '#8fe3b0', weight: 500 });
  };

  const log = (g: G, w: number, h: number) => {
    g.fillStyle = '#0a0f1a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#151d2e';
    g.fillRect(0, 0, w, 60);
    print(g, 'server: /var/log/app.log', 28, 32, { size: 27, color: '#aebddc', font: MONO, weight: 500 });
    const line = (value: string, row: number, color: string) => print(g, value, 28, 115 + row * 62, { size: 34, color, font: MONO, weight: 500, max: w - 56 });
    if (reached < 1) { line(text.waiting, 0, '#7f93b8'); return; }
    line(text.started, 0, '#8fe3b0');
    line('POST /checkout', 1, '#e6edfb');
    if (crashed) {
      const y = printWrapped(g, current.output, 28, 115 + 2 * 62, w - 56, { size: 34, color: '#ffb4b4', font: MONO, weight: 500 });
      print(g, text.failed, 28, y + 26, { size: 34, color: SIGNAL.bad, weight: 650 });
    } else line(text.fine, 2, '#8fe3b0');
  };

  const store = (g: G, w: number, h: number) => {
    const live = reached === 2;
    g.fillStyle = live ? '#ffffff' : '#0c111b';
    g.fillRect(0, 0, w, h);
    if (!live) { print(g, text.idle, w / 2, h / 2, { size: 46, color: '#6b7a99', align: 'center' }); return; }
    print(g, '9:41', 44, 46, { size: 30, color: '#04122e', weight: 650 });
    print(g, text.store, 44, 150, { size: 62, color: '#04122e', weight: 750 });
    const row = (name: string, value: string, y: number) => {
      print(g, name, 44, y, { size: 38, color: '#3c4e70', weight: 500 });
      print(g, value, w - 44, y, { size: 38, color: '#04122e', align: 'right', weight: 600 });
    };
    row(text.item, '$20', 285);
    row(text.shipping, '$5', 365);
    g.fillStyle = '#c9d5ea';
    g.fillRect(44, 425, w - 88, 3);
    print(g, 'Total', 44, 520, { size: 44, color: '#04122e', weight: 700 });
    print(g, '$205', w - 44, 520, { size: 92, color: '#c81e1e', align: 'right', weight: 780 });
    print(g, text.wrong, w - 44, 602, { size: 31, color: '#c81e1e', align: 'right', weight: 550, max: w - 88 });
    fillRound(g, 44, h - 210, w - 88, 110, 12, '#005cfd');
    print(g, text.pay, w / 2, h - 153, { size: 44, color: '#ffffff', align: 'center' });
  };

  return (
    <>
      <Laptop position={[X[0]!, 0, 0]} turn={0.1} screen={{ draw: editor, deps: [code, file, caughtHere, reached < 0, text.problems] }} />
      <RackUnit width={3} depth={1.7} position={[X[1]!, 0, 0]} label="APP-01" active={reached >= 1} />
      <RackUnit width={3} depth={1.7} position={[X[1]!, UNIT, 0]} label="DB-01" drives={8} active={reached >= 1} />
      <Monitor size={[3.1, 1.75]} lift={0.42} position={[X[1]!, UNIT * 2, 0]} screen={{ draw: log, deps: [reached >= 1, crashed, text.waiting] }} />
      <Phone size={[1.55, 2.95]} position={[X[2]!, 0, 0.1]} turn={-0.08} screen={{ draw: store, deps: [reached === 2, text.store] }} />
      <Cable points={[[X[0]! + 1.75, 0.1, -0.5], [X[0]! + 1.98, 0.06, -0.4], [X[1]! - 1.85, 0.06, 0.1], [X[1]! - 1.5, 0.25, -0.1]]} run={reached >= 1 ? 1 : 0} signal={SIGNAL.yours} />
      <Cable points={[[X[1]! + 1.5, 0.25, -0.1], [X[1]! + 2.0, 0.06, 0.1], [X[2]! - 1.4, 0.06, 0], [X[2]! - 0.6, 0.1, 0]]} run={reached >= 2 ? 1 : 0} signal={SIGNAL.bad} />
      <Label text={t(c('Tu equipo', 'Your machine'))} position={[X[0]!, 0.01, 1.68]} size={0.36} />
      <Label text={t(c('Producción', 'Production'))} position={[X[1]!, 0.01, 1.4]} size={0.36} />
      <Label text={t(c('Cliente', 'Customer'))} position={[X[2]!, 0.01, 1.0]} size={0.36} />
    </>
  );
}
