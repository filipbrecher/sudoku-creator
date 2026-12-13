# Board mode

Board mode edits the grid: which cells there are, the numbers each cell can hold, the givens of the task, numbers the
solution must have, and the builder's settings per cell. The puzzle's rules (rows, columns, boxes, cages, …) are clues:
see [Clues mode](clues.md).

**Editing** (in the mode bar) says what Board and Clues mode edit: the puzzle's **Rules**, what guides the **Builder**,
or its **Task** (see [Words](README.md#words)). Board mode has different tools for each:
[Editing the rules](#editing-the-rules), [Guides for the builder](#guides-for-the-builder) and
[Editing the task](#editing-the-task) below. A new puzzle starts on its rules, an opened puzzle with a task on its task;
keeping a build goes to the task. How to select cells, type numbers and move the board is in [Controls](controls.md).

## Starting a puzzle

**New** (in the top bar) starts from a template (rows, columns and boxes placed), an empty grid (cells and numbers, but
no rules), or a grid without cells (to add cells to, for puzzles that aren't rectangles). **Open** reads a puzzle file,
also one dropped on the page; **Save** downloads it. **Export image** saves the task, the solution, or the solution with
the task's clues as a picture (see [Files](files.md#pictures)). The browser also keeps the open puzzle, saved or not,
and opens it again the next time. The name in the top bar is the puzzle's name.

## Editing the rules

The board shows the rules alone: every clue (without hints) and no givens. Changing the rules removes the puzzle's
solution; the task stays, and a given a cell can no longer hold goes (see
[What removes the solution](checking-and-building.md#what-removes-the-solution)).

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

## Guides for the builder

With **Editing: Builder**, the board shows the rules alone too, and the tools set what guides building:

- **Solution**: numbers a built solution must have in a cell; building makes a solution that uses them. A digit sets
  one (the same digit again clears it), Shift + digit adds or removes one (the cell must be one of them), Delete clears.
- **Task**: how building makes the task, per cell. G: the task must show the cell's number; H: the task must not show
  it; Delete: building decides. And the cell's **remove priority**: building tries to remove the givens and clues in the
  order of their priority, the lowest first, and -1 after all the others. A cell has 1 and a clue 2 unless changed (a
  clue's is in its properties). The Solution tool's numbers are shown too.

In the solve bar, **Build** and **Build only solution** make a solution (and a task): see
[Checking and building](checking-and-building.md#editing-what-guides-the-builder). The clues' guides (Forced, Guides the
builder, possible hints) are in [Clues mode](clues.md#what-guides-the-builder).

These guides are only for building: **Build**, **Build only solution** and **New task** follow them. Nothing else does,
and changing them never removes the solution or the task:

- the task may give a cell another number than the Solution tool asks for, and **Check** and **Solve task** find its
  solution all the same;
- a solution kept with a task (after **Solve task**) may differ from them, and **New task** still builds a task for it.

The cells' numbers (the Numbers tool) and the clues are different: they are the puzzle, and everything obeys them.

## Editing the task

The board shows the task: its givens, the clues it has and their hints.

### The Givens tool

The only tool here: the numbers the task shows. A digit makes it the cell's given (the same digit again clears it),
Shift + digit adds or removes one more (a given with several numbers says the cell is one of them), Delete clears. Only
numbers the cell can hold are taken. A cell that is a clue's hint cell takes the clue's hint this way too.

With a solution, a given that is the solution's number (in a cell without one) keeps it, and so does taking a number
away from several givens while the solution's stays; anything else removes it (see
[What removes the solution](checking-and-building.md#what-removes-the-solution)). **show the solution with the task's
clues** (in the solve bar) shows the solution's numbers.

In the solve bar, **Check** and **Candidates** work on the task, and **New task**, **Solve task**, **Remove task** and
**Remove solution** are there: see [Checking and building](checking-and-building.md#editing-the-task).

## Hint placeholders

A clue whose hint isn't known yet (editing the rules or what guides the builder: every clue; in the task, a clue whose
hint is empty) is drawn with a box with a question mark where its hint goes: something will be there (a sum,
a dot, a letter, …) if the clue stays in the task. A hint in a hint cell is that cell's number instead. **Hint
placeholders** (under the board, on unless turned off; there only when some clue has one) turns them off, so such clues
are drawn as a picture of the puzzle would show them now: mostly not at all. Only the editor draws them, never exported
pictures or pages.

## The right panel

**Selected** says what the selected cell holds (its numbers, given, solution numbers, builder settings and how many
clues it is in).
