# Tests

`npm run test:all` compiles and runs every test but the slow cases. Each test can also run alone (see the
[commands](README.md#commands)).

## The regression tests

`npm test` builds every case in `test/cases.js` with a fixed random seed and compares the result with
`test/golden.json`, so a change that shouldn't change any generated puzzle can be checked. A hash of how the puzzles
are drawn is compared too (a case drawn differently shows as `DRAWN`). `npm run test:slow` adds the slow cases;
`npm run test:update` records the current results as the expected ones. See `test/test.js`.

## The other checks

- `test/engine.js`: the engine API, as the editor's workers ask it.
- `test/catalog.js`: what the constraints say about themselves (repeats), `Repeats.resolve`, every recipe against
  its generator's arguments, and the rule texts (every clue type has one in `docs/user/rules/`, no heading names an
  unknown type; it lists the rules not written yet).
- `test/editor.js`: the editor's clue changes (`src/editor/clues.ts`) with the engine.
- `test/pdf.js`: the fonts and the PDF writer (`npm run test:pdf -- out.pdf` keeps the PDF to look at).
- `test/markdown.js`: the Markdown converter of the Help panel, and every link between the docs (to a file and a
  heading that exist).

## The variant check

`test/variant.js` builds `Puzzles.basic` with one variant for sizes 1 to 9, irregular and scattered regions, and
numbers that don't start at 1, skip some or go up to 31. It prints `success`, `FAIL` (no task was found) or `ERROR`
for each. `--noGivens` builds the tasks without given numbers, and `--tries N` sets the number of tries for a
solution (default 1000):

```
npm run test:variant -- killer --noGivens
```

## On GitHub

`.github/workflows/tests.yml` runs `npm run test:all` on every push and pull request. Run it by hand (Actions >
Tests > Run workflow) and tick "slow" to run the slow cases too.
