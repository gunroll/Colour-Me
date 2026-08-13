# Colour Reveal

Colour it. Find the message.

An interactive colour-by-numbers puzzle where colouring an abstract artwork
reveals a hidden word or phrase. Everything runs client-side — a puzzle is
generated deterministically from a seed, so a shareable link is enough to
reproduce the exact same artwork for anyone who opens it. No backend, no
database.

## Run it locally

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview   # sanity-check the production build locally
```

## Deploy

The app is a static SPA (client-side routed with `react-router-dom`), so it
deploys to Vercel or Netlify with no extra configuration:

- **Vercel**: import the repo, framework preset "Vite" — `vercel.json` is
  already included with the SPA rewrite rule.
- **Netlify**: build command `npm run build`, publish directory `dist` —
  `public/_redirects` is already included for SPA routing.

## How it works

- **`src/generator/`** — the puzzle generator. Pure functions, no React:
  - `textMask.ts` renders the hidden phrase to an offscreen canvas and
    exposes a point-sampler (`isInside(x, y)`) for "is this point inside a
    letterform?".
  - `regions.ts` builds an irregular, jittered grid of SVG regions (the
    geometry is independent of the letterforms, so the *outline* of the
    uncoloured puzzle never gives the message away) and assigns each region
    a colour number based on whether it falls inside the text mask, using
    seeded, block-clustered randomness so same-side colours form patches
    rather than looking scattered.
  - `palette.ts` picks a named colour set per style.
  - `prng.ts` is a small seeded PRNG (mulberry32 + a string hash) so results
    are fully deterministic from a seed string.
  - `encode.ts` packs `{message, seed, style, difficulty, numColours}` into
    a compact base64url string used as the `/p/:id` route param.
  - `generatePuzzle.ts` ties it together into `generatePuzzle(message, opts)`
    and `generatePuzzleFromId(id)`.
- **`src/puzzle/`** — play state (`usePuzzleState`) and `localStorage`
  persistence for progress, created puzzles, and completions.
- **`src/components/`** — presentational pieces (legend, SVG canvas, colour
  picker, progress bar, completion overlay), composed by `PuzzlePlayer`.
- **`src/pages/`** — routes: `/` landing, `/create` generator UI, `/p/:id`
  shared puzzle, `/about`.

## Notes & things worth knowing

- This was generated without the ability to run `npm install` or a dev
  server (sandboxed, no network access), so it hasn't been executed —
  it's written carefully and the pieces are individually straightforward,
  but budget a little time for a first-run shakeout. The most likely rough
  edges: exact visual balance of the generated compositions (jitter/cluster
  tuning in `regions.ts` and `palette.ts` are the places to tweak), and
  minor seam artefacts on the "organic" blob style where adjacent regions'
  curves don't perfectly align (cosmetic only — a slightly thicker stroke,
  already set for the uncoloured state, hides most of it).
- The generator is intentionally simple/dependency-free (no `d3-delaunay`
  etc., since none of that could be fetched in this environment) — regions
  are built from a jittered grid rather than a true Voronoi diagram. It
  reads as "irregular mosaic" per style rather than a strict geometric
  Voronoi tessellation, which satisfies the brief but is a reasonable spot
  to swap in a real Voronoi library later if you want a different texture.
- Anti-spoiler: the hidden message is never rendered to the DOM before a
  puzzle is solved — not in page titles, aria-labels, alt text, or visible
  puzzle metadata. It only exists as a canvas-only mask used during
  generation, and is shown to the player once `isComplete` is true.
