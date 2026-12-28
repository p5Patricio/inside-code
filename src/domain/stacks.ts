import { c, type Copy, type Label } from '@/i18n/text';
import type { Tradeoffs } from './tradeoffs';

export type LayerRole = 'runtime' | 'language' | 'ui' | 'framework' | 'optional';

export interface StackLayer {
  name: string;
  role: LayerRole;
  /** Height in rack units: how much of the work it covers. */
  units: number;
}

export interface Stack {
  id: string;
  name: string;
  /** Bottom to top. */
  layers: StackLayer[];
  kind: Label;
  explanation: Copy;
  bestFor: Copy;
  tradeoffs: Tradeoffs;
}

export const ROLE_LABEL: Record<LayerRole, Copy> = {
  runtime: c('Entorno de ejecución', 'Runtime'),
  language: c('Lenguaje', 'Language'),
  ui: c('Librería de interfaz', 'Interface library'),
  framework: c('Framework', 'Framework'),
  optional: c('Opcional', 'Optional'),
};

const node: StackLayer = { name: 'Node.js', role: 'runtime', units: 1 };
const ts: StackLayer = { name: 'TypeScript', role: 'language', units: 1 };

export const STACKS: Stack[] = [
  {
    id: 'next',
    name: 'Next.js',
    kind: c('Framework sobre React', 'Framework on top of React'),
    layers: [node, ts, { name: 'React', role: 'ui', units: 1 }, { name: 'Next.js', role: 'framework', units: 2 }],
    explanation: c('React se ocupa de la interfaz y no define cómo resolver rutas ni datos. Next.js agrega esa parte: rutas, HTML generado en el servidor y un backend en el mismo proyecto.', 'React takes care of the interface and does not define how to handle routes or data. Next.js adds that part: routes, HTML generated on the server and a backend in the same project.'),
    bestFor: c('Aplicaciones completas, con cuentas, datos y páginas públicas.', 'Complete applications, with accounts, data and public pages.'),
    tradeoffs: {
      gains: [c('Interfaz y servidor viven en un mismo proyecto y con un mismo lenguaje.', 'Interface and server live in the same project, in the same language.')],
      costs: [c('Varias funciones exigen un servidor Node.js; en un alojamiento estático no están disponibles.', 'Several features require a Node.js server; they are not available on static hosting.')],
    },
  },
  {
    id: 'nuxt',
    name: 'Nuxt',
    kind: c('Framework sobre Vue', 'Framework on top of Vue'),
    layers: [node, ts, { name: 'Vue', role: 'ui', units: 1 }, { name: 'Nuxt', role: 'framework', units: 2 }],
    explanation: c('La misma idea que Next.js, con Vue en lugar de React. Vue permite reunir la estructura, la lógica y el estilo de un componente en un solo archivo.', 'The same idea as Next.js, with Vue instead of React. Vue lets you keep the structure, logic and style of a component in a single file.'),
    bestFor: c('Lo mismo que Next.js, si tu equipo prefiere Vue.', 'The same as Next.js, if your team prefers Vue.'),
    tradeoffs: {
      gains: [c('Rutas, importaciones y HTML del servidor funcionan con poca configuración.', 'Routes, imports and server HTML work with little configuration.')],
      costs: [c('Sus convenciones automatizan mucho, pero hay que aprenderlas para saber de dónde sale cada cosa.', 'Its conventions automate a lot, but you need to learn them to know where each thing comes from.')],
    },
  },
  {
    id: 'sveltekit',
    name: 'SvelteKit',
    kind: c('Framework sobre Svelte', 'Framework on top of Svelte'),
    layers: [node, ts, { name: 'Svelte', role: 'ui', units: 1 }, { name: 'SvelteKit', role: 'framework', units: 2 }],
    explanation: c('Svelte es un compilador: convierte tus componentes en JavaScript compacto antes de publicarlos. Buena parte de su trabajo termina antes de que el usuario abra la página.', 'Svelte is a compiler: it turns your components into compact JavaScript before you publish them. Much of its work is finished before the user opens the page.'),
    bestFor: c('Sitios interactivos que deben pesar poco.', 'Interactive sites that must stay light.'),
    tradeoffs: {
      gains: [c('Los componentes se escriben con HTML, CSS y JavaScript, y el compilador hace el resto.', 'Components are written with HTML, CSS and JavaScript, and the compiler does the rest.')],
      costs: [c('Usa palabras clave propias que solo entiende su compilador.', 'It uses keywords of its own that only its compiler understands.')],
    },
  },
  {
    id: 'angular',
    name: 'Angular',
    kind: c('Framework completo', 'Complete framework'),
    layers: [node, ts, { name: 'Angular', role: 'framework', units: 3 }],
    explanation: c('Una solución integral, mantenida por un equipo de Google. Interfaz, rutas y formularios vienen incluidos. El backend suele ir aparte.', 'An all-in-one solution, maintained by a team at Google. Interface, routes and forms are included. The backend usually lives elsewhere.'),
    bestFor: c('Sistemas grandes con muchas personas trabajando a la vez.', 'Large systems with many people working at the same time.'),
    tradeoffs: {
      gains: [c('Todo el equipo usa las mismas herramientas oficiales, sin elegir librerías para cada tarea.', 'The whole team uses the same official tools, without choosing libraries for each task.')],
      costs: [c('Tiene más conceptos que aprender antes de ser productivo.', 'There are more concepts to learn before you are productive.')],
    },
  },
  {
    id: 'astro',
    name: 'Astro',
    kind: c('Framework de contenido', 'Content framework'),
    layers: [node, ts, { name: 'Astro', role: 'framework', units: 2 }, { name: 'React', role: 'optional', units: 1 }],
    explanation: c('Aquí el orden se invierte: Astro genera la página y React es opcional, solo en las partes interactivas. También acepta Vue o Svelte.', 'Here the order flips: Astro generates the page and React is optional, only in the interactive parts. It also accepts Vue or Svelte.'),
    bestFor: c('Sitios de contenido, portafolios y páginas como esta, que está hecha con Astro.', 'Content sites, portfolios and pages like this one, which is made with Astro.'),
    tradeoffs: {
      gains: [c('Publica HTML sin JavaScript de forma predeterminada, así que las páginas cargan rápido.', 'It publishes HTML without JavaScript by default, so pages load fast.')],
      costs: [c('No es la mejor opción para aplicaciones con sesión y mucha interacción, como un panel de administración.', 'It is not the best option for applications with logins and heavy interaction, such as an admin dashboard.')],
    },
  },
];
