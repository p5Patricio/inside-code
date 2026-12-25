export type AssemblyId = 'library' | 'styles' | 'framework';

export interface Assembly {
  id: AssemblyId;
  name: string;
  examples: string;
  rule: string;
  explanation: string;
  code: string;
  /** What happens to the project when you take it away. */
  removed: string;
  /** Text on the three bays, left to right. */
  bays: [string, string, string];
  /** Text on the beam that holds everything. */
  beam: string;
}

export const ASSEMBLIES: Assembly[] = [
  {
    id: 'library',
    name: 'Librería',
    examples: 'React, Three.js, date-fns',
    rule: 'Tú la llamas a ella',
    explanation: 'La estructura es tuya, en amarillo. Tomas una pieza hecha y la colocas donde la necesitas.',
    code: 'import { format } from "date-fns";\n\n// tú decides cuándo usarla\nformat(hoy, "dd/MM/yyyy");',
    removed: 'Queda un hueco y tu estructura sigue en pie. Pones otra librería, o escribes esa parte tú.',
    bays: ['Productos', 'date-fns', 'Carrito'],
    beam: 'Tu proyecto',
  },
  {
    id: 'styles',
    name: 'Librería de estilos',
    examples: 'Tailwind CSS, Bootstrap',
    rule: 'Solo cambia cómo se ve',
    explanation: 'Es pintura. Trae colores, tamaños y espacios ya decididos para no escribir todo el CSS a mano. No decide cómo funciona tu página.',
    code: '<!-- clases de Tailwind -->\n<button class="bg-blue-600 px-4 py-2">\n  Comprar\n</button>',
    removed: 'Todo sigue funcionando igual, solo que sin pintar.',
    bays: ['Productos', 'Fechas', 'Carrito'],
    beam: 'Tu proyecto',
  },
  {
    id: 'framework',
    name: 'Framework',
    examples: 'Angular, Next.js, Django',
    rule: 'Él te llama a ti',
    explanation: 'Ahora la estructura es suya y trae huecos con forma definida. Tú llenas los huecos con tu código, y él decide cuándo ejecutarlo.',
    code: '// app/productos/page.tsx\n// Next.js busca este archivo y lo ejecuta\nexport default function Page() {\n  return <h1>Productos</h1>;\n}',
    removed: 'Tu código queda suelto. Estaba escrito para esos huecos, así que cambiar de framework casi siempre es reescribir.',
    bays: ['Rutas', 'Páginas', 'Datos'],
    beam: 'Next.js',
  },
];
