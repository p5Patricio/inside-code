import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { FIT_LABEL, USES, type FitLevel } from '@/domain/fit';
import { LANGUAGES, type LanguageId } from '@/domain/languages';
import { Glide } from '@/scene/motion';
import { MACHINE_CODE } from '@/scene/palette';
import { Block, Engraving } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Choices } from '@/ui/controls';
import { useNarrow } from '@/ui/useNarrow';

const STEP = 1.32;
const PEG = 0.92;
const HEIGHT: Record<FitLevel, number> = { 0: 0.1, 1: 0.65, 2: 1.4, 3: 2.4 };
/** Full names do not fit on a phone-sized board. */
const SHORT: Partial<Record<LanguageId, string>> = { javascript: 'JS', typescript: 'TS' };
const columnX = (i: number) => (i - (LANGUAGES.length - 1) / 2) * STEP;

export default localized(FitLesson);

function FitLesson() {
  const t = useT();
  const [useId, setUseId] = useState(USES[0]!.id);
  const use = USES.find((u) => u.id === useId)!;
  const named = (level: FitLevel) => LANGUAGES.filter((l) => use.levels[l.id] === level).map((l) => l.name).join(', ');

  return (
    <div className="lesson lesson--side lesson--reverse">
      <Stage
        world="blue"
        className="lesson__stage"
        label={`${t(use.name)}. ${t(c('Columnas por lenguaje. Las más altas', 'One column per language. The tallest'))}: ${named(3)}.`}
        bounds={{ center: [0, 0.95, -0.4], size: [9.4, 2.8, 8] }}
        view={[-0.42, 0.72, 1]}
      >
        <Board selected={USES.indexOf(use)} />
      </Stage>
      <div className="lesson__panel">
        <Choices
          legend={t(c('Quiero construir', 'I want to build'))}
          showLegend
          layout="stack"
          options={USES.map((u) => ({ value: u.id, label: t(u.name) }))}
          value={useId}
          onChange={setUseId}
        />
        <div className="result" aria-live="polite">
          <dl className="levels">
            {([3, 2, 1] as const).filter((level) => named(level)).map((level) => (
              <div key={level}>
                <dt>{t(FIT_LABEL[level])}</dt>
                <dd>{named(level)}</dd>
              </div>
            ))}
          </dl>
          <p>{t(use.why)}{use.beyond ? ` ${t(use.beyond)}` : ''}</p>
        </div>
      </div>
    </div>
  );
}

function Board({ selected }: { selected: number }) {
  const { colors } = useSceneInfo();
  const narrow = useNarrow();
  const rows = USES.length;
  return (
    <>
      <Block size={[STEP * LANGUAGES.length + 0.3, 0.3, 8]} position={[0, 0, -0.5]} color={colors.base} radius={0.12} />
      {LANGUAGES.map((language, i) => (
        <Engraving key={language.id} text={(narrow && SHORT[language.id]) || language.name} position={[columnX(i), 0.31, 3.05]} size={narrow ? 0.46 : 0.34} maxWidth={1.22} fixed />
      ))}
      {USES.map((use, row) => {
        // The chosen use slides to the front; the rest wait behind it, low and quiet.
        const active = row === selected;
        const place = active ? 0 : 1 + ((row - selected - 1 + rows) % rows);
        const z = active ? 1.95 : 1.4 - place * 0.74;
        return (
          <Glide key={use.id} position={[0, 0.3, z]} stiffness={90} damping={0.85}>
            {LANGUAGES.map((language, i) => {
              const level = use.levels[language.id];
              const height = active ? HEIGHT[level] : 0.06 + level * 0.1;
              return (
                <Glide key={language.id} position={[columnX(i), 0, 0]} scale={[active ? 1 : 0.62, height, active ? 1 : 0.62]} delay={active ? i * 0.035 : 0} stiffness={150} damping={0.6}>
                  <Block size={[PEG, 1, PEG]} color={active ? (level === 3 ? MACHINE_CODE : '#ffffff') : colors.deep} radius={0.05} />
                </Glide>
              );
            })}
          </Glide>
        );
      })}
    </>
  );
}
