import { c, type Copy } from '@/i18n/text';

export interface Backend {
  name: string;
  language: string;
  text: Copy;
}

export const BACKENDS: Backend[] = [
  { name: 'FastAPI', language: 'Python', text: c('Rápido de escribir y genera solo la documentación de tu API. Cómodo si ya usas Python para inteligencia artificial.', 'Quick to write, and it generates the documentation of your API by itself. Handy if you already use Python for artificial intelligence.') },
  { name: 'Django', language: 'Python', text: c('Trae panel de administración, usuarios y acceso a la base de datos resueltos desde el primer día.', 'Comes with an admin panel, users and database access solved from day one.') },
  { name: 'Express', language: 'JavaScript', text: c('Mínimo y flexible: te da lo básico para atender peticiones en Node.js y el resto lo eliges tú.', 'Minimal and flexible: it gives you the basics to answer requests in Node.js and you choose the rest.') },
  { name: 'NestJS', language: 'TypeScript', text: c('Impone un orden inspirado en el de Angular. Aporta estructura cuando el equipo crece.', 'Imposes an order inspired by Angular. It adds structure when the team grows.') },
  { name: 'Spring Boot', language: 'Java', text: c('Crea aplicaciones Java listas para producción y configura por ti buena parte de lo que usan.', 'Creates production-ready Java applications and configures much of what they use for you.') },
  { name: 'ASP.NET Core', language: 'C#', text: c('El framework web de Microsoft sobre .NET: abierto, de alto rendimiento y disponible en Windows, macOS y Linux.', 'Microsoft’s web framework on .NET: open source, high performance and available on Windows, macOS and Linux.') },
  { name: 'Gin', language: 'Go', text: c('Ligero y pensado para el rendimiento. Ofrece rutas y middleware, sin mucho más.', 'Light and built for performance. It gives you routes and middleware, and little else.') },
  { name: 'Axum', language: 'Rust', text: c('Se apoya en Tokio y Hyper, y aprovecha los componentes ya hechos del ecosistema Tower.', 'Built on Tokio and Hyper, and able to use the ready-made parts of the Tower ecosystem.') },
];
