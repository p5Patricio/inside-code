import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGES, languageById, type LanguageId } from '@/domain/languages';
import { PIECES, planLane, sampleLane, sampleStatus, type Phase, type RunMode, type Strategy } from '@/domain/race';
import { Stage } from '@/scene/Stage';
import { Choices, RunButton, Toggles } from '@/ui/controls';
import { useNarrow } from '@/ui/useNarrow';
import { LANE_SPACING, RaceScene, type RaceLane } from './RaceScene';

const MAX_LANES = 4;

const PHASE_TEXT: Record<Strategy, Record<'building' | 'running', string>> = {
  interpreted: { building: '', running: 'Traduce una línea, la ejecuta y pasa a la siguiente.' },
  jit: { building: '', running: 'Empieza línea por línea y compila lo que se repite.' },
  transpiled: { building: 'Revisa los tipos y los quita. Todavía no corre nada.', running: 'Ya es JavaScript: corre igual que él.' },
  bytecode: { building: 'Compila a bytecode, una forma intermedia.', running: 'La máquina virtual termina la traducción.' },
  native: { building: 'Compila todo antes de empezar.', running: 'Todo son cubos: corre sin traductor.' },
};

interface LaneReadout {
  phase: Phase;
  arrived: number;
  /** Rounded shape of each piece, for the small pieces in the text. */
  forms: number[];
}

const readoutAt = (lane: RaceLane, t: number): LaneReadout => ({
  ...sampleStatus(lane.plan, t),
  forms: sampleLane(lane.plan, Math.max(0, t)).map((p) => Math.round(p.form * 2) / 2),
});

export default function RaceLesson() {
  const narrow = useNarrow();
  const [selected, setSelected] = useState<LanguageId[]>(['python', 'javascript', 'typescript', 'rust']);
  const [mode, setMode] = useState<RunMode>('first');
  const [runId, setRunId] = useState(0);
  const touched = useRef(false);

  useEffect(() => {
    if (narrow && !touched.current) setSelected(['python', 'rust']);
  }, [narrow]);

  const lanes = useMemo<RaceLane[]>(
    () => selected.map((id) => {
      const language = languageById(id);
      return { language, plan: planLane(language.strategy, mode) };
    }),
    [selected, mode],
  );

  const [readouts, setReadouts] = useState<LaneReadout[]>(() => lanes.map((lane) => readoutAt(lane, -1)));
  const lastKey = useRef('');
  const onTick = useCallback((t: number) => {
    const next = lanes.map((lane) => readoutAt(lane, t));
    const key = selected.join() + JSON.stringify(next);
    if (key === lastKey.current) return;
    lastKey.current = key;
    setReadouts(next);
  }, [lanes, selected]);

  const toggle = (id: LanguageId) => {
    touched.current = true;
    setRunId(0);
    setSelected((now) => {
      const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
      return next.length === 0 ? now : LANGUAGES.map((l) => l.id).filter((x) => next.includes(x));
    });
  };
  const changeMode = (next: RunMode) => {
    setRunId(0);
    setMode(next);
  };

  const full = selected.length >= MAX_LANES;
  const order = [...lanes].sort((a, b) => a.plan.finish - b.plan.finish).map((l) => l.language.id);
  const allDone = readouts.length === lanes.length && readouts.every((r) => r.phase === 'done');
  const winner = languageById(order[0]!).name;

  return (
    <div className="lesson lesson--wide race" style={{ '--lanes': lanes.length } as React.CSSProperties}>
      <Stage
        world="blue"
        className="race__stage"
        turnWhenTall
        label={`Carriles de ${lanes.map((l) => l.language.name).join(', ')} que llevan piezas de código hasta el procesador.`}
        bounds={{ center: [-1.55, 0.75, 0], size: [17.4, 1.9, lanes.length * LANE_SPACING] }}
        view={[-0.22, 0.86, 1]}
      >
        <RaceScene lanes={lanes} runId={runId} onTick={onTick} />
      </Stage>

      <div className="race__controls">
        <Toggles
          legend="Lenguajes en la pista, hasta cuatro"
          showLegend
          options={LANGUAGES.map((l) => ({ value: l.id, label: l.name, disabled: full && !selected.includes(l.id) }))}
          values={selected}
          onToggle={toggle}
        />
        <Choices
          legend="¿Qué ejecución?"
          showLegend
          options={[
            { value: 'first', label: 'La primera vez' },
            { value: 'again', label: 'Las siguientes' },
          ]}
          value={mode}
          onChange={changeMode}
        />
        <RunButton onClick={() => setRunId((n) => n + 1)}>{runId === 0 ? 'Ejecutar' : 'Ejecutar otra vez'}</RunButton>
      </div>

      <ul className="race__readouts">
        {lanes.map(({ language }, i) => {
          const readout = readouts[i];
          const phase = readout?.phase ?? 'waiting';
          return (
            <li key={language.id}>
              <h2 className="h3">{language.name}</h2>
              <MiniPieces forms={readout?.forms ?? []} arrived={readout?.arrived ?? 0} />
              <p>
                {phase === 'waiting' && language.route}
                {(phase === 'building' || phase === 'running') && PHASE_TEXT[language.strategy][phase]}
                {phase === 'done' && `Terminó en el lugar ${order.indexOf(language.id) + 1}. ${language.route}`}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="visually-hidden" role="status">{allDone && lanes.length > 1 ? `Todos terminaron. ${winner} llegó primero.` : ''}</p>
    </div>
  );
}

function MiniPieces({ forms, arrived }: { forms: number[]; arrived: number }) {
  return (
    <span className="mini-pieces" role="img" aria-label={`${arrived} de ${PIECES} líneas ejecutadas`}>
      {forms.map((form, i) => (
        <i key={i} data-form={form} data-arrived={i < arrived || undefined} />
      ))}
    </span>
  );
}
