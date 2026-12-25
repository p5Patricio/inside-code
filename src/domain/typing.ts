import type { LanguageId } from './languages';

/** Where a wrong type gets caught. */
export type Catch = 'build' | 'run' | 'never';

export interface TypingCase {
  language: LanguageId;
  code: string;
  caught: Catch;
  /** Real output of the compiler or runtime. */
  output: string;
  meaning: string;
}

export const CATCH_LABEL: Record<Catch, string> = {
  build: 'Antes de ejecutar',
  run: 'Al ejecutar',
  never: 'Nadie lo detiene',
};

export const TYPING_CASES: TypingCase[] = [
  {
    language: 'javascript',
    code: 'let precio = "20";\nlet total = precio + 5;',
    caught: 'never',
    output: '"205"',
    meaning: 'JavaScript no se queja: convierte el 5 en texto y pega los dos. Tu cliente ve un total de 205 pesos.',
  },
  {
    language: 'python',
    code: 'precio = "20"\ntotal = precio + 5',
    caught: 'run',
    output: 'TypeError: can only concatenate str (not "int") to str',
    meaning: 'Python no mezcla texto con números, pero no se da cuenta hasta llegar a esa línea, con el programa ya corriendo.',
  },
  {
    language: 'typescript',
    code: 'let precio: number = "20";\nlet total = precio + 5;',
    caught: 'build',
    output: "Type 'string' is not assignable to type 'number'.",
    meaning: 'Dijiste que precio es un número, así que TypeScript te avisa en el editor. El error nunca sale de tu computadora.',
  },
  {
    language: 'java',
    code: 'int precio = "20";\nint total = precio + 5;',
    caught: 'build',
    output: 'incompatible types: String cannot be converted to int',
    meaning: 'Java exige el tipo de cada variable y no compila si no coincide.',
  },
  {
    language: 'go',
    code: 'var precio int = "20"\ntotal := precio + 5',
    caught: 'build',
    output: 'cannot use "20" (untyped string constant) as int value in variable declaration',
    meaning: 'Go tampoco compila. Los tipos se revisan antes de crear el ejecutable.',
  },
  {
    language: 'rust',
    code: 'let precio: i32 = "20";\nlet total = precio + 5;',
    caught: 'build',
    output: 'error[E0308]: mismatched types',
    meaning: 'Rust es el más estricto: además de los tipos, revisa cómo usas la memoria antes de dejarte compilar.',
  },
];
