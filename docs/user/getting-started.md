# Getting started

A first puzzle: a 6×6 killer sudoku made by hand, built, and printed. Then the ways to make or change its task yourself.

## Rules and task

A puzzle has two parts, and the editor edits one of them at a time: **Editing** (next to the modes) switches between
them.

- **Rules**: the puzzle itself: its cells, the numbers they can hold, and its clues (the rows, columns and boxes are
  clues too). This is what **Build** makes a solution and a task from.
- **Task**: what the solver gets: the given numbers, which clues are shown, and their hints (a cage's sum, say). A task
  is built, or made by hand.

A new puzzle starts on its rules, an opened puzzle with a task on its task. Each mode, and the bar under the modes,
shows only what fits the part you edit.

## A first puzzle

1. **New** (at the top) opens the templates. Pick **6x6 (2x3 boxes)**: a grid with its rows, columns and boxes already
   in place. (An empty grid has cells but no rules; a grid without cells has neither, to add cells to.)
2. Go to **Clues** mode (the tabs under the top bar, or Tab, which switches between Board and Clues). **Editing** says
   **Rules**. Type `killer` into the search box and pick **Killer**.
3. Select the cells of a cage on the board (click and drag; Shift + click adds cells) and press **Enter**: the cage is
   placed. Place a few more. The **?** next to the picked type shows its rule.
4. Leave the cages' hints (their sums) empty: Build works them out from the solution it makes. Until then, a box with
   a question mark shows where each sum goes (see [Hint placeholders](board.md#hint-placeholders)).
5. **Build** (in the bar under the tabs) makes a solution, then a task: it starts from the full solution and removes
   given numbers and clues for as long as the task can still be solved. The result is a preview: **Keep** it, **Build
   again**, or **Discard** it. Keeping it switches to **Editing: Task**.
6. **Check** counts the solutions of the task on the board; one solution is what a sudoku needs.
7. **Save** downloads the puzzle as a file (until then, the browser keeps it too). **Export image** saves it as a
   picture instead: its task, its solution, or the solution with the task's clues.
8. Go to **Pages** mode, **Add the open puzzle**, and drag it from the list onto the page. If you want the solutions
   too, **Add solution pages** (it adds copies of the pages, with the solutions). **Download PDF** saves the pages.

## Making the task yourself

Build doesn't have to have the last word. With **Editing: Task**, Board mode's **Givens** tool sets the given numbers,
and Clues mode's list says which clues the task has and gives their hints. How far you can change a task depends on
whether it has a solution:

- **A task over a solution** (a built one) only shows or hides what the solution has: the Givens tool reveals a cell's
  number from the solution (or hides it), and a clue put into the task gets its hint from the solution. The solution
  stays, and **Check** tells you whether the task still has one solution.
- **A hand-made task** (one without a solution) is yours: any givens, any hints. **Check** counts its solutions, and
  **Solve task** finds its solution and keeps it, so it becomes a task over a solution.

Three ways to use this:

**Build, then adjust.** Build and keep a puzzle as above, then, with **Editing: Task**, reveal a given or two to make it
easier, or hide one to make it harder. Check again: a task with more givens still has one solution, but one where you
hid something may have several. (The cages are always there: a placed clue is forced, see
[When to force a clue](clues.md#when-to-force-a-clue). Untick that for clues building may remove, and you can put them
back the same way.)

**Build, then rewrite the task.** Build and keep a puzzle, then **Remove solution**: the task stays, as a hand-made one.
Now change any given or hint (other sums, other givens: a different puzzle on the same rules). **Check** counts the
solutions of the new task; when it has one, **Solve task** keeps it.

**No building at all.** Place the rules (the cages, with no sums), switch to **Editing: Task**, and write the task: type
givens with the Givens tool, and the cages' sums in their properties in Clues mode. (A placed cage is forced, so the
task always has it; to leave one out, untick **Must be in the task** in its properties while editing the rules.)
**Check** counts its solutions while you work (tick **auto** to check after every change), and **Candidates** shows what
a solver who doesn't guess can work out. When it has one solution, **Solve task** keeps it with the task, for the
solution pages and pictures; or leave the task without a solution: a hand-made task can be saved, printed and checked as
it is.

Changing the rules later (a cage moved, a clue added) removes a built solution and its task, after asking; a hand-made
task stays.

Next:

- [Board mode](board.md) for grids of any shape, and numbers other than 1 to N
- [Clues mode](clues.md) for groups of clues (a clue on every pair of neighbours, say) and a clue's settings
- [Checking and building](checking-and-building.md) for what Check, Build and the other buttons do exactly
- [Generate mode](generate.md) to let a generator make whole puzzles
