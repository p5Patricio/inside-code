import { useRef, useState } from 'react';
import * as THREE from 'three';
import { localized, useT } from '@/i18n/react';
import { c, type Copy } from '@/i18n/text';
import { languageById, type LanguageId } from '@/domain/languages';
import { CATCH_LABEL, TYPING_CASES, type Catch } from '@/domain/typing';
import { useSettle, Glide } from '@/scene/motion';
import { INK } from '@/scene/palette';
import { Block, Engraving, Plastic } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Choices, RunButton } from '@/ui/controls';

const START = -4.6;
const RADIUS = 0.5;
const STOP: Record<Catch, number> = { build: -2.15, run: 1.35, never: 4.4 };
const WALL: Record<Catch, number | null> = { build: -1.5, run: 2, never: null };
const ZONES: { name: Copy; from: number; to: number }[] = [
  { name: c('Tu editor', 'Your editor'), from: -5.4, to: -1.65 },
  { name: c('Programa corriendo', 'Program running'), from: -1.35, to: 1.85 },
  { name: c('Tu cliente', 'Your customer'), from: 2.15, to: 5.4 },
];

export default localized(TypingLesson);

function TypingLesson() {
  const t = useT();
  const [language, setLanguage] = useState<LanguageId>('javascript');
  const [runId, setRunId] = useState(0);
  const [arrived, setArrived] = useState(false);
  const current = TYPING_CASES.find((c) => c.language === language)!;

  const choose = (next: LanguageId) => {
    setLanguage(next);
    setRunId(0);
    setArrived(false);
  };
  const run = () => {
    setArrived(false);
    setRunId((n) => n + 1);
  };

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('Escribe el mismo error en', 'Write the same mistake in'))}
          showLegend
          options={TYPING_CASES.map((c) => ({ value: c.language, label: languageById(c.language).name }))}
          value={language}
          onChange={choose}
        />
        <pre className="code code--yours"><code>{t(current.code)}</code></pre>
        <RunButton onClick={run}>{t(c('Ejecutar el error', 'Run the mistake'))}</RunButton>
        <div className="result" aria-live="polite">
          {arrived ? (
            <>
              <h3>{t(CATCH_LABEL[current.caught])}</h3>
              <p className="code code--output">{current.output}</p>
              <p>{t(current.meaning)}</p>
            </>
          ) : (
            <p>{t(c('El precio debería ser un número, pero llegó como texto. Mira hasta dónde avanza la pieza defectuosa.', 'The price should be a number, but it arrived as text. Watch how far the faulty piece gets.'))}</p>
          )}
        </div>
      </div>
      <Stage
        world="blue"
        className="lesson__stage"
        turnWhenTall
        label={arrived ? `${t(c('La pieza defectuosa', 'The faulty piece'))}: ${t(CATCH_LABEL[current.caught])}.` : t(c('Una pieza oscura, defectuosa, espera al inicio de un camino con tres zonas.', 'A dark, faulty piece waits at the start of a path with three zones.'))}
        bounds={{ center: [0, 0.8, 0], size: [11.2, 2.4, 3] }}
        view={[-0.35, 0.75, 1]}
      >
        <TypingScene caught={current.caught} runId={runId} onArrive={() => setArrived(true)} />
      </Stage>
    </div>
  );
}

function TypingScene({ caught, runId, onArrive }: { caught: Catch; runId: number; onArrive: () => void }) {
  const t = useT();
  const { colors } = useSceneInfo();
  const ball = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Mesh>(null);
  const state = useRef({ run: 0, x: START, bounce: 0, done: true });
  const [hit, setHit] = useState(false);

  useSettle((dt, jump) => {
    const s = state.current;
    if (s.run !== runId) {
      Object.assign(s, { run: runId, x: START, bounce: 0, done: runId === 0 });
      setHit(false);
    }
    const goal = STOP[caught];
    if (!s.done) {
      if (s.x < goal) {
        s.x = jump ? goal : Math.min(goal, s.x + dt * 4.2);
        if (s.x >= goal) {
          setHit(true);
          onArrive();
        }
      } else {
        s.bounce = jump ? 1 : Math.min(1, s.bounce + dt * 1.8);
        s.done = s.bounce >= 1;
      }
    }
    const recoil = WALL[caught] === null ? 0 : Math.sin(s.bounce * Math.PI) * 0.7 * (1 - s.bounce * 0.4);
    if (ball.current) ball.current.position.x = s.x - recoil;
    if (spin.current) spin.current.rotation.z = -(s.x - recoil) / RADIUS;
    return !s.done;
  }, [runId, caught]);

  const wall = WALL[caught];
  return (
    <>
      {ZONES.map((zone, i) => {
        const width = zone.to - zone.from;
        const reached = hit && caught === (['build', 'run', 'never'] as const)[i];
        return (
          <group key={zone.from} position-x={(zone.from + zone.to) / 2}>
            <Block size={[width, 0.4, 2.7]} color={i === 2 ? colors.body : colors.base} radius={0.1} />
            <Engraving text={t(zone.name)} position={[0, 0.41, 1]} size={0.44} maxWidth={width - 0.35} color={i === 2 ? colors.onBody : colors.onBase} />
            <Glide position={[0, 0.2, 0]} scale={reached && caught !== 'build' ? 1 : 0}>
              <mesh rotation-x={-Math.PI / 2} position={[0, 0.22, -0.35]}>
                <ringGeometry args={[0.76, 0.92, 48]} />
                <meshBasicMaterial color={INK} />
              </mesh>
            </Glide>
          </group>
        );
      })}
      {wall !== null && (
        <Glide position={[wall, hit ? 0 : -1.9, 0]} stiffness={260} damping={0.6}>
          <Block size={[0.24, 1.75, 2.7]} color={colors.body} radius={0.08} />
        </Glide>
      )}
      <group ref={ball} position={[START, 0.4 + RADIUS, -0.35]}>
        <mesh ref={spin} castShadow>
          <sphereGeometry args={[RADIUS, 40, 28]} />
          <Plastic color={INK} roughness={0.25} />
          <mesh>
            <torusGeometry args={[RADIUS * 1.01, 0.05, 10, 40]} />
            <Plastic color="#ffc400" />
          </mesh>
        </mesh>
      </group>
    </>
  );
}
