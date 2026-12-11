# Checking and building

The solve bar (under the mode bar, in Board and Clues mode) builds the puzzle and checks it. What it offers depends on
**Editing** (see [Words](README.md#words)):

- [Editing the rules](#editing-the-rules): **Build**, **Build only solution** and **Build settings**;
- [Editing the task](#editing-the-task): **Check** (the task), **Candidates**, **New task**, **Solve task**, **Remove
  task**, **Remove solution**, and what the board shows.

Jobs run one at a time; a job that is running shows its time in the status bar, with **Cancel**. With **auto**, Check
(and Candidates) run again by themselves after every change; without it, a result disappears when the puzzle changes.

## Editing the rules

### Build

**Build** makes a solution and a task from the rules: the cells and their numbers, the clues, the numbers the solution
must have and the builder's settings. It doesn't use the givens or the hints of a hand-made task. (The numbers the
solution must have and the Builder tool's settings only guide building: see
[Guides for the builder](board.md#guides-for-the-builder).)

1. It makes a solution that obeys the rules (picking numbers at random where the rules leave a choice). Clues that
   aren't part of the rules don't take part, except those with a hint cell (their hint is a cell's number, so the
   solution obeys them too).
2. It works out every clue's hint from that solution.
3. It starts the task as the full solution with all the clues, and removes given numbers and clues one at a time,
   putting each back if the task can't be solved without it at the puzzle's levels. It never removes a forced clue (see
   [When to force a clue](clues.md#when-to-force-a-clue)), and follows the Builder tool's settings (a cell's number
   given or hidden, the remove priorities).

So the task it makes can always be solved without guessing, with the strategies of the puzzle's levels.

The result is a preview: nothing else can be done until it is kept or discarded (the board can still be zoomed and
moved). **Keep** puts its solution and task into the puzzle and switches to editing the task; **Build again** tries
again, **Discard** drops it. When the puzzle already has a task (built or hand-made), keeping asks first, as the task
goes.

### Build only solution

**Build only solution** builds a solution alone (step 1), shown as a preview the same way. Keeping it removes the task
(it was another solution's, or hand-made: keeping asks first); **New task** then builds one for it.

### Build settings

- **Levels**: per axis, the hardest level the task may need; the task must be solvable with these. **usual (…)** means
  the puzzle doesn't set the axis: each clue uses its own level if it has one, otherwise the level in brackets.
- **Required levels**: levels the task must need: with that axis one level easier, it must not be solvable. This makes a
  task harder (and building slower, since more tries fail).
- **Givens**: at least and at most how many given numbers, and how many clues, the task may have (empty: any).
- **Tries**: when building gives up: after this many solutions, this many task tries for one solution (then it makes a
  new solution), or this many task tries in all.

## Editing the task

A task without a solution is a hand-made task (typed in, or built and its solution removed); a task with a solution is
edited only by revealing and hiding the solution's numbers and clues (see [Board mode](board.md#editing-the-task) and
[Clues mode](clues.md#editing-the-task)).

### Check

**Check** counts the solutions of the task on the board: a built task, or the givens and hints you entered (a hand-made
task). It searches, so it finds every solution, however hard. One solution is what a sudoku needs. Without a task
(nothing built, and no givens or hints entered) there is nothing to check, and Check is off.

- With one, the choice next to the result can show the solution on the board.
- With several, **if several, show** says how many of them Check brings back; the choice next to the result shows one of
  them at a time, or the cells where they differ.
- Clues whose hint isn't known yet (no hint typed) can't be checked with, so Check leaves them out; the result says how
  many.

What Check uses, exactly:

- **the cells and the numbers each can hold** (the Numbers tool);
- **the givens** of the task (one number, or "one of these");
- **the clues in the task**: every clue that is part of the rules (it always has its hint), and every other clue the
  task has (a built task may have removed some; a hand-made task has all of them, unless you untick them), with its
  hint: one value, or several meaning "one of these". A clue with a hint cell always counts: its hint is that cell's
  number, solved like the others (given in the task or not). A clue without a hint at all (a normal region, a
  thermometer, …) is always used.
- Before solving, the clues whose numbers can't repeat get their stronger rule (as in building), which changes nothing
  about the result, only the speed.

What it doesn't use: **forced** (it only tells building not to remove a clue), the clues' **levels** and the puzzle's
levels (Check guesses as much as it needs to), the numbers the solution must have and the Builder tool's must-be-given
and remove settings (they are for building), a built solution (Check doesn't compare with it), and the drawings and
number displays.

### Candidates

**Candidates** shows the numbers each cell can still be, in purple. The choice next to it says how they are found:

- **the puzzle's levels**, or one axis set to another level (see [Levels](#levels)): the task is solved without
  guessing, with those strategies: what a solver who knows them can work out. A number they leave may still be in no
  solution, but a number they rule out is in none.
- **bruteforce**: exactly the numbers some solution has. The solver guesses as much as it takes, so this can be slow on
  a task with many solutions or a hard one.

With **auto** (off unless you tick it; the browser remembers it), they are found again after every change.

### New task, Remove task, Remove solution

- **New task** builds another task for the solution (step 3 of [Build](#build)), as a preview to keep or discard. It
  needs a solution.
- **Remove task** removes the task (its givens and hints) and keeps the solution, so **New task** can build another.
- **Remove solution** removes the solution and keeps the task, which becomes a hand-made task: its givens and hints can
  then be changed freely. (Without a task, the puzzle is only its rules again.)

Removing a hand-made task (one without a solution) asks first; Undo brings any of them back.

### Solve task

**Solve task** (for a hand-made task) finds the task's solution, which must be the only one, and keeps it with the task:
the task's unknown hints are filled in from it (a clue with no hint for it leaves the task), and from then on the task
only reveals or hides the solution's numbers. A task with no solution, or several, says so and stays as it was.

### What the board shows

A task with a solution can show the task, the solution, or the solution with the task's clues (the choice at the end of
the solve bar). The solution shows only the clues of the rules (and those with a hint cell); the solution with the
task's clues shows the task, solved. A build's preview has the same choice. Editing the rules, the board shows the rules
alone, whatever the choice says.

## Levels

The solver's strategies are set on axes, each with levels from the easiest to the hardest. A level allows its strategies
and those of the easier levels.

| axis         | levels                                         | usual       |
|--------------|------------------------------------------------|-------------|
| `solver`     | baby, child, normal, bruteforce                | normal      |
| `clueInput`  | solved, all                                    | all         |
| `clueOutput` | solved, all                                    | all         |
| `normal`     | nakedSingles, singles, doubles, triples        | singles     |

- `solver`: how the clues work together.
  - baby: the clues take turns, and a clue only passes on the cells it solves completely.
  - child: every clue works from the same board, without seeing what the others find in the same round; only solved
    cells are kept.
  - normal: the clues take turns and each sees everything the ones before it found.
  - bruteforce: the task only needs to have one solution; the solver may guess.
- `clueInput`: "solved" means a clue only takes the solved cells into account (it treats the others as able to hold
  anything).
- `clueOutput`: "solved" means a clue only changes the cells it solves completely (it doesn't strike out single
  candidates).
- `normal`: how much the "different numbers" regions (rows, columns, boxes) work out: only naked singles (a cell with
  one number left), singles (also hidden singles: a number with one place left), doubles (also naked and hidden pairs),
  or triples (also triples).
