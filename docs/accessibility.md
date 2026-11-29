# Accessibility

The portfolio targets **WCAG 2.2 level AA**. Every page is scanned automatically on each run of `yarn test:e2e`, in every theme and with every overlay open, and keyboard behavior is covered by end-to-end specs. Any violation fails CI.

## How it is verified

| Layer              | What runs                                                                                                                                                                                                                                                                                                                                                                  | Where                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Automated scan     | [axe-core](https://github.com/dequelabs/axe-core) with the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` rules on every page in English and Spanish and on the 404 page, in light, dark and both high-contrast modes, with the first-visit cookie banner showing. The accessibility panel, mobile menu and image viewer are also scanned open, in both themes. | `e2e/accessibility.spec.ts` via `scanForViolations` in `e2e/fixtures.ts` |
| Focus visibility   | Tabs through the home page and a case study in both themes and measures each focus outline against what is behind it, compositing translucent backgrounds. Every tab stop must have an outline of at least 3:1 (1.4.11).                                                                                                                                                   | `focusIndicator` in `e2e/fixtures.ts`                                    |
| Reflow             | Every page at 320 px wide must not scroll horizontally (1.4.10).                                                                                                                                                                                                                                                                                                           | `e2e/accessibility.spec.ts`                                              |
| Focus not obscured | A real click on the accessibility button while the cookie banner is open, which fails if anything covers it (2.4.11).                                                                                                                                                                                                                                                      | `e2e/accessibility.spec.ts`                                              |
| Keyboard           | Mobile drawer focus trap and Escape; image viewer arrow keys, Escape and focus return; language switch keeps the page; a focused card in the projects carousel scrolls into view.                                                                                                                                                                                          | `e2e/interactions.spec.ts`, `e2e/navigation.spec.ts`                     |
| Semantics          | Components are rendered in English and Spanish and checked for screen-reader text (such as "(opens in a new tab)") and `aria-current`. E2E tests find elements by role and accessible name.                                                                                                                                                                                | `src/components/**/*.test.ts`, `e2e/*.spec.ts`                           |
| Contrast           | Token ratios measured and listed below.                                                                                                                                                                                                                                                                                                                                    | Manual, see tables                                                       |

Automated tools catch only part of all issues. Before a significant change, also do a manual pass with a screen reader (NVDA + Firefox, or VoiceOver + Safari) and at 200 % zoom.

## User controls

The floating accessibility button opens a panel with four toggles. Each is stored in `localStorage` and applied by an inline script in `<head>` before the first paint, so there is no flash on load.

| Control                | Effect                                                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reduce motion          | Adds `.reduce-motion` to `<html>`: no transitions, hover zooms, animations or project-filter view transitions. The OS `prefers-reduced-motion` setting has the same effect without the toggle. |
| High contrast          | Pure black/white backgrounds, surfaces, text and borders (`html.high-contrast` in `src/styles/global.css`).                                                                                    |
| Larger text            | Root font size `112.5%`, so everything sized in `rem` scales.                                                                                                                                  |
| Dyslexia-friendly font | OpenDyslexic, served locally through Astro's Fonts API.                                                                                                                                        |

## Color contrast

Tokens are declared with `@theme` in `src/styles/global.css`. `--color-accent-primary` is theme-aware: it switches to the light matcha under `.dark`, so components never need a `dark:` counterpart for it.

### Light theme

| Pair                                                       | Ratio           | Required     |
| ---------------------------------------------------------- | --------------- | ------------ |
| Text `#1f2228` on background `#fbf9f5` / surface `#f1ece4` | 15.2:1 / 13.6:1 | 4.5:1        |
| Muted text `#4c535e` on background / surface               | 7.4:1 / 6.6:1   | 4.5:1        |
| Accent matcha `#2d5a27` on background / surface            | 7.7:1 / 6.9:1   | 4.5:1        |
| Background on accent (primary buttons, active filters)     | 7.7:1           | 4.5:1        |
| Focus outline (accent) on background                       | 7.7:1           | 3:1 (1.4.11) |

### Dark theme

| Pair                                                       | Ratio           | Required     |
| ---------------------------------------------------------- | --------------- | ------------ |
| Text `#f3f5f8` on background `#121418` / surface `#1e222a` | 16.9:1 / 14.6:1 | 4.5:1        |
| Muted text `#cbd5e1` on background / surface               | 12.4:1 / 10.7:1 | 4.5:1        |
| Accent light matcha `#a4d09c` on background / surface      | 10.6:1 / 9.2:1  | 4.5:1        |
| Background on accent (primary buttons, active filters)     | 10.6:1          | 4.5:1        |
| Focus outline (accent) on background                       | 10.6:1          | 3:1 (1.4.11) |

### High contrast

| Pair                                                       | Ratio          | Required  |
| ---------------------------------------------------------- | -------------- | --------- |
| Black on white (light) / white on `#111111` surface (dark) | 21:1 / 18.9:1  | 7:1 (AAA) |
| Accent on white (light) / on black (dark)                  | 8.1:1 / 12.1:1 | 4.5:1     |

The sakura accent `#c87a78` and the border tokens are decorative only (list bullets, the hero glow, dividers). They never carry text or identify a control, so they are exempt from 1.4.3 and 1.4.11. Toggle tracks use the muted text color instead (at least 6.6:1 on surfaces).

## Conventions for new UI

- Prefer native elements: `<a>`, `<button>`, `<dialog>`, checkbox inputs with a `<label>`. Reach for ARIA only when no native element fits.
- Don't add per-component focus styles unless needed. The global `:focus-visible` outline in `src/styles/global.css` already covers every focusable element, links inside Markdown included.
- Use `accent-primary` without a `dark:` variant; it switches by itself. Never put text on `accent-secondary` or the border tokens.
- Toggles expose state with `aria-pressed`, and the active navigation link has `aria-current`.
- The home projects carousel follows the [ARIA carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/): a region with `aria-roledescription="carousel"`, slides as labelled groups ("2 of 4"), real buttons with `aria-controls` and at least 44 px, and no autoplay. After a button press a polite status message says which projects are in view, and under reduced motion it jumps instead of scrolling smoothly. Keep it that way: don't add autoplay without a pause button (2.2.2).
- Modal overlays (drawer, image viewer) keep focus inside, close with Escape and return focus to the element that opened them.
- New animations must stop under both `prefers-reduced-motion` and `.reduce-motion`. The global overrides handle CSS; script-driven motion has to check for them.
- Size text in `rem` so the larger-text control scales it.
- Every user-facing string, including screen-reader-only text and `aria-label`s, has an English and a Spanish entry in `src/i18n/ui.ts`.
- New pages go in `PAGES` in `e2e/fixtures.ts`, so they are scanned in every mode and checked for reflow. New overlays get their own "open" scan in `e2e/accessibility.spec.ts`.
- New colors get a value for light, dark and high contrast, each measured and added to the tables above.
