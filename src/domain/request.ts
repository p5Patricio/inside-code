import { c, type Copy } from '@/i18n/text';

export type Place = 'browser' | 'server' | 'database';

export interface RequestStep {
  id: string;
  title: Copy;
  text: Copy;
  /** What actually travels or runs at this moment. */
  message: Copy;
  /** Where the piece is when the step ends. */
  at: Place;
}

export const REQUEST_STEPS: RequestStep[] = [
  {
    id: 'ask',
    title: c('Solicitud', 'Request'),
    text: c('Escribes una dirección y el navegador envía una petición HTTP por internet para pedir ese contenido al servidor.', 'You type an address and the browser sends an HTTP request over the internet to ask the server for that content.'),
    message: c('GET /productos HTTP/1.1\nHost: tienda.example', 'GET /products HTTP/1.1\nHost: shop.example'),
    at: 'browser',
  },
  {
    id: 'receive',
    title: c('Recepción', 'Reception'),
    text: c('El servidor es otra computadora que espera peticiones. Ahí corre el backend (Node.js, Python, Go, Java), que decide qué código atiende esa dirección y comprueba los permisos.', 'The server is another computer that waits for requests. The backend runs there (Node.js, Python, Go, Java), decides which code handles that address and checks permissions.'),
    message: c('app.get("/productos", mostrarProductos)', 'app.get("/products", showProducts)'),
    at: 'server',
  },
  {
    id: 'query',
    title: c('Consulta de datos', 'Data query'),
    text: c('Los productos no están en el código, sino en la base de datos. Solo el servidor habla con ella; el navegador nunca lo hace directamente.', 'The products are not in the code but in the database. Only the server talks to it; the browser never does so directly.'),
    message: c('SELECT nombre, precio FROM productos;', 'SELECT name, price FROM products;'),
    at: 'database',
  },
  {
    id: 'build',
    title: c('Respuesta', 'Response'),
    text: c('Con esos datos, el servidor genera el HTML y lo devuelve. El navegador pide después los archivos de CSS y JavaScript que ese HTML menciona.', 'With that data, the server generates the HTML and sends it back. The browser then asks for the CSS and JavaScript files that HTML mentions.'),
    message: c('HTTP/1.1 200 OK\nContent-Type: text/html', 'HTTP/1.1 200 OK\nContent-Type: text/html'),
    at: 'server',
  },
  {
    id: 'paint',
    title: c('Visualización', 'Rendering'),
    text: c('El navegador interpreta el HTML, le aplica el CSS y ejecuta el JavaScript. Solo entonces ves la página completa y puedes usarla.', 'The browser reads the HTML, applies the CSS and runs the JavaScript. Only then do you see the complete page and can use it.'),
    message: c('<h1>Productos</h1>\n<button>Comprar</button>', '<h1>Products</h1>\n<button>Buy</button>'),
    at: 'browser',
  },
];
