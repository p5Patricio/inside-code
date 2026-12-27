import { useState, type ReactNode } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { REQUEST_STEPS, type Place } from '@/domain/request';
import { Glide } from '@/scene/motion';
import { INK, YOURS } from '@/scene/palette';
import { Block, Engraving, Piece, Plastic } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { RunButton } from '@/ui/controls';
import { useNarrow } from '@/ui/useNarrow';

type Vec3 = [number, number, number];

const X: Record<Place, number> = { browser: -4.7, server: 0, database: 4.7 };
/** Top of the islands: everything that travels moves on this level. */
const FLOOR = 0.6;
const FRONT = 1.05;
const HIDDEN = 0;
/** Without a colour, the part takes the strongest one of the theme. */
const PAGE_PARTS: { name: string; color?: string; ink?: string }[] = [
  { name: 'HTML' },
  { name: 'CSS', color: '#1463f5', ink: '#ffffff' },
  { name: 'JS', color: YOURS, ink: INK },
];

export default localized(RequestLesson);

function RequestLesson() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const narrow = useNarrow();
  const step = REQUEST_STEPS[index]!;
  const last = index === REQUEST_STEPS.length - 1;

  return (
    <div className="lesson lesson--wide request">
      <Stage
        world="white"
        className="request__stage"
        label={`${t(c('Tres islas unidas por puentes: navegador, servidor y base de datos. Paso', 'Three islands joined by bridges: browser, server and database. Step'))} ${index + 1}: ${t(step.title)}.`}
        bounds={narrow ? { center: [0, 1.35, 0.1], size: [5.4, 2.9, 3.4] } : { center: [0, 1.35, 0.1], size: [13, 2.8, 3.4] }}
        view={[-0.28, 0.62, 1]}
      >
        {/* Small screens follow the piece from island to island. */}
        <Glide position={[narrow ? -X[step.at] : 0, 0, 0]} stiffness={55} damping={1}>
          <Journey step={index} at={step.at} />
        </Glide>
      </Stage>
      <div className="lesson__row">
        <div className="result" aria-live="polite">
          <h2 className="h3">{t(step.title)}</h2>
          <p>{t(step.text)}</p>
        </div>
        <div className="request__controls">
          <ol className="steps">
            {REQUEST_STEPS.map((s, i) => (
              <li key={s.id}>
                <button type="button" aria-current={i === index ? 'step' : undefined} aria-label={`${t(c('Paso', 'Step'))} ${i + 1}: ${t(s.title)}`} onClick={() => setIndex(i)}>
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          <RunButton onClick={() => setIndex(last ? 0 : index + 1)}>{t(last ? c('Volver a pedirla', 'Ask for it again') : c('Siguiente paso', 'Next step'))}</RunButton>
        </div>
      </div>
    </div>
  );
}

function Journey({ step, at }: { step: number; at: Place }) {
  const t = useT();
  const { colors } = useSceneInfo();
  const front = (place: Place, dx = 0): Vec3 => [X[place] + dx, FLOOR, FRONT];
  const painted = step === 4;

  return (
    <>
      <Island place="browser" label={t(c('Navegador', 'Browser'))}>
        <BrowserWindow painted={painted} />
      </Island>
      <Island place="server" label={t(c('Servidor', 'Server'))}>
        {[0, 1, 2].map((i) => (
          <Glide key={i} position={[0, i * (at === 'server' ? 0.64 : 0.54), 0]} delay={i * 0.05} stiffness={150} damping={0.55}>
            <Block size={[2.1, 0.5, 1.4]} color={colors.body} />
            <Block size={[0.5, 0.1, 0.04]} position={[-0.65, 0.2, 0.7]} color={at === 'server' ? YOURS : colors.deep} radius={0.02} />
          </Glide>
        ))}
      </Island>
      <Island place="database" label={t(c('Base de datos', 'Database'))}>
        {[0, 1, 2].map((i) => (
          <Glide key={i} position={[0, 0.25 + i * (at === 'database' ? 0.64 : 0.54), 0]} delay={i * 0.05} stiffness={150} damping={0.55}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.92, 0.92, 0.48, 48]} />
              <Plastic color={colors.body} />
            </mesh>
          </Glide>
        ))}
      </Island>
      {(['browser', 'server'] as const).map((place) => (
        <Block key={place} size={[1.7, 0.18, 1]} position={[X[place] + 2.35, FLOOR - 0.18, FRONT]} color={colors.deep} radius={0.04} />
      ))}

      {/* What you asked for. It waits in the server until the answer is ready. */}
      <Glide position={step === 0 ? front('browser') : front('server', -1)} scale={step < 3 ? 1 : HIDDEN} stiffness={26} damping={0.95}>
        <Piece radius={0.36} position={[0, 0.36, 0]} />
      </Glide>
      {/* The question the server asks the database. */}
      <Glide position={step < 2 ? front('server', 0.4) : front('database', -0.5)} scale={step === 2 ? 1 : HIDDEN} stiffness={26} damping={0.95}>
        <Piece radius={0.24} position={[0, 0.24, 0]} />
      </Glide>
      {/* The rows that come back. */}
      {[0, 1, 2].map((i) => (
        <Glide
          key={i}
          position={step < 3 ? front('database', 0.15 + i * 0.42) : [X.server + (i - 1) * 0.42, FLOOR, FRONT - 0.02]}
          scale={step === 2 || step === 3 ? 1 : HIDDEN}
          delay={(step === 2 ? 0.7 : 0) + i * 0.08}
          stiffness={30}
          damping={0.95}
        >
          <Glide scale={step === 3 ? HIDDEN : 1} delay={1.1} stiffness={90} damping={1}>
            <Block size={[0.32, 0.32, 0.32]} color="#8fb4f3" radius={0.04} />
          </Glide>
        </Glide>
      ))}
      {PAGE_PARTS.map((part, i) => (
        <Glide
          key={part.name}
          position={[(step < 4 ? X.server : X.browser) + (i - 1) * 0.98, FLOOR, FRONT]}
          scale={step >= 3 ? 1 : HIDDEN}
          delay={(step === 3 ? 1.2 : 0) + i * 0.12}
          stiffness={32}
          damping={0.9}
        >
          <Block size={[0.88, 0.4, 0.8]} color={part.color ?? colors.strong} radius={0.06} />
          <Engraving text={part.name} position={[0, 0.405, 0]} size={0.3} maxWidth={0.72} color={part.ink ?? colors.onStrong} fixed />
        </Glide>
      ))}
    </>
  );
}

