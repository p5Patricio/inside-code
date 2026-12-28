import { c, type Copy } from '@/i18n/text';
import type { SectionId } from '@/i18n/routes';

export interface Source {
  publisher: string;
  /** Title of the page as published, in its own language. */
  title: string;
  url: string;
  /** What we took from it. */
  backs: Copy;
}

/** Day every link was opened and compared with the text of the site. */
export const CHECKED_ON = '2026-12-28';

const s = (publisher: string, title: string, url: string, es: string, en: string): Source => ({ publisher, title, url, backs: c(es, en) });
const mdn = 'https://developer.mozilla.org/en-US/docs/';

export const SOURCES: Record<SectionId, Source[]> = {
  sorter: [
    s('Félix Cloutier (Intel SDM)', 'MOV — Move', 'https://www.felixcloutier.com/x86/mov', 'La instrucción que guarda un 5 en un procesador Intel', 'The instruction that stores a 5 on an Intel processor'),
    s('Wikipedia', 'Instruction cycle', 'https://en.wikipedia.org/wiki/Instruction_cycle', 'Lectura, decodificación y ejecución de cada instrucción', 'Fetch, decode and execute of every instruction'),
    s('Wikipedia', 'CPU cache', 'https://en.wikipedia.org/wiki/CPU_cache', 'La caché de instrucciones acelera la lectura', 'The instruction cache speeds up fetching'),
  ],
  race: [
    s('Python', 'Glossary', 'https://docs.python.org/3/glossary.html', 'Python es interpretado y genera bytecode por su cuenta', 'Python is interpreted and produces bytecode on its own'),
    s('V8', 'Maglev: V8’s Fastest Optimizing JIT', 'https://v8.dev/blog/maglev', 'JavaScript empieza interpretado y se compila lo que más se usa', 'JavaScript starts interpreted and what runs most gets compiled'),
    s('TypeScript', 'The Basics', 'https://www.typescriptlang.org/docs/handbook/2/basic-types.html', 'Los tipos se borran y queda JavaScript', 'Types are erased and JavaScript remains'),
    s('Oracle', 'Java Virtual Machine Technology Overview', 'https://docs.oracle.com/en/java/javase/25/vm/java-virtual-machine-technology-overview.html', 'La JVM interpreta y compila al ejecutar', 'The JVM interprets and compiles while running'),
    s('Microsoft', 'Managed Execution Process', 'https://learn.microsoft.com/en-us/dotnet/standard/managed-execution-process', 'C# pasa por un código intermedio', 'C# goes through an intermediate code'),
    s('Go', 'Compile and install the application', 'https://go.dev/doc/tutorial/compile-install', 'Go compila a un ejecutable', 'Go compiles to an executable'),
    s('Rust', 'Hello, World!', 'https://doc.rust-lang.org/book/ch01-02-hello-world.html', 'Rust compila por adelantado', 'Rust compiles ahead of time'),
  ],
  types: [
    s('MDN', 'Addition (+)', `${mdn}Web/JavaScript/Reference/Operators/Addition`, 'Texto más número da texto en JavaScript', 'Text plus a number gives text in JavaScript'),
    s('Python', 'Built-in Exceptions', 'https://docs.python.org/3/library/exceptions.html', 'TypeError aparece al ejecutar', 'TypeError shows up while running'),
    s('TypeScript', 'The Basics', 'https://www.typescriptlang.org/docs/handbook/2/basic-types.html', 'Avisa del error y, de fábrica, igual genera el JavaScript', 'It reports the error and, by default, still produces the JavaScript'),
    s('Rust', 'Error code E0308', 'https://doc.rust-lang.org/error_codes/E0308.html', 'El error de tipos de Rust', 'The Rust type error'),
    s('Rust', 'Understanding Ownership', 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html', 'Rust revisa el uso de la memoria', 'Rust checks how memory is used'),
  ],
  exe: [
    s('Rust', 'Platform Support', 'https://doc.rust-lang.org/rustc/platform-support.html', 'Se compila para cada sistema y procesador', 'It compiles for each system and processor'),
    s('Rust', 'Hello, World!', 'https://doc.rust-lang.org/book/ch01-02-hello-world.html', 'El ejecutable corre sin tener Rust instalado', 'The executable runs without Rust installed'),
    s('Tauri', 'What is Tauri?', 'https://v2.tauri.app/start/', 'Usa el componente web del sistema; una app mínima baja de 600 KB', 'Uses the web component of the system; a minimal app is under 600 KB'),
    s('Tauri', 'Webview Versions', 'https://v2.tauri.app/reference/webview-versions/', 'Cada sistema usa un componente web distinto', 'Each system uses a different web component'),
    s('PyInstaller', 'What PyInstaller Does and How It Does It', 'https://pyinstaller.org/en/stable/operating-mode.html', 'Incluye una copia del intérprete de Python', 'Includes a copy of the Python interpreter'),
    s('Electron', 'Why Electron', 'https://www.electronjs.org/docs/latest/why-electron', 'Incluye Chromium y Node.js; la mayoría de las apps pasa de 100 MB', 'Bundles Chromium and Node.js; most apps are over 100 MB'),
  ],
  uses: [
    s('MDN', 'WebAssembly concepts', `${mdn}WebAssembly/Guides/Concepts`, 'Rust puede correr en el navegador', 'Rust can run in the browser'),
    s('Microsoft', 'ASP.NET Core Blazor', 'https://learn.microsoft.com/en-us/aspnet/core/blazor/', 'C# en el navegador con WebAssembly', 'C# in the browser with WebAssembly'),
    s('W3Techs', 'Usage statistics of server-side programming languages for websites', 'https://w3techs.com/technologies/overview/programming_language', 'Uso de PHP: 67.3 % el día de la consulta', 'PHP usage: 67.3% on the day we checked'),
    s('PyTorch', 'PyTorch C++ API', 'https://docs.pytorch.org/cppdocs/', 'La base de PyTorch está en C++', 'The base of PyTorch is in C++'),
    s('scikit-learn', 'Machine Learning in Python', 'https://scikit-learn.org/stable/', 'Aprendizaje automático en Python', 'Machine learning in Python'),
    s('pandas', 'Python Data Analysis Library', 'https://pandas.pydata.org/', 'Análisis de datos en Python', 'Data analysis in Python'),
    s('Unity', 'Programming in Unity', 'https://docs.unity3d.com/Manual/scripting.html', 'Unity se programa en C#', 'Unity is programmed in C#'),
    s('Epic Games', 'Programming with C++ in Unreal Engine', 'https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine', 'Unreal Engine usa C++', 'Unreal Engine uses C++'),
    s('React Native', 'React Native', 'https://reactnative.dev/', 'Apps para Android e iOS con React', 'Apps for Android and iOS with React'),
    s('Apple', 'Swift', 'https://developer.apple.com/swift/', 'Swift para las plataformas de Apple', 'Swift for Apple platforms'),
    s('Android', 'Android’s Kotlin-first approach', 'https://developer.android.com/kotlin/first', 'Android prioriza Kotlin', 'Android puts Kotlin first'),
    s('Microsoft', 'Windows Presentation Foundation Overview', 'https://learn.microsoft.com/en-us/dotnet/desktop/wpf/overview/', 'Programas de Windows con .NET', 'Windows programs with .NET'),
    s('Moby', 'The Moby Project', 'https://github.com/moby/moby', 'El código del motor de Docker, en Go', 'The code of the Docker engine, in Go'),
  ],
  tradeoffs: [
    s('Python', 'Brief Tour of the Standard Library', 'https://docs.python.org/3/tutorial/stdlib.html', 'Python incluye una biblioteca estándar amplia', 'Python includes a broad standard library'),
    s('Python', 'Glossary', 'https://docs.python.org/3/glossary.html', 'Un solo hilo ejecuta bytecode a la vez en la versión estándar', 'Only one thread runs bytecode at a time in the standard build'),
    s('Node.js', 'Introduction to Node.js', 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', 'Un mismo lenguaje para interfaz y servidor', 'One language for interface and server'),
    s('TypeScript', 'The Basics', 'https://www.typescriptlang.org/docs/handbook/2/basic-types.html', 'Los tipos no cambian lo que ocurre al ejecutar', 'Types do not change what happens at run time'),
    s('Oracle', 'The Java Virtual Machine Specification: Introduction', 'https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-1.html', 'Los programas compilados no dependen del equipo', 'Compiled programs do not depend on the machine'),
    s('Microsoft', '.NET application publishing overview', 'https://learn.microsoft.com/en-us/dotnet/core/deploying/', 'Publicar con o sin el runtime incluido', 'Publishing with or without the runtime included'),
    s('Go', 'Frequently Asked Questions', 'https://go.dev/doc/faq', 'Compilación rápida, goroutines, errores y tamaño del ejecutable', 'Fast builds, goroutines, errors and executable size'),
    s('Rust', 'What is Ownership?', 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html', 'La propiedad de la memoria toma tiempo de aprender', 'Memory ownership takes time to learn'),
    s('Rust', 'Understanding Ownership', 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html', 'Memoria segura sin recolector de basura', 'Safe memory without a garbage collector'),
  ],
  runtimes: [
    s('Node.js', 'About Node.js', 'https://nodejs.org/en/about', 'Diseñado para aplicaciones de red', 'Designed for network applications'),
    s('Node.js', 'Don’t Block the Event Loop', 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop', 'Un cálculo pesado frena las demás peticiones', 'A heavy calculation holds back other requests'),
    s('Bun', 'Node.js Compatibility', 'https://bun.com/docs/runtime/nodejs-compat', 'Qué falta para la compatibilidad total', 'What is missing for full compatibility'),
    s('Node.js', 'The V8 JavaScript Engine', 'https://nodejs.org/en/learn/getting-started/the-v8-javascript-engine', 'Qué motor usa cada navegador', 'Which engine each browser uses'),
    s('Node.js', 'Differences between Node.js and the Browser', 'https://nodejs.org/en/learn/getting-started/differences-between-nodejs-and-the-browser', 'Node.js no tiene página, pero sí archivos', 'Node.js has no page, but it has files'),
    s('Node.js', 'Modules: TypeScript', 'https://nodejs.org/api/typescript.html', 'Quita los tipos sin revisarlos', 'Removes types without checking them'),
    s('MDN', 'Using files from web applications', `${mdn}Web/API/File_API/Using_files_from_web_applications`, 'El navegador lee solo los archivos que eliges', 'The browser reads only the files you choose'),
    s('Deno', 'Deno 1.0', 'https://deno.com/blog/v1', 'Quién lo hizo y por qué', 'Who made it and why'),
    s('Deno', 'Security and permissions', 'https://docs.deno.com/runtime/fundamentals/security/', 'Todo cerrado hasta dar permiso', 'Everything closed until you allow it'),
    s('Bun', 'Welcome to Bun', 'https://bun.com/docs', 'Usa JavaScriptCore e incluye instalador, pruebas y empaquetador', 'Uses JavaScriptCore and includes an installer, tests and a bundler'),
  ],
  request: [
    s('MDN', 'How the web works', `${mdn}Learn_web_development/Getting_started/Web_standards/How_the_web_works`, 'El recorrido de una petición', 'The journey of a request'),
    s('MDN', 'Client-Server overview', `${mdn}Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview`, 'El servidor consulta la base de datos y arma la página', 'The server queries the database and builds the page'),
  ],
  layers: [
    s('MDN', 'What is JavaScript?', `${mdn}Learn_web_development/Core/Scripting/What_is_JavaScript`, 'El papel de HTML, CSS y JavaScript', 'The role of HTML, CSS and JavaScript'),
  ],
  assembly: [
    s('Martin Fowler', 'Inversion of Control', 'https://martinfowler.com/bliki/InversionOfControl.html', 'Quién llama a quién: la diferencia entre librería y framework', 'Who calls whom: the difference between a library and a framework'),
    s('React', 'React', 'https://react.dev/', 'React es una librería', 'React is a library'),
    s('Tailwind CSS', 'Styling with utility classes', 'https://tailwindcss.com/docs/styling-with-utility-classes', 'Clases ya hechas para dar estilo', 'Ready-made classes for styling'),
    s('Bootstrap', 'Get started with Bootstrap', 'https://getbootstrap.com/docs/5.3/getting-started/introduction/', 'Incluye CSS y también JavaScript', 'Includes CSS and also JavaScript'),
    s('Next.js', 'Layouts and Pages', 'https://nextjs.org/docs/app/getting-started/layouts-and-pages', 'Next.js busca tus páginas por el nombre del archivo', 'Next.js finds your pages by file name'),
    s('React', 'Build a React app from Scratch', 'https://react.dev/learn/build-a-react-app-from-scratch', 'Sin framework, acabas resolviendo sus tareas por tu cuenta', 'Without a framework you end up solving its tasks yourself'),
  ],
  stacks: [
    s('Next.js', 'Next.js Docs', 'https://nextjs.org/docs', 'Framework sobre React', 'Framework on top of React'),
    s('Nuxt', 'Introduction', 'https://nuxt.com/docs/4.x/getting-started/introduction', 'Framework sobre Vue', 'Framework on top of Vue'),
    s('Vue', 'Single-File Components', 'https://vuejs.org/guide/scaling-up/sfc.html', 'Estructura, lógica y estilo en un archivo', 'Structure, logic and style in one file'),
    s('Svelte', 'Overview', 'https://svelte.dev/docs/svelte/overview', 'Svelte es un compilador', 'Svelte is a compiler'),
    s('Svelte', 'SvelteKit introduction', 'https://svelte.dev/docs/kit/introduction', 'SvelteKit cumple el papel de Next.js', 'SvelteKit plays the role of Next.js'),
    s('Angular', 'What is Angular?', 'https://angular.dev/overview', 'Qué incluye y quién lo mantiene', 'What it includes and who maintains it'),
    s('Astro', 'Front-end frameworks', 'https://docs.astro.build/en/guides/framework-components/', 'Acepta React, Vue y Svelte', 'Accepts React, Vue and Svelte'),
    s('Next.js', 'Static Exports', 'https://nextjs.org/docs/app/guides/static-exports', 'Qué funciones necesitan un servidor', 'Which features need a server'),
    s('Svelte', 'What are runes?', 'https://svelte.dev/docs/svelte/what-are-runes', 'Palabras clave propias del compilador', 'Keywords that belong to the compiler'),
    s('Astro', 'Why Astro?', 'https://docs.astro.build/en/concepts/why-astro/', 'Pensado para sitios de contenido, no para paneles con sesión', 'Made for content sites, not for dashboards with logins'),
  ],
  islands: [
    s('web.dev', 'Rendering on the Web', 'https://web.dev/articles/rendering-on-the-web', 'Navegador, servidor e hidratación', 'Browser, server and hydration'),
    s('Next.js', 'Server and Client Components', 'https://nextjs.org/docs/app/getting-started/server-and-client-components', 'Partes que se quedan en el servidor', 'Parts that stay on the server'),
    s('Astro', 'Islands architecture', 'https://docs.astro.build/en/concepts/islands/', 'HTML estático con islas interactivas', 'Static HTML with interactive islands'),
    s('Astro', 'Share state between islands', 'https://docs.astro.build/en/recipes/sharing-state-islands/', 'Compartir datos entre islas requiere otra herramienta', 'Sharing data between islands requires another tool'),
  ],
  backend: [
    s('FastAPI', 'FastAPI', 'https://fastapi.tiangolo.com/', 'Documentación automática', 'Automatic documentation'),
    s('Django', 'Django at a glance', 'https://docs.djangoproject.com/en/stable/intro/overview/', 'Panel de administración incluido', 'Admin panel included'),
    s('Express', 'Express', 'https://expressjs.com/', 'Mínimo y flexible', 'Minimal and flexible'),
    s('NestJS', 'Introduction', 'https://docs.nestjs.com/', 'Inspirado en Angular', 'Inspired by Angular'),
    s('Spring', 'Spring Boot', 'https://spring.io/projects/spring-boot', 'Listo para producción y configuración automática', 'Production-ready and automatic configuration'),
    s('Microsoft', 'Overview of ASP.NET Core', 'https://learn.microsoft.com/en-us/aspnet/core/overview', 'Abierto, multiplataforma y de alto rendimiento', 'Open source, cross-platform and high performance'),
    s('Gin', 'Introduction', 'https://gin-gonic.com/en/docs/introduction/', 'Pensado para el rendimiento', 'Built for performance'),
    s('Axum', 'axum', 'https://docs.rs/axum/latest/axum/', 'Trabaja con Tokio, Hyper y Tower', 'Works with Tokio, Hyper and Tower'),
  ],
};
