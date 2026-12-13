# The model: sudokus, clues, hints, and how they are built and solved

This page follows a puzzle through the code: what a `Sudoku` is made of, what its clues and hints are, which parts
exist at which time, and how the `Solver` and the `Builder` work on it. The code is in `src/model/` (the data),
`src/engine/solver.ts`, `src/engine/builder.ts` and `src/engine/levels.ts` (the work), and `src/constraints/` (the
rules of the clues).

## Numbers as bits

Every place that holds numbers (a cell of a board, a hint saved in a cell) holds a **binary**: an integer whose bits
are the numbers it can still be. Bit 0 is the number 1, bit 1 the number 2, and so on, so `0b10110` means "2, 3 or
5". A binary with one bit is a solved cell, `0` means no number fits (a contradiction), and `null` means there is no
cell. Numbers go from 1 to 31 (see `src/utils/binaryUtils.ts`; 32 would be the sign bit). Boards are 1d arrays of
binaries, `y * width + x`.

## The Sudoku

`Sudoku` (`src/model/sudoku.ts`) is a puzzle being made. It has two halves: the **definition** (what the puzzle is
and what building should aim for) and the **results** (a solution and a task, once they exist).

The definition:

| field                          | what it is                                                                                |
|--------------------------------|-------------------------------------------------------------------------------------------|
| `height`, `width`              | the size of the grid (cells outside the grid, for outside clues, are part of it)          |
| `board.fullBinaries`           | the numbers each cell can hold at all; `null` where there is no cell                      |
| `board.defaults.solution`      | numbers the solution must use in a cell (`null`: any)                                     |
| `board.defaults.task`          | whether the task must show a cell (`1`), must not (`0`), or either (`null`)               |
| `board.removePriority`         | the order building tries to remove the cells' numbers in (lowest first, `-1` last)        |
| `clues`                        | the clues (see below), in a fixed order: every State refers to them by index              |
| `groups`                       | how groups of clues were made (a constraint on every place of a pattern in an area)       |
| `customDisplays`, `customBinaryDisplays` | drawings without a rule, and how some cells' numbers are drawn (the others the usual way) |
| `levels`, `require`            | the strategy levels the task must be solvable with, and those it must need                |
| `givens`                       | at least and at most how many numbers and clues the task may give                         |
| `builderTries`                 | how many solutions, tasks per solution and tasks building tries                           |
| `renderScope`, `renderMargin`  | which part of the grid is drawn, and the room around it (in cells)                        |

The results are three **States** and two flags:

- `solution`: every cell has one number, every clue is present and has its hint.
- `task`: what the solver gets. Some cells are full again (all their `fullBinaries`), some clues are left out
  (`cluesArePresent[i]` false).
- `solutionWithTaskClues`: the solution's numbers with the task's clues (to show a solution next to the task).
- `hasSolution`, `hasTask`: whether the solution and the task are valid. A `Sudoku` always has the three States
  (empty ones at first); the flags say whether they mean anything.

## State

`State` (`src/model/state.ts`) is one situation of the board:

- `board`: a binary per cell, at most its `fullBinaries` (`updateBoard` intersects with them).
- `cluesArePresent`: a flag per clue of the sudoku, whether it is part of this state.
- `hints`: a `Hint` per clue that is present and has a hint, otherwise `null`.

Solving changes a State in place: it only ever removes bits from `board` and possible values from `hints`. A copy
(`deepcopy`) is made whenever a try may fail.

## Clue

A `Clue` (`src/model/clue.ts`) is one rule placed on the grid. Its fields come from `ClueOptions`:

