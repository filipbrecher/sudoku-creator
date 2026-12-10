# Architecture

An overview of the code, part by part. [The model](model.md) goes deeper into the sudoku, its clues and hints, and
how the solver and the builder work.

## Cells and numbers

The grid is a 1d array of cells (`y * width + x`). The possible numbers of a cell are bits: number 1 is `0b1`,
number 2 is `0b10`, so `0b111` means "1, 2 or 3". A cell's `fullBinary` is everything it can hold; `null` means
there is no cell. Numbers go from 1 to 31: 32 would be the bit `1 << 31`, which only some constraints handle (see
`src/utils/binaryUtils.ts`).

## Constraints

Constraints (`src/constraints/`) are the rules of the clues, by the shape of cells they take (a cell, a pair, a 2x2
quad, a line or a region): each solves the numbers of a clue's cells, works out its hint (e.g. the sum of a killer
cage) and draws it. Each constraint is registered by name in `src/storage/registry.ts`. It says how its hint is
written (`hint`, see `src/constraints/hintFormat.ts`), and `forbidsRepeats` says for which hints its own rule
forbids a number twice in its cells (a thermometer always does).

## Variants and puzzles

Variants (`src/variants/`) place constraints in an area of a puzzle, e.g. random killer cages or the skyscraper hints
around the grid. They are added by name: `Variants.add(sudoku, "killer", ...)`.

Puzzles (`src/puzzles/`) generate whole puzzles: `Puzzles.basic` (a sudoku with any variants), mashups, samurai,
four connected sudokus and nonstandard puzzles.

## Building

A `Sudoku` gets its cells (`updateBoardPreset("fullBinary", ...)`) and clues (`addClue`, `addClues` with a
constraint's `solve`). `Builder.build` then makes a solution and removes numbers and clues while the task can still
be solved. The strategy levels (`src/engine/levels.ts`) say how hard that solving may be. [The model](model.md)
explains the sudoku, its clues, hints and states, and the solver and the builder in detail.

## Repeats

A constraint with a general solve (`.digitsRepeat`: numbers may repeat in a clue) also has a stronger one that
assumes they don't. `Repeats.resolve` (`src/engine/repeats.ts`) gives a clue the stronger one when every two of its
cells share a clue that forbids repeats; the engine does it before building or solving a puzzle file.

## Catalog

`src/catalog` describes what an editor can put into a puzzle, as plain data (the engine's `catalog` request): a clue
type per constraint (its displays, the shape of cells it takes, its hint format), the shape of cells each display
needs (`shapeProblem` says why a clue doesn't fit), the placement patterns of a group of clues (e.g. every knight's
move in an area), the arguments of every generator (`checkArgs`), the variants and the strategy levels. A group of
clues (`Sudoku.groups`, `definition.groups` in a file) remembers the constraint, pattern and area that made its
clues.

## Drawing

The display functions (of the constraints, `Display`) draw into the `Square`s of a `Frame` with `CellContent`
(text, shapes, lines, cage lines) and `setBorder`. `Renderer.draw` collects that into a `Scene`: plain data in px for
one cell size, where every item knows its owner (a cell, a clue, a custom display or the grid). `Svg.toSvg` turns a
scene into SVG, and `CanvasScene.draw` (`src/rendering/canvas.ts`) draws it onto a canvas (the editor's PNG
export). Grid and cage lines keep their width in px whatever the cell size, so a puzzle is drawn again for another
size rather than scaled.

A clue whose hint isn't known yet is mostly not drawn at all: the displays draw nothing without a hint. The editor
asks for placeholders instead (the draw request's `unknownHints`, `DrawOptions.hintFormats`): `UnknownHints`
(`src/rendering/unknownHint.ts`) draws the clue with a few sample hints of its format, each on a frame of its own,
and takes what differs between them (or all of it, if only one sample draws anything) as the hint; the clue is then
drawn with the first sample, with a placeholder (a box with a question mark) in each cell instead of the hint's items
(`Frame.capture`, `remove`, `addAt`). The displays know nothing of it. A hint in a hint cell is a cell's number and
isn't affected; pictures and PDF pages never get placeholders.

A clue's line is one path through the cells' centers (`CellContent.getPolyline`, round joins), not a segment per
cell, so it has no gaps or darker joints; a cage line is one closed path per loop of the cage's outline
(`CellContent.getRegionOutline`), so its dashes go on around the corners. Shapes that make one drawing (a
thermometer's bulb and line, an arrow's circle, line and tip) are a `group` primitive: drawn together, then laid on
the picture with one opacity, so they aren't darker where they overlap, while two clues that overlap still are. The
SVG writes a group as `<g opacity>`, the canvas draws it on a canvas of its own first, and the PDF as a transparency
group (a form).

## PDF

`PdfDocument` (`src/pdf/pdf.ts`) writes PDFs without a library: text, scenes (as vectors, like `Svg.toSvg`) and
pictures. Its text uses TrueType fonts (`src/pdf/trueType.ts`) put into the file as subsets, with `DejaVuSansMono`
for the letters the Liberation fonts lack. `src/pages/layout.ts` lays the pages out (as the puzzle-sheets tool
does).

## Errors and the log

Errors are `SudokuError`s with a kind (`InvalidArgument`, `Unsupported`, `Require`, `Internal`). What happens while
building goes to `Log`: only warnings are printed to the console; in the browser console, `Log.entries` has the rest
and `Log.echo = "debug"` prints everything.

## Project layout

```
src/
  main.ts          what the editor prints with ?main (Main.main)
  editor/          the editor page (editor.html) and its code
  docs/            the Markdown converter of the Help panel
  pages/           laying puzzles out on pages (the editor's Pages mode)
  pdf/             writing PDFs, and reading and subsetting TrueType fonts
  constraints/     the solving building blocks, by clue shape (cell, pair, quad, line, region)
  engine/          the Builder, the Solver, the strategy levels and the engine API (with its worker)
  model/           Sudoku, Clue, Hint, State and helpers for adding sudoku grids
  puzzles/         the puzzle factories (Puzzles)
  regions/         generating cell regions: directions, shapes, lines, cages, ...
  rendering/       drawing the sudokus (scenes, SVG, canvas)
  catalog/         what an editor can put into a puzzle (clue types, display shapes, patterns, generators)
  storage/         puzzle files, recipes, collections and the registry of names
  utils/           array, bit and drawing helpers
  variants/        placing constraints in an area, by clue shape (+ outside clues)
  vendor/          region-creator (irregular regions), from github.com/filipbrecher/region-creator
data/puzzles/      puzzle files (the hand-made puzzles)
data/collections/  collections: the former batches and tournament rounds, and examples of every generator
data/templates/    the editor's templates for new puzzles
docs/user/         the user manual (shown in the editor's Help panel)
docs/dev/          this documentation
test/              the tests (test/files: puzzle files for them) and the variant check
tools/start.js     the npm start script (serves the project, the editor at /)
tools/site.js      the npm run site script (the website, into site/)
.github/workflows/ tests.yml runs the tests, pages.yml builds the website and publishes it on GitHub Pages
css/, images/      the pages' styles and icon
fonts/             the fonts of the pages and their PDFs, with their licenses (fonts/README.md)
```