function Island({ place, label, children }: { place: Place; label: string; children: ReactNode }) {
  const { colors } = useSceneInfo();
  return (
    <group position-x={X[place]}>
      <Block size={[3.3, FLOOR, 3.4]} color={colors.base} radius={0.12} />
      <Engraving text={label} position={[0, FLOOR / 2, 1.705]} size={0.34} color={colors.onBase} face="front" fixed />
      <group position={[0, FLOOR, -0.62]}>{children}</group>
    </group>
  );
}

function BrowserWindow({ painted }: { painted: boolean }) {
  const t = useT();
  const { colors } = useSceneInfo();
  const pop = (i: number) => ({ scale: painted ? 1 : HIDDEN, delay: painted ? 0.9 + i * 0.14 : 0, stiffness: 160, damping: 0.6 });
  return (
    <>
      <Block size={[2.7, 1.95, 0.24]} color={colors.body} radius={0.1} />
      <Block size={[2.45, 1.42, 0.06]} position={[0, 0.12, 0.11]} color="#ffffff" radius={0.02} />
      <Block size={[2.0, 0.2, 0.06]} position={[0.22, 1.64, 0.11]} color="#ffffff" radius={0.02} />
      <Engraving text={t(c('/productos', '/products'))} position={[-0.35, 1.74, 0.175]} size={0.14} color={INK} face="front" fixed />
      <Glide position={[-0.55, 0.32, 0.17]} {...pop(0)}>
        <Block size={[1.05, 1.02, 0.08]} color={colors.deep} radius={0.03} />
      </Glide>
      <Glide position={[0.58, 1.12, 0.17]} {...pop(1)}>
        <Block size={[0.95, 0.22, 0.08]} color={INK} radius={0.03} />
      </Glide>
      <Glide position={[0.45, 0.84, 0.17]} {...pop(2)}>
        <Block size={[0.7, 0.12, 0.08]} color={colors.deep} radius={0.03} />
      </Glide>
      <Glide position={[0.52, 0.32, 0.17]} {...pop(3)}>
        <Block size={[0.84, 0.3, 0.12]} color={YOURS} radius={0.06} />
      </Glide>
    </>
  );
}
