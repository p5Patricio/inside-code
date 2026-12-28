import { useEffect, useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { BLOCKS, DELIVERIES, hydratedBlocks, type BlockId, type Delivery } from '@/domain/islands';
import { Glide } from '@/scene/motion';
import { fillRound, MONO, print, SIGNAL, type G } from '@/scene/draw';
import { Box, GlassSheet, Metal, Screen } from '@/scene/hardware';
import { Stage } from '@/scene/Stage';
import { Choices, SecondaryButton, Button } from '@/ui/controls';
import { Tradeoffs } from '@/ui/Tradeoffs';

/** [center x, center z, width, depth] on the page. */
const LAYOUT: Record<BlockId, [number, number, number, number]> = {
  header: [0, -1.68, 5.3, 0.72],
  sidebar: [-1.98, 0, 1.34, 2.4],
  article: [0.76, -0.55, 3.78, 1.3],
  carousel: [0.76, 0.75, 3.78, 0.9],
  footer: [0, 1.68, 5.3, 0.72],
};
/** Screen of the device. */
const W = 5.6;
const D = 4.3;
const RAISED = 0.55;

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

  const status = t(phase === 2 ? c('Interactiva', 'Interactive') : phase === 1 && delivery.htmlReady ? c('Contenido visible, sin interacción', 'Content visible, no interaction') : c('Sin contenido', 'No content'));
  const count = t(c(`Bloques con JavaScript: ${hydrated.length} de ${BLOCKS.length}`, `Blocks with JavaScript: ${hydrated.length} of ${BLOCKS.length}`));

  return (
    <div className="lesson lesson--side">
      <div className="lesson__panel">
        <Choices
          legend={t(c('Forma de entrega', 'Delivery method'))}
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
          <Tradeoffs {...delivery.tradeoffs} />
        </div>
        <div className="actions">
          <Button onClick={() => setRun((r) => r + 1)}>{t(c('Cargar la página', 'Load the page'))}</Button>
          <RevealIslands />
        </div>
      </div>
      <Stage
        world="white"
        studio
        className="lesson__stage"
        label={`${t(c('Tableta con una página de cinco bloques', 'Tablet with a page of five blocks'))}. ${status}. ${count}.`}
        bounds={{ center: [0, 0.5, 0], size: [6.1, 1.1, 4.8] }}
        view={[-0.3, 1.0, 1]}
      >
        <PageDevice delivery={delivery} hydrated={hydrated} phase={phase} />
      </Stage>
    </div>
  );
}

/** Tablet lying flat with the page on it. Every block that runs JavaScript has a lit sheet above. */
function PageDevice({ delivery, hydrated, phase }: { delivery: Delivery; hydrated: BlockId[]; phase: Phase }) {
  const t = useT();
  const here = phase === 2 || (phase === 1 && delivery.htmlReady);
  const names = BLOCKS.map((block) => t(block.name));
  return (
    <>
      <Box size={[W + 0.42, 0.16, D + 0.42]} radius={0.075}><Metal color="#8f98a7" roughness={0.36} /></Box>
      <mesh position-y={0.163} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[W + 0.3, D + 0.3]} /><meshStandardMaterial color="#05070a" roughness={0.25} /></mesh>
      <Screen flat size={[W, D]} position={[0, 0.167, 0]} px={210} deps={[here, ...names]} draw={(g, w, h) => drawPage(g, w, h, here ? names : null)} />
      {BLOCKS.map((block, i) => {
        const [x, z, w, d] = LAYOUT[block.id];
        const alive = phase === 2 && hydrated.includes(block.id);
        const file = t(block.script);
        return (
          <Glide key={block.id} position={[x, alive ? RAISED : 0.2, z]} scale={alive ? 1 : 0} delay={alive ? i * 0.1 : 0} stiffness={90} damping={0.9}>
            <GlassSheet
              flat
              size={[w, d]}
              tint={SIGNAL.yours}
              opacity={0.42}
              px={190}
              deps={[file]}
              draw={(g, cw, ch) => {
                g.strokeStyle = SIGNAL.yours;
                g.lineWidth = 9;
                g.strokeRect(4.5, 4.5, cw - 9, ch - 9);
                fillRound(g, 26, 24, Math.min(cw - 52, file.length * 23 + 44), 58, 6, '#04122e');
                print(g, file, 48, 54, { size: 34, color: '#ffd672', font: MONO, weight: 550, max: cw - 96 });
              }}
            />
          </Glide>
        );
      })}
    </>
  );
}

