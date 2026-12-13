# Sudoku Creator: the manual

Sudoku Creator makes printable variant sudokus (killer, thermometer, skyscraper, kropki and many more) and some other
grid puzzles. Make a puzzle by hand and let the builder make its solution and task, or let a generator make whole
puzzles; then lay puzzles out on pages for a PDF, or save them as pictures.

- [Tutorial](tutorial.md): a first puzzle, step by step, through the whole editor
- [Board mode](board.md): the grid, its cells and numbers (editing the rules), the givens (editing the task)
- [Clues mode](clues.md): placing clues, groups of clues, a clue's properties (editing the rules), the task's clues and
  hints (editing the task)
- [Checking and building](checking-and-building.md): the solve bar: Build and its settings (editing the rules), Check,
  Candidates, New task, Solve task (editing the task)
- [Generate mode](generate.md): the generators and their arguments
- [Pages mode](pages.md): laying puzzles out on pages, and the PDF
- [Files](files.md): puzzle files, pictures, collections, and opening puzzles from the address
- [Controls](controls.md): everything the keyboard and the mouse do, by where
- [The rules of the clues](rules/README.md): what each clue type means
- [Variants](variants.md): what each variant of the generators puts into a sudoku

In the editor, **Help** (or F1) opens this manual; the **?** buttons open it where it talks about what they are next to.
Esc closes it.

## The editor at a glance

The page has three parts, chosen in the mode bar: **editing** a puzzle (Board and Clues mode), **generating** puzzles
(Generate mode), and **arranging** puzzles on pages for printing (Pages mode). Its parts, from the top:

- **The top bar**: the puzzle's name, and **New**, **Open**, **Save**, **Export image**, **Undo**, **Redo** (in Board
  and Clues mode) and **Help**.
- **The mode bar**: the modes (**Board**, **Clues**, **Generate**, **Pages**) and, in Board and Clues mode, the
  **Editing** switch: **Rules** or **Task**.
- **The solve bar** (Board and Clues mode): building, checking and the candidates; see
  [Checking and building](checking-and-building.md).
- **The left panel**: what the mode works with: Board mode's tools, Clues mode's palette of clue types, Generate mode's
  form and queue, Pages mode's list of puzzles.
- **The board** (in the middle; in Pages mode, the pages), with **Fit** and a few switches under it.
- **The right panel**: what is selected and its properties (Clues mode: the clue list too; Generate mode: the results).
- **The status bar** (at the bottom): what just happened, and the job that is running (building, checking), with
  **Cancel**. Generate mode shows its runs at the bottom of its left panel instead.
- **The Help panel**: this manual, over the right or the left side.

## Words

- **Rules**: the puzzle itself: its cells, the numbers each cell can hold, and its clues (the rows, columns and boxes
  are clues too). In a puzzle file they are its *definition*. **Editing: Rules** edits them.
- **Solution**: the numbers of every cell. **Task**: what the solver gets: the **givens** (the numbers shown), which
  clues are shown, and their **hints** (a cage's sum, a dot's color). **Editing: Task** edits the task.
- **Building** (the solve bar): the builder makes a solution that obeys the rules, then a task for it, by removing
  givens and clues for as long as the task can still be solved. **Generating** (Generate mode): a generator makes a
  whole puzzle (its rules, solution and task) from a few arguments.
- **Built task** (or *task over a solution*): a task with its solution. It only shows or hides what the solution has.
  **Hand-made task**: a task without a solution, typed in by you (or a built one whose solution you removed).
- A clue that is **part of the rules** (in a file, *default*) is always in the task, and the solution must obey it from
  the start. A clue that isn't is the task's: building works out its hint from the solution, and may remove it from the
  task unless it is **forced**.
- **Hint cell**: a cell whose number is a clue's hint (the circle of a sum arrow).
- **Display**: how a clue is drawn. A **drawing** is a display without a rule; a **number display** changes how the
  numbers of some cells are drawn.
