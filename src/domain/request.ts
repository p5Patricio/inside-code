import { c, type Copy } from '@/i18n/text';

export type Place = 'browser' | 'server' | 'database';

export interface RequestStep {
  id: string;
  title: Copy;
  text: Copy;
  /** Where the piece is when the step ends. */
  at: Place;
  carries: 'request' | 'query' | 'data' | 'page' | 'painted';
}

export const REQUEST_STEPS: RequestStep[] = [
  {
    id: 'ask',
    title: c('Escribes una dirección', 'You type an address'),
    text: c('Tu navegador no tiene la página. Arma una petición y la manda por internet: "dame /productos".', 'Your browser does not have the page. It puts together a request and sends it over the internet: "give me /products".'),
    at: 'browser',
    carries: 'request',
  },
  {
    id: 'receive',
    title: c('El servidor la recibe', 'The server receives it'),
    text: c('Es otra computadora, que espera peticiones. Ahí corre tu backend: Node.js, Python, Go, Java. Revisa qué pides y si tienes permiso.', 'It is another computer, waiting for requests. Your backend runs there: Node.js, Python, Go, Java. It checks what you ask for and whether you are allowed to see it.'),
    at: 'server',
    carries: 'request',
  },
  {
    id: 'query',
    title: c('Consulta la base de datos', 'It asks the database'),
    text: c('En una tienda, los productos no viven en el código. El servidor los pide a la base de datos, y tu navegador nunca habla con ella directamente.', 'In a store, the products do not live in the code. The server asks the database for them, and your browser never talks to it directly.'),
    at: 'database',
    carries: 'query',
  },
  {
    id: 'build',
    title: c('Arma la respuesta', 'It builds the answer'),
    text: c('Con los datos en la mano, el servidor construye el HTML. Junto con él viajan los archivos de CSS y JavaScript.', 'With the data in hand, the server builds the HTML. The CSS and JavaScript files travel along with it.'),
    at: 'server',
    carries: 'data',
  },
  {
    id: 'paint',
    title: c('El navegador la dibuja', 'The browser draws it'),
    text: c('Llegan las tres piezas y el navegador las encaja: estructura, apariencia y comportamiento.', 'The three pieces arrive and the browser fits them together: structure, appearance and behaviour.'),
    at: 'browser',
    carries: 'painted',
  },
];
