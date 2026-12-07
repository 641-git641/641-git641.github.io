# Vendored: ascii-sharks

This directory vendors the ASCII ocean engine from
[stackedlol/ascii-sharks](https://github.com/stackedlol/ascii-sharks),
`main` branch (cloned 2026-12-07).

- License: MIT, Copyright (c) 2026 drewdi — see [LICENSE](./LICENSE).
- Vendored files: `engine.ts`, `renderer.ts`, `world.ts`, `life.ts`,
  `math.ts`, `species.ts`, `index.ts`.
- The demo pages and the optional `react.tsx` wrapper are not included.

Local modifications (2026-12-08):

- Death Stranding-inspired art direction (2026-12-08, later pass):
  - the black stage is the default night variant; the paper stage is a cold
    fog day. Both are reachable from the lower-left DAY / NIGHT control
    (and `?theme=light` / `?theme=dark`);
  - fish, ripple, shimmer, bubble and accent palettes were retuned to a
    cold grey-green/amber set instead of the original cyan/neon one;
  - on the black stage the fish read as pale ghosts at low opacity, the
    sharks sit slightly back in the fog, and coloured shark flecks were
    reduced to a few muted ambers.
- `renderer.ts`:
  - dim slate ink and grid instead of pure black;
  - four `><>`-family fish silhouettes with muted blue/sepia/indigo/
    green tints; most fish are a dense mix of single-character marks
    (`- ~ | = .`), the `sardine` schools are about two fifths `><>` shapes
    and the rest single-character accents, and only a small fraction of the
    other nearest/glinting fish use the remaining shapes;
  - a subtle water-depth gradient plus horizontal pale/teal/deep strata and
    several large gradient colour washes in `paintBackground()` (all layered
    under the grid and creatures);
  - a slow ASCII surface-ripple layer in `drawSurface()`, using a
    blue-grey water ink with terracotta sunlit flecks;
  - a shallow animated shimmer in `drawShimmer()`: a drifting light pool
    plus a sparse, twinkling field of pale `~` / `'` / `.` glints;
  - occasional shark-tail splashes in `updateSplashes()` /
    `drawSplashes()`: expanding, wobbling ASCII ellipse rings built from
    `.` / `'` / `~`, with warm spray glyphs;
  - a sparse decorative bubble layer (`updateBubbles()` / `drawBubbles()`):
    slow rising `o` / `O` bubbles in a muted blue-grey.
- `species.ts`: five school types (`sardine`, `anchovy`, `silverside`,
  `mackerel`, `needle`).

The MIT license permits these modifications; the copyright and permission
notice are preserved.
