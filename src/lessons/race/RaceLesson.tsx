import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c, type Copy } from '@/i18n/text';
import { LANGUAGES, languageById, type LanguageId } from '@/domain/languages';
import { PIECES, planLane, sampleLane, sampleStatus, shownForm, type Phase, type RunMode, type Strategy } from '@/domain/race';
import { Stage } from '@/scene/Stage';
import { Choices, Button, Toggles } from '@/ui/controls';
import { useNarrow } from '@/ui/useNarrow';
import { LANE_SPACING, RaceScene, type RaceLane } from './RaceScene';

const MAX_LANES = 4;

const PHASE_TEXT: Record<Strategy, Record<'building' | 'running', Copy>> = {
  interpreted: { building: c('', ''), running: c('Procesa una instrucción, la ejecuta y pasa a la siguiente.', 'Processes one instruction, runs it and moves on to the next.') },
  jit: { building: c('', ''), running: c('Empieza interpretando y compila lo que se repite.', 'Starts by interpreting and compiles what repeats.') },
  transpiled: { building: c('Revisa los tipos y los quita. Todavía no corre nada.', 'Checks the types and removes them. Nothing runs yet.'), running: c('Ya es JavaScript y se ejecuta igual que él.', 'It is JavaScript now and runs exactly like it.') },
  bytecode: { building: c('Compila a un formato intermedio.', 'Compiles to an intermediate format.'), running: c('La máquina virtual termina la traducción.', 'The virtual machine finishes the translation.') },
  native: { building: c('Compila todo antes de empezar.', 'Compiles everything before starting.'), running: c('Todo es código máquina: se ejecuta sin traductor.', 'It is all machine code: it runs without a translator.') },
};

interface LaneReadout {
  phase: Phase;
  arrived: number;
  /** Rounded form of each instruction, for the bar in the text. */
  forms: number[];
}

const readoutAt = (lane: RaceLane, t: number): LaneReadout => ({
  ...sampleStatus(lane.plan, t),
  forms: sampleLane(lane.plan, Math.max(0, t)).map((p) => shownForm(p.form, lane.language.strategy)),
});

export default localized(RaceLesson);

function RaceLesson() {
  const t = useT();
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
        studio
        className="race__stage"
        turnWhenTall
        label={t(c('Una tarjeta de circuito por lenguaje lleva sus instrucciones hasta el procesador', 'One circuit board per language carries its instructions to the processor'))  + `: ${lanes.map((l) => l.language.name).join(', ')}.`}
        bounds={{ center: [-1.55, 0.25, 0], size: [17.6, 0.6, lanes.length * LANE_SPACING] }}
        view={[-0.1, 1.1, 1]}
      >
        <RaceScene lanes={lanes} runId={runId} onTick={onTick} />
      </Stage>

      <div className="race__controls">
        <Toggles
          legend={t(c('Lenguajes que quieres comparar, hasta cuatro', 'Languages to compare, up to four'))}
          showLegend
          options={LANGUAGES.map((l) => ({ value: l.id, label: l.name, disabled: full && !selected.includes(l.id) }))}
          values={selected}
          onToggle={toggle}
        />
        <Choices
          legend={t(c('Ejecución', 'Run'))}
          showLegend
          options={[
            { value: 'first', label: t(c('Primera vez', 'First time')) },
            { value: 'again', label: t(c('Siguientes', 'Next times')) },
          ]}
          value={mode}
          onChange={changeMode}
        />
        <Button onClick={() => setRunId((n) => n + 1)}>{t(runId === 0 ? c('Ejecutar', 'Run') : c('Ejecutar otra vez', 'Run again'))}</Button>
      </div>

      <ul className="legend">
        <li data-kind="yours">{t(c('Código fuente', 'Source code'))}</li>
        <li data-kind="between">{t(c('Código intermedio', 'Intermediate code'))}</li>
        <li data-kind="machine">{t(c('Instrucciones de máquina', 'Machine instructions'))}</li>
      </ul>
      <ul className="race__readouts">
        {lanes.map(({ language }, i) => {
          const readout = readouts[i];
          const phase = readout?.phase ?? 'waiting';
          return (
            <li key={language.id}>
              <h2 className="h3">{language.name}</h2>
              <Progress forms={readout?.forms ?? []} arrived={readout?.arrived ?? 0} />
              <p>
                {phase === 'waiting' && t(language.route)}
                {(phase === 'building' || phase === 'running') && t(PHASE_TEXT[language.strategy][phase])}
                {phase === 'done' && `${t(c('Terminó en el lugar', 'Finished in place'))} ${order.indexOf(language.id) + 1}. ${t(language.route)}`}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="visually-hidden" role="status">{allDone && lanes.length > 1 ? t(c(`Todos terminaron. ${winner} llegó primero.`, `All of them finished. ${winner} came first.`)) : ''}</p>
    </div>
  );
}

function Progress({ forms, arrived }: { forms: number[]; arrived: number }) {
  const t = useT();
  return (
    <span className="progress" role="img" aria-label={t(c(`${arrived} de ${PIECES} instrucciones ejecutadas`, `${arrived} of ${PIECES} instructions run`))}>
      {forms.map((form, i) => (
        <i key={i} data-form={form} data-arrived={i < arrived || undefined} />
      ))}
    </span>
  );
}
