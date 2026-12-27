import { c, type Copy } from '@/i18n/text';
import type { LanguageId } from './languages';

/** Where a wrong type gets caught. */
export type Catch = 'build' | 'run' | 'never';

export interface TypingCase {
  language: LanguageId;
  code: Copy;
  caught: Catch;
  /** Real output of the compiler or runtime. */
  output: string;
  meaning: Copy;
}

export const CATCH_LABEL: Record<Catch, Copy> = {
  build: c('Antes de ejecutar', 'Before running'),
  run: c('Al ejecutar', 'While running'),
  never: c('Nadie lo detiene', 'Nobody stops it'),
};

export const TYPING_CASES: TypingCase[] = [
  {
    language: 'javascript',
    code: c('let precio = "20";\nlet total = precio + 5;', 'let price = "20";\nlet total = price + 5;'),
    caught: 'never',
    output: '"205"',
    meaning: c('JavaScript no se queja: convierte el 5 en texto y pega los dos. Tu cliente ve un total de 205 pesos.', 'JavaScript does not complain: it turns the 5 into text and joins the two. Your customer sees a total of 205 dollars.'),
  },
  {
    language: 'python',
    code: c('precio = "20"\ntotal = precio + 5', 'price = "20"\ntotal = price + 5'),
    caught: 'run',
    output: 'TypeError: can only concatenate str (not "int") to str',
    meaning: c('Python no mezcla texto con números, pero no se da cuenta hasta llegar a esa línea, con el programa ya corriendo.', 'Python does not mix text with numbers, but it does not notice until it reaches that line, with the program already running.'),
  },
  {
    language: 'typescript',
    code: c('let precio: number = "20";\nlet total = precio + 5;', 'let price: number = "20";\nlet total = price + 5;'),
    caught: 'build',
    output: "Type 'string' is not assignable to type 'number'.",
    meaning: c('Dijiste que precio es un número, así que TypeScript te avisa en el editor y al compilar. Ojo: de fábrica avisa, pero igual genera el JavaScript. Con la opción noEmitOnError también lo detiene.', 'You said price is a number, so TypeScript warns you in the editor and when compiling. Careful: by default it warns you, but still produces the JavaScript. With the noEmitOnError option it stops it too.'),
  },
  {
    language: 'java',
    code: c('int precio = "20";\nint total = precio + 5;', 'int price = "20";\nint total = price + 5;'),
    caught: 'build',
    output: 'incompatible types: String cannot be converted to int',
    meaning: c('Java conoce el tipo de cada variable y no compila si no coincide.', 'Java knows the type of every variable and does not compile if it does not match.'),
  },
  {
    language: 'go',
    code: c('var precio int = "20"\ntotal := precio + 5', 'var price int = "20"\ntotal := price + 5'),
    caught: 'build',
    output: 'cannot use "20" (untyped string constant) as int value in variable declaration',
    meaning: c('Go tampoco compila. Los tipos se revisan antes de crear el ejecutable.', 'Go does not compile either. Types are checked before the executable is created.'),
  },
  {
    language: 'rust',
    code: c('let precio: i32 = "20";\nlet total = precio + 5;', 'let price: i32 = "20";\nlet total = price + 5;'),
    caught: 'build',
    output: 'error[E0308]: mismatched types',
    meaning: c('Rust va un paso más allá: además de los tipos, revisa cómo usas la memoria antes de dejarte compilar.', 'Rust goes one step further: besides types, it checks how you use memory before letting you compile.'),
  },
];
