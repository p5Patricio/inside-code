import { c, type Copy } from '@/i18n/text';

export interface PageLayers {
  html: boolean;
  css: boolean;
  js: boolean;
}

export type LayerId = keyof PageLayers;

export const LAYERS: { id: LayerId; name: string; role: Copy }[] = [
  { id: 'html', name: 'HTML', role: c('Contenido', 'Content') },
  { id: 'css', name: 'CSS', role: c('Diseño', 'Design') },
  { id: 'js', name: 'JavaScript', role: c('Comportamiento', 'Behaviour') },
];

/** What the visitor would find with this combination of layers. */
export function describeLayers({ html, css, js }: PageLayers): Copy {
  if (!html) {
    if (css && js) return c('Hay estilos y código, pero ningún contenido. Sin HTML no hay elementos que mostrar.', 'There are styles and code, but no content. Without HTML there are no elements to show.');
    if (css) return c('Las reglas de estilo están cargadas, pero sin HTML no tienen a qué aplicarse.', 'The style rules are loaded, but without HTML they have nothing to apply to.');
    if (js) return c('JavaScript tendría que crear cada elemento por su cuenta. Así trabaja React cuando se ejecuta solo en el navegador.', 'JavaScript would have to create every element on its own. That is how React works when it runs only in the browser.');
    return c('La página está vacía. Activa HTML para agregar el contenido.', 'The page is empty. Turn on HTML to add the content.');
  }
  if (css && js) return c('Página completa: contenido, diseño y comportamiento. El botón de compra ya responde.', 'Complete page: content, design and behaviour. The buy button now responds.');
  if (css) return c('El diseño está terminado, pero el botón no hace nada. Muchas páginas informativas no necesitan más.', 'The design is finished, but the button does nothing. Many informational pages need no more.');
  if (js) return c('El botón funciona, pero la página conserva el aspecto predeterminado del navegador.', 'The button works, but the page keeps the default look of the browser.');
  return c('El contenido ya está y se puede leer, con el aspecto predeterminado del navegador.', 'The content is there and can be read, with the default look of the browser.');
}
