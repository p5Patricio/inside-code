import { c, type Copy, type Label } from '@/i18n/text';

export type LayerRole = 'runtime' | 'language' | 'ui' | 'framework' | 'optional';

export interface StackLayer {
  name: string;
  role: LayerRole;
  /** Block height in the tower. */
  height: number;
}

export interface Stack {
  id: string;
  name: string;
  /** Bottom to top. */
  layers: StackLayer[];
  kind: Label;
  explanation: Copy;
  bestFor: Copy;
}

export const ROLE_LABEL: Record<LayerRole, Copy> = {
  runtime: c('Donde corre', 'Where it runs'),
  language: c('Lenguaje', 'Language'),
  ui: c('Librería de interfaz', 'Interface library'),
  framework: c('Framework', 'Framework'),
  optional: c('Opcional', 'Optional'),
};

const node: StackLayer = { name: 'Node.js', role: 'runtime', height: 0.7 };
const ts: StackLayer = { name: 'TypeScript', role: 'language', height: 0.7 };

export const STACKS: Stack[] = [
  {
    id: 'next',
    name: 'Next.js',
    kind: c('Metaframework sobre React', 'Metaframework on top of React'),
    layers: [node, ts, { name: 'React', role: 'ui', height: 0.7 }, { name: 'Next.js', role: 'framework', height: 1.3 }],
    explanation: c('React se ocupa de la interfaz y no decide cómo hacer rutas ni pedir datos. Next.js se monta encima y agrega eso: rutas, HTML armado en el servidor y un backend en el mismo proyecto.', 'React takes care of the interface and does not decide how to do routes or fetch data. Next.js sits on top and adds that: routes, HTML built on the server and a backend in the same project.'),
    bestFor: c('Aplicaciones completas, con cuentas, datos y páginas públicas.', 'Complete applications, with accounts, data and public pages.'),
  },
  {
    id: 'nuxt',
    name: 'Nuxt',
    kind: c('Metaframework sobre Vue', 'Metaframework on top of Vue'),
    layers: [node, ts, { name: 'Vue', role: 'ui', height: 0.7 }, { name: 'Nuxt', role: 'framework', height: 1.3 }],
    explanation: c('La misma idea que Next.js, con Vue en lugar de React. Vue permite reunir la estructura, la lógica y el estilo de un componente en un solo archivo.', 'The same idea as Next.js, with Vue instead of React. Vue lets you keep the structure, logic and style of a component in a single file.'),
    bestFor: c('Lo mismo que Next.js, si tu equipo prefiere Vue.', 'The same as Next.js, if your team prefers Vue.'),
  },
  {
    id: 'sveltekit',
    name: 'SvelteKit',
    kind: c('Metaframework sobre Svelte', 'Metaframework on top of Svelte'),
    layers: [node, ts, { name: 'Svelte', role: 'ui', height: 0.4 }, { name: 'SvelteKit', role: 'framework', height: 1.3 }],
    explanation: c('Svelte es un compilador: convierte tus componentes en JavaScript compacto antes de publicarlos. Por eso su capa se dibuja más delgada.', 'Svelte is a compiler: it turns your components into compact JavaScript before you publish them. That is why its layer is drawn thinner.'),
    bestFor: c('Sitios interactivos que deben pesar poco.', 'Interactive sites that must stay light.'),
  },
  {
    id: 'angular',
    name: 'Angular',
    kind: c('Framework completo', 'Complete framework'),
    layers: [node, ts, { name: 'Angular', role: 'framework', height: 2 }],
    explanation: c('Un solo bloque, mantenido por un equipo de Google. Interfaz, rutas y formularios vienen de fábrica. El backend suele ir aparte.', 'A single block, maintained by a team at Google. Interface, routes and forms come built in. The backend usually lives elsewhere.'),
    bestFor: c('Sistemas grandes con muchas personas trabajando a la vez.', 'Large systems with many people working at the same time.'),
  },
  {
    id: 'astro',
    name: 'Astro',
    kind: c('Framework de contenido', 'Content framework'),
    layers: [node, ts, { name: 'Astro', role: 'framework', height: 1.3 }, { name: 'React', role: 'optional', height: 0.45 }],
    explanation: c('Aquí el orden se invierte: Astro está abajo y React es una pieza opcional encima, solo donde hace falta. También acepta Vue o Svelte.', 'Here the order flips: Astro is at the bottom and React is an optional part on top, only where it is needed. It also accepts Vue or Svelte.'),
    bestFor: c('Sitios de contenido, portafolios y páginas como esta, que está hecha con Astro.', 'Content sites, portfolios and pages like this one, which is made with Astro.'),
  },
];
