import { useEffect, useRef, useState } from 'react';
import { localized, useT } from '@/i18n/react';
import { c } from '@/i18n/text';
import { describeLayers, LAYERS, type LayerId, type PageLayers } from '@/domain/pageLayers';
import { fillRound, print, printCode, SIGNAL } from '@/scene/draw';
import { GlassSheet, Monitor } from '@/scene/hardware';
import { Glide } from '@/scene/motion';
import { drawShop, shopCopy } from '@/scene/shop';
import { Stage, type Bounds } from '@/scene/Stage';
import { SecondaryButton, Toggles } from '@/ui/controls';
import { useNarrow } from '@/ui/useNarrow';

const WIDE: Bounds = { center: [1.15, 1.95, 0.2], size: [8.6, 4, 1.4] };
const SCREEN: Bounds = { center: [0, 2.05, 0], size: [5.4, 3.4, 0.6] };
const SHEET: [number, number] = [2.75, 1.16];

export default localized(LayersLesson);

function LayersLesson() {
  const t = useT();
  const narrow = useNarrow();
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
        studio
        className="lesson__stage"
        label={`${t(c('Monitor con una página de producto. Capas activas', 'Monitor with a product page. Active layers'))}: ${LAYERS.filter((l) => layers[l.id]).map((l) => l.name).join(', ') || 0}. ${t(describeLayers(layers))}`}
        bounds={narrow ? SCREEN : WIDE}
        view={[-0.2, 0.14, 1]}
      >
        <PageScene layers={layers} cart={cart} down={down} files={!narrow} />
      </Stage>
      <div className="lesson__panel">
        <Toggles
          legend={t(c('Capas de la página', 'Page layers'))}
          showLegend
          options={LAYERS.map((l) => ({ value: l.id, label: l.name, hint: t(l.role) }))}
          values={LAYERS.filter((l) => layers[l.id]).map((l) => l.id)}
          onToggle={toggle}
        />
        <div className="result layers__result" aria-live="polite">
          <p>{t(ignored ? c('El clic no tuvo efecto. Sin JavaScript no hay código que lo atienda.', 'The click had no effect. Without JavaScript there is no code to handle it.') : describeLayers(layers))}</p>
          {cart > 0 && <p><strong>{t(c('Productos en el carrito', 'Products in the cart'))}: {cart}</strong></p>}
        </div>
        <SecondaryButton onClick={press} disabled={!layers.html}>{t(c('Hacer clic en "Comprar"', 'Click "Buy"'))}</SecondaryButton>
      </div>
    </div>
  );
}

function PageScene({ layers, cart, down, files }: { layers: PageLayers; cart: number; down: boolean; files: boolean }) {
  const t = useT();
  const copy = shopCopy(t);
  const sheets: { id: LayerId; file: string; code: string }[] = [
    { id: 'html', file: 'index.html', code: `<h1>${copy.title}</h1>\n<p>${copy.price}</p>\n<button>${copy.buy}</button>` },
    { id: 'css', file: 'styles.css', code: 'button {\n  background: #005cfd;\n  color: white; }' },
    { id: 'js', file: 'app.js', code: t(c('button.onclick = () => {\n  carrito.agregar(tenis);\n};', 'button.onclick = () => {\n  cart.add(sneakers);\n};')) },
  ];
  return (
    <>
      <Monitor size={[5.2, 2.93]} position={[0, 0, 0]} lift={0.7} screen={{ draw: (g, w, h) => drawShop(g, w, h, copy, layers, { cart, pressed: down }), deps: [layers.html, layers.css, layers.js, cart, down, copy.title] }} />
      {/* Source files in front of the page: a lit sheet is one the browser received. */}
      {files && sheets.map(({ id, file, code }, i) => {
        const on = layers[id];
        return (
          <Glide key={id} position={[on ? 3.95 : 4.25, 3.3 - i * 1.32, on ? 0.65 : 0]} stiffness={90} damping={0.9}>
            <GlassSheet
              size={SHEET}
              tint={on ? '#0b2f78' : '#33476b'}
              opacity={on ? 0.94 : 0.8}
              deps={[on, code]}
              draw={(g, w, h) => {
                fillRound(g, 0, 0, 12, h, 0, on ? SIGNAL.live : '#8fa3c9');
                print(g, file, 44, 44, { size: 32, color: on ? '#ffffff' : '#dbe4f6', weight: 680 });
                g.globalAlpha = on ? 1 : 0.75;
                printCode(g, code, 44, 116, 36, { max: w - 76, leading: 1.65 });
                g.globalAlpha = 1;
              }}
            />
          </Glide>
        );
      })}
    </>
  );
}
