# Repository Instructions

## Project Shape

- This is a static single-page site; `index.html` is the entry point and there is no package manager, build system, or automated test configuration in the repository.
- Keep the page wiring in `index.html`, visual rules in `styles.css`, and browser behavior in `script.js`; do not introduce a framework or npm setup unless explicitly requested.
- `docs/big-rules.md` is the source of truth for the main Russian poker-guide text ("Правила"). Preserve its wording instead of paraphrasing or adding marketing copy.
- `docs/short-rules.md` is the source of truth for the "Шпаргалка" (cheatsheet) text. Preserve its wording instead of paraphrasing or adding marketing copy.
- `docs/tournament-rules.md` is the source of truth for the Russian tournament section ("Турнир"). Preserve its wording exactly; formatting may change to fit the page, but do not paraphrase, omit, or add explanatory copy.

## Cross-Platform Updates

- Every page update must be responsive and work in desktop browsers as well as mobile browsers, separately covering iOS and Android, unless the user explicitly specifies a particular platform for the change.

## Navigation

- Section buttons use `data-section`; content panels use `data-panel`; `showSection()` in `script.js` synchronizes `hidden` and the active button.
- `.main-nav` is intentionally outside `.site-header`: on mobile it must remain `position: fixed` at the bottom, including Android and iOS safe-area behavior. Do not move it back inside the sticky header.

## Card Assets

- The complete deck is stored as 52 files in `img/cards/`, named `<rank><suit>.svg` such as `as.svg`, `10h.svg`, and `kc.svg`.
- Every card SVG uses the same `viewBox` and fixed rank/suit coordinates. Keep those coordinates identical when editing or adding card art.
- Existing card placeholders in the HTML use `<b>` for rank and `<i>` for suit. `script.js` reads those values and replaces each `.playing-card`/`.mini-card` with the matching SVG image; preserve that contract for new card visuals.

## Styling

- The final typography tokens are `--font-title`/`--size-title`, `--font-subtitle`/`--size-subtitle`, and `--font-body`/`--size-body` near the end of `styles.css`; use these instead of introducing another content text scale.
- The page has desktop, tablet, and mobile media overrides. Check the mobile card sizes and fixed bottom navigation whenever changing the card layout or header styles.

## Verification

- Run `git diff --check` after edits; there are no configured build or test commands.
- Verify visual changes by opening `index.html` in a browser at desktop and mobile widths, especially navigation placement and SVG card rendering.
- For the "Турнир" section, verify the long rules page at desktop and mobile widths, including formula wrapping, stage cards, and the fixed bottom navigation on iOS and Android.

## Git

- Existing commits use Conventional Commit-style subjects such as `feat: ...` and `fix: ...`.
- The configured `origin` is an HTTPS GitHub remote; pushing requires working GitHub credentials in the environment.
