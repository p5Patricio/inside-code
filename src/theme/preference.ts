export type Theme = 'light' | 'dark';

const isTheme = (value: string | null): value is Theme => value === 'light' || value === 'dark';

export const resolveTheme = (stored: string | null, system: Theme): Theme => (isTheme(stored) ? stored : system);

/** Choosing what the system already shows means "follow the system again", so nothing is stored. */
export const choiceToStore = (chosen: Theme, system: Theme): Theme | null => (chosen === system ? null : chosen);
