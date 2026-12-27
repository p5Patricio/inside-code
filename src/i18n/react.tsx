import { createContext, useContext, useMemo, type ComponentType } from 'react';
import { translate, type Locale } from './text';

const LocaleContext = createContext<Locale>('es');

export function useT() {
  const locale = useContext(LocaleContext);
  return useMemo(() => translate(locale), [locale]);
}

/** Every lesson is its own React root, so each one receives the language from the page. */
export function localized(Lesson: ComponentType) {
  return function LocalizedLesson({ locale }: { locale: Locale }) {
    return (
      <LocaleContext.Provider value={locale}>
        <Lesson />
      </LocaleContext.Provider>
    );
  };
}
