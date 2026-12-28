import { c, type Copy, type Label } from '@/i18n/text';
import type { Tradeoffs } from './tradeoffs';

export type AssemblyId = 'library' | 'styles' | 'framework';

export interface Assembly {
  id: AssemblyId;
  name: Copy;
  examples: string;
  rule: Copy;
  explanation: Copy;
  code: Copy;
  takeAway: Copy;
  putBack: Copy;
  /** What happens to the project when you take it away. */
  removed: Copy;
  /** Names of the three cards, left to right. */
  cards: [Label, Label, Label];
  /** Name of the chip that runs the main board. */
  host: Label;
  tradeoffs: Tradeoffs;
}

const products = c('Productos', 'Products');
const cart = c('Carrito', 'Cart');
const project = c('Tu proyecto', 'Your project');

export const ASSEMBLIES: Assembly[] = [
  {
    id: 'library',
    name: c('Librería', 'Library'),
    examples: 'React, Three.js, date-fns',
    rule: c('Tú la llamas a ella', 'You call it'),
    explanation: c('La placa base es tu proyecto. La librería es una tarjeta más: tu código la llama cuando la necesita y ella devuelve un resultado.', 'The main board is your project. The library is one more card: your code calls it when needed and it returns a result.'),
    code: c('import { format } from "date-fns";\n\n// tú decides cuándo llamarla\nformat(hoy, "dd/MM/yyyy");', 'import { format } from "date-fns";\n\n// you decide when to call it\nformat(today, "dd/MM/yyyy");'),
    takeAway: c('Retirar la librería', 'Remove the library'),
    putBack: c('Instalar la librería', 'Install the library'),
    removed: c('Queda una ranura libre y el resto sigue funcionando. Puedes instalar otra librería o escribir esa parte tú.', 'It leaves a free slot and the rest keeps working. You can install another library or write that part yourself.'),
    cards: [products, 'date-fns', cart],
    host: project,
    tradeoffs: {
      gains: [c('Resuelve un problema concreto y se puede cambiar sin rehacer el proyecto.', 'It solves one specific problem and can be replaced without redoing the project.')],
      costs: [c('Tú decides y mantienes todo lo demás: rutas, datos y organización.', 'You decide and maintain everything else: routes, data and organisation.')],
    },
  },
  {
    id: 'styles',
    name: c('Librería de estilos', 'Styling library'),
    examples: 'Tailwind CSS, Bootstrap',
    rule: c('Define el aspecto', 'It defines the look'),
    explanation: c('Es la carcasa de tus tarjetas: aporta colores, tamaños y espacios ya definidos. Algunas, como Bootstrap, agregan también JavaScript para menús y ventanas.', 'It is the casing of your cards: it provides colours, sizes and spacing already defined. Some, like Bootstrap, also add JavaScript for menus and dialogs.'),
    code: c('<!-- clases de Tailwind -->\n<button class="bg-blue-600 px-4 py-2">\n  Comprar\n</button>', '<!-- Tailwind classes -->\n<button class="bg-blue-600 px-4 py-2">\n  Buy\n</button>'),
    takeAway: c('Retirar los estilos', 'Remove the styles'),
    putBack: c('Aplicar los estilos', 'Apply the styles'),
    removed: c('Tu estructura y tu lógica siguen intactas. Solo se pierde el diseño.', 'Your structure and your logic stay intact. Only the design is lost.'),
    cards: [products, c('Fechas', 'Dates'), cart],
    host: project,
    tradeoffs: {
      gains: [c('Diseñas más rápido y con medidas consistentes en todo el sitio.', 'You design faster and with consistent sizes across the site.')],
      costs: [c('Con clases de utilidad, el HTML se llena de nombres y hay patrones que se repiten.', 'With utility classes, the HTML fills up with names and some patterns repeat.')],
    },
  },
  {
    id: 'framework',
    name: c('Framework', 'Framework'),
    examples: 'Angular, Next.js, Django',
    rule: c('Él te llama a ti', 'It calls you'),
    explanation: c('La placa base es el framework. Trae ranuras con un formato definido: tú escribes las tarjetas y él decide cuándo ejecutarlas.', 'The main board is the framework. It comes with slots in a set format: you write the cards and it decides when to run them.'),
    code: c('// app/productos/page.tsx\n// Next.js busca este archivo y lo ejecuta\nexport default function Page() {\n  return <h1>Productos</h1>;\n}', '// app/products/page.tsx\n// Next.js looks for this file and runs it\nexport default function Page() {\n  return <h1>Products</h1>;\n}'),
    takeAway: c('Retirar el framework', 'Remove the framework'),
    putBack: c('Instalar el framework', 'Install the framework'),
    removed: c('Tu código se queda sin quien lo ejecute. Estaba escrito para ese formato, así que cambiar de framework suele implicar reescribir buena parte.', 'Your code is left with nothing to run it. It was written for that format, so changing frameworks usually means rewriting much of it.'),
    cards: [c('Rutas', 'Routes'), c('Páginas', 'Pages'), c('Datos', 'Data')],
    host: 'Next.js',
    tradeoffs: {
      gains: [c('Rutas, datos y estructura vienen resueltos, y todo el equipo sigue el mismo orden.', 'Routes, data and structure come solved, and the whole team follows the same order.')],
      costs: [c('Dependes de sus reglas y de sus versiones: salir de él cuesta.', 'You depend on its rules and its versions: leaving it is costly.')],
    },
  },
];