| field                | what it is                                                                                       |
|----------------------|--------------------------------------------------------------------------------------------------|
| `region`             | its cells, in order (for a line, from its start; for an outside clue, from the edge inwards)     |
| `solveFunction`      | the constraint's solve (`Sum.solve`, `Normal.solve`, …): the rule                                |
| `displayFunction`    | how it is drawn (`Display.none` draws nothing)                                                   |
| `levels`             | its own strategy levels (the sudoku's levels win, axis by axis)                                  |
| `isDefault`          | guides the builder: the solution is built with it (always for no hint or a `hintPos`)            |
| `isForced`           | a built task keeps it (building never removes it); independent of `isDefault`                    |
| `hasHint`            | whether it says something (a sum, a dot); a clue without a hint must be default (a row, anti-knight) |
| `hintPos`            | if set, its hint is kept in that cell of the board (see Hint); such a clue is always default     |
| `defaultHintValues`  | a default clue's possible hints: a built solution fits one of them (the task's hint may differ)  |
| `removePriority`     | the order building tries to remove clues in (2 unless set; lowest first, `-1` last)              |
| `group`              | the group that made it, if any                                                                   |

`isDefault` only guides building; which clues a task has, and their hints, is the task's (`cluesArePresent`, `hints`).
So there are three kinds of clue, for the builder:

- **Without a hint** (default): rows, columns, boxes (`normal`), anti-knight (`anti` on every knight's move). The
  solution is built with them, and the task has them unless it leaves them out.
- **Guiding with possible hints** (default, with `defaultHintValues`, or a hint cell whose `fullBinaries` are the
  possible hints): "these two cells sum to 10", or "sum to 5 or 10" with two values. The solution is built so that the
  clue has one of them; the built task gets the solution's hint.
- **Not guiding** (not default): killer cages, outside sums without possible hints. The solution is built without them;
  the builder works out their hints from the solution afterwards.

Any of them can be removed by building unless it is forced.

**When a clue must be forced.** Building removes every clue it can, so a clue that isn't forced may be missing from
the task, and the solver can't tell a removed clue from one that was never there. That is fine when a missing clue
says nothing (a killer cage that isn't there). Force the clue when it does say something:

- **its drawing can show nothing**: a clue drawn with `Display.none`, or a hint drawn as nothing (kropki's "no dot",
  hint 0; a "none" choice). Kept but unforced, it would look exactly like a removed one, so the solver would miss a
  rule they can't see;
- **the puzzle's rules speak about where the clues are not** ("all dots are given": a missing dot means neither).
  That only holds if every place has its clue and building can't remove any: the variants that show all of their
  clues add them forced, on every place (see the "all shown" variants);
- **its hint says something about other places** (a count of 0), when the rules tell the solver that the clue is
  there on every row;
- the clue must be there for any other reason (a picture, a theme).

Forcing has one limit: a clue with no possible hint for the solution (first seen even in a row without an even
number) is left out of the task by `Builder.task.setState`, forced or not. If the rules say such a clue is on every
row, they must also say what a missing one means.

A clue drawn with nothing (an invisible anti-knight rule) is still in the task, but the solver must be told about it in
the rules text. Only default and forced clues count when `Repeats` decides whether numbers can repeat, since the
others may be removed.

## Hint

A hint is the **list of values a clue can still have** (`HintValues`): numbers (`[15]` for a cage of 15) or texts
(`["3 1 4"]` for neighbors, whose hint is a few numbers in a row). `null` means "any value" (not known yet), `[]` means
none fits (a contradiction), and more than one value means it isn't decided yet. The format of the values (a positive
number, a choice, a few numbers) is the constraint's `hint` (`src/constraints/hintFormat.ts`), which the files and the
editor use.

`Hint` (`src/model/hint.ts`) keeps the values in one of two places:

- in the `Hint` object (most clues);
- in the board, at `hintPos`: the hint cell's binary is the set of possible hint values (numbers only). The hint is
  then solved like a cell's numbers, and building shows or removes it like a given number (it is a cell of the
  board).

## What exists when

| moment                                      | what the Sudoku has                                                                                       |
|---------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| made in code or read from a definition      | the definition; empty States; `hasSolution` and `hasTask` false                                          |
| `Builder.solution.getEmptyState`            | a State with every cell at its `fullBinaries` ∩ `defaults.solution`, only the default clues present      |
| a solution is built                         | `solution`: every cell one number, default clues' hints decided; `hasSolution`                           |
| the task's start (`Builder.task.setState`)  | every other clue with a hint not in a cell added to a copy of the solution, its hint worked out from it  |
| a task is built                             | `task` with numbers and clues removed, `solutionWithTaskClues`; `hasTask`                                |
| read from a file with a task but no solution | the task; its only solution is found (`PuzzleFiles.build`), or it fails                                 |

