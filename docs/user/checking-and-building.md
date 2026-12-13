# Checking and building

The solve bar (under the mode bar, in Board and Clues mode) builds the puzzle and checks it. What it offers depends on
**Editing** (see [Words](README.md#words)):

- Editing the rules: nothing (the bar stays, empty);
- [Editing what guides the builder](#editing-what-guides-the-builder): **Build**, **Build only solution** and **Build
  settings**;
- [Editing the task](#editing-the-task): **Check** (the task), **Candidates**, **New task**, **Solve task**, **Remove
  task**, **Remove solution**, and what the board shows.

Jobs run one at a time; a job that is running shows its time in the status bar, with **Cancel**. With **auto**, Check
(and Candidates) run again by themselves after every change; without it, a result disappears when the puzzle changes.

## What removes the solution

A solution fits the rules and the task: the task, solved, gives it. So:

- **Changing the rules** (cells, their numbers, clues and their cells, hint cells) removes the solution. The task
  stays, fitted to the new rules: a given a cell can no longer hold goes, a new clue joins the task (without a hint
  yet), and a removed clue leaves it.
- **Changing the task** removes the solution, unless the change only makes the task stricter and the solution still
  fits it: a given that is (or a given of several numbers that has) the solution's number in a cell that had no given,
  a number taken away from a cell's several givens while the solution's stays, a clue put in with the solution's hint, a
  hint typed for a clue that isn't in the task. Taking a given away, adding a number to a cell's givens, leaving a clue
  out, or a hint the solution doesn't have (or none) removes it. (A clue without a hint, or with a hint cell, put back
  in the task keeps the solution only if the solution was built with it, or found for a task that had it.)
- **What guides the builder** (the Solution and Task tools, Forced, Guides the builder, possible hints, remove
  priorities, build settings) removes nothing.

The solution goes without asking: the status bar says so, Undo brings it back, and **Solve task** finds it again. Only a
task that would be lost is asked about: keeping a build that replaces it, and **Remove task**.

## Editing what guides the builder

### Build

**Build** makes a solution and a task: from the cells and their numbers and the clues, guided by what guides the
builder. It doesn't use the givens or the hints of the task. (See
[Guides for the builder](board.md#guides-for-the-builder) and
[What guides the builder](clues.md#what-guides-the-builder).)

1. It makes a solution that obeys the clues that guide the builder (picking numbers at random where they leave a
   choice): every clue without a hint, every clue with a hint cell, and every clue with possible hints (its hint is one
   of them). The other clues don't take part.
2. It works out every clue's hint from that solution.
3. It starts the task as the full solution with all the clues, and removes given numbers and clues one at a time,
   putting each back if the task can't be solved without it at the puzzle's levels. It never removes a forced clue (see
   [When to force a clue](clues.md#when-to-force-a-clue)), and follows the Task tool's settings (a cell's number
   given or hidden, the remove priorities).

So the task it makes can always be solved without guessing, with the strategies of the puzzle's levels.

The result is a preview: nothing else can be done until it is kept or discarded (the board can still be zoomed and
moved). **Keep** puts its solution and task into the puzzle and switches to editing the task; **Build again** tries
again, **Discard** drops it. When the puzzle already has a task, keeping asks first, as the task goes.

### Build only solution

**Build only solution** builds a solution alone (step 1), shown as a preview the same way. Keeping it removes the task
(a task fits only its own solution: keeping asks first); **New task** (Editing: Task) then builds one for it.

### Build settings

- **Levels**: per axis, the hardest level the task may need; the task must be solvable with these. **usual (…)** means
  the puzzle doesn't set the axis: each clue uses its own level if it has one, otherwise the level in brackets.
- **Required levels**: levels the task must need: with that axis one level easier, it must not be solvable. This makes a
  task harder (and building slower, since more tries fail).
- **Givens**: at least and at most how many given numbers, and how many clues, the task may have (empty: any).
- **Tries**: when building gives up: after this many solutions, this many task tries for one solution (then it makes a
  new solution), or this many task tries in all.

## Editing the task

The task is edited with the Givens tool ([Board mode](board.md#editing-the-task)) and in Clues mode
([Clues mode](clues.md#editing-the-task)), with a solution or without one (see
[What removes the solution](#what-removes-the-solution)).

### Check

**Check** counts the solutions of the task on the board: its givens, clues and hints, built or typed in. It searches, so
it finds every solution, however hard. One solution is what a sudoku needs. Without a task (nothing built, and no givens
or hints entered) there is nothing to check, and Check is off.

- With one, the choice next to the result can show the solution on the board.
- With several, **if several, show** says how many of them Check brings back; the choice next to the result shows one of
  them at a time, or the cells where they differ.
- The numbers it shows are purple, in every cell without a given or with several (there, over the givens).
- Clues whose hint isn't known yet (no hint typed) can't be checked with, so Check leaves them out; the result says how
  many.

What Check uses, exactly:

- **the cells and the numbers each can hold** (the Numbers tool);
- **the givens** of the task (one number, or "one of these");
- **the clues in the task** (a built task may have removed some; ticking and unticking changes which), each with its
  hint in the task. A clue with a hint cell always counts: its hint is that cell's number, solved like the others
  (given in the task or not). A clue without a hint at all (a normal region, a thermometer, …) counts when it is in the
  task.
- Before solving, the clues whose numbers can't repeat get their stronger rule (as in building), which changes nothing
  about the result, only the speed.

What it doesn't use: what guides the builder (**Forced**, **Guides the builder** and possible hints, the Solution tool's
numbers, the Task tool's must-be-given and remove settings), the clues' **levels** and the puzzle's levels (Check
guesses as much as it needs to), the puzzle's solution (Check doesn't compare with it), and the drawings and number
displays.

### Candidates

**Candidates** shows the numbers each cell can still be, in purple (in a cell with several givens, over them). The
choice next to it says how they are found:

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
- **Remove solution** removes the solution and keeps the task. (Without a task, the puzzle is only its rules again.)

Removing a task with givens or hints asks first; Undo brings any of them back.

### Solve task

**Solve task** (for a task without a solution) finds the task's solution, which must be the only one, and keeps it with
the task: the task's unknown hints are filled in from it (a clue with no hint for it leaves the task). A task with no
solution, or several, says so and stays as it was. Possible hints and the Solution tool's numbers aren't used: the
solution is the task's.

### What the board shows

A task with a solution can show the task, the solution, or the solution with the task's clues (the choice at the end of
the solve bar). The solution shows only the clues it was built with (or, found by Solve task, the task's clues that
guide the builder); the solution with the task's clues shows the task, solved. A build's preview has the same choice.
Editing the rules or what guides the builder, the board shows the rules alone (every clue, without hints), whatever the
choice says.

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
