# Inside Code

Interactive 3D site, in Spanish and English, that explains programming languages and web development. A project by Symmetrical Code.

Every scene is a working model of the real thing: circuit boards, servers, screens and devices that show what each tool does, what you gain with it and what it costs.

## Run it

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm test     # content and scene rules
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
| `src/scene` | 3D kit: camera fit, springs, `hardware.tsx` (boards, chips, racks, devices) and `draw.ts` (what screens and labels show). |
| `src/lessons` | One folder per lesson: controls plus scene. |
| `src/pages` | Routes: `/`, `/lenguajes`, `/web` and their twins in `/en`. |

## Visual rules

- Amber is code you wrote, violet is an intermediate format, cyan is machine code or a live signal.
- Black and gold boards are yours. Blue boards come from third parties.
- Screens show real code, real messages and real output.
- `/lenguajes` lives on blue and `/web` on white.
- Scenes render only while something moves, and jump straight to the result when the visitor prefers reduced motion.

## Content rules

- Every text is written as `c('español', 'English')`. Leaving a language out fails `pnpm check`.
- Every section needs at least one source in `src/domain/sources.ts`, and tests enforce it. Update `CHECKED_ON` when you review the links.
- Options a visitor can choose list their advantages and disadvantages (`tradeoffs`), and tests enforce it.
- What no source backs is left out, or marked as our own judgement.

## Publishing

Every push to `main` runs the checks and publishes the site with GitHub Pages (`.github/workflows/deploy.yml`). The workflow reads the address from the Pages settings, so a custom domain needs no code change, only a new run.
