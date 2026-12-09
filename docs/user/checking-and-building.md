# Checking and building

The bar under the modes (in Board and Clues mode) checks the task on the board and builds puzzles. A long job shows
its time in the bottom bar and can be cancelled there; jobs run one at a time.

## Check

**Check** counts the solutions of the task: the givens and the hints entered by hand. One solution ("unique
solution") is what a sudoku needs. With one, the choice next to it shows the solution on the board. With several,
**if several, show** says how many of them to bring back; they can be looked at one by one, or where they differ.
Clues whose hint isn't known yet are left out (the result says how many).

## Candidates

**Candidates** shows the numbers each cell can still be after solving, at the puzzle's levels or at another one (see
[Levels](#levels)): what a solver at that level can work out. Numbers the engine found are drawn in purple.

Check and Candidates can run by themselves after every change (**auto**). A result is gone after a change.

## Build

**Build** makes a solution and a task from the definition: the cells and their numbers, the clues, the numbers the
solution must have and the builder's settings. It never starts from the givens or the hints of a hand-made task.
It finds a solution, then removes givens and clues (and finds the hints) while the task can still be solved at the
puzzle's levels.

The result is a preview: nothing else can be done until it is kept or discarded (the board can still be zoomed and
moved). **Keep** puts its solution and task into the puzzle (replacing a hand-made task, after asking), **Build
again** tries again, **Discard** drops it. **New task** builds another task for the kept solution.

A built puzzle can show its task, its solution, or the solution with the task's clues (the choice at the end of the
bar).

## Build settings

- **Levels**: how hard the solving may get. The task must be solvable with these. "Usual" is the level a clue sets,
  or the usual one.
- **Required levels**: the task must need each of these: it can't be solved with the level before it. This makes a
  task harder.
- **Givens**: how many numbers and clues the task may give, at least and at most (empty: any).
- **Tries**: how often the builder tries before it gives up: solutions, tasks per solution, and tasks.

## Levels

The solver's levels come in axes, each from the easiest level to the hardest:

| axis         | levels                                         | usual       |
|--------------|------------------------------------------------|-------------|
| `solver`     | baby, child, normal, bruteforce                | normal      |
| `clueInput`  | solved, all                                    | all         |
| `clueOutput` | solved, all                                    | all         |
| `normal`     | nakedSingles, singles, doubles, triples        | singles     |

- `solver`: how the solver passes the board to the clues.
- `clueInput`: "solved" means a clue only sees the cells that are solved.
- `clueOutput`: "solved" means a clue only writes the cells it solves completely.
- `normal`: how much the "different numbers" regions (rows, columns, boxes) work out, from naked singles only to
  triples.
