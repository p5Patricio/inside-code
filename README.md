# Encaja

Interactive 3D site, in Spanish, that explains programming languages and web development. A project by Symmetrical Code.

One idea holds it together: your code is a sphere, and the processor only takes cubes. Every scene shows when and how that shape changes.

## Run it

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm test     # domain and geometry rules
pnpm check    # types
pnpm build    # static site in dist/
```

Set `SITE_URL` when building to add canonical and Open Graph URLs.

## Where things live

| Folder | What it holds |
| --- | --- |
| `src/domain` | Lesson content and rules, with no UI. Edit texts here. |
| `src/scene` | 3D kit: camera fit, springs, blocks, the sphere that becomes a cube. |
| `src/lessons` | One folder per lesson: controls plus scene. |
| `src/pages` | `/`, `/lenguajes` and `/web`. |

## Visual rules

- Yellow and round means code a person wrote. Cyan and square means machine code. Buttons follow the same rule.
- `/lenguajes` lives on blue and `/web` on white, with the same parts and their colours swapped.
- Scenes render only while something moves, and jump straight to the result when the visitor prefers reduced motion.
