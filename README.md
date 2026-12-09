# Sudoku Creator

Generates printable variant sudokus (killer, thermometer, skyscraper, kropki and many more) and some other grid
puzzles. Its page is an editor: make puzzles by hand or with the generators, check and build them, and lay them out
on pages for a PDF. It runs in the browser; `npm run site` builds it as a website (published on GitHub Pages).

## Running it

Requires [Node.js](https://nodejs.org/).

```
npm install
npm start
```

`npm start` compiles the TypeScript in watch mode and serves the editor at http://localhost:8080 (or the next free
port; set `PORT` to choose one). The page is `src/editor/editor.html`; every other file is served by its path from
the project's root, as on the website.

`npm run site` compiles the project and writes the website into `site/`: the editor as `index.html`, with the files
it loads (`build/`, `css/`, `fonts/`, `data/`, `images/`). `.github/workflows/pages.yml` builds it on every push to
`master` and publishes it on GitHub Pages (the repository's Settings > Pages > Source must be GitHub Actions).

A collection (`data/collections/`) is a list of puzzles, each a puzzle file (`{"file": path}`, or the puzzle file
itself in it, `{"puzzle": {...}}`) or a recipe (a generator and its arguments). `data/collections/examples/` has an
example of every generator (the 25x19 clump in `mashup.json` takes a few minutes to generate), so it is a good place
to start:

```json
{
  "format": "sudoku-creator/collection",
  "version": 1,
  "name": "my puzzles",
  "puzzles": [
    {"file": "data/puzzles/figural/beer10x10.json"},
    {"recipe": {"generator": "basic", "args": [{"size": 6, "variants": "killer", "regionType": "region", "subHeight": 2, "subWidth": 3, "noGivens": true}]}}
  ]
}
```

Other commands:

| command                          | what it does                                                            |
|----------------------------------|-------------------------------------------------------------------------|
| `npm run build`                  | compile once into `build/`                                              |
| `npm run site`                   | compile and write the website into `site/`                              |
| `npm test`                       | compile and run the fast regression tests                               |
| `npm run test:slow`              | also run the slow tests                                                 |
| `npm run test:update`            | record the current results as the expected ones (`test/golden.json`)    |
| `npm run test:variant -- killer` | build one variant in many sizes and sets of numbers and list what fails |
| `npm run test:engine`            | check the engine API (what the engine worker answers)                   |
| `npm run test:catalog`           | check the catalog: repeat rules, resolving repeats, recipe arguments    |
| `npm run test:editor`            | check the editor's clue changes with the engine (read, draw, build)     |
| `npm run test:pdf`               | check the fonts and the PDF writer (`-- out.pdf` keeps the PDF)         |

The tests build every case in `test/cases.js` with a fixed random seed and compare the result with
`test/golden.json`, so a change that shouldn't change any generated puzzle can be checked. A hash of how the puzzles
are drawn is compared too (a case drawn differently shows as `DRAWN`). See `test/test.js`.

The variant check (`test/variant.js`) builds `Puzzles.basic` with one variant for sizes 1 to 9, irregular and
scattered regions, and numbers that don't start at 1, skip some or go up to 31. It prints `success`, `FAIL` (no
task was found) or `ERROR` for each. `--noGivens` builds the tasks without given numbers, and `--tries N` sets the
number of tries for a solution (default 1000).

## The editor

The editor (`src/editor/editor.html`, served by `npm start` at http://localhost:8080) edits the grid (Board mode):
which cells there are, the numbers each cell can hold, the givens of a hand-made task, numbers the solution must
have, and the builder's settings per cell; and the clues (Clues mode). It checks and builds puzzles (the bar under
the modes), runs the generators (Generate mode) and lays puzzles out on pages for a PDF (Pages mode). New starts
from a template (`data/templates`), an empty grid, or a grid without cells (to add cells to); Open and Save read and
download puzzle files; the last puzzle is kept in the browser until it is saved.

- Select cells with a click or drag; Shift adds or removes cells (the first cell decides which). A click on the only
  selected cell, or on a place that can't be selected, unselects. Only the mouse changes the panels: keys always go
  to the board (except while typing into a text or number field). The order the cells are selected in is kept. Arrows move to the next cell, Shift + arrow adds it, Escape clears the selection.
- A digit (of the number row or the number pad) sets the number of the selected cells, or clears it if it's already
  their only number; Shift + digit adds or removes it (a given with several numbers means the cell is one of them). When numbers go above 9, a second digit typed soon after makes a two-digit number, if it
  isn't above the highest one. Delete clears. The number pad does the same with a click (Shift + click toggles).
