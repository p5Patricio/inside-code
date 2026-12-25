export type CapabilityId = 'page' | 'input' | 'network' | 'files' | 'server' | 'database';
export type Access = 'yes' | 'ask' | 'no';

export const CAPABILITIES: { id: CapabilityId; name: string }[] = [
  { id: 'page', name: 'La página' },
  { id: 'input', name: 'Clics' },
  { id: 'network', name: 'Pedir datos' },
  { id: 'files', name: 'Archivos' },
  { id: 'server', name: 'Abrir un servidor' },
  { id: 'database', name: 'Base de datos' },
];

export const ACCESS_LABEL: Record<Access, string> = {
  yes: 'conectado',
  ask: 'pide permiso',
  no: 'sin conexión',
};

export interface Runtime {
  id: string;
  name: string;
  engine: string;
  access: Record<CapabilityId, Access>;
  explanation: string;
}

export const RUNTIMES: Runtime[] = [
  {
    id: 'browser',
    name: 'Navegador',
    engine: 'V8',
    access: { page: 'yes', input: 'yes', network: 'yes', files: 'no', server: 'no', database: 'no' },
    explanation: 'Aquí nació JavaScript. Puede cambiar la página y escuchar clics, pero no tocar tu disco: si pudiera, cualquier sitio leería tus archivos. V8 es el motor de Chrome y Edge; Firefox y Safari usan el suyo.',
  },
  {
    id: 'node',
    name: 'Node.js',
    engine: 'V8',
    access: { page: 'no', input: 'no', network: 'yes', files: 'yes', server: 'yes', database: 'yes' },
    explanation: 'El mismo motor de Chrome, sacado del navegador y conectado al sistema operativo. Ya no hay página que dibujar, pero sí archivos, red y bases de datos. También ejecuta archivos .ts: ignora los tipos, no los revisa.',
  },
  {
    id: 'deno',
    name: 'Deno',
    engine: 'V8',
    access: { page: 'no', input: 'no', network: 'ask', files: 'ask', server: 'ask', database: 'ask' },
    explanation: 'Lo creó el mismo autor de Node.js para corregir sus decisiones de diseño. Todo está cerrado hasta que das permiso, y trae formateador y revisor de código incluidos.',
  },
  {
    id: 'bun',
    name: 'Bun',
    engine: 'JavaScriptCore',
    access: { page: 'no', input: 'no', network: 'yes', files: 'yes', server: 'yes', database: 'yes' },
    explanation: 'Cambia el motor: usa el de Safari. Además de ejecutar, instala paquetes y empaqueta tu proyecto, con la velocidad como prioridad. Es compatible con casi todo lo de Node.js.',
  },
];
