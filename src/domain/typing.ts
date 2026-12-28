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
  never: c('Llega al cliente', 'It reaches the customer'),
};

export const TYPING_CASES: TypingCase[] = [
  {
    language: 'javascript',
    code: c('let precio = "20";\nlet total = precio + 5;', 'let price = "20";\nlet total = price + 5;'),
    caught: 'never',
    output: '"205"',
    meaning: c('JavaScript no marca ningún error: convierte el 5 en texto y une los dos valores. El cliente ve un total de 205.', 'JavaScript reports no error: it turns the 5 into text and joins the two values. The customer sees a total of 205.'),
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
    meaning: c('Declaraste precio como número, así que TypeScript avisa en el editor y al compilar. De forma predeterminada avisa, pero aun así genera el JavaScript; con la opción noEmitOnError también lo detiene.', 'You declared price as a number, so TypeScript warns you in the editor and when compiling. By default it warns but still produces the JavaScript; with the noEmitOnError option it stops it too.'),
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
