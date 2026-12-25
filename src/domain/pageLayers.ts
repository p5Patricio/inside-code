export interface PageLayers {
  html: boolean;
  css: boolean;
  js: boolean;
}

export type LayerId = keyof PageLayers;

export const LAYERS: { id: LayerId; name: string; role: string }[] = [
  { id: 'html', name: 'HTML', role: 'Qué hay' },
  { id: 'css', name: 'CSS', role: 'Cómo se ve' },
  { id: 'js', name: 'JavaScript', role: 'Qué hace' },
];

/** What the visitor would find with this combination of layers. */
export function describeLayers({ html, css, js }: PageLayers): string {
  if (!html && (css || js)) {
    return css && js
      ? 'Pintura y motor, pero ninguna pieza. Sin HTML no hay nada que pintar ni que mover.'
      : css
        ? 'Solo pintura. Sin HTML, el CSS no tiene nada que vestir.'
        : 'Solo motor. Sin HTML, JavaScript tendría que fabricar cada pieza él mismo. Así trabaja React en el navegador.';
  }
  if (!html) return 'Página en blanco. Activa HTML para poner las piezas.';
  if (css && js) return 'Página completa. Presiona el botón de compra: ahora responde.';
  if (css) return 'Se ve terminada, pero el botón no hace nada. Muchas páginas no necesitan más que esto.';
  if (js) return 'El botón funciona, aunque se ve como un documento de 1995.';
  return 'Todas las piezas están ahí, una debajo de otra y sin estilo. Ya se puede leer.';
}