/** The sample article page, or an empty document while there is no HTML. */
function drawPage(g: G, w: number, h: number, names: string[] | null) {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  if (!names) return;
  const u = w / W;
  const box = (id: BlockId) => {
    const [x, z, bw, bd] = LAYOUT[id];
    return { x: (x - bw / 2 + W / 2) * u, y: (z - bd / 2 + D / 2) * u, w: bw * u, h: bd * u };
  };
  const bar = (x: number, y: number, bw: number, bh: number, color: string) => fillRound(g, x, y, bw, bh, Math.min(5, bh / 2), color);
  const [search, menu, article, carousel, footer] = names as [string, string, string, string, string];

  let b = box('header');
  bar(b.x, b.y, b.w, b.h, '#04122e');
  bar(b.x + b.w * 0.3, b.y + b.h * 0.26, b.w * 0.6, b.h * 0.48, '#ffffff');
  print(g, search, b.x + b.w * 0.33, b.y + b.h * 0.51, { size: b.h * 0.24, color: '#6f82a6', weight: 500 });
  bar(b.x + b.w * 0.04, b.y + b.h * 0.34, b.w * 0.16, b.h * 0.32, '#5f8df0');

  b = box('sidebar');
  bar(b.x, b.y, b.w, b.h, '#edf3fd');
  print(g, menu, b.x + 22, b.y + 40, { size: 32, color: '#04122e', weight: 700 });
  for (let i = 0; i < 6; i++) bar(b.x + 22, b.y + 88 + i * 58, b.w * (0.72 - (i % 3) * 0.12), 16, '#9fb2d6');

  b = box('article');
  print(g, article, b.x + 10, b.y + 34, { size: 46, color: '#04122e', weight: 740 });
  for (let i = 0; i < 4; i++) bar(b.x + 10, b.y + 88 + i * 42, b.w * (i === 3 ? 0.5 : 0.94 - (i % 2) * 0.05), 15, '#b9c7e2');

  b = box('carousel');
  print(g, carousel, b.x + 10, b.y + 18, { size: 26, color: '#3c4e70', weight: 600 });
  for (let i = 0; i < 3; i++) {
    const cw = b.w / 3 - 14;
    bar(b.x + 7 + i * (cw + 14), b.y + 42, cw, b.h - 50, ['#8fb4f3', '#5f8df0', '#bcd2f7'][i]!);
  }

  b = box('footer');
  bar(b.x, b.y, b.w, b.h, '#dbe7fb');
  print(g, footer, b.x + 26, b.y + b.h / 2, { size: 30, color: '#3c4e70' });
  for (let i = 0; i < 3; i++) bar(b.x + b.w * (0.45 + i * 0.18), b.y + b.h * 0.43, b.w * 0.12, 14, '#9fb2d6');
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
      <SecondaryButton onClick={() => setShown((s) => !s)}>{t(shown ? c('Ocultar las islas', 'Hide the islands') : c('Ver las islas de esta página', 'Show the islands on this page'))}</SecondaryButton>
      <p className="islands__note" aria-live="polite">{shown ? t(c(`Esta página tiene ${count} islas, marcadas en amarillo. Todo lo demás es HTML.`, `This page has ${count} islands, marked in yellow. Everything else is HTML.`)) : ''}</p>
    </>
  );
}
