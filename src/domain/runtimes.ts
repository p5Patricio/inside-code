import { c, type Copy, type Label } from '@/i18n/text';
import type { Tradeoffs } from './tradeoffs';

export type CapabilityId = 'page' | 'input' | 'network' | 'files' | 'server' | 'database';
export type Access = 'yes' | 'ask' | 'no';

export const CAPABILITIES: { id: CapabilityId; name: Copy }[] = [
  { id: 'page', name: c('La página', 'The page') },
  { id: 'input', name: c('Clics y teclado', 'Clicks and keys') },
  { id: 'network', name: c('Red', 'Network') },
  { id: 'files', name: c('Archivos', 'Files') },
  { id: 'server', name: c('Servidor', 'Server') },
  { id: 'database', name: c('Base de datos', 'Database') },
];

export const ACCESS_LABEL: Record<Access, Copy> = {
  yes: c('Disponible', 'Available'),
  ask: c('Requiere permiso', 'Requires permission'),
  no: c('Sin acceso', 'No access'),
};

export interface Runtime {
  id: string;
  name: Label;
  engine: string;
  access: Record<CapabilityId, Access>;
  explanation: Copy;
  tradeoffs: Tradeoffs;
}

export const RUNTIMES: Runtime[] = [
  {
    id: 'browser',
    name: c('Navegador', 'Browser'),
    engine: 'V8',
    access: { page: 'yes', input: 'yes', network: 'yes', files: 'ask', server: 'no', database: 'no' },
    explanation: c('JavaScript nació aquí. Puede cambiar la página y responder a clics, pero no recorrer tu disco: solo lee los archivos que tú eliges. V8 es el motor de Chrome y Edge; Firefox y Safari usan el suyo.', 'JavaScript was born here. It can change the page and respond to clicks, but it cannot browse your disk: it only reads the files you choose. V8 is the engine of Chrome and Edge; Firefox and Safari use their own.'),
    tradeoffs: {
      gains: [c('Llega a cualquier dispositivo con navegador, sin instalar nada.', 'It reaches any device with a browser, with nothing to install.')],
      costs: [c('Tiene acceso limitado al equipo, por seguridad del usuario.', 'It has limited access to the machine, for the safety of the user.')],
    },
  },
  {
    id: 'node',
    name: 'Node.js',
    engine: 'V8',
    access: { page: 'no', input: 'no', network: 'yes', files: 'yes', server: 'yes', database: 'yes' },
    explanation: c('El mismo motor de Chrome, fuera del navegador y conectado al sistema operativo. No hay página que mostrar, pero sí archivos, red y bases de datos. También ejecuta archivos .ts: quita los tipos, no los revisa.', 'The same engine as Chrome, outside the browser and connected to the operating system. There is no page to show, but there are files, network and databases. It also runs .ts files: it removes the types, it does not check them.'),
    tradeoffs: {
      gains: [c('Está pensado para aplicaciones de red que atienden muchas conexiones a la vez.', 'It is designed for network applications that handle many connections at once.')],
      costs: [c('Un cálculo pesado puede bloquear las demás peticiones si no lo sacas del hilo principal.', 'A heavy calculation can block every other request unless you move it off the main thread.')],
    },
  },
  {
    id: 'deno',
    name: 'Deno',
    engine: 'V8',
    access: { page: 'no', input: 'no', network: 'ask', files: 'ask', server: 'ask', database: 'ask' },
    explanation: c('Lo inició Ryan Dahl, el creador de Node.js, para replantear decisiones de 2009. Los archivos y la red están cerrados hasta que das permiso, e incluye formateador y revisor de código.', 'It was started by Ryan Dahl, the creator of Node.js, to rethink decisions from 2009. Files and network stay closed until you give permission, and it includes a code formatter and linter.'),
    tradeoffs: {
      gains: [c('Un programa no puede leer archivos ni usar la red sin tu autorización.', 'A program cannot read files or use the network without your authorization.')],
      costs: [c('Tienes que declarar los permisos de cada programa que ejecutas.', 'You need to declare the permissions of every program you run.')],
    },
  },
  {
    id: 'bun',
    name: 'Bun',
    engine: 'JavaScriptCore',
    access: { page: 'no', input: 'no', network: 'yes', files: 'yes', server: 'yes', database: 'yes' },
    explanation: c('Cambia el motor: usa JavaScriptCore, el de Safari. Además de ejecutar, instala paquetes, corre pruebas y empaqueta tu proyecto. Está diseñado para reemplazar a Node.js.', 'It changes the engine: it uses JavaScriptCore, the one in Safari. Besides running code, it installs packages, runs tests and bundles your project. It is designed to replace Node.js.'),
    tradeoffs: {
      gains: [c('Reúne en un solo programa tareas que suelen necesitar varias herramientas.', 'It brings together in one program tasks that usually need several tools.')],
      costs: [c('Su compatibilidad con Node.js aún no es total: conviene probar tus dependencias.', 'Its compatibility with Node.js is not complete yet: test your dependencies first.')],
    },
  },
];
