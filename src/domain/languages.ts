import { c, type Copy } from '@/i18n/text';
import type { Strategy } from './race';

export type LanguageId = 'python' | 'javascript' | 'typescript' | 'java' | 'csharp' | 'go' | 'rust';

export interface Language {
  id: LanguageId;
  name: string;
  strategy: Strategy;
  /** What happens at its stations, in one sentence. */
  route: Copy;
}

export const LANGUAGES: Language[] = [
  {
    id: 'python',
    name: 'Python',
    strategy: 'interpreted',
    route: c('El intérprete traduce mientras el programa corre. Empieza de inmediato, pero paga la traducción en cada paso.', 'The interpreter translates while the program runs. It starts right away, but pays for the translation at every step.'),
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    strategy: 'jit',
    route: c('Empieza interpretado. Cuando el motor nota que algo se repite, lo compila al vuelo (JIT) y la fila se acelera.', 'It starts interpreted. When the engine notices something repeats, it compiles it on the fly (JIT) and the queue speeds up.'),
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    strategy: 'transpiled',
    route: c('Primero se revisan y se quitan los tipos: el anillo blanco. Lo que queda es JavaScript y corre igual que él.', 'First its types are checked and removed: the white ring. What is left is JavaScript and runs just like it.'),
  },
  {
    id: 'java',
    name: 'Java',
    strategy: 'bytecode',
    route: c('Se compila a una forma intermedia, el bytecode. La máquina virtual (JVM) termina la traducción al ejecutar.', 'It compiles to an intermediate form, bytecode. The virtual machine (JVM) finishes the translation when it runs.'),
  },
  {
    id: 'csharp',
    name: 'C#',
    strategy: 'bytecode',
    route: c('Parecido a Java: compila a un código intermedio y .NET lo convierte en código máquina al ejecutar.', 'Similar to Java: it compiles to an intermediate code and .NET turns it into machine code when it runs.'),
  },
  {
    id: 'go',
    name: 'Go',
    strategy: 'native',
    route: c('El compilador lo traduce todo antes de empezar. El resultado es un ejecutable que corre sin un traductor aparte.', 'The compiler translates everything before starting. The result is an executable that runs without a separate translator.'),
  },
  {
    id: 'rust',
    name: 'Rust',
    strategy: 'native',
    route: c('Compila todo a código máquina antes de empezar, y revisa mucho al hacerlo. A cambio, al ejecutar ya no queda nada por traducir.', 'It compiles everything to machine code before starting, and checks a lot along the way. In return, there is nothing left to translate when it runs.'),
  },
];

export const languageById = (id: LanguageId) => LANGUAGES.find((l) => l.id === id)!;