The clues present in a `solution` are those it obeys for sure: the default clues it was built with, or (found for a
task) the default clues of that task. The editor uses that to decide whether a clue put back in the task keeps the
solution (`src/editor/solutionKeep.ts`).

A puzzle file (`src/storage/puzzleFile.ts`) is the same thing on disk: `definition` maps to the definition
(`cells` to `fullBinaries`, `fixed` to `defaults.solution`, `taskCells` "given"/"hidden" to `defaults.task` 1/0,
`clues` to `Clue`s by the registry's names), and `solution` and `task` to the States (`numbers`, which `clues` are
there, their `hints`). `PuzzleFiles.build` builds what a file doesn't have yet: a definition gets a solution and a
task, a definition with a solution gets a task, a task without a solution gets its solution (with the task's own hints;
`defaultHintValues` aren't used).

## How a clue is solved

The solver never looks at the rules itself: it asks each present clue to solve its cells. `Clue.solve` does that in
three steps:

1. **Input.** It takes the binaries of its region from the board. With the level `clueInput: "solved"`, a cell that
   isn't solved yet is passed as its `fullBinaries` (the clue only "sees" solved cells).
2. **The constraint.** `SolveType.get` (`src/constraints/solveType.ts`) says what there is to do, from the binaries
   and the hint values:

   | solve type        | when                                              | what the constraint does                    |
   |-------------------|---------------------------------------------------|---------------------------------------------|
   | `IMPOSSIBLE`      | a cell has no number left, or no hint value       | not called: `Clue.solve` sets the first cell to `0` and the hint to `[]` |
   | `GET_HINT`        | all cells solved, hint unknown (`null`)           | returns the hint (`[a + b]` for a sum)      |
   | `VERIFY`          | all cells solved, one hint value                  | checks they fit (if not: `[]`, and a cell `0`) |
   | `SOLVE_HINT`      | all cells solved, several hint values             | keeps the values that fit                   |
   | `SOLVE_BINARIES`  | cells not solved, one hint value                  | removes the numbers that don't fit the hint |
   | `SOLVE_ALL`       | cells not solved, several hint values             | both                                        |

   The constraint's solve gets `(levels, binaries, maxBinary, hintValues, solveType)`, changes `binaries` in place,
   and returns the new hint values (`null` leaves them as they are). `maxBinary` is the union of the cells'
   `fullBinaries`: every number the region's cells may hold. A number that isn't in it can never be in any of them
   (in an 8×8 sudoku with the numbers 1 to 4 and 6 to 9, 5 is never in `maxBinary`).
3. **Output.** The binaries go back into the board (with `clueOutput: "solved"`, only the cells it solved fully), and
   the new hint values into the `Hint` (with `clueOutput: "solved"`, only once one value is left).

A constraint with `solveDigitsRepeat` has two solves: the general one, where numbers may repeat in the clue's cells,
and `solve`, which assumes they don't. `Repeats.resolve` (`src/engine/repeats.ts`) gives each clue the stronger one
when every two of its cells share a clue that forbids repeats (a row, a column, a box, or a clue whose
`forbidsRepeats` says so for its hint). The engine resolves repeats before building, checking and finding
candidates.

## The Solver

`Solver` (`src/engine/solver.ts`) works on a State with some strategy levels (`src/engine/levels.ts`; a sudoku's
levels win over a clue's, axis by axis, and an axis set by neither has its usual level).

- `solveOnce(state, levels)`: one pass over the present clues. The `solver` axis says how:
  - `normal` and `bruteforce`: every clue solves in turn on the same board, so each sees what the others found.
  - `child`: the normal regions find naked singles; then every other clue solves on its own copy of that board, so
    none sees what another finds in the same pass; the copies are intersected, the normal regions find hidden
    singles, and every cell that isn't solved goes back to its `fullBinaries`. Only solved cells carry over to the
    next pass.
  - `baby`: the normal regions find naked singles; then the other clues solve one after another on the board, each
    followed by hidden singles in the normal regions, and after each one every cell that isn't solved goes back to
    what it was at the start of the pass. So a clue passes on only the cells it (with the singles) solves.
- `solve(state, levels)`: `solveOnce` until a pass removes no bit.
- `countSolutionsUnsolved(state, levels)`: solves a copy and says 0 (a contradiction), 1 (every cell solved) or 2
  (not solved: more solutions, or the levels aren't enough). With `solver: "bruteforce"` it searches instead.
- `countSolutionsBruteforce` and `findSolutions`: search: solve, pick the cell with the fewest numbers, try each of
  them, recurse. Checking a task (the engine's `validate`) uses `findSolutions`, so it counts real solutions,
  whatever the levels.

When building says a task "can be solved", it means: `countSolutionsUnsolved` with the puzzle's levels returns 1,
so the logical solver (with those levels) fills every cell without guessing. A task like that has exactly one
solution, and a solver needs no harder strategies than those levels. With `solver: "bruteforce"` the solver searches
instead, and "can be solved" only means "has exactly one solution".

## The Builder

`Builder.build(sudoku)` (`src/engine/builder.ts`) makes a solution and then a task. If a task try fails, it tries
again, with a new solution after `builderTries.taskPerSolution` failed tries; it gives up after
`builderTries.solution` solution tries or `builderTries.task` task tries in all.

**The solution** (`Builder.solution.tryToCreate`):

1. Start from the empty state: `fullBinaries` ∩ `defaults.solution`, default clues present with their
   `defaultHintValues` (a clue whose hint is in a cell, `hintPos`, is always default: the solution gives that cell a
   number, which must then be the clue's hint; the task can still leave such a clue out).
2. Give up at once if the rules have no solution at all (solving with singles finds a contradiction).
3. Solve; then, while some cell isn't solved, give the cell with the fewest numbers one of them at random and solve
   again. A contradiction fails the try; every cell solved is a solution.

**The task** (`Builder.task.tryToCreate`):

1. `setState`: copy the solution, add every clue it doesn't have whose hint isn't in a cell, and solve once: each works
   out its hint from the solution (`GET_HINT`). (A clue without a hint or with a `hintPos` that the solution doesn't
   have isn't added: the solution might not obey it.) A clue with no possible hint for this solution (first seen even,
   in a row without an even number) is left out. That is `solutionWithTaskClues`. Then the cells the task must not show
   (`defaults.task` 0) are emptied.
2. The task must be solvable as it starts (every number and clue still in, but the hidden cells emptied); otherwise
   the try fails.
3. The **optional** givens are the cells whose `defaults.task` is `null` and the clues that aren't forced. They are
   tried in the order of their remove priority (lowest first, `-1` last; numbers and clues of the same priority in
   random order, weighted by how many of each are left). Each one is removed (a cell back to its `fullBinaries`, a
   clue's `cluesArePresent` to false); if the task can't be solved at `sudoku.levels` any more, it is put back.
   `givens` limits how far this goes: removing stops at the minimum, and a task above the maximum fails.
4. **Required levels** (`sudoku.require`): for each, the task is solved once more with that axis one level easier; if
   that still solves it, the task doesn't need the level and the try fails.

`Builder.flags.BUILD_ONLY_TASK` builds a new task for the solution the sudoku has (the editor's New task), and
`BUILD_ONLY_SOLUTION` only a solution.

## In short

- The **definition** is the puzzle's rules and the builder's aims; the **solution** is one filling that obeys the
  rules and in which every clue has its hint; the **task** is the solution with as many numbers and clues removed as
  the solver at the puzzle's levels allows.
- A **clue** is a rule on some cells; its **hint** is what it says, a set of possible values until it is decided.
- The **Solver** only narrows: clues remove bits from cells and values from hints until nothing changes; the
  **Builder** guesses (the solution) and removes (the task), asking the Solver after every step.
