export type Locale = 'es' | 'en';

/** The same text in every language the site speaks. Leaving one out is a type error. */
export type Copy = Record<Locale, string>;

/** Names such as "Python" read the same everywhere, so they stay a plain string. */
export type Label = string | Copy;

export const c = (es: string, en: string): Copy => ({ es, en });

export const translate = (locale: Locale) => (label: Label) => (typeof label === 'string' ? label : label[locale]);
export type Translate = ReturnType<typeof translate>;
