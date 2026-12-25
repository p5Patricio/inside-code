/** Scene colours. Meaning is fixed across the site: yellow = your code, cyan = machine code. */
export type World = 'blue' | 'white';

export const YOURS = '#ffc21a';
export const MACHINE_CODE = '#12d9f5';
export const INK = '#04122e';

export interface WorldPalette {
  /** Large supporting parts: lanes, tables. */
  base: string;
  /** Main machines. */
  body: string;
  /** Secondary parts and recesses. */
  deep: string;
  /** Text engraved on `body`. */
  onBody: string;
  /** Text engraved on `base`. */
  onBase: string;
  shadow: string;
  shadowOpacity: number;
}

export const WORLDS: Record<World, WorldPalette> = {
  blue: {
    base: '#0a6cff',
    body: '#ffffff',
    deep: '#0038ad',
    onBody: INK,
    onBase: '#ffffff',
    shadow: '#001a5c',
    shadowOpacity: 0.42,
  },
  white: {
    base: '#ffffff',
    body: '#1463f5',
    deep: '#bcd2f7',
    onBody: '#ffffff',
    onBase: INK,
    shadow: '#0b2f78',
    shadowOpacity: 0.2,
  },
};
