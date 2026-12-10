# Board mode

Board mode edits the grid: which cells there are, the numbers each cell can hold, the givens of the task, numbers the
solution must have, and the builder's settings per cell. The puzzle's rules (rows, columns, boxes, cages, …) are clues:
see [Clues mode](clues.md).

**Editing** (next to the modes) says what Board and Clues mode edit: the puzzle's **Rules** or its **Task** (see
[Rules and task](getting-started.md#rules-and-task)). Board mode has different tools for each:
[Editing the rules](#editing-the-rules) and [Editing the task](#editing-the-task) below. A new puzzle starts on its
rules, an opened puzzle with a task on its task; keeping a build goes to the task.

## Starting a puzzle

**New** starts from a template (rows, columns and boxes placed), an empty grid (cells and numbers, but no rules), or a
grid without cells (to add cells to, for puzzles that aren't rectangles). **Open** reads a puzzle file, also one dropped
on the page; **Save** downloads it. **Export image** saves the task, the solution, or the solution with the task's clues
as a picture (see [Files](files.md#pictures)). The browser also keeps the open puzzle, saved or not, and opens it again
the next time. The name at the top is the puzzle's name.

## Selecting

- Click a cell, or drag over cells, to select them instead of what was selected.
- Shift + click or drag changes the selection: if the first cell you press on wasn't selected, the cells are added; if
  it was, they are removed.
- A click on the only selected cell unselects it; a click on a place that can't be selected unselects everything.
- The order the cells were selected in is kept: clues use it (see [Clues mode](clues.md)).
- The arrows move the selection to the next cell, Shift + arrow adds the next cell, Escape clears the selection, Ctrl+A
  selects every place the tool can select.

The keys always act on the board, also after you click a button in a side panel; only typing into a text or number field
(or the Help panel) keeps them away from it.

## Editing the rules

The board shows the rules alone: every clue, the hints of those that are part of the rules, and no givens. Changing the
rules removes a built solution and its task (after asking); a hand-made task stays.

### The tools

- **Cells**: which places of the grid are cells. Select places (also where there is no cell yet); Delete removes their
  cells, Enter adds cells there. An added cell holds no number yet (it shows ☒): give it its numbers with the Numbers
  tool. A removed cell is also taken out of the clues it was in (a clue left without cells is removed).
- **Grid size** (under the Cells tool) makes the grid one row or column bigger or smaller on a side. A new row or column
  has places without cells: room for outside clues' hints, say, or for cells added there. Taking one away takes
  everything on it too (as removing its cells does, and the drawings left without cells); if anything is on it, it asks
  first. Everything else keeps its place.
- **Numbers**: the numbers a cell can hold at all. A digit makes it the cell's only number (the same digit again leaves
  it none, as does Shift + digit on its last number), Shift + digit adds or removes that one number, Delete removes all
  of them (as in an added cell). Numbers go from 1 to 31, and the buttons below the tools offer all of them. A cell with
  no number has no solution; it shows ☒.
- **Solution**: numbers the solution must have in a cell; building makes a solution that uses them. A digit sets one
  (the same digit again clears it), Shift + digit adds or removes one (the cell must be one of them), Delete clears.
- **Builder**: settings for building, per cell. G: the task must show the cell's number; H: the task must not show it;
  Delete: building decides. And the cell's **remove priority**: building tries to remove the givens and clues in the
  order of their priority, the lowest first, and -1 after all the others. A cell has 1 and a clue 2 unless changed (a
  clue's is in its properties).

In the bar under the modes, **Check** counts the solutions of the rules alone, and **Build** and **New solution** make a
solution (and a task) from them: see [Checking and building](checking-and-building.md#editing-the-rules).

## Editing the task

The board shows the task: its givens, the clues it has and their hints. A task without a solution is a hand-made task;
one with a solution (a built one, or a hand-made one after **Solve task**) is a task over a solution.

### The Givens tool

The only tool here: the numbers the task shows.

- **In a hand-made task**, a digit makes it the cell's given (the same digit again clears it), Shift + digit adds or
  removes one more (a given with several numbers says the cell is one of them), Delete clears. A cell that is a clue's
  hint cell takes the clue's hint this way too.
- **In a task over a solution**, the task can only show the solution's numbers: typing a cell's number in the solution
  reveals it as a given (again: hides it), Delete hides it, and other numbers are refused. To type others, **Remove
  solution** (in the bar under the modes): the task stays, as a hand-made one.

In the bar, **Check** and **Candidates** work on the task, and **New task**, **Solve task**, **Remove task** and
**Remove solution** are there: see [Checking and building](checking-and-building.md#editing-the-task).

## Typing numbers

With numbers above 9, a second digit typed soon after the first makes a two-digit number, if it isn't above the highest
one (in the Numbers tool, 31). The buttons in the panel do the same with a click (Shift + click adds or removes). The
digits are those of the number row and, with Num Lock on, of the keyboard's number pad (Shift works with both); with Num
Lock off the number pad's keys are arrows and move the selection.

## Hint placeholders

A clue whose hint isn't known yet (editing the rules: every clue that isn't part of the rules; in a hand-made task, a
clue whose hint is empty) is drawn with a box with a question mark where its hint goes: something will be there (a
sum, a dot, a letter, …) if the clue stays in the task. A hint in a hint cell is that cell's number instead. **Hint
placeholders** (under the board, on unless turned off; there only when some clue has one) turns them off, so such
clues are drawn as a picture of the puzzle would show them now: mostly not at all. Only the editor draws them, never
exported pictures or pages.

## Moving around

The wheel zooms around the pointer, and so does Ctrl + middle button dragged up or down; the middle button dragged moves
the board. **Fit** shows the whole board again. The side panels get wider or narrower by dragging their inner edge (a
double click there gives the usual width).

## The side panel

**Selected** says what the selected cell holds (its numbers, given, solution numbers, builder settings and how many
clues it is in); **Puzzle** says what the puzzle has (its size, cells, numbers, clues and givens).

A built solution fits the rules it was built for: changing the rules removes it and its task (after asking). A task over
a solution changes only by revealing and hiding; to change it otherwise, **Remove solution** first. See
[Checking and building](checking-and-building.md).
