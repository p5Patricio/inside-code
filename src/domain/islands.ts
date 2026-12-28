import { c, type Copy, type Label } from '@/i18n/text';
import type { Tradeoffs } from './tradeoffs';

export type BlockId = 'header' | 'sidebar' | 'article' | 'carousel' | 'footer';
export type DeliveryId = 'spa' | 'ssr' | 'islands';

export interface Block {
  id: BlockId;
  name: Copy;
  interactive: boolean;
  /** File that makes it interactive. */
  script: Copy;
}

export const BLOCKS: Block[] = [
  { id: 'header', name: c('Buscador', 'Search'), interactive: true, script: c('buscador.js', 'search.js') },
  { id: 'sidebar', name: c('Menú', 'Menu'), interactive: false, script: c('menu.js', 'menu.js') },
  { id: 'article', name: c('Artículo', 'Article'), interactive: false, script: c('articulo.js', 'article.js') },
  { id: 'carousel', name: c('Carrusel', 'Carousel'), interactive: true, script: c('carrusel.js', 'carousel.js') },
  { id: 'footer', name: c('Pie', 'Footer'), interactive: false, script: c('pie.js', 'footer.js') },
];

export interface Delivery {
  id: DeliveryId;
  name: Copy;
  example: Label;
  /** Does the HTML arrive already filled? */
  htmlReady: boolean;
  explanation: Copy;
  tradeoffs: Tradeoffs;
}

export const DELIVERIES: Delivery[] = [
  {
    id: 'spa',
    name: c('Renderizado en el navegador', 'Browser rendering'),
    example: c('React sin framework', 'React without a framework'),
    htmlReady: false,
    explanation: c('Llega un HTML casi vacío y JavaScript construye cada bloque en el dispositivo. Hasta que se ejecuta, no hay contenido.', 'An almost empty HTML arrives and JavaScript builds every block on the device. Until it runs, there is no content.'),
    tradeoffs: {
      gains: [c('Una vez cargada, cambia de vista sin pedir la página completa de nuevo.', 'Once loaded, it changes views without asking for the whole page again.')],
      costs: [c('El JavaScript tiende a crecer con la aplicación y la vuelve más lenta de usar.', 'The JavaScript tends to grow with the application and makes it slower to use.')],
    },
  },
  {
    id: 'ssr',
    name: c('Renderizado en el servidor', 'Server rendering'),
    example: 'Next.js, Nuxt',
    htmlReady: true,
    explanation: c('La página llega lista para leer. En su forma clásica, después baja el JavaScript de todos los bloques, incluso de los que no lo necesitan. Next.js ya permite dejar partes solo en el servidor.', 'The page arrives ready to read. In its classic form, the JavaScript for every block comes next, even for those that do not need it. Next.js now lets you keep parts only on the server.'),
    tradeoffs: {
      gains: [c('El contenido se ve antes, incluso si el JavaScript aún no termina de cargar.', 'Content shows up earlier, even if the JavaScript has not finished loading.')],
      costs: [c('Generar cada página en el servidor toma tiempo y puede retrasar la primera respuesta.', 'Generating each page on the server takes time and can delay the first response.')],
    },
  },
  {
    id: 'islands',
    name: c('Arquitectura de islas', 'Islands architecture'),
    example: 'Astro',
    htmlReady: true,
    explanation: c('La página llega lista y solo los bloques interactivos cargan JavaScript. El artículo, el menú y el pie se quedan como HTML.', 'The page arrives ready and only the interactive blocks load JavaScript. The article, the menu and the footer stay as HTML.'),
    tradeoffs: {
      gains: [c('Envía JavaScript solo donde hay interacción.', 'It sends JavaScript only where there is interaction.')],
      costs: [c('Las islas están aisladas: compartir datos entre ellas requiere una herramienta adicional.', 'Islands are isolated: sharing data between them requires an additional tool.')],
    },
  },
];

/** Blocks that download JavaScript under each delivery. */
export const hydratedBlocks = (delivery: DeliveryId): BlockId[] =>
  BLOCKS.filter((b) => delivery !== 'islands' || b.interactive).map((b) => b.id);
