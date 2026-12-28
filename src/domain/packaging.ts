import { c, type Copy, type Label } from '@/i18n/text';
import type { Tradeoffs } from './tradeoffs';

export type PartKind = 'yours' | 'machine' | 'borrowed';

/** A piece of the program, drawn as a chip on its board. */
export interface PackagePart {
  label: Label;
  note: Label;
  kind: PartKind;
  /** Centre, width and depth on the board, in scene units. */
  area: [number, number, number, number];
}

export interface PackagedApp {
  id: string;
  name: Label;
  hint: Copy;
  /** Width and depth of the board. Illustrative, ordered by what each program carries. */
  board: [number, number];
  parts: PackagePart[];
  explanation: Copy;
  tradeoffs: Tradeoffs;
}

const yourCode = c('Tu código', 'Your code');

export const KIND_LABEL: Record<PartKind, Copy> = {
  yours: yourCode,
  machine: c('Tu código, ya compilado', 'Your code, already compiled'),
  borrowed: c('Componentes de terceros incluidos', 'Third-party components included'),
};

export const PACKAGED_APPS: PackagedApp[] = [
  {
    id: 'rust',
    name: c('Rust o Go', 'Rust or Go'),
    hint: c('Solo tu programa', 'Only your program'),
    board: [1.7, 1.7],
    parts: [{ label: c('Tu programa', 'Your program'), note: c('Código máquina', 'Machine code'), kind: 'machine', area: [0, -0.08, 1.1, 0.95] }],
    explanation: c('El archivo contiene tu programa ya traducido a código máquina. Quien lo recibe puede abrirlo sin instalar Rust ni Go.', 'The file holds your program, already translated to machine code. Whoever receives it can open it without installing Rust or Go.'),
    tradeoffs: {
      gains: [c('Un solo archivo, sin dependencias que instalar.', 'A single file, with no dependencies to install.')],
      costs: [c('Hay que compilar una versión para cada sistema operativo y procesador.', 'You need to compile one version for each operating system and processor.')],
    },
  },
  {
    id: 'tauri',
    name: 'Tauri',
    hint: c('Desde unos 600 KB', 'From about 600 KB'),
    board: [2.5, 1.9],
    parts: [
      { label: c('Núcleo en Rust', 'Rust core'), note: c('Código máquina', 'Machine code'), kind: 'machine', area: [-0.52, -0.08, 1.02, 1.1] },
      { label: c('Interfaz', 'Interface'), note: 'HTML, CSS, JS', kind: 'yours', area: [0.62, -0.08, 0.86, 0.8] },
    ],
    explanation: c('Tu interfaz es HTML, CSS y JavaScript, pero el navegador no viaja en el archivo: Tauri usa el componente web que ofrece el sistema operativo.', 'Your interface is HTML, CSS and JavaScript, but the browser does not travel in the file: Tauri uses the web component the operating system provides.'),
    tradeoffs: {
      gains: [c('Aplicaciones pequeñas, porque reutilizan el componente web del sistema.', 'Small applications, because they reuse the web component of the system.')],
      costs: [c('Ese componente cambia entre Windows, macOS y Linux: hay que probar en los tres.', 'That component differs between Windows, macOS and Linux: you need to test on all three.')],
    },
  },
  {
    id: 'pyinstaller',
    name: 'PyInstaller',
    hint: c('Incluye su intérprete', 'Includes its interpreter'),
    board: [3.4, 2.5],
    parts: [
      { label: 'CPython', note: c('Intérprete', 'Interpreter'), kind: 'borrowed', area: [-0.72, -0.12, 1.42, 1.5] },
      { label: c('Librerías', 'Libraries'), note: c('Módulos usados', 'Modules in use'), kind: 'borrowed', area: [0.86, -0.52, 1.1, 0.74] },
      { label: yourCode, note: 'main.py', kind: 'yours', area: [0.86, 0.42, 1.1, 0.6] },
    ],
    explanation: c('Python no se convirtió en código máquina. El .exe lleva una copia del intérprete, que lee tu programa y lo ejecuta.', 'Python was not turned into machine code. The .exe carries a copy of the interpreter, which reads your program and runs it.'),
    tradeoffs: {
      gains: [c('El usuario no necesita instalar Python ni sus módulos.', 'The user does not need to install Python or its modules.')],
      costs: [c('El paquete sirve solo para el sistema operativo donde lo generaste.', 'The package only works on the operating system you built it on.')],
    },
  },
  {
    id: 'electron',
    name: 'Electron',
    hint: c('Suele superar 100 MB', 'Usually over 100 MB'),
    board: [4.6, 3.3],
    parts: [
      { label: 'Chromium', note: c('Navegador completo', 'Complete browser'), kind: 'borrowed', area: [-0.88, -0.14, 2.3, 2.3] },
      { label: 'Node.js', note: c('Acceso al sistema', 'System access'), kind: 'borrowed', area: [1.3, -0.68, 1.36, 1.2] },
      { label: yourCode, note: 'HTML, CSS, JS', kind: 'yours', area: [1.3, 0.66, 1.2, 0.7] },
    ],
    explanation: c('Cada aplicación de Electron incluye su propio Chromium, la base de Chrome, y su propio Node.js. A cambio del peso, controla qué navegador usa.', 'Every Electron application includes its own Chromium, the base of Chrome, and its own Node.js. In exchange for the size, it controls which browser it uses.'),
    tradeoffs: {
      gains: [c('El mismo motor web en todos los sistemas, elegido por ti y no por el usuario.', 'The same web engine on every system, chosen by you and not by the user.')],
      costs: [c('Más disco por aplicación, porque cada una incluye su propio navegador.', 'More disk per application, because each one includes its own browser.')],
    },
  },
];
