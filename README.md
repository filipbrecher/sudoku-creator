# Sudoku Creator

Generates printable variant sudokus (killer, thermometer, skyscraper, kropki and many more) and some other grid
puzzles. The page builds the puzzles chosen in the code and draws them in the browser, ready to be printed.
There is no UI for choosing puzzles yet: they are picked in `src/main.ts`.

## Running it

Requires [Node.js](https://nodejs.org/).

```
npm install
npm start
```

`npm start` compiles the TypeScript in watch mode and serves the page at http://localhost:8080 (or the next free
port; set `PORT` to choose one). Open it, wait for the puzzles to generate and print the page.

What gets printed is chosen in `Main.main` (`src/main.ts`), by the collection it prints:

```ts
Main.printCollection("data/collections/tournaments/turnaj4-roundTwo.json");
```

A collection (`data/collections/`) is a list of puzzles, each a puzzle file or a recipe:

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

| command                       | what it does                                                         |
|-------------------------------|----------------------------------------------------------------------|
| `npm run build`               | compile once into `build/`                                           |
| `npm test`                    | compile and run the fast regression tests                            |
| `npm run test:slow`           | also run the slow tests                                              |
| `npm run test:update`         | record the current results as the expected ones (`test/golden.json`) |

The tests build every case in `test/cases.js` with a fixed random seed and compare the result with
`test/golden.json`, so a change that shouldn't change any generated puzzle can be checked. See `test/test.js`.

## How it works

- **Cells and numbers.** The grid is a 1d array of cells (`y * width + x`). The possible numbers of a cell are bits:
  number 1 is `0b1`, number 2 is `0b10`, so `0b111` means "1, 2 or 3". A cell's `fullBinary` is everything it can
  hold; `null` means there is no cell.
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
- **Files.** A puzzle file (`src/storage/puzzleFile.ts`) has a puzzle's definition (the grid, its clues and the
  build settings) and optionally its solution and task; `PuzzleFiles.build` builds whatever a file doesn't have yet.
  Files name functions by the stable names in `src/storage/registry.ts`. A recipe runs a generator (a `Puzzles`
  function) with its arguments, and a collection lists puzzle files and recipes. The hand-made puzzles are files in
  `data/puzzles/`; the generators are code in `src/puzzles/`.
- **Printing.** `Printer` collects the sudokus (`printer.nextSudoku = ...`) and draws them onto pages.
- **Errors and the log.** Errors are `SudokuError`s with a kind (`InvalidArgument`, `Unsupported`, `Require`,
  `Internal`). What happens while building goes to `Log`: only warnings are printed to the console; in the browser
  console, `Log.entries` has the rest and `Log.echo = "debug"` prints everything.

## Project layout

```
src/
  main.ts          what gets printed (Main.main)
  constraints/     the solving building blocks, by clue shape (cell, pair, quad, line, region)
  engine/          the Builder, the Solver and the strategy levels
  model/           Sudoku, Clue, Hint, State and helpers for adding sudoku grids
  puzzles/         the puzzle factories (Puzzles)
  regions/         generating cell regions: directions, shapes, lines, cages, ...
  rendering/       drawing the sudokus and printing pages
  storage/         puzzle files, recipes, collections and the registry of names
  utils/           array, bit and drawing helpers
  variants/        placing constraints in an area, by clue shape (+ outside clues)
  vendor/          region-creator (irregular regions), from github.com/filipbrecher/region-creator
data/puzzles/      puzzle files (the hand-made puzzles)
data/collections/  collections: the former batches and tournament rounds, and examples of every generator
test/              the regression tests (test/files: puzzle files for them)
tools/start.js     the npm start script
css/, images/      the page's styles and icon
```

## License

This project is licensed under the terms of the Creative Commons Zero v1.0 Universal license.
