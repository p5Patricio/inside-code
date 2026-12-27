import { useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { ASSEMBLIES, type Assembly, type AssemblyId } from '@/domain/assembly';
import { Glide } from '@/scene/motion';
import { INK, YOURS } from '@/scene/palette';
import { Block, Engraving } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Choices, MachineButton } from '@/ui/controls';

const WALL = 0.3;
const BAY = 1.75;
const WIDTH = BAY * 3 + WALL * 4;
const INNER = 1.7;
const DEPTH = 1.9;
const BAY_X = [-(BAY + WALL), 0, BAY + WALL];

export default localized(AssemblyLesson);

function AssemblyLesson() {
  const t = useT();
  const [id, setId] = useState<AssemblyId>('library');
  const [removed, setRemoved] = useState(false);
  const assembly = ASSEMBLIES.find((a) => a.id === id)!;
  const state = t(removed ? assembly.removed : assembly.explanation);

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('Qué agregas a tu proyecto', 'What you add to your project'))}
          options={ASSEMBLIES.map((a) => ({ value: a.id, label: t(a.name) }))}
          value={id}
          onChange={(next) => {
            setId(next);
            setRemoved(false);
          }}
        />
        <div className="result assembly__result" aria-live="polite">
          <h3>{t(assembly.rule)}</h3>
          <p>{state}</p>
          <p>{t(c('Por ejemplo', 'For example'))}: {assembly.examples}.</p>
        </div>
        <pre className="code code--output"><code>{t(assembly.code)}</code></pre>
        <MachineButton onClick={() => setRemoved((r) => !r)}>{t(removed ? assembly.putBack : assembly.takeAway)}</MachineButton>
      </div>
      <Stage
        world="white"
        className="lesson__stage"
        label={`${t(assembly.name)}. ${state}`}
        bounds={{ center: [0, 1.4, 0.2], size: [7.2, 3.1, 2.9] }}
        view={[-0.42, 0.5, 1]}
      >
        <AssemblyScene assembly={assembly} removed={removed} />
      </Stage>
    </div>
  );
}

function AssemblyScene({ assembly, removed }: { assembly: Assembly; removed: boolean }) {
  const t = useT();
  const { colors } = useSceneInfo();
  const theirs = assembly.id === 'framework';
  const loose = theirs && removed;

  return (
    <>
      {/* The same frame in both cases. What changes is who owns it. */}
      <Frame key={theirs ? 'theirs' : 'yours'} color={theirs ? colors.body : YOURS} ink={theirs ? '#ffffff' : INK} beam={t(assembly.beam)} away={loose} />
      {assembly.bays.map((text, i) => {
        const borrowed = assembly.id === 'library' && i === 1;
        const out = borrowed && removed;
        return (
          <Glide
            key={`${assembly.id}-${i}`}
            from={{ position: [BAY_X[i]!, WALL, 3.2], scale: 0.2 }}
            position={loose ? [BAY_X[i]! * 1.08, 0, 0.35 + (i % 2) * 0.55] : out ? [BAY_X[i]!, WALL, 3.4] : [BAY_X[i]!, WALL, 0.06]}
            turn={loose ? [0.5, -0.32, 0.24][i] : 0}
            scale={out ? 0 : 1}
            delay={loose ? 0.12 + i * 0.06 : i * 0.08}
            stiffness={loose ? 140 : 70}
            damping={loose ? 0.5 : 0.78}
          >
            <Block size={[BAY - 0.12, INNER - 0.1, DEPTH - 0.16]} color={borrowed ? colors.body : theirs ? YOURS : '#ffd25c'} radius={borrowed ? 0.06 : 0.34} />
            <Engraving text={t(text)} position={[0, 0.82, (DEPTH - 0.16) / 2 + 0.006]} size={0.34} maxWidth={BAY * 0.78} color={borrowed ? '#ffffff' : INK} face="front" fixed />
          </Glide>
        );
      })}
      {assembly.id === 'styles' && <Paint on={!removed} bays={assembly.bays.map(t)} />}
    </>
  );
}

function Frame({ color, ink, beam, away }: { color: string; ink: string; beam: string; away: boolean }) {
  return (
    <Glide from={{ scale: 0.6 }} position={away ? [0, 2.4, -1.2] : [0, 0, 0]} scale={away ? 0 : 1} stiffness={90} damping={0.75}>
      <Block size={[WIDTH, WALL, DEPTH]} color={color} />
      {[0, 1, 2, 3].map((i) => (
        <Block key={i} size={[WALL, INNER, DEPTH]} position={[-WIDTH / 2 + WALL / 2 + i * (BAY + WALL), WALL, 0]} color={color} radius={0.03} />
      ))}
      <Block size={[WIDTH, 0.62, DEPTH]} position={[0, WALL + INNER, 0]} color={color} />
      <Engraving text={beam} position={[0, WALL + INNER + 0.31, DEPTH / 2 + 0.006]} size={0.4} color={ink} face="front" fixed />
    </Glide>
  );
}

/** Thin sheets over your parts: they change the look and nothing else. */
function Paint({ on, bays }: { on: boolean; bays: string[] }) {
  const sheets: { color: string; ink: string }[] = [
    { color: '#1463f5', ink: '#ffffff' },
    { color: '#ffffff', ink: INK },
    { color: '#0038ad', ink: '#ffffff' },
  ];
  return (
    <>
      <Glide from={{ position: [0, 5, 0], scale: 0.2 }} position={[0, on ? WALL + INNER + 0.62 : 4.4, 0]} scale={on ? 1 : 0} stiffness={80} damping={0.8}>
        <Block size={[WIDTH + 0.06, 0.07, DEPTH + 0.06]} color="#1463f5" radius={0.03} />
      </Glide>
      {sheets.map((sheet, i) => (
        <Glide key={i} from={{ position: [BAY_X[i]!, WALL, 4], scale: 0.2 }} position={[BAY_X[i]!, WALL + 0.02, on ? DEPTH / 2 - 0.01 : 3.6]} scale={on ? 1 : 0} delay={0.2 + i * 0.1} stiffness={80} damping={0.8}>
          <Block size={[BAY - 0.04, INNER - 0.04, 0.07]} color={sheet.color} radius={0.03} />
          <Engraving text={bays[i]!} position={[0, 0.82, 0.042]} size={0.34} maxWidth={BAY * 0.78} color={sheet.ink} face="front" fixed />
        </Glide>
      ))}
    </>
  );
}
