import { useEffect, useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { BLOCKS, DELIVERIES, hydratedBlocks, type BlockId, type Delivery } from '@/domain/islands';
import { Glide } from '@/scene/motion';
import { INK, YOURS } from '@/scene/palette';
import { Block, Engraving } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { Choices, MachineButton, RunButton } from '@/ui/controls';

/** [center x, center z, width, depth] on the page. */
const LAYOUT: Record<BlockId, [number, number, number, number]> = {
  header: [0, -1.68, 5.3, 0.72],
  sidebar: [-1.98, 0, 1.34, 2.4],
  article: [0.76, -0.55, 3.78, 1.3],
  carousel: [0.76, 0.75, 3.78, 0.9],
  footer: [0, 1.68, 5.3, 0.72],
};
const PAPER = 0.2;
const FLAT = 0.22;
const RAISED = 0.75;

/** 0 = nothing yet, 1 = the HTML arrived, 2 = the JavaScript ran. */
type Phase = 0 | 1 | 2;

export default localized(IslandsLesson);

function IslandsLesson() {
  const t = useT();
  const [id, setId] = useState<Delivery['id']>('spa');
  const [phase, setPhase] = useState<Phase>(2);
  const [run, setRun] = useState(0);
  const delivery = DELIVERIES.find((d) => d.id === id)!;
  const hydrated = hydratedBlocks(id);

  useEffect(() => {
    if (run === 0) return;
    setPhase(0);
    const html = setTimeout(() => setPhase(1), 700);
    const js = setTimeout(() => setPhase(2), 2100);
    return () => {
      clearTimeout(html);
      clearTimeout(js);
    };
  }, [run]);

  const status = t(phase === 2 ? c('Lista para usarse', 'Ready to use') : phase === 1 && delivery.htmlReady ? c('Ya se puede leer', 'You can already read it') : c('Pantalla en blanco', 'Blank screen'));
  const count = t(c(`Cargan JavaScript: ${hydrated.length} de ${BLOCKS.length} bloques`, `Load JavaScript: ${hydrated.length} of ${BLOCKS.length} blocks`));

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('Cómo llega la página', 'How the page arrives'))}
          showLegend
          layout="stack"
          options={DELIVERIES.map((d) => ({ value: d.id, label: t(d.name), hint: t(d.example) }))}
          value={id}
          onChange={(next) => {
            setId(next);
            setRun((r) => r + 1);
          }}
        />
        <div className="result islands__result">
          <h3 aria-live="polite">{status}</h3>
          <p>{t(delivery.explanation)}</p>
          <p><strong>{count}</strong></p>
        </div>
        <div className="actions">
          <RunButton onClick={() => setRun((r) => r + 1)}>{t(c('Cargar la página', 'Load the page'))}</RunButton>
          <RevealIslands />
        </div>
      </div>
      <Stage
        world="white"
        className="lesson__stage"
        label={`${t(c('Una página de cinco bloques', 'A page with five blocks'))}. ${status}. ${count}.`}
        bounds={{ center: [0, 0.4, 0], size: [6, 1.1, 4.6] }}
        view={[-0.32, 1.05, 1]}
      >
        <PageBlocks delivery={delivery} hydrated={hydrated} phase={phase} />
      </Stage>
    </div>
  );
}

function PageBlocks({ delivery, hydrated, phase }: { delivery: Delivery; hydrated: BlockId[]; phase: Phase }) {
  const t = useT();
  const { colors } = useSceneInfo();
  return (
    <>
      <Block size={[5.8, PAPER, 4.5]} color={colors.paper} radius={0.08} />
      {BLOCKS.map((block, i) => {
        const [x, z, w, d] = LAYOUT[block.id];
        const alive = phase === 2 && hydrated.includes(block.id);
        const here = phase === 2 || (phase === 1 && delivery.htmlReady);
        const height = alive ? RAISED : FLAT;
        const delay = phase === 2 ? i * 0.12 : 0;
        return (
          <group key={block.id}>
            <Glide position={[x, PAPER, z]} scale={here ? [1, height / FLAT, 1] : 0} delay={delay} stiffness={140} damping={0.65}>
              <Block size={[w, FLAT, d]} color={alive ? YOURS : '#bcd2f7'} radius={0.05} />
            </Glide>
            <Glide position={[x, PAPER + height + 0.012, z]} scale={here ? 1 : 0} delay={delay} stiffness={140} damping={0.65}>
              <Engraving text={t(block.name)} position={[0, 0, 0]} size={0.38} maxWidth={w * 0.8} color={INK} fixed />
            </Glide>
          </group>
        );
      })}
    </>
  );
}

/** Outlines the real Astro islands of the page the visitor is reading. */
function RevealIslands() {
  const t = useT();
  const [count, setCount] = useState(0);
  const [shown, setShown] = useState(false);
  useEffect(() => setCount(document.querySelectorAll('astro-island').length), []);
  useEffect(() => {
    document.documentElement.classList.toggle('show-islands', shown);
    return () => document.documentElement.classList.remove('show-islands');
  }, [shown]);
  return (
    <>
      <MachineButton onClick={() => setShown((s) => !s)}>{t(shown ? c('Ocultar las islas', 'Hide the islands') : c('Ver las islas de esta página', 'Show the islands on this page'))}</MachineButton>
      <p className="islands__note" aria-live="polite">{shown ? t(c(`Esta página tiene ${count} islas, marcadas en amarillo. Todo lo demás es HTML.`, `This page has ${count} islands, marked in yellow. Everything else is HTML.`)) : ''}</p>
    </>
  );
}
