export type Place = 'browser' | 'server' | 'database';

export interface RequestStep {
  id: string;
  title: string;
  text: string;
  /** Where the piece is when the step ends. */
  at: Place;
  carries: 'request' | 'query' | 'data' | 'page' | 'painted';
}

export const REQUEST_STEPS: RequestStep[] = [
  {
    id: 'ask',
    title: 'Escribes una dirección',
    text: 'Tu navegador no tiene la página. Arma una petición y la manda por internet: "dame /productos".',
    at: 'browser',
    carries: 'request',
  },
  {
    id: 'receive',
    title: 'El servidor la recibe',
    text: 'Es otra computadora, siempre encendida. Ahí corre tu backend: Node.js, Python, Go, Java. Revisa qué pides y si tienes permiso.',
    at: 'server',
    carries: 'request',
  },
  {
    id: 'query',
    title: 'Consulta la base de datos',
    text: 'Los productos no viven en el código. El servidor los pide a la base de datos, que solo habla con él y nunca contigo.',
    at: 'database',
    carries: 'query',
  },
  {
    id: 'build',
    title: 'Arma la respuesta',
    text: 'Con los datos en la mano, el servidor construye la página y la separa en tres piezas: HTML, CSS y JavaScript.',
    at: 'server',
    carries: 'data',
  },
  {
    id: 'paint',
    title: 'El navegador la dibuja',
    text: 'Llegan las tres piezas y el navegador las encaja: estructura, apariencia y comportamiento.',
    at: 'browser',
    carries: 'painted',
  },
];
