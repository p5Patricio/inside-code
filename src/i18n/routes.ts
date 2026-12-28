import { c, type Copy, type Locale } from './text';

export type PageId = 'home' | 'languages' | 'web';

const PATHS: Record<PageId, Copy> = {
  home: c('/', '/en/'),
  languages: c('/lenguajes/', '/en/languages/'),
  web: c('/web/', '/en/web/'),
};

interface Section {
  page: PageId;
  /** Anchor in the address. */
  anchor: Copy;
  title: Copy;
  /** How the home page asks for it, when the title alone is not a question. */
  question?: Copy;
}

export const SECTIONS = {
  sorter: { page: 'home', anchor: c('traductor', 'translator'), title: c('Del código al procesador', 'From code to processor') },
  race: { page: 'languages', anchor: c('traduccion', 'translation'), title: c('¿Cuándo se traduce tu código?', 'When does your code get translated?') },
  types: { page: 'languages', anchor: c('tipos', 'types'), title: c('¿Cuándo se detecta un error de tipos?', 'When is a type error detected?') },
  exe: { page: 'languages', anchor: c('exe', 'exe'), title: c('¿Qué hay dentro de un .exe?', 'What is inside an .exe?') },
  uses: { page: 'languages', anchor: c('usos', 'uses'), title: c('¿Qué lenguaje conviene para cada proyecto?', 'Which language suits each project?') },
  tradeoffs: { page: 'languages', anchor: c('ventajas', 'tradeoffs'), title: c('Ventajas y desventajas de cada lenguaje', 'Advantages and disadvantages of each language') },
  runtimes: { page: 'languages', anchor: c('entornos', 'runtimes'), title: c('¿Por qué JavaScript necesita Node.js?', 'Why does JavaScript need Node.js?') },
  request: { page: 'web', anchor: c('peticion', 'request'), title: c('¿Qué pasa cuando abres una página?', 'What happens when you open a page?') },
  layers: {
    page: 'web',
    anchor: c('capas', 'layers'),
    title: c('Tres lenguajes para una sola página', 'Three languages for a single page'),
    question: c('¿Qué hacen HTML, CSS y JavaScript?', 'What do HTML, CSS and JavaScript do?'),
  },
  assembly: {
    page: 'web',
    anchor: c('framework', 'framework'),
    title: c('Librería, librería de estilos o framework', 'Library, styling library or framework'),
    question: c('¿En qué se diferencian una librería y un framework?', 'How do a library and a framework differ?'),
  },
  stacks: { page: 'web', anchor: c('arquitecturas', 'stacks'), title: c('¿Qué capas forman una aplicación web?', 'Which layers make up a web application?') },
  islands: { page: 'web', anchor: c('islas', 'islands'), title: c('¿Cuánto JavaScript necesita tu página?', 'How much JavaScript does your page need?') },
  backend: { page: 'web', anchor: c('backend', 'backend'), title: c('¿En qué se escribe el servidor?', 'What is the server written in?') },
} satisfies Record<string, Section>;

export type SectionId = keyof typeof SECTIONS;

export const section = (id: SectionId): Section => SECTIONS[id];
export const sectionsOf = (page: PageId) => (Object.keys(SECTIONS) as SectionId[]).filter((id) => SECTIONS[id].page === page);

/** Address of a page or section. `base` is the folder the site is served from. */
export function href(page: PageId, locale: Locale, target?: SectionId, base = import.meta.env.BASE_URL) {
  return base.replace(/\/$/, '') + PATHS[page][locale] + (target ? `#${SECTIONS[target].anchor[locale]}` : '');
}
