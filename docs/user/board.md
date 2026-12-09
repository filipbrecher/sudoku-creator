# Board mode

Board mode edits the grid: which cells there are, the numbers each cell can hold, the givens of a hand-made task,
numbers the solution must have, and the builder's settings per cell. The puzzle's rules (rows, columns, boxes,
cages, …) are clues: see [Clues mode](clues.md).

## Starting a puzzle

**New** starts from a template (rows, columns and boxes placed), an empty grid (cells and numbers, but no rules), or
a grid without cells (to add cells to, for puzzles that aren't rectangles). **Open** reads a puzzle file, also one
dropped on the page; **Save** downloads it. **Export image** saves the task, the solution, or the solution with the
task's clues as a picture (see [Files](files.md#pictures)). The puzzle is kept in the browser until it is saved, and comes back when
the page is opened again. The name at the top is the puzzle's name.

## Selecting

- Click or drag over cells to select them. Shift adds or removes cells (the first cell decides which).
- A click on the only selected cell, or on a place that can't be selected, unselects.
- The order the cells are selected in is kept: clues use it (see [Clues mode](clues.md)).
- The arrows move to the next cell, Shift + arrow adds it, Escape clears the selection, Ctrl+A selects every place
  the tool can select.

Only the mouse changes the side panels: the keys always go to the board, except while typing into a text or number
field.

## The tools

- **Cells**: which places of the grid are cells. Select places (also where there is no cell); Delete removes the
  cells, Enter adds them back. Removed cells leave their clues.
- **Numbers**: the numbers a cell can hold. A digit sets them (again: back to every number), Shift + digit adds or
  removes one, Delete gives back every number. Numbers go from 1 to 31.
- **Givens**: the numbers the task shows. A digit sets it (again: clears it), Shift + digit adds or removes one (a
  given with several numbers means the cell is one of them), Delete clears.
- **Solution**: numbers the solution must have. Building keeps them. A digit sets one, Shift + digit adds or
  removes one, Delete clears.
- **Builder**: for building, must a cell be given or hidden in the task (G, H, Delete for either), and its remove
  priority: the builder tries to remove givens and clues in the order of their remove priority, the lowest first
  (a cell has 1 and a clue 2 unless changed); -1 comes after all the others. A clue's is in its properties.

With numbers above 9, a second digit typed soon after the first makes a two-digit number, if it isn't above the
highest one. The number pad in the panel does the same with a click (Shift + click adds or removes).

## Moving around

The wheel zooms around the pointer, and so does Ctrl + middle button dragged up or down; the middle button dragged
moves the board. **Fit** shows the whole board again. The side panels get wider or narrower by dragging their inner
edge (a double click there gives the usual width).

## The side panel

**Selected** says what the selected cell holds (its numbers, given, solution numbers, builder settings and how many
clues it is in); **Puzzle** says what the puzzle has (its size, cells, numbers, clues and givens).

A built solution fits the rules it was built for: changing the rules removes it and its task, and changing the task
by hand removes the solution (both after asking). See [Checking and building](checking-and-building.md).
