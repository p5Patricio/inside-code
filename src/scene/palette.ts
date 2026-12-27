import type { Theme } from '@/theme/preference';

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
  /** The part that must stand out the most from the field. */
  strong: string;
  onStrong: string;
  /** Sheet of a drawn web page. */
  paper: string;
  shadow: string;
  shadowOpacity: number;
}

export const WORLDS: Record<Theme, Record<World, WorldPalette>> = {
  light: {
    blue: { base: '#0a6cff', body: '#ffffff', deep: '#0038ad', onBody: INK, onBase: '#ffffff', strong: INK, onStrong: '#ffffff', paper: '#ffffff', shadow: '#001a5c', shadowOpacity: 0.42 },
    white: { base: '#ffffff', body: '#1463f5', deep: '#bcd2f7', onBody: '#ffffff', onBase: INK, strong: INK, onStrong: '#ffffff', paper: '#ffffff', shadow: '#0b2f78', shadowOpacity: 0.2 },
  },
  dark: {
    blue: { base: '#0b48c2', body: '#e4edff', deep: '#0d3aa6', onBody: INK, onBase: '#ffffff', strong: '#020a1c', onStrong: '#ffffff', paper: '#e4edff', shadow: '#000a2b', shadowOpacity: 0.55 },
    white: { base: '#1b3568', body: '#2f7bff', deep: '#7f9fd8', onBody: '#ffffff', onBase: '#ffffff', strong: '#eef4ff', onStrong: INK, paper: '#d9e5fa', shadow: '#000000', shadowOpacity: 0.5 },
  },
};
