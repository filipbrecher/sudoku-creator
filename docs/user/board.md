# Board mode

Board mode edits the grid: which cells there are, the numbers each cell can hold, the givens of a hand-made task,
numbers the solution must have, and the builder's settings per cell. The puzzle's rules (rows, columns, boxes,
cages, …) are clues: see [Clues mode](clues.md).

**Editing** (next to the modes) says what Board and Clues mode edit:

- **Rules**: the puzzle itself. Board mode has the Cells, Numbers, Solution and Builder tools (and Grid size); Clues
  mode places and changes clues. The board shows the rules alone: every clue, the hints of those that are part of
  the rules, no givens. **Build** and **New solution** make a solution (and a task) from them; **Check** counts the
  solutions of the rules alone. Changing the rules removes a built solution and its task (after asking); a
  hand-made task stays.
- **Task**: what the solver gets. Board mode has the Givens tool; Clues mode says which clues the task has and
  their hints. **Check** and **Candidates** work on the task; **New task**, **Remove task** and **Remove solution**
  are here too.

A new or opened puzzle starts on its task if it has one, otherwise on its rules; keeping a build goes to the task.

## Starting a puzzle

**New** starts from a template (rows, columns and boxes placed), an empty grid (cells and numbers, but no rules), or
a grid without cells (to add cells to, for puzzles that aren't rectangles). **Open** reads a puzzle file, also one
dropped on the page; **Save** downloads it. **Export image** saves the task, the solution, or the solution with the
task's clues as a picture (see [Files](files.md#pictures)). The browser also keeps the open puzzle, saved or not, and
opens it again the next time. The name at the top is the puzzle's name.

## Selecting

- Click a cell, or drag over cells, to select them instead of what was selected.
- Shift + click or drag changes the selection: if the first cell you press on wasn't selected, the cells are added;
  if it was, they are removed.
- A click on the only selected cell unselects it; a click on a place that can't be selected unselects everything.
- The order the cells were selected in is kept: clues use it (see [Clues mode](clues.md)).
- The arrows move the selection to the next cell, Shift + arrow adds the next cell, Escape clears the selection,
  Ctrl+A selects every place the tool can select.

The keys always act on the board, also after you click a button in a side panel; only typing into a text or number
field (or the Help panel) keeps them away from it.

## The tools

- **Cells**: which places of the grid are cells. Select places (also where there is no cell yet); Delete removes
  their cells, Enter adds cells there. An added cell holds no number yet (it shows ☒): give it its numbers with the
  Numbers tool. A removed cell is also taken out of the clues it was in (a clue left without cells is removed).
  **Grid size** (under the Cells tool) makes the grid one row or column bigger or smaller on a side. A new row or
  column has places without cells: room for outside clues' hints, say, or for cells added there. Taking one away takes
  everything on it too (as removing its cells does, and the drawings left without cells); if anything is on it, it
  asks first. Everything else keeps its place.
- **Numbers**: the numbers a cell can hold at all. A digit makes it the cell's only number (the same digit again
  leaves it none, as does Shift + digit on its last number), Shift + digit adds or removes that one number, Delete
  removes all of them (as in an added cell). Numbers go from 1 to 31, and the buttons below the tools offer all of
  them. A cell with no number has no solution; it shows ☒.
- **Givens** (Editing: Task): the numbers the task shows. In a hand-made task (one without a solution), a digit
  makes it the cell's given (the same digit again clears it), Shift + digit adds or removes one more (a given with
  several numbers says the cell is one of them), Delete clears. In a task over a solution (a built one, say), the
  task can only show the solution's numbers: typing a cell's number in the solution reveals it as a given (again:
  hides it), Delete hides it, and other numbers are refused. To type others, **Remove solution**: the task stays,
  as a hand-made one.
- **Solution**: numbers the solution must have in a cell; building makes a solution that uses them. A digit sets
  one (the same digit again clears it), Shift + digit adds or removes one (the cell must be one of them), Delete
  clears.
- **Builder**: settings for building, per cell. G: the task must show the cell's number; H: the task must not show
  it; Delete: building decides. And the cell's **remove priority**: building tries to remove the givens and clues
  in the order of their priority, the lowest first, and -1 after all the others. A cell has 1 and a clue 2 unless
  changed (a clue's is in its properties).

With numbers above 9, a second digit typed soon after the first makes a two-digit number, if it isn't above the
highest one (in the Numbers tool, 31). The buttons in the panel do the same with a click (Shift + click adds or
removes). The digits are those of the number row and, with Num Lock on, of the keyboard's number pad (Shift works
with both); with Num Lock off the number pad's keys are arrows and move the selection.

## Moving around

The wheel zooms around the pointer, and so does Ctrl + middle button dragged up or down; the middle button dragged
moves the board. **Fit** shows the whole board again. The side panels get wider or narrower by dragging their inner
edge (a double click there gives the usual width).

## The side panel

**Selected** says what the selected cell holds (its numbers, given, solution numbers, builder settings and how many
clues it is in); **Puzzle** says what the puzzle has (its size, cells, numbers, clues and givens).

A built solution fits the rules it was built for: changing the rules removes it and its task, and changing the task
by hand removes the solution (both after asking). See [Checking and building](checking-and-building.md).
