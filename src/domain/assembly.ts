import { c, type Copy, type Label } from '@/i18n/text';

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
  /** Text on the three bays, left to right. */
  bays: [Label, Label, Label];
  /** Text on the beam that holds everything. */
  beam: Label;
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
    explanation: c('La estructura es tuya, en amarillo. Tomas una pieza hecha y la colocas donde la necesitas.', 'The structure is yours, in yellow. You take a ready-made part and put it where you need it.'),
    code: c('import { format } from "date-fns";\n\n// tú decides cuándo usarla\nformat(hoy, "dd/MM/yyyy");', 'import { format } from "date-fns";\n\n// you decide when to use it\nformat(today, "dd/MM/yyyy");'),
    takeAway: c('Quitar la librería', 'Take the library away'),
    putBack: c('Volver a poner la librería', 'Put the library back'),
    removed: c('Queda un hueco y tu estructura sigue en pie. Pones otra librería, o escribes esa parte tú.', 'It leaves a gap and your structure still stands. You add another library, or write that part yourself.'),
    bays: [products, 'date-fns', cart],
    beam: project,
  },
  {
    id: 'styles',
    name: c('Librería de estilos', 'Styling library'),
    examples: 'Tailwind CSS, Bootstrap',
    rule: c('Se ocupa de cómo se ve', 'It takes care of how it looks'),
    explanation: c('Es pintura. Trae colores, tamaños y espacios ya decididos para no escribir todo el CSS a mano. Algunas, como Bootstrap, suman un poco de JavaScript para menús y ventanas.', 'It is paint. It brings colours, sizes and spacing already decided so you do not write all the CSS by hand. Some, like Bootstrap, add a little JavaScript for menus and dialogs.'),
    code: c('<!-- clases de Tailwind -->\n<button class="bg-blue-600 px-4 py-2">\n  Comprar\n</button>', '<!-- Tailwind classes -->\n<button class="bg-blue-600 px-4 py-2">\n  Buy\n</button>'),
    takeAway: c('Quitar los estilos', 'Take the styles away'),
    putBack: c('Volver a poner los estilos', 'Put the styles back'),
    removed: c('Tu estructura y tu lógica siguen ahí, solo que sin pintar.', 'Your structure and your logic are still there, only unpainted.'),
    bays: [products, c('Fechas', 'Dates'), cart],
    beam: project,
  },
  {
    id: 'framework',
    name: c('Framework', 'Framework'),
    examples: 'Angular, Next.js, Django',
    rule: c('Él te llama a ti', 'It calls you'),
    explanation: c('Ahora la estructura es suya y trae huecos con forma definida. Tú llenas los huecos con tu código, y él decide cuándo ejecutarlo.', 'Now the structure belongs to the framework, and it has gaps with a set shape. You fill the gaps with your code, and it decides when to run it.'),
    code: c('// app/productos/page.tsx\n// Next.js busca este archivo y lo ejecuta\nexport default function Page() {\n  return <h1>Productos</h1>;\n}', '// app/products/page.tsx\n// Next.js looks for this file and runs it\nexport default function Page() {\n  return <h1>Products</h1>;\n}'),
    takeAway: c('Quitar el framework', 'Take the framework away'),
    putBack: c('Volver a poner el framework', 'Put the framework back'),
    removed: c('Tu código queda suelto. Estaba escrito para esos huecos, así que cambiar de framework suele obligarte a reescribir mucho.', 'Your code is left loose. It was written for those gaps, so changing frameworks usually means rewriting a lot.'),
    bays: [c('Rutas', 'Routes'), c('Páginas', 'Pages'), c('Datos', 'Data')],
    beam: 'Next.js',
  },
];