- Clues mode: select cells in order and pick a clue type (either first), then Enter places the clue. "Drawings only"
  places a custom display instead (no rule). "Add as group" puts a clue of the type on every place of a pattern
  (neighbors, a knight's move, ...) in the selected cells, or the whole grid. A click on the picked type unpicks it.
- A clue is selected in the list or by a right click on the board (again on the same place: the next one there); its
  name is written above it. Its properties: the
  display (with a warning if its cells don't fit it), the hint (several possible values separated by `|`, empty for
  building to find it), changing its cells (the selection starts as its cells, Enter applies, Escape cancels), and in
  Advanced the solve, "numbers can't repeat" (a normal clue on the same cells), default, forced, remove priority and a
  hint cell. Delete removes it. A group's pattern, area and display change all its clues; a clue keeps its own
  changes while it stays on the same cells; its cells come from the group and can't be changed alone.
- A placed clue may repeat numbers when its rule allows it; building and checking switch it to the stronger rule when
  other clues forbid repeats in its cells (`src/engine/repeats.ts`).
- A built solution fits the rules it was built for: changing the rules removes it and its task, changing the task by
  hand removes the solution (both after asking).
- A click on the selected clue (or group) in the list unselects it.
- Check counts the solutions of the task (givens and hints entered by hand); with several, it can bring some of them
  back to look at one by one or where they differ. Candidates shows what each cell can still be after solving, at the
  puzzle's levels or another one. Both can run by themselves after every change (auto); a result is gone after a
  change. Clues whose hint isn't known yet are left out. Numbers the engine found are drawn in purple.
- Build makes a solution and a task from the definition (never from the givens or hints); New task makes another task
  for the solution. The result is a preview: nothing else can be done until it's kept or discarded (the board can
  still be zoomed and moved, and the selection comes back after it). Keep puts its solution and task into the puzzle (replacing a hand-made
  task, after asking), Build again tries again, Discard drops it. Build settings: the levels, the required levels, how
  many givens, and the tries. A long job shows its time and can be cancelled.
- Generate mode runs a generator: pick one, fill in its arguments (the form comes from its description in
  `src/catalog/generators.ts`; Example arguments takes them from `data/collections/examples`, From the open puzzle
  from its recipe), and run it once or several times. Each result can be looked at on the board, opened in the
  editor (it keeps its recipe), saved, or dropped; a run that made no puzzle is reported, and can be retried or
  dropped. Results are kept until the page is left.
- Pages mode lays puzzles and images out on A4 pages and saves them as a PDF, as the puzzle-sheets tool does: drag
  them from the list onto a page, into a row or between rows; a row is as high as it can be while it fills the page
  width, its bottom edge can be dragged to lower it, and a page that is too full shrinks its rows. The list takes the
  open puzzle, Generate results (Add to pages), puzzle files, collections (their recipes are generated, puzzles
  without a task are built) and images. A placed puzzle shows its task, its solution, or the solution with the task's
  clues; Add solution pages copies the pages after them with the solutions. Titles (numbered or the puzzles' names)
  and a page title can be added. Save collection saves the list's puzzles as a collection with the puzzles in it.
  The PDF draws the puzzles as vectors at their size on paper, with the fonts in `fonts/` (only the letters it uses
  go into it). Nothing is kept after the page is left, except what is saved.
- The wheel zooms around the pointer, so does Ctrl + middle button and dragging up or down; the middle button and
  dragging moves the board. Fit shows the whole board again. The side panels get wider or narrower by dragging their
  inner edge (a double click there gives the usual width); their widths are kept.
- Tab goes to the next mode (Shift + Tab: the one before), Ctrl+Z and Ctrl+Y undo and redo, Ctrl+A selects every
  place the tool can select.

The page only talks to the engine through workers (`src/editor/engineClient.ts`): a quick one draws the board and
reads and writes files, a slow one builds and solves (one job at a time, see `src/editor/solveBar.ts`).

## Printing puzzles while developing

(This will move to the developer documentation.)

The editor's address can put puzzles onto its pages (Pages mode), ready to be saved as a PDF:

- `?collection=data/collections/examples/killer.json` adds a collection's puzzles to the list (its recipes are
  generated, puzzles without a task are built).
