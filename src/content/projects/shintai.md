---
title: "Shintai"
tagline: "A personal web app for documenting a lifelong gaming journey: browse around 28,000 games from Wikipedia, then rate them, mark them as completed or favourite and keep your own library."
status: "active"
startDate: "2026-01-15"
order: 3
role: "Design & development"
techStack: ["React", "TypeScript", "Node.js", "Hono", "SQLite", "Tailwind", "TanStack Query", "shadcn/ui", "Motion", "Zod", "Vite", "Vitest", "Playwright"]
thumbnail: "../../assets/images/projects/shintai.webp"
gitHubUrl: "https://github.com/aitoriasdev/shintai"
liveUrl: "https://shintai-theta.vercel.app"
highlights:
  - "A catalogue of around 28,000 games built from Wikipedia and Wikidata, with box art, descriptions and release facts, sorting and filters by year, platform, genre and publisher, and no API key needed."
  - "Local-first and private: installed, it runs only on your machine with a SQLite file. The public demo on Vercel keeps each visitor's library in their own browser."
  - "One typed contract for both sides: Zod schemas validate every request, give the UI its types and generate the OpenAPI document."
  - "Accessible and bilingual: WCAG 2.1 AA checked with axe in the end-to-end tests, an accessibility menu for motion, contrast, font, spacing and text size, and British English and Spanish with typed translations."
screenshots:
  - src: "../../assets/images/projects/shintai-discover.webp"
    alt: "The Discover page filtered to Nintendo Switch platformers: a sort menu, a Filters button with two active filters, removable chips for each filter, and a grid of game covers such as Celeste, Super Smash Bros. Ultimate, Super Mario Galaxy and Mario Kart 8."
    caption: "Discover: sort the catalogue and filter it by release year, platform, genre and publisher."
  - src: "../../assets/images/projects/shintai-game-details.webp"
    alt: "Details dialog for Celeste: the cover, buttons to remove it from the library and mark it as favourite and completed, a score of 9 out of 10, the Wikipedia introduction, and the release date, platforms, genre, developer and publisher."
    caption: "Game details: your score and flags, plus facts from Wikipedia and Wikidata."
  - src: "../../assets/images/projects/shintai-library.webp"
    alt: "My library page with statistics (12 games, 9 completed, 5 favourites, an average score of 8.3), status filters, a sort menu and a grid of rated games."
    caption: "Your library: statistics, status filters, sorting and JSON backups."
  - src: "../../assets/images/projects/shintai-library-dark.webp"
    alt: "The library page in the dark theme."
    caption: "The dark theme uses pastel traditional colours of Japan on an indigo night."
  - src: "../../assets/images/projects/shintai-accessibility-menu.webp"
    alt: "The Accessibility menu open over the library, with switches for reduce motion, high contrast, a dyslexia-friendly font and wider text spacing, a choice of default, large or larger text, and a button to reset them."
    caption: "The accessibility menu: motion, contrast, font, spacing and text size."
  - src: "../../assets/images/projects/shintai-accessibility-settings.webp"
    alt: "The library in the dark theme with high contrast, the OpenDyslexic font and large text turned on."
    caption: "High contrast, the dyslexia-friendly font and larger text, applied to the whole interface."
---

## The idea

I've been playing video games all my life, and I wanted a single place to remember them: every game I've played, what I thought of it, whether I finished it and which ones I love. Shintai is that place. It's a personal project, and also a playground for the architecture, testing and accessibility practices I care about.

## What it does

- **Discover.** Around 28,000 games from English Wikipedia (every article with a video game infobox), with box art, short descriptions and infinite scrolling. Search by title, sort by notability, title or release year, and filter by first release year, platform, genre and publisher from a drawer.
- **Shareable views.** Discover's search, sort and filters live in the URL, so a view can be bookmarked, shared or reloaded, and the Back button undoes the last change.
- **Game details.** The Wikipedia introduction plus structured facts from Wikidata: release date, platforms, genres, developers and publishers.
- **Your library.** For each game, a score from 1 to 10, a completed flag and a favourite flag. Setting any of them adds the game to your library, and removing one asks first, in the app's own dialog.
- **Library tools.** Statistics (games, completion rate, favourites, average score), status filters, sorting and a search that ignores accents.
- **Backups.** Export your library as JSON and import it back. Imports are merged, and the newer entry wins.
- **Language and theme.** British English or Spanish, and a system, light or dark theme.
- **Accessibility settings.** Reduce motion, high contrast, a dyslexia-friendly font, wider text spacing and three text sizes.

