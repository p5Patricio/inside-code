export interface Backend {
  name: string;
  language: string;
  text: string;
}

export const BACKENDS: Backend[] = [
  { name: 'FastAPI', language: 'Python', text: 'Rápido de escribir y documenta tu API solo. El camino corto si vas a usar inteligencia artificial.' },
  { name: 'Django', language: 'Python', text: 'Trae panel de administración, usuarios y base de datos resueltos desde el primer día.' },
  { name: 'Express', language: 'JavaScript', text: 'Mínimo y flexible: te da rutas y nada más. El clásico para empezar con Node.js.' },
  { name: 'NestJS', language: 'TypeScript', text: 'Impone un orden parecido al de Angular. Se agradece cuando el equipo crece.' },
  { name: 'Spring Boot', language: 'Java', text: 'El estándar en bancos y corporativos por su estabilidad y sus años de uso.' },
  { name: 'ASP.NET Core', language: 'C#', text: 'La opción de Microsoft: muy rápida y natural si tu empresa ya usa Azure o Windows.' },
  { name: 'Gin', language: 'Go', text: 'Ligero y bueno con muchas conexiones a la vez. Frecuente en microservicios.' },
  { name: 'Axum', language: 'Rust', text: 'Máximo rendimiento con muy poca memoria, para servicios con millones de peticiones.' },
];
