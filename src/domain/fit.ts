import type { LanguageId } from './languages';

/** 3 = first choice, 2 = very good, 1 = possible, 0 = not its thing. */
export type FitLevel = 0 | 1 | 2 | 3;

export const FIT_LABEL: Record<FitLevel, string> = {
  3: 'Primera opción',
  2: 'Muy buena opción',
  1: 'Se puede',
  0: 'No es lo suyo',
};

export interface Use {
  id: string;
  name: string;
  levels: Record<LanguageId, FitLevel>;
  why: string;
  /** What is outside the seven languages on the board and still matters. */
  beyond?: string;
}

export const USES: Use[] = [
  {
    id: 'interface',
    name: 'La interfaz de un sitio web',
    levels: { python: 0, javascript: 3, typescript: 3, java: 0, csharp: 1, go: 0, rust: 1 },
    why: 'El navegador solo ejecuta JavaScript de forma nativa. TypeScript se convierte en JavaScript antes de llegar.',
    beyond: 'Rust y C# pueden entrar compilados a WebAssembly, útil para tareas pesadas.',
  },
  {
    id: 'server',
    name: 'El servidor de una app web',
    levels: { python: 3, javascript: 2, typescript: 3, java: 3, csharp: 3, go: 3, rust: 2 },
    why: 'En tu servidor mandas tú, así que casi cualquier lenguaje sirve. Pesa más lo que ya domina tu equipo.',
    beyond: 'PHP y Ruby también mueven una parte enorme de la web.',
  },
  {
    id: 'ai',
    name: 'Inteligencia artificial y datos',
    levels: { python: 3, javascript: 1, typescript: 1, java: 1, csharp: 1, go: 0, rust: 1 },
    why: 'Python tiene el ecosistema más grande: PyTorch, pandas, scikit-learn. El cálculo pesado corre en C++ por debajo.',
  },
  {
    id: 'games',
    name: 'Videojuegos',
    levels: { python: 1, javascript: 1, typescript: 1, java: 1, csharp: 3, go: 0, rust: 1 },
    why: 'C# es el lenguaje de Unity, uno de los motores más usados.',
    beyond: 'C++ domina los motores grandes, como Unreal.',
  },
  {
    id: 'mobile',
    name: 'Apps para celular',
    levels: { python: 0, javascript: 2, typescript: 3, java: 2, csharp: 2, go: 0, rust: 0 },
    why: 'Con TypeScript y React Native haces una app para iPhone y Android con el mismo código.',
    beyond: 'Los lenguajes propios de cada plataforma son Swift (iPhone) y Kotlin (Android).',
  },
  {
    id: 'desktop',
    name: 'Programas de escritorio',
    levels: { python: 1, javascript: 2, typescript: 2, java: 2, csharp: 3, go: 1, rust: 2 },
    why: 'C# es la ruta natural en Windows. Con Electron o Tauri puedes reutilizar lo que sabes de web.',
  },
  {
    id: 'tools',
    name: 'Herramientas de terminal y sistemas',
    levels: { python: 2, javascript: 1, typescript: 1, java: 1, csharp: 1, go: 3, rust: 3 },
    why: 'Go y Rust entregan un solo archivo que corre sin instalar nada. Docker está hecho en Go.',
  },
  {
    id: 'scripts',
    name: 'Automatizar tareas',
    levels: { python: 3, javascript: 2, typescript: 2, java: 0, csharp: 1, go: 1, rust: 0 },
    why: 'Con Python resuelves en diez líneas lo que en otros lenguajes pide un proyecto entero.',
  },
];
