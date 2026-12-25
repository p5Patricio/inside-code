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
  kind: string;
  explanation: string;
  bestFor: string;
}

export const ROLE_LABEL: Record<LayerRole, string> = {
  runtime: 'Donde corre',
  language: 'Lenguaje',
  ui: 'Librería de interfaz',
  framework: 'Framework',
  optional: 'Opcional',
};

const node: StackLayer = { name: 'Node.js', role: 'runtime', height: 0.7 };
const ts: StackLayer = { name: 'TypeScript', role: 'language', height: 0.7 };

export const STACKS: Stack[] = [
  {
    id: 'next',
    name: 'Next.js',
    kind: 'Metaframework sobre React',
    layers: [node, ts, { name: 'React', role: 'ui', height: 0.7 }, { name: 'Next.js', role: 'framework', height: 1.3 }],
    explanation: 'React solo sabe dibujar la interfaz. Next.js se monta encima y agrega lo que falta: rutas, HTML armado en el servidor y un backend en el mismo proyecto.',
    bestFor: 'Aplicaciones completas con cuentas, datos y buen posicionamiento en Google.',
  },
  {
    id: 'nuxt',
    name: 'Nuxt',
    kind: 'Metaframework sobre Vue',
    layers: [node, ts, { name: 'Vue', role: 'ui', height: 0.7 }, { name: 'Nuxt', role: 'framework', height: 1.3 }],
    explanation: 'La misma idea que Next.js con Vue en lugar de React. Vue suele ser más fácil de aprender.',
    bestFor: 'Lo mismo que Next.js, si tu equipo prefiere Vue.',
  },
  {
    id: 'sveltekit',
    name: 'SvelteKit',
    kind: 'Metaframework sobre Svelte',
    layers: [node, ts, { name: 'Svelte', role: 'ui', height: 0.4 }, { name: 'SvelteKit', role: 'framework', height: 1.3 }],
    explanation: 'Svelte es un compilador: convierte tus componentes en JavaScript pequeño antes de publicarlos. Por eso su capa es más delgada.',
    bestFor: 'Sitios interactivos que deben pesar poco.',
  },
  {
    id: 'angular',
    name: 'Angular',
    kind: 'Framework completo',
    layers: [node, ts, { name: 'Angular', role: 'framework', height: 2 }],
    explanation: 'Un solo bloque. Interfaz, rutas, formularios y conexión a datos vienen de fábrica, y todos los proyectos se organizan casi igual. El backend suele ir aparte.',
    bestFor: 'Sistemas internos grandes con muchos equipos trabajando a la vez.',
  },
  {
    id: 'astro',
    name: 'Astro',
    kind: 'Framework de contenido',
    layers: [node, ts, { name: 'Astro', role: 'framework', height: 1.3 }, { name: 'React', role: 'optional', height: 0.45 }],
    explanation: 'Aquí el orden se invierte: Astro está abajo y React es una pieza opcional encima, solo donde hace falta. También acepta Vue o Svelte.',
    bestFor: 'Sitios de contenido, portafolios y páginas como esta, que está hecha con Astro.',
  },
];
