import { c, type Copy } from '@/i18n/text';

export interface PageLayers {
  html: boolean;
  css: boolean;
  js: boolean;
}

export type LayerId = keyof PageLayers;

export const LAYERS: { id: LayerId; name: string; role: Copy }[] = [
  { id: 'html', name: 'HTML', role: c('Qué hay', 'What is there') },
  { id: 'css', name: 'CSS', role: c('Cómo se ve', 'How it looks') },
  { id: 'js', name: 'JavaScript', role: c('Qué hace', 'What it does') },
];

/** What the visitor would find with this combination of layers. */
export function describeLayers({ html, css, js }: PageLayers): Copy {
  if (!html) {
    if (css && js) return c('Pintura y motor, pero ninguna pieza. Sin HTML no hay nada que pintar ni que mover.', 'Paint and an engine, but no parts. Without HTML there is nothing to paint or move.');
    if (css) return c('Solo pintura. Sin HTML, el CSS no tiene nada que vestir.', 'Only paint. Without HTML, CSS has nothing to dress.');
    if (js) return c('Solo motor. Sin HTML, JavaScript tendría que fabricar cada pieza él mismo. Así trabaja React en el navegador.', 'Only an engine. Without HTML, JavaScript would have to build every part itself. That is how React works in the browser.');
    return c('Página en blanco. Activa HTML para poner las piezas.', 'Blank page. Turn on HTML to add the parts.');
  }
  if (css && js) return c('Página completa. Presiona el botón de compra: ahora responde.', 'Complete page. Press the buy button: now it answers.');
  if (css) return c('Se ve terminada, pero el botón no hace nada. Muchas páginas no necesitan más que esto.', 'It looks finished, but the button does nothing. Many pages need no more than this.');
  if (js) return c('El botón funciona, aunque se ve como un documento de 1995.', 'The button works, although it looks like a document from 1995.');
  return c('Todas las piezas están ahí, una debajo de otra y sin estilo. Ya se puede leer.', 'Every part is there, one below the other and unstyled. You can already read it.');
}
