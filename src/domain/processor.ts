import { c, type Copy } from '@/i18n/text';

/** "mov eax, 5" on x86-64: opcode B8 followed by the 32-bit value, lowest byte first. */
export const MACHINE_CODE_BYTES = [0xb8, 0x05, 0x00, 0x00, 0x00];
export const hex = (bytes: number[]) => bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');

export interface DieBlock {
  id: string;
  name: Copy;
  /** Left, top, width and height as fractions of the die. */
  area: [number, number, number, number];
}

/** Simplified floorplan of one core. */
export const DIE_BLOCKS: DieBlock[] = [
  { id: 'l1i', name: c('Caché L1 de instrucciones', 'L1 instruction cache'), area: [0.03, 0.04, 0.44, 0.27] },
  { id: 'decode', name: c('Decodificador', 'Decoder'), area: [0.49, 0.04, 0.48, 0.27] },
  { id: 'registers', name: c('Registros', 'Registers'), area: [0.03, 0.34, 0.44, 0.27] },
  { id: 'alu', name: c('Unidades de cálculo', 'Execution units'), area: [0.49, 0.34, 0.48, 0.27] },
  { id: 'l1d', name: c('Caché L1 de datos', 'L1 data cache'), area: [0.03, 0.64, 0.34, 0.32] },
  { id: 'l2', name: c('Caché L2', 'L2 cache'), area: [0.39, 0.64, 0.58, 0.32] },
];

export interface Step {
  id: 'source' | 'compile' | 'fetch' | 'decode' | 'execute';
  name: Copy;
  /** What the instruction looks like at this point. */
  form: string;
  text: Copy;
  /** The heat spreader is lifted and the die is visible. */
  open: boolean;
  /** What the camera frames. */
  shot: 'board' | 'bus' | 'die';
  /** Block of the die at work. */
  block?: string;
}

const bytes = hex(MACHINE_CODE_BYTES);

export const STEPS: Step[] = [
  { id: 'source', name: c('Código fuente', 'Source code'), form: 'total = 2 + 3', open: false, shot: 'board', text: c('Una instrucción escrita para personas. El procesador no puede ejecutar este texto.', 'An instruction written for people. The processor cannot run this text.') },
  { id: 'compile', name: c('Compilación', 'Compilation'), form: bytes, open: false, shot: 'board', text: c('El compilador resuelve 2 + 3 y produce cinco bytes. Al abrir el programa, quedan en la memoria RAM.', 'The compiler works out 2 + 3 and produces five bytes. When the program opens, they are placed in RAM.') },
  { id: 'fetch', name: c('Lectura', 'Fetch'), form: bytes, open: true, shot: 'bus', block: 'l1i', text: c('El procesador trae esos bytes desde la RAM y los guarda en su caché de instrucciones.', 'The processor brings those bytes from RAM and keeps them in its instruction cache.') },
  { id: 'decode', name: c('Decodificación', 'Decode'), form: 'mov eax, 5', open: true, shot: 'die', block: 'decode', text: c('El decodificador reconoce B8: guardar en el registro EAX el número que viene en los cuatro bytes siguientes.', 'The decoder recognises B8: store in register EAX the number held in the next four bytes.') },
  { id: 'execute', name: c('Ejecución', 'Execute'), form: 'EAX = 5', open: true, shot: 'die', block: 'registers', text: c('El 5 queda guardado en el registro EAX, disponible para la siguiente instrucción.', 'The 5 is now held in register EAX, ready for the next instruction.') },
];
