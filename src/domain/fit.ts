import { c, type Copy } from '@/i18n/text';
import type { LanguageId } from './languages';

/** 3 = first choice, 2 = very good, 1 = possible, 0 = not recommended. Editorial judgement, and the page says so. */
export type FitLevel = 0 | 1 | 2 | 3;

export const FIT_LABEL: Record<FitLevel, Copy> = {
  3: c('Primera opción', 'First choice'),
  2: c('Muy buena opción', 'Very good choice'),
  1: c('Posible', 'Possible'),
  0: c('No recomendable', 'Not recommended'),
};

export interface Use {
  id: string;
  name: Copy;
  levels: Record<LanguageId, FitLevel>;
  why: Copy;
  /** What is outside the seven languages of the panel and still matters. */
  beyond?: Copy;
}

export const USES: Use[] = [
  {
    id: 'interface',
    name: c('Interfaz de un sitio web', 'Website interface'),
    levels: { python: 0, javascript: 3, typescript: 3, java: 0, csharp: 1, go: 0, rust: 1 },
    why: c('JavaScript es el lenguaje que trae el navegador. TypeScript se convierte en JavaScript antes de llegar.', 'JavaScript is the language browsers come with. TypeScript is turned into JavaScript before it gets there.'),
    beyond: c('Rust y C# pueden entrar compilados a WebAssembly o apoyados en él, útil para tareas pesadas.', 'Rust and C# can get in through WebAssembly, useful for heavy tasks.'),
  },
  {
    id: 'server',
    name: c('Servidor de una aplicación web', 'Web application server'),
    levels: { python: 3, javascript: 2, typescript: 3, java: 3, csharp: 3, go: 3, rust: 2 },
    why: c('En tu servidor decides qué instalar, así que casi cualquier lenguaje sirve. Suele pesar más lo que tu equipo ya domina.', 'You decide what to install on your server, so almost any language works. What your team already knows usually matters more.'),
    beyond: c('Fuera de esta lista, PHP aparece en cerca de dos de cada tres sitios cuyo lenguaje de servidor se conoce (W3Techs, diciembre de 2026).', 'Outside this list, PHP shows up in about two out of three sites whose server language is known (W3Techs, December 2026).'),
  },
  {
    id: 'ai',
    name: c('Inteligencia artificial y datos', 'Artificial intelligence and data'),
    levels: { python: 3, javascript: 1, typescript: 1, java: 1, csharp: 1, go: 0, rust: 1 },
    why: c('PyTorch, pandas y scikit-learn se usan desde Python. El cálculo pesado de PyTorch corre por debajo en C++ y en la tarjeta gráfica.', 'PyTorch, pandas and scikit-learn are used from Python. The heavy maths in PyTorch runs underneath, in C++ and on the graphics card.'),
  },
  {
    id: 'games',
    name: c('Videojuegos', 'Video games'),
    levels: { python: 1, javascript: 1, typescript: 1, java: 1, csharp: 3, go: 0, rust: 1 },
    why: c('C# es el lenguaje con el que se programa en Unity.', 'C# is the language you use to program in Unity.'),
    beyond: c('Fuera de esta lista está C++, el lenguaje de Unreal Engine.', 'Outside this list there is C++, the language of Unreal Engine.'),
  },
  {
    id: 'mobile',
    name: c('Aplicaciones móviles', 'Mobile applications'),
    levels: { python: 0, javascript: 2, typescript: 3, java: 2, csharp: 2, go: 0, rust: 0 },
    why: c('Con React Native se crean aplicaciones para iPhone y Android compartiendo casi todo el código.', 'With React Native you build apps for iPhone and Android sharing most of the code.'),
    beyond: c('Los lenguajes que impulsa cada plataforma son Swift (Apple) y Kotlin (Android).', 'The languages each platform promotes are Swift (Apple) and Kotlin (Android).'),
  },
  {
    id: 'desktop',
    name: c('Programas de escritorio', 'Desktop programs'),
    levels: { python: 1, javascript: 2, typescript: 2, java: 2, csharp: 3, go: 1, rust: 2 },
    why: c('C# tiene en .NET herramientas de Microsoft para hacer programas de Windows. Con Electron o Tauri reutilizas lo que sabes de web.', 'In .NET, C# has Microsoft tools for making Windows programs. With Electron or Tauri you reuse what you know about the web.'),
  },
  {
    id: 'tools',
    name: c('Herramientas de terminal y sistemas', 'Terminal and system tools'),
    levels: { python: 2, javascript: 1, typescript: 1, java: 1, csharp: 1, go: 3, rust: 3 },
    why: c('Go y Rust entregan un ejecutable que corre sin instalar el lenguaje. El motor de Docker está hecho en Go.', 'Go and Rust give you an executable that runs without installing the language. The Docker engine is made in Go.'),
  },
  {
    id: 'scripts',
    name: c('Automatización de tareas', 'Task automation'),
    levels: { python: 3, javascript: 2, typescript: 2, java: 0, csharp: 1, go: 1, rust: 0 },
    why: c('Un archivo de Python se ejecuta directo, sin compilar antes. Es práctico para renombrar archivos o depurar una hoja de cálculo.', 'A Python file runs directly, with no compiling first. Handy for renaming files or cleaning up a spreadsheet.'),
  },
];
