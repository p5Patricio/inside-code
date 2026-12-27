import { c, type Copy, type Label } from '@/i18n/text';

export type CapabilityId = 'page' | 'input' | 'network' | 'files' | 'server' | 'database';
export type Access = 'yes' | 'ask' | 'no';

export const CAPABILITIES: { id: CapabilityId; name: Copy }[] = [
  { id: 'page', name: c('La página', 'The page') },
  { id: 'input', name: c('Clics', 'Clicks') },
  { id: 'network', name: c('Pedir datos', 'Fetch data') },
  { id: 'files', name: c('Archivos', 'Files') },
  { id: 'server', name: c('Abrir un servidor', 'Open a server') },
  { id: 'database', name: c('Base de datos', 'Database') },
];

export const ACCESS_LABEL: Record<Access, Copy> = {
  yes: c('conectado', 'connected'),
  ask: c('pide permiso', 'asks for permission'),
  no: c('sin conexión', 'not connected'),
};

export interface Runtime {
  id: string;
  name: Label;
  engine: string;
  access: Record<CapabilityId, Access>;
  explanation: Copy;
}

export const RUNTIMES: Runtime[] = [
  {
    id: 'browser',
    name: c('Navegador', 'Browser'),
    engine: 'V8',
    access: { page: 'yes', input: 'yes', network: 'yes', files: 'ask', server: 'no', database: 'no' },
    explanation: c('Aquí nació JavaScript. Puede cambiar la página y escuchar clics, pero no recorrer tu disco: solo lee los archivos que tú elijas. V8 es el motor de Chrome y Edge; Firefox y Safari usan el suyo.', 'JavaScript was born here. It can change the page and listen for clicks, but it cannot browse your disk: it only reads the files you choose. V8 is the engine of Chrome and Edge; Firefox and Safari use their own.'),
  },
  {
    id: 'node',
    name: 'Node.js',
    engine: 'V8',
    access: { page: 'no', input: 'no', network: 'yes', files: 'yes', server: 'yes', database: 'yes' },
    explanation: c('El mismo motor de Chrome, sacado del navegador y conectado al sistema operativo. Ya no hay página que dibujar, pero sí archivos, red y bases de datos. También ejecuta archivos .ts: quita los tipos, no los revisa.', 'The same engine as Chrome, taken out of the browser and connected to the operating system. There is no page to draw any more, but there are files, network and databases. It also runs .ts files: it removes the types, it does not check them.'),
  },
  {
    id: 'deno',
    name: 'Deno',
    engine: 'V8',
    access: { page: 'no', input: 'no', network: 'ask', files: 'ask', server: 'ask', database: 'ask' },
    explanation: c('Lo inició Ryan Dahl, el creador de Node.js, para replantear decisiones de 2009. Los archivos y la red están cerrados hasta que das permiso, y trae formateador y revisor de código incluidos.', 'It was started by Ryan Dahl, the creator of Node.js, to rethink decisions from 2009. Files and network stay closed until you give permission, and it includes a code formatter and linter.'),
  },
  {
    id: 'bun',
    name: 'Bun',
    engine: 'JavaScriptCore',
    access: { page: 'no', input: 'no', network: 'yes', files: 'yes', server: 'yes', database: 'yes' },
    explanation: c('Cambia el motor: usa JavaScriptCore, el de Safari. Además de ejecutar, instala paquetes, corre pruebas y empaqueta tu proyecto. Está diseñado para reemplazar a Node.js sin cambiar tu código.', 'It changes the engine: it uses JavaScriptCore, the one in Safari. Besides running code, it installs packages, runs tests and bundles your project. It is designed to replace Node.js without changing your code.'),
  },
];