- `&place=2x3` also puts them onto pages: 2 in a row, 3 rows on a page, in the collection's order.
- `&solutions` then adds pages with their solutions after them.
- `?main` does the same with what `Main.main` (`src/main.ts`) returns; it runs in the engine's worker:

  ```ts
  return Main.printCollection("data/collections/examples/basic.json");            // place "2x3", with solutions
  return Main.printCollection("data/collections/examples/basic.json", null, false); // only into the list
  return Main.printSudokus([Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
      Puzzles.samurai.custom()], "2x2", true);                                       // sudokus made in code
  ```

  (import `Puzzles` from `./puzzles/index.js`). `&place` and `&solutions` in the address win over what `Main.main`
  says.

- **A generator** (a `Puzzles` function): add a recipe with its arguments to a collection, or run it in the editor's
  Generate mode. A recipe names the generator by its name in `src/storage/generators.ts`, so a new generator is
  added there first.
- **A puzzle file:** add `{"file": "data/puzzles/..."}` to a collection, or open it in the editor.
- **Saving it as a puzzle file:** the editor saves what it opens or generates. From code,
  `console.log(PuzzleFiles.write(PuzzleFiles.save(sudoku)))` (from `./storage/puzzleFile.js`) prints the file's text
  in the worker's console; save it in `data/puzzles/<group>/<name>.json`. When the sudoku came from a generator,
  `PuzzleFiles.save(sudoku, {generator: "basic", args: [...]})` also records its recipe.

## How it works

- **Cells and numbers.** The grid is a 1d array of cells (`y * width + x`). The possible numbers of a cell are bits:
  number 1 is `0b1`, number 2 is `0b10`, so `0b111` means "1, 2 or 3". A cell's `fullBinary` is everything it can
  hold; `null` means there is no cell. Numbers go from 1 to 31: 32 would be the bit `1 << 31`, which only some
  constraints handle (see `src/utils/binaryUtils.ts`).
- **Constraints** (`src/constraints/`) are the solving building blocks: for one clue shape (a cell, a pair, a 2x2
  quad, a line or a region) they solve the numbers of its cells, and compute and draw its hint (e.g. the sum of a
  killer cage).
- **Variants** (`src/variants/`) place constraints in an area of a puzzle, e.g. random killer cages or the
  skyscraper hints around the grid. They are added by name: `Variants.add(sudoku, "killer", ...)`.
- **Puzzles** (`src/puzzles/`) generate whole puzzles: `Puzzles.basic` (a sudoku with any variants), mashups,
  samurai, four connected sudokus and nonstandard puzzles.
