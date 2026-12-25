export type PartKind = 'yours' | 'machine' | 'borrowed';

export interface PackagePart {
  label: string;
  kind: PartKind;
  /** Share of the box height, only for drawing. */
  share: number;
}

export interface PackagedApp {
  id: string;
  name: string;
  weight: string;
  /** Edge of the box in scene units. Illustrative, ordered by real weight. */
  edge: number;
  parts: PackagePart[];
  needs: string;
  explanation: string;
}

export const PACKAGED_APPS: PackagedApp[] = [
  {
    id: 'rust',
    name: 'Rust o Go',
    weight: 'Pocos MB',
    edge: 0.95,
    parts: [{ label: 'Tu programa', kind: 'machine', share: 1 }],
    needs: 'No necesita nada más.',
    explanation: 'Solo contiene cubos: tu programa ya traducido a código máquina. Por eso el .exe es pequeño y corre en una computadora recién formateada.',
  },
  {
    id: 'tauri',
    name: 'Tauri',
    weight: 'Pocos MB',
    edge: 1.15,
    parts: [
      { label: 'Núcleo en Rust', kind: 'machine', share: 0.5 },
      { label: 'Tu interfaz web', kind: 'yours', share: 0.5 },
    ],
    needs: 'Usa el navegador que ya trae el sistema operativo.',
    explanation: 'Tu interfaz es HTML, CSS y JavaScript, pero el navegador no viene en la caja: Tauri usa el que ya tiene Windows, macOS o Linux.',
  },
  {
    id: 'pyinstaller',
    name: 'PyInstaller',
    weight: 'Decenas de MB',
    edge: 1.75,
    parts: [
      { label: 'Intérprete de Python', kind: 'borrowed', share: 0.5 },
      { label: 'Librerías', kind: 'borrowed', share: 0.3 },
      { label: 'Tu código', kind: 'yours', share: 0.2 },
    ],
    needs: 'Lleva su propio intérprete.',
    explanation: 'Python no se convirtió en código máquina. El .exe abre un Python completo que viene escondido adentro y le entrega tu código.',
  },
  {
    id: 'electron',
    name: 'Electron',
    weight: 'Más de 100 MB',
    edge: 2.45,
    parts: [
      { label: 'Chromium', kind: 'borrowed', share: 0.62 },
      { label: 'Node.js', kind: 'borrowed', share: 0.26 },
      { label: 'Tu código', kind: 'yours', share: 0.12 },
    ],
    needs: 'Lleva un navegador completo.',
    explanation: 'Cada app de Electron incluye su propio Chrome y su propio Node.js. A cambio del peso, se ve y se comporta igual en todas partes.',
  },
];
