# Inside Code

Interactive 3D site, in Spanish and English, that explains programming languages and web development. A project by Symmetrical Code.

One idea holds it together: your code is a sphere, and the processor only takes cubes. Every scene shows when and how that shape changes.

## Run it

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm test     # domain and geometry rules
pnpm check    # types
pnpm build    # static site in dist/
```

Set `SITE_URL` when building to add canonical, language and Open Graph URLs. Set `BASE_PATH=/inside-code` only if the site is served from a subfolder, as in `user.github.io/inside-code`.

## Where things live

| Folder | What it holds |
| --- | --- |
| `src/domain` | Lesson content and rules, with no UI. Edit texts and `sources.ts` here. |
| `src/i18n` | Addresses and language helpers. |
| `src/theme` | Light and dark theme, and the wave that switches them. |
| `src/views` | The three pages, shared by both languages. |
| `src/scene` | 3D kit: camera fit, springs, blocks, the sphere that becomes a cube. |
| `src/lessons` | One folder per lesson: controls plus scene. |
| `src/pages` | Routes: `/`, `/lenguajes`, `/web` and their twins in `/en`. |

## Visual rules

- Yellow and round means code a person wrote. Cyan and square means machine code. Buttons follow the same rule.
- `/lenguajes` lives on blue and `/web` on white, with the same parts and their colours swapped.
- Scenes render only while something moves, and jump straight to the result when the visitor prefers reduced motion.

## Content rules

- Every text is written as `c('español', 'English')`. Leaving a language out fails `pnpm check`.
- Every section needs at least one source in `src/domain/sources.ts`, and tests enforce it. Update `CHECKED_ON` when you review the links.
- What no source backs is left out, or marked as our own judgement.

## Publishing

Every push to `main` runs the checks and publishes the site with GitHub Pages (`.github/workflows/deploy.yml`). The workflow reads the address from the Pages settings, so a custom domain needs no code change, only a new run.
