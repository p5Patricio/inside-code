import { c, type Copy, type Label } from '@/i18n/text';
import type { Strategy } from './race';
import type { Tradeoffs } from './tradeoffs';

export type LanguageId = 'python' | 'javascript' | 'typescript' | 'java' | 'csharp' | 'go' | 'rust';

/** A real program of the toolchain and the job it does. */
export interface Tool {
  name: string;
  job: Label;
}

export interface Language {
  id: LanguageId;
  name: string;
  strategy: Strategy;
  /** File you write. */
  source: string;
  /** Works before the program runs. */
  builder?: Tool;
  /** File the builder leaves on disk. */
  output?: string;
  /** Works while the program runs. */
  runner?: Tool;
  /** What happens on the way, in one or two sentences. */
  route: Copy;
  tradeoffs: Tradeoffs;
  /** When we would pick it. Editorial judgement. */
  pick: Copy;
}

const compiler = c('Compilador', 'Compiler');
const engine = c('Motor JavaScript', 'JavaScript engine');
const vm = c('Máquina virtual', 'Virtual machine');

export const LANGUAGES: Language[] = [
  {
    id: 'python',
    name: 'Python',
    strategy: 'interpreted',
    source: 'main.py',
    runner: { name: 'CPython', job: c('Intérprete', 'Interpreter') },
    route: c('El intérprete procesa el programa mientras corre. Empieza de inmediato, pero repite ese trabajo en cada paso.', 'The interpreter processes the program while it runs. It starts right away, but repeats that work at every step.'),
    tradeoffs: {
      gains: [
        c('Se ejecuta directo, sin un paso de compilación que tengas que atender.', 'It runs directly, with no compile step for you to look after.'),
        c('Su biblioteca estándar es amplia: archivos, red, fechas y pruebas vienen incluidos.', 'Its standard library is broad: files, network, dates and tests are included.'),
      ],
      costs: [
        c('Un error de tipos aparece al llegar a esa línea, con el programa en marcha.', 'A type error shows up when that line is reached, with the program running.'),
        c('En la versión estándar, un solo hilo ejecuta código Python a la vez.', 'In the standard build, only one thread runs Python code at a time.'),
      ],
    },
    pick: c('Datos, inteligencia artificial y automatización.', 'Data, artificial intelligence and automation.'),
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    strategy: 'jit',
    source: 'app.js',
    runner: { name: 'V8', job: engine },
    route: c('Empieza interpretado. Cuando el motor detecta código que se repite, lo compila durante la ejecución (JIT) y el resto avanza más rápido.', 'It starts interpreted. When the engine detects code that repeats, it compiles it during execution (JIT) and the rest moves faster.'),
    tradeoffs: {
      gains: [
        c('Es el lenguaje que los navegadores ejecutan de forma nativa.', 'It is the language browsers run natively.'),
        c('Con Node.js, un mismo equipo escribe la interfaz y el servidor en un solo lenguaje.', 'With Node.js, one team writes the interface and the server in a single language.'),
      ],
      costs: [
        c('Convierte tipos sin avisar: "20" + 5 da "205".', 'It converts types without warning: "20" + 5 gives "205".'),
        c('Sin otras herramientas, muchos errores llegan hasta el usuario.', 'Without extra tools, many errors get all the way to the user.'),
      ],
    },
    pick: c('Scripts pequeños y sitios con poca lógica.', 'Small scripts and sites with little logic.'),
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    strategy: 'transpiled',
    source: 'app.ts',
    builder: { name: 'tsc', job: c('Revisa y quita tipos', 'Checks and strips types') },
    output: 'app.js',
    runner: { name: 'V8', job: engine },
    route: c('Primero se revisan y se eliminan los tipos. El resultado es JavaScript y se ejecuta igual que él.', 'Types are checked and removed first. The result is JavaScript and runs exactly like it.'),
    tradeoffs: {
      gains: [
        c('Detecta errores de tipos en el editor, antes de publicar.', 'It catches type errors in the editor, before you publish.'),
        c('Produce JavaScript normal, así que funciona donde JavaScript funciona.', 'It produces plain JavaScript, so it works wherever JavaScript works.'),
      ],
      costs: [
        c('Los tipos desaparecen al ejecutar: no validan los datos que llegan de fuera.', 'Types disappear at run time: they do not validate data that comes from outside.'),
        c('Agrega configuración y un paso de revisión al proyecto.', 'It adds configuration and a checking step to the project.'),
      ],
    },
    pick: c('Aplicaciones web que van a crecer o que mantiene más de una persona.', 'Web applications that will grow or that more than one person maintains.'),
  },
  {
    id: 'java',
    name: 'Java',
    strategy: 'bytecode',
    source: 'Main.java',
    builder: { name: 'javac', job: compiler },
    output: 'Main.class',
    runner: { name: 'JVM', job: vm },
    route: c('Se compila a un formato intermedio, el bytecode. La máquina virtual (JVM) lo convierte en código máquina durante la ejecución.', 'It compiles to an intermediate format, bytecode. The virtual machine (JVM) turns it into machine code during execution.'),
    tradeoffs: {
      gains: [
        c('El mismo archivo compilado corre en cualquier sistema que tenga una JVM.', 'The same compiled file runs on any system that has a JVM.'),
        c('El compilador revisa los tipos antes de generar el programa.', 'The compiler checks types before producing the program.'),
      ],
      costs: [
        c('Necesita una JVM instalada o incluida junto con la aplicación.', 'It needs a JVM, either installed or shipped with the application.'),
        c('Es más ceremonioso que Python o JavaScript para tareas pequeñas.', 'It takes more ceremony than Python or JavaScript for small tasks.'),
      ],
    },
    pick: c('Sistemas empresariales de larga vida.', 'Long-lived business systems.'),
  },
  {
    id: 'csharp',
    name: 'C#',
    strategy: 'bytecode',
    source: 'Program.cs',
    builder: { name: 'Roslyn', job: compiler },
    output: 'App.dll',
    runner: { name: 'CLR', job: vm },
    route: c('Sigue un camino parecido al de Java: compila a un código intermedio y .NET lo convierte en código máquina al ejecutar.', 'It follows a path similar to Java: it compiles to an intermediate code and .NET turns it into machine code when it runs.'),
    tradeoffs: {
      gains: [
        c('Una sola plataforma cubre web, escritorio de Windows y videojuegos con Unity.', 'A single platform covers web, Windows desktop and games with Unity.'),
        c('Puede publicarse con su runtime incluido, sin instalar nada más.', 'It can be published with its runtime included, with nothing else to install.'),
      ],
      costs: [
        c('Incluir el runtime aumenta el tamaño de la descarga.', 'Including the runtime increases the download size.'),
        c('Si no lo incluyes, cada equipo necesita la versión correcta de .NET.', 'If you leave it out, every machine needs the right version of .NET.'),
      ],
    },
    pick: c('Empresas que ya trabajan con Microsoft y juegos en Unity.', 'Companies already on Microsoft and games in Unity.'),
  },
  {
    id: 'go',
    name: 'Go',
    strategy: 'native',
    source: 'main.go',
    builder: { name: 'go build', job: compiler },
    output: 'app.exe',
    route: c('El compilador traduce todo antes de empezar y entrega un ejecutable que no necesita un traductor aparte.', 'The compiler translates everything before starting and delivers an executable that needs no separate translator.'),
    tradeoffs: {
      gains: [
        c('Fue diseñado para compilar en pocos segundos, incluso programas grandes.', 'It was designed to compile in a few seconds, even large programs.'),
        c('Atender muchas tareas a la vez es parte del lenguaje, con goroutines ligeras.', 'Handling many tasks at once is part of the language, with lightweight goroutines.'),
      ],
      costs: [
        c('El ejecutable incluye el runtime de Go, así que hasta un programa mínimo ocupa espacio.', 'The executable includes the Go runtime, so even a minimal program takes up space.'),
        c('No tiene excepciones: cada error se revisa a mano.', 'It has no exceptions: every error is checked by hand.'),
      ],
    },
    pick: c('Servicios de red, APIs y herramientas de infraestructura.', 'Network services, APIs and infrastructure tools.'),
  },
  {
    id: 'rust',
    name: 'Rust',
    strategy: 'native',
    source: 'main.rs',
    builder: { name: 'rustc', job: compiler },
    output: 'app.exe',
    route: c('Compila todo a código máquina antes de empezar y revisa el uso de la memoria en el proceso. Al ejecutar ya no queda nada por traducir.', 'It compiles everything to machine code before starting and checks memory use along the way. At run time there is nothing left to translate.'),
    tradeoffs: {
      gains: [
        c('Garantiza un uso seguro de la memoria sin recolector de basura.', 'It guarantees safe use of memory without a garbage collector.'),
        c('Entrega un ejecutable que corre sin tener Rust instalado.', 'It delivers an executable that runs without Rust installed.'),
      ],
      costs: [
        c('Su sistema de propiedad de la memoria toma tiempo de aprender.', 'Its memory ownership system takes time to learn.'),
        c('El desarrollo inicial suele ser más lento: el compilador exige más antes de aceptar tu código.', 'Early development tends to be slower: the compiler demands more before it accepts your code.'),
      ],
    },
    pick: c('Software donde el rendimiento y la memoria son críticos.', 'Software where performance and memory are critical.'),
  },
];

export const languageById = (id: LanguageId) => LANGUAGES.find((l) => l.id === id)!;
