import type { Strategy } from './race';

export type LanguageId = 'python' | 'javascript' | 'typescript' | 'java' | 'csharp' | 'go' | 'rust';

export interface Language {
  id: LanguageId;
  name: string;
  strategy: Strategy;
  /** What happens at its stations, in one sentence. */
  route: string;
}

export const LANGUAGES: Language[] = [
  {
    id: 'python',
    name: 'Python',
    strategy: 'interpreted',
    route: 'El intérprete traduce cada línea mientras el programa corre. Empieza de inmediato, pero paga la traducción en cada paso.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    strategy: 'jit',
    route: 'Empieza interpretado. Cuando el motor nota que algo se repite, lo compila al vuelo (JIT) y la fila se acelera.',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    strategy: 'transpiled',
    route: 'Primero se revisan y se quitan los tipos: el anillo blanco. Lo que queda es JavaScript y corre igual que él.',
  },
  {
    id: 'java',
    name: 'Java',
    strategy: 'bytecode',
    route: 'Se compila a una forma intermedia, el bytecode. La máquina virtual (JVM) termina la traducción al ejecutar.',
  },
  {
    id: 'csharp',
    name: 'C#',
    strategy: 'bytecode',
    route: 'Igual que Java: compila a un código intermedio y .NET lo convierte en código máquina al ejecutar.',
  },
  {
    id: 'go',
    name: 'Go',
    strategy: 'native',
    route: 'El compilador lo traduce todo antes de empezar. El resultado corre solo, sin intermediarios.',
  },
  {
    id: 'rust',
    name: 'Rust',
    strategy: 'native',
    route: 'Compila todo a código máquina y es estricto al hacerlo: tarda más en compilar y a cambio corre muy rápido.',
  },
];

export const languageById = (id: LanguageId) => LANGUAGES.find((l) => l.id === id)!;
