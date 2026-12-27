import { useEffect, useRef, useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c, type Label } from '@/i18n/text';
import { describeLayers, LAYERS, type LayerId, type PageLayers } from '@/domain/pageLayers';
import { Glide } from '@/scene/motion';
import { INK, YOURS } from '@/scene/palette';
import { Block, Engraving, Piece } from '@/scene/parts';
import { Stage, useSceneInfo } from '@/scene/Stage';
import { MachineButton, Toggles } from '@/ui/controls';

/** [center x, center z, width, depth, height] on the page. */
type Box = [number, number, number, number, number];

interface PagePart {
  id: string;
  text: Label;
  /** Where the browser puts it by default: one after another. */
  plain: Box;
  /** Where CSS puts it. */
  styled: Box;
  color: string;
  ink: string;
}

const PARTS: PagePart[] = [
  { id: 'menu', text: c('Menú', 'Menu'), plain: [-1.75, -2.45, 1.5, 0.6, 0.12], styled: [0, -2.45, 5, 0.75, 0.22], color: INK, ink: '#ffffff' },
  { id: 'photo', text: c('Foto', 'Photo'), plain: [-1.35, -1.2, 2.3, 1.5, 0.12], styled: [-1.2, 0.45, 2.6, 3.9, 0.5], color: '#1463f5', ink: '#ffffff' },
  { id: 'title', text: c('Tenis azules', 'Blue sneakers'), plain: [-1.15, 0, 2.7, 0.6, 0.12], styled: [1.4, -0.85, 2.3, 0.95, 0.24], color: '#bcd2f7', ink: INK },
  { id: 'price', text: c('$1,299', '$79'), plain: [-1.65, 0.8, 1.7, 0.6, 0.12], styled: [1.1, 0.35, 1.7, 0.75, 0.24], color: '#bcd2f7', ink: INK },
  { id: 'button', text: c('Comprar', 'Buy'), plain: [-1.6, 1.6, 1.8, 0.6, 0.12], styled: [1.4, 1.8, 2.3, 1.1, 0.44], color: '#0038ad', ink: '#ffffff' },
];
const PAPER = 0.2;
const CART_SLOTS = 5;

export default localized(LayersLesson);

function LayersLesson() {
  const t = useT();
  const [layers, setLayers] = useState<PageLayers>({ html: true, css: false, js: false });
  const [cart, setCart] = useState(0);
  const [ignored, setIgnored] = useState(false);
  const [down, setDown] = useState(false);
  const release = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(release.current), []);

  const toggle = (id: LayerId) => {
    setLayers((current) => ({ ...current, [id]: !current[id] }));
    setIgnored(false);
    if (id !== 'css') setCart(0);
  };
  const press = () => {
    if (!layers.html) return;
    setDown(true);
    clearTimeout(release.current);
    release.current = setTimeout(() => setDown(false), 160);
    if (layers.js) setCart((n) => n + 1);
    else setIgnored(true);
  };

  return (
    <div className="lesson lesson--side lesson--reverse">
      <Stage
        world="white"
        className="lesson__stage"
        label={`${t(c('Una página de producto. Capas encendidas', 'A product page. Layers on'))}: ${LAYERS.filter((l) => layers[l.id]).map((l) => l.name).join(', ') || 0}. ${t(describeLayers(layers))}`}
        bounds={{ center: [0, 0.4, 0], size: [5.8, 1, 6.4] }}
        view={[-0.3, 1.25, 1]}
      >
        <PageScene layers={layers} cart={cart} down={down} onPress={press} />
      </Stage>
      <div className="lesson__panel">
        <Toggles
          legend={t(c('Enciende las capas', 'Turn the layers on'))}
          showLegend
          options={LAYERS.map((l) => ({ value: l.id, label: l.name, hint: t(l.role) }))}
          values={LAYERS.filter((l) => layers[l.id]).map((l) => l.id)}
          onToggle={toggle}
        />
        <div className="result layers__result" aria-live="polite">
          <p>{t(ignored ? c('Presionaste y no pasó nada. Sin JavaScript nadie escucha el clic.', 'You pressed it and nothing happened. Without JavaScript nobody hears the click.') : describeLayers(layers))}</p>
          {cart > 0 && <p><strong>{t(c('En el carrito', 'In the cart'))}: {cart}</strong></p>}
        </div>
        <MachineButton onClick={press} disabled={!layers.html}>{t(c('Presionar "Comprar"', 'Press "Buy"'))}</MachineButton>
      </div>
    </div>
  );
}

function PageScene({ layers, cart, down, onPress }: { layers: PageLayers; cart: number; down: boolean; onPress: () => void }) {
  const t = useT();
  const { colors } = useSceneInfo();
  const pose = (part: PagePart) => (layers.css ? part.styled : part.plain);
  const button = pose(PARTS[4]!);
  const cartX = layers.css ? 0.3 : -0.4;
  const first = Math.max(0, cart - CART_SLOTS);

  return (
    <>
      <Block size={[5.6, PAPER, 6.2]} color={colors.paper} radius={0.08} />
      {PARTS.map((part, i) => {
        const [x, z, w, d, h] = pose(part);
        const [, , w0, d0, h0] = part.plain;
        const sink = part.id === 'button' && down ? 0.45 : 1;
        return (
          <group key={part.id} onClick={part.id === 'button' ? onPress : undefined}>
            <Glide
              position={[x, PAPER, z]}
              scale={layers.html ? [w / w0, (h / h0) * sink, d / d0] : 0}
              delay={down ? 0 : i * 0.05}
              stiffness={part.id === 'button' ? 260 : 110}
              damping={0.78}
            >
              <Block size={[w0, h0, d0]} color={layers.css ? part.color : '#dde6f4'} radius={0.05} />
            </Glide>
            <Glide position={[x, PAPER + h * sink + 0.012, z]} scale={layers.html ? 1 : 0} delay={down ? 0 : i * 0.05} stiffness={part.id === 'button' ? 260 : 110} damping={0.78}>
              <Engraving
                key={String(layers.css)}
                text={t(part.text)}
                position={[part.id === 'menu' && layers.css ? -1.75 : 0, 0, 0]}
                size={layers.css && part.id !== 'menu' ? 0.44 : 0.34}
                maxWidth={w * 0.84}
                color={layers.css ? part.ink : INK}
                fixed
              />
            </Glide>
          </group>
        );
      })}

      {/* JavaScript waits next to the button and answers when you press it. */}
      <Glide position={[button[0] + (layers.html ? button[2] / 2 + (layers.css ? -0.1 : 0.45) : 1.6), PAPER + (layers.html && layers.css ? button[4] : 0), button[1] - (layers.css ? 0.35 : 0)]} scale={layers.js ? 1 : 0} stiffness={120} damping={0.6}>
        <Piece radius={0.24} position={[0, 0.24, 0]} />
      </Glide>
      {Array.from({ length: cart - first }, (_, n) => first + n).map((n) => (
        <Glide
          key={n}
          from={{ position: [button[0], 1.2, button[1]], scale: 0.4 }}
          position={[cartX + (n % CART_SLOTS) * 0.46, PAPER + (layers.css ? 0.22 : 0), -2.45]}
          stiffness={60}
          damping={0.72}
        >
          <Block size={[0.34, 0.34, 0.34]} color={YOURS} radius={0.1} />
        </Glide>
      ))}
    </>
  );
}
