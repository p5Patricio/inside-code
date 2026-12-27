import { c, type Copy, type Label } from '@/i18n/text';

export type BlockId = 'header' | 'sidebar' | 'article' | 'carousel' | 'footer';
export type DeliveryId = 'spa' | 'ssr' | 'islands';

export interface Block {
  id: BlockId;
  name: Copy;
  interactive: boolean;
}

export const BLOCKS: Block[] = [
  { id: 'header', name: c('Buscador', 'Search'), interactive: true },
  { id: 'sidebar', name: c('Menú', 'Menu'), interactive: false },
  { id: 'article', name: c('Artículo', 'Article'), interactive: false },
  { id: 'carousel', name: c('Carrusel', 'Carousel'), interactive: true },
  { id: 'footer', name: c('Pie', 'Footer'), interactive: false },
];

export interface Delivery {
  id: DeliveryId;
  name: Copy;
  example: Label;
  /** Does the HTML arrive already filled? */
  htmlReady: boolean;
  explanation: Copy;
}

export const DELIVERIES: Delivery[] = [
  {
    id: 'spa',
    name: c('Todo en el navegador', 'Everything in the browser'),
    example: c('React solo', 'React alone'),
    htmlReady: false,
    explanation: c('Llega una página casi vacía y JavaScript construye cada bloque en tu celular. Hasta que empieza, no ves nada.', 'An almost empty page arrives and JavaScript builds every block on your phone. Until it starts, you see nothing.'),
  },
  {
    id: 'ssr',
    name: c('Armado en el servidor', 'Built on the server'),
    example: 'Next.js, Nuxt',
    htmlReady: true,
    explanation: c('La página llega lista para leer. En su forma clásica, después baja el JavaScript de todos los bloques, incluso de los que no lo necesitan. Next.js ya permite dejar partes solo en el servidor.', 'The page arrives ready to read. In its classic form, the JavaScript for every block comes next, even for those that do not need it. Next.js now lets you keep parts only on the server.'),
  },
  {
    id: 'islands',
    name: c('Islas', 'Islands'),
    example: 'Astro',
    htmlReady: true,
    explanation: c('La página llega lista y solo los bloques interactivos cargan JavaScript. El artículo, el menú y el pie se quedan como HTML.', 'The page arrives ready and only the interactive blocks load JavaScript. The article, the menu and the footer stay as HTML.'),
  },
];

/** Blocks that download JavaScript under each delivery. */
export const hydratedBlocks = (delivery: DeliveryId): BlockId[] =>
  BLOCKS.filter((b) => delivery !== 'islands' || b.interactive).map((b) => b.id);