> **Try it:** the [live demo](https://shintai-theta.vercel.app) needs no account. Your library is saved in your own browser, so export a backup to keep it.

## Architecture

The repository has three parts, and lint rules enforce the boundaries between them:

- `contracts/`: the API contract shared by both sides, as **Zod** schemas with inferred types.
- `server/`: a Node.js API built with **Hono**, dependency injection with tsyringe, and SQLite through Node's built-in `node:sqlite`.
- `src/`: the **React** UI, organised with **Feature-Sliced Design** (app, pages, widgets, features, entities and shared layers) and checked by Steiger.

The server fetches catalogue data from the Wikipedia Action API and Wikidata, and caches game details in SQLite for 30 days. Wikipedia's search can't sort by date, so the release-year sorts walk its "video games by year" categories one year at a time behind an opaque cursor. Every request is validated against the shared contracts, and the same schemas generate the **OpenAPI 3.1** document. Errors follow RFC 9457 (Problem Details).

On the client, TanStack Query owns server state, with optimistic updates for scores and flags. The UI is built with Tailwind CSS 4 and shadcn/ui components, with animations from Motion.

## Engineering highlights

### Local-first and private

Installed locally, Shintai keeps your library in a SQLite file and the server only listens on `127.0.0.1`. It also rejects requests that other websites could send from your browser:

- `Host` headers that aren't local, which blocks DNS rebinding
- cross-site writes (CSRF)
- request bodies that aren't JSON

Every response carries a strict **Content Security Policy with Trusted Types**, plus same-origin opener and resource policies and a `Permissions-Policy` that turns off the camera, microphone and location.

### A public demo from the same code

The [demo on Vercel](https://shintai-theta.vercel.app) is the same app built with a demo flag:

- **Library:** saved in the visitor's browser (`localStorage`) instead of on a server.
- **API:** a Vercel function serves only the read-only catalogue.
- **Covers:** resized by Vercel's image optimisation. The local app resizes them to WebP itself, with sharp.
- **Rate limiting:** Vercel Firewall limits requests per IP at the edge, before the function runs. When a visitor hits the limit, the UI asks them to wait a minute.

### Performance

The library page and the details dialog are split into their own chunks and prefetched when the browser is idle. Motion's animation features load after the first paint, and covers are served as small WebP images.

### Accessibility and languages

- It targets **WCAG 2.1 AA**. Both themes have measured contrast, and the palette uses traditional colours of Japan.
- An **accessibility menu** adds reduce motion, high contrast (7:1 text in both themes, also turned on by the system's "increase contrast" setting), the OpenDyslexic font, wider text spacing and three text sizes. The settings apply before the first paint, so the page never flashes.
- It's fully keyboard operable: `/` focuses the search, `Esc` closes the top dialog, and arrow keys move through radio groups. Dialogs stack, and focus returns to the one beneath.
- It works down to 320 px wide and respects "reduce motion".
- Translations are typed objects: if the Spanish catalogue misses a string, the build fails.

### Testing and CI

- **Vitest** component tests run in a real Chromium browser, and the server and contract tests run in Node.
- **Playwright** end-to-end tests run against the built app with an in-memory database, and include **axe** accessibility scans, also with high contrast, the largest text and the dyslexia font.
- A test fails if the OpenAPI document is out of date.
- GitHub Actions runs formatting (oxfmt), type-checking, linting, the tests and the end-to-end suite on every pull request, alongside CodeQL and Dependabot.

## What I learned

- **Shared contracts pay off quickly.** With one set of Zod schemas for validation, types and documentation, the API and the UI can't drift apart without a failing build.
- **Architecture rules work best when they're checked.** Feature-Sliced Design only stays clean because a linter reports any import that crosses a layer the wrong way.

## Status

Shintai is in active development. The local app and the public demo are both available, and the source code is on GitHub under the MIT licence.
