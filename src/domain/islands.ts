export type BlockId = 'header' | 'sidebar' | 'article' | 'carousel' | 'footer';
export type DeliveryId = 'spa' | 'ssr' | 'islands';

export interface Block {
  id: BlockId;
  name: string;
  interactive: boolean;
}

export const BLOCKS: Block[] = [
  { id: 'header', name: 'Buscador', interactive: true },
  { id: 'sidebar', name: 'Menú', interactive: false },
  { id: 'article', name: 'Artículo', interactive: false },
  { id: 'carousel', name: 'Carrusel', interactive: true },
  { id: 'footer', name: 'Pie', interactive: false },
];

export interface Delivery {
  id: DeliveryId;
  name: string;
  example: string;
  /** Does the HTML arrive already filled? */
  htmlReady: boolean;
  explanation: string;
}

export const DELIVERIES: Delivery[] = [
  {
    id: 'spa',
    name: 'Todo en el navegador',
    example: 'React solo',
    htmlReady: false,
    explanation: 'Llega una página vacía y JavaScript construye cada bloque en tu celular. Hasta que termina, no ves nada.',
  },
  {
    id: 'ssr',
    name: 'Armado en el servidor',
    example: 'Next.js, Nuxt',
    htmlReady: true,
    explanation: 'La página llega lista para leer. Después baja el JavaScript para dar vida a los bloques, incluso a los que no lo necesitan. Las versiones recientes de Next.js permiten dejar partes solo en el servidor.',
  },
  {
    id: 'islands',
    name: 'Islas',
    example: 'Astro',
    htmlReady: true,
    explanation: 'La página llega lista y solo los bloques interactivos cargan JavaScript. El artículo, el menú y el pie se quedan como HTML.',
  },
];

/** Blocks that download JavaScript under each delivery. */
export const hydratedBlocks = (delivery: DeliveryId): BlockId[] =>
  BLOCKS.filter((b) => delivery !== 'islands' || b.interactive).map((b) => b.id);
