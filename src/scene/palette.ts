import type { Theme } from '@/theme/preference';

/** Scene colours. Meaning is fixed across the site: amber = your code, cyan = machine code. */
export type World = 'blue' | 'white';

export const MACHINE_CODE = '#12d9f5';
const INK = '#04122e';

export interface WorldPalette {
  /** Text printed on the field, around the models. */
  strong: string;
  shadow: string;
  shadowOpacity: number;
}

export const WORLDS: Record<Theme, Record<World, WorldPalette>> = {
  light: {
    blue: { strong: INK, shadow: '#001a5c', shadowOpacity: 0.42 },
    white: { strong: INK, shadow: '#0b2f78', shadowOpacity: 0.2 },
  },
  dark: {
    blue: { strong: '#020a1c', shadow: '#000a2b', shadowOpacity: 0.55 },
    white: { strong: '#eef4ff', shadow: '#000000', shadowOpacity: 0.5 },
  },
};