- **Building.** A `Sudoku` gets its cells (`updateBoardPreset("fullBinary", ...)`) and clues (`addClue`, `addClues`
  with a constraint's `solve`). `Builder.build` then makes a solution and removes numbers and clues while the task
  can still be solved. The strategy levels (`src/engine/levels.ts`) say how hard that solving may be.
- **Constraints.** Each constraint (registered by name in `src/storage/registry.ts`) says how its hint is written
  (`hint`, see `src/constraints/hintFormat.ts`) and, if its rule forbids a number twice in its cells, when
  (`forbidsRepeats`).
- **Repeats.** A constraint with a general solve (`.digitsRepeat`: numbers may repeat in a clue) also has a
  stronger one that assumes they don't. `Repeats.resolve` gives a clue the stronger one when every two of its cells
  share a clue that forbids repeats; the engine does it before building or solving a puzzle file.
- **Catalog.** `src/catalog` describes what an editor can put into a puzzle, as plain data (the engine's `catalog`
  request): a clue type per constraint (its displays, the shape of cells it takes, its hint format), the shape of
  cells each display needs (`shapeProblem` says why a clue doesn't fit), the placement patterns of a group of clues
  (e.g. every knight's move in an area) and the arguments of every generator (`checkArgs`). A group of clues
  (`Sudoku.groups`, `definition.groups` in a file) remembers the constraint, pattern and area that made its clues.
- **Files.** A puzzle file (`src/storage/puzzleFile.ts`) has a puzzle's definition (the grid, its clues and the
  build settings) and optionally its solution and task; `PuzzleFiles.build` builds whatever a file doesn't have yet.
  Files name functions by the stable names in `src/storage/registry.ts`. A recipe runs a generator (a `Puzzles`
  function, by its name in `src/storage/generators.ts`) with its arguments, and a collection lists puzzle files and
  recipes. The hand-made puzzles are files in `data/puzzles/`; the generators are code in `src/puzzles/`. Values
  that are the default are left out of a file (`src/storage/puzzleDefaults.ts` has them per file version). A puzzle
  file looks like this (shortened):

  ```json
  {
    "format": "sudoku-creator/puzzle",
    "version": 1,
    "name": "killer",
    "recipe": {"generator": "basic", "args": [{"size": 4, "variants": "killer", "regionType": "region", "subHeight": 2, "subWidth": 2, "noGivens": true}]},
    "definition": {
      "height": 4,
      "width": 4,
      "cells": [1, 2, 3, 4],
      "clues": [
        {"solve": "normal", "region": [0, 1, 2, 3], "levels": {"normal": "triples"}, "default": true, "forced": true},
        {"solve": "killer", "display": "killer", "region": [0, 1], "forced": true, "hasHint": true}
      ],
      "displays": [{"display": "border.area", "region": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]}]
    },
    "solution": {"numbers": [...], "clues": [...], "hints": [...]},
    "task": {"numbers": [...], "clues": [...], "hints": [...]}
  }
  ```

  The `definition` is the grid (`cells`: the numbers each cell can hold, here 1 to 4 in every cell), its clues and
  the build settings. `recipe`, `solution` and `task` are optional.
- **Drawing.** The display functions (of the constraints, `Display`) draw into the `Square`s of a `Frame` with
  `CellContent` (text, shapes, lines, cage lines) and `setBorder`. `Renderer.draw` collects that into a `Scene`:
  plain data in px for one cell size, where every item knows its owner (a cell, a clue, a custom display or the
  grid). `Svg.toSvg` turns a scene into SVG. Grid and cage lines keep their width in px whatever the cell size, so a
  puzzle is drawn again for another size rather than scaled.
- **The engine API.** `Engine.handle` (`src/engine/engine.ts`) answers requests about puzzle files: build, validate
  (how many solutions a task has, and some of them if there are several), candidates (what solving at some levels
  leaves), generate (run a recipe), draw (a scene), and reading and writing puzzle files and collections. In the
  browser it runs as a worker
  (`build/engine/engineWorker.js`), so a page isn't frozen while it builds or solves.
- **PDF.** `PdfDocument` (`src/pdf/pdf.ts`) writes PDFs without a library: text, scenes (as vectors, like
  `Svg.toSvg`) and pictures. Its text uses TrueType fonts (`src/pdf/trueType.ts`) put into the file as subsets, with
  `DejaVuSansMono` for the letters the Liberation fonts lack. `src/pages/layout.ts` lays the pages out.
- **Errors and the log.** Errors are `SudokuError`s with a kind (`InvalidArgument`, `Unsupported`, `Require`,
  `Internal`). What happens while building goes to `Log`: only warnings are printed to the console; in the browser
  console, `Log.entries` has the rest and `Log.echo = "debug"` prints everything.

## Project layout

```
src/
  main.ts          what the editor prints with ?main (Main.main)
  editor/          the editor page (editor.html) and its code
  pages/           laying puzzles out on pages (the editor's Pages mode)
  pdf/             writing PDFs, and reading and subsetting TrueType fonts
  constraints/     the solving building blocks, by clue shape (cell, pair, quad, line, region)
  engine/          the Builder, the Solver, the strategy levels and the engine API (with its worker)
  model/           Sudoku, Clue, Hint, State and helpers for adding sudoku grids
  puzzles/         the puzzle factories (Puzzles)
  regions/         generating cell regions: directions, shapes, lines, cages, ...
  rendering/       drawing the sudokus (scenes, SVG)
  catalog/         what an editor can put into a puzzle (clue types, display shapes, patterns, generators)
  storage/         puzzle files, recipes, collections and the registry of names
  utils/           array, bit and drawing helpers
  variants/        placing constraints in an area, by clue shape (+ outside clues)
  vendor/          region-creator (irregular regions), from github.com/filipbrecher/region-creator
data/puzzles/      puzzle files (the hand-made puzzles)
data/collections/  collections: the former batches and tournament rounds, and examples of every generator
data/templates/    the editor's templates for new puzzles
test/              the regression tests (test/files: puzzle files for them) and the variant check
tools/start.js     the npm start script (serves the project, the editor at /)
tools/site.js      the npm run site script (the website, into site/)
.github/workflows/ pages.yml: builds the website and publishes it on GitHub Pages
css/, images/      the pages' styles and icon
fonts/             the fonts of the pages and their PDFs, with their licenses (fonts/README.md)
```

## License

This project is licensed under the terms of the Creative Commons Zero v1.0 Universal license.
