import { c, type Copy, type Label } from '@/i18n/text';

export type PartKind = 'yours' | 'machine' | 'borrowed';

export interface PackagePart {
  label: Label;
  kind: PartKind;
  /** Share of the box height, only for drawing. */
  share: number;
}

export interface PackagedApp {
  id: string;
  name: Label;
  hint: Copy;
  /** Edge of the box in scene units. Illustrative, ordered by what each one carries. */
  edge: number;
  parts: PackagePart[];
  explanation: Copy;
}

const yourCode = c('Tu código', 'Your code');

export const KIND_LABEL: Record<PartKind, Copy> = {
  yours: yourCode,
  machine: c('Código máquina', 'Machine code'),
  borrowed: c('Lo que tuvo que traer', 'What it had to bring along'),
};

export const PACKAGED_APPS: PackagedApp[] = [
  {
    id: 'rust',
    name: c('Rust o Go', 'Rust or Go'),
    hint: c('Solo tu programa', 'Only your program'),
    edge: 0.95,
    parts: [{ label: c('Tu programa', 'Your program'), kind: 'machine', share: 1 }],
    explanation: c('Solo contiene cubos: tu programa ya traducido a código máquina. Quien lo recibe puede abrirlo sin instalar Rust ni Go.', 'It only holds cubes: your program, already translated to machine code. Whoever receives it can open it without installing Rust or Go.'),
  },
  {
    id: 'tauri',
    name: 'Tauri',
    hint: c('Desde unos 600 KB', 'From about 600 KB'),
    edge: 1.15,
    parts: [
      { label: c('Núcleo en Rust', 'Rust core'), kind: 'machine', share: 0.5 },
      { label: c('Tu interfaz web', 'Your web interface'), kind: 'yours', share: 0.5 },
    ],
    explanation: c('Tu interfaz es HTML, CSS y JavaScript, pero el navegador no viene en la caja: Tauri usa el componente web que ofrece el sistema operativo.', 'Your interface is HTML, CSS and JavaScript, but the browser is not in the box: Tauri uses the web component the operating system provides.'),
  },
  {
    id: 'pyinstaller',
    name: 'PyInstaller',
    hint: c('Trae su intérprete', 'Brings its interpreter'),
    edge: 1.75,
    parts: [
      { label: c('Intérprete de Python', 'Python interpreter'), kind: 'borrowed', share: 0.5 },
      { label: c('Librerías', 'Libraries'), kind: 'borrowed', share: 0.3 },
      { label: yourCode, kind: 'yours', share: 0.2 },
    ],
    explanation: c('Python no se convirtió en código máquina. El .exe lleva adentro una copia del intérprete, que abre tu código y lo ejecuta.', 'Python was not turned into machine code. The .exe carries a copy of the interpreter, which opens your code and runs it.'),
  },
  {
    id: 'electron',
    name: 'Electron',
    hint: c('Suele pasar de 100 MB', 'Usually over 100 MB'),
    edge: 2.45,
    parts: [
      { label: 'Chromium', kind: 'borrowed', share: 0.62 },
      { label: 'Node.js', kind: 'borrowed', share: 0.26 },
      { label: yourCode, kind: 'yours', share: 0.12 },
    ],
    explanation: c('Cada app de Electron incluye su propio Chromium, la base de Chrome, y su propio Node.js. A cambio del peso, usa el mismo navegador en todas partes.', 'Every Electron app includes its own Chromium, the base of Chrome, and its own Node.js. In exchange for the weight, it uses the same browser everywhere.'),
  },
];
