# The engine and the editor

## The engine API

`Engine.handle` (`src/engine/engine.ts`) answers requests about puzzle files: build, validate (how many solutions a task
has, and some of them if there are several), candidates (what solving at some levels leaves), generate (run a recipe),
draw (a scene), the catalog, reading and writing puzzle files and collections, addVariant (a variant's clues added on an
area, for the editor's Sets of clues: `src/engine/variantRequest.ts`), solutionHints (the hint of every clue for a
file's solution, for keeping the solution when the task changes in the editor: `src/engine/solutionHints.ts`), and
`main` (what `Main.main` returns, see [Printing while developing](printing.md)). `test/engine.js` checks what it
answers.

In the browser it runs as a worker (`build/engine/engineWorker.js`), so a page isn't frozen while it builds or solves.

## The editor

The editor (`src/editor/editor.html`, its code in `src/editor/`) only talks to the engine through workers
(`src/editor/engineClient.ts`): a quick one draws the board and reads and writes files and the catalog, a slow one
builds and solves (one job at a time, see `src/editor/solveBar.ts`). Generate mode runs its generators on workers of
its own (`src/editor/generationQueue.ts`).

- `main.ts`: the page, Board mode, the modes, the three sides of Editing (rules, builder, task) and the keys, and every
  change of the file (`edit`: a change of the rules removes the solution, a change of the task keeps it only as
  `solutionKeep.ts` says); `boardEdits.ts`: the changes Board mode's tools make (numbers, two-digit numbers, cells, the
  grid's size, the builder's settings)
- `solutionKeep.ts`: whether a change of the task keeps the solution (the task got stricter and still fits it)
- `clueMode.ts`, `clues.ts`: Clues mode (the palette, placing, right-clicks, changing cells), and the changes it makes
  to a puzzle file (`clues.ts` has no DOM, so `test/editor.js` can run it); `clueList.ts` and `clueProperties.ts`: its
  list and its properties panel, which see Clues mode through a `ClueView` (`clueView.ts`); `clueSets.ts`: the sets of
  clues (rows, columns and boxes of a square, ...), made by the editor alone
- `panelParts.ts`: small DOM helpers for the panels (fields, buttons, help texts) and downloads
- `solveBar.ts`: Check, Candidates, Build and the job queue
- `generateMode.ts`, `pagesMode.ts`: Generate and Pages mode; `generationQueue.ts`: Generate mode's queue (rows of runs
  worked off on up to a set number of engine workers of its own, apart from the editor's; each run tries its recipe up
  to a set number of times); `pageImages.ts`: the pictures of Pages mode (reading an image file, and what the PDF gets
  of it)
- `help.ts`: the Help panel (see [The website and the docs](site.md))
- `imageExport.ts`: Export image (Board, Clues and Generate mode): a scene as PNG (through `CanvasScene`, with the PDF's
  Liberation Mono) or SVG, with a preview of the file it saves (zoom and move)
- `whiteCells.ts`: the board's background (the light fill of the cells and the line where the board ends)
- `board.ts`, `view.ts`: the board's overlay (selection, marks), zooming and moving, the side panels
- `history.ts`: undo and redo of the puzzle file
- `puzzle.ts`: puzzle file helpers (cells, numbers, new files, an empty task, fitting the clues' flags of an opened file
  and the task's givens after a change of the rules)

The puzzle is a puzzle file, changed through `History`. A built solution fits the rules it was built for: changing the
rules removes both, changing the task by hand removes the solution (after asking, see `Editor.edit`).
