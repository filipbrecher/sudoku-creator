# Clues mode

Clues mode edits the puzzle's clues: its rules (rows, columns and boxes are clues too: "different numbers" regions) and
the clues of the task (cages, dots, arrows, …). What each clue type means is in
[the rules of the clues](rules/README.md).

**Editing** (next to the modes, see [Rules and task](getting-started.md#rules-and-task)) decides what Clues mode does:

- [Editing the rules](#editing-the-rules): placing clues, groups and drawings, changing them, removing them;
- [Editing the task](#editing-the-task): which clues the task has, and their hints.

## Selecting a clue

Select a clue in the **Clues** list (on the right), or right-click it on the board. Right-clicks on the same place go
through what is there, and then to nothing (unselected):

1. what is drawn at that point (a clue's line, a dot between two cells, …);
2. the clues on the cell, the smallest first;
3. the drawings (displays without a rule) on the cell, the largest first; the border of the grid is one of them;
4. the number displays on the cell, the largest first.

So a right-click where there is no clue (or beside the board) unselects, and another one selects the drawings there.
Shift+right-click (or Ctrl+right-click) goes the other way: it reaches the smallest number display or drawing on the
cell first. Right clicks don't change the selected cells, and neither does a click in the **Clues** list.

The selected clue's type is written above it on the board, in orange; a drawing or a number display is marked in
orange-red. A click on the selected clue (or group) in the list unselects it. Delete removes the selected clue (only
when editing the rules). Editing the task, right-clicks go through the clues alone: the drawings and number displays
belong to the rules.

## Editing the rules

The palette (on the left) places clues; the list (on the right) has every clue, group, drawing and number display, and
the selected one's properties are below it. A built solution fits the rules it was built for: changing the rules
(placing, changing or removing a clue that is part of them) removes the solution and the task built from it, after
asking; a hand-made task stays.

### Placing a clue

1. Select the cells of the clue **in order**, since some rules depend on it:
   - a line: from where it starts (the bulb of a thermometer, the circle of an arrow);
   - an outside clue: from the cell at the edge, inwards;
   - a 2×2 clue: top left, top right, bottom right, bottom left;
   - a two-cell clue: some rules speak of the first and the second number.
2. Pick a clue type in the list (search by its name). The two steps can come in either order.
3. **Enter** (or **Place on selection**) places the clue. The type stays picked, so you can select the next cells and
   press Enter again; a click on the picked type unpicks it.

A clue is placed with its type's first display (change it in its properties). **Killer** is placed with **Numbers can't
repeat in its cells** ticked, **Killer (numbers may repeat)** without it.

The **?** next to the picked type opens its rule. **Drawings only** (instead of **Clue types**) places a drawing without
a rule, for decorations and marks.

### Sets of clues and variants

**Sets of clues** places several clues at once on a selected square of cells (select every cell of it):

- **Sudoku: rows, columns and boxes**: the rows and columns (not drawn), the boxes (bold borders; pick their size, or
  none) and the border of the square, as the templates have them. Say for a sudoku added to a grid by hand, or several
  sudokus on one grid.
- **Both diagonals (sudoku X)**: the two main diagonals, drawn as dashed lines.

They are ordinary clues afterwards, changed or removed one by one. Placing says when the square's cells don't hold the
numbers 1 to its size.

Below them are the **variants** of the generators ([Variants](variants.md)): a variant puts its clues on the selected
cells (any cells; a few want a whole rectangle, the diagonal a square) the way a generator adds them, so random ones
(cages, lines, …) come out differently each time: undo and place again for others. The rows, columns and boxes inside
the selection are its regions. **Tries** says how many times to try until it adds at least one clue (some fail now and
then); **No givens in its cells** (for the variants that allow it) makes their cells hidden in the task; **Clues on the
diagonals too** is for outside variants. Outside variants put their hints in a row or column around the selected cells,
so leave one free (Grid size, in Board mode). The clues come without hints, and building works them out; a hand-made
task stays as it is.

### Groups of clues

**Add as group** puts a clue of the picked type on every place of a pattern in the selected cells, or in the whole grid
if none are selected. Two-cell clues go on every two orthogonal or diagonal neighbours, or on every two cells a chess
piece's move apart (king, knight, camel, …); 2×2 clues on every 2×2 square; outside clues on the rows and columns, from
one side or from every side. This is how anti-knight, nonconsecutive or "all dots are given" kropki are made.

A group remembers its pattern, its area and its drawing; changing one of them changes all its clues. You can also change
one clue of a group (its hint, say): it keeps that change when the group changes, as long as the group still puts a clue
on the same cells. A clue's cells can only be changed through its group.

### Number displays

**Number displays** (in the list next to the search box) change how the numbers of some cells are drawn: select the
cells, pick one and place it. Several can be on one board, each on its own cells; the cells without one show their
numbers as usual.

- **default.mapped**: each number is shown as a text of your own (a letter, a symbol, a word), typed in its properties
  under **Shown as**, one box per number its cells can hold. An empty box shows the number itself.
- **default**: the numbers as usual.
- The others belong to the special boards of some generators and take their settings as **Parameters** (JSON).

Two number displays on the same cells both draw there: their properties and the list (a red warning triangle) warn about
it. **Plain numbers** (next to **Fit**, under the board) draws the board without the number displays, which is easier
for typing and checking numbers; it changes only what the editor shows, not the puzzle (saving and exporting keep them).

### A clue's properties

- **Display**: how it is drawn.
- **Warnings** (also a red triangle with an exclamation mark after the clue in the list, and after its type or group
  there): its cells don't fit the drawing (a dot needs two neighbors, an outside clue must start at the edge of the
  cells, …); its rule needs another number of cells (one for a cell clue, two for a two-cell clue, four for a 2×2 clue,
  at least two for a line); or its hint would be drawn outside the grid (an outside clue whose first cell is at the edge
  of the whole grid: there is no room for the hint, so put it in a cell, or use a grid with a free row or column there);
  or it is drawn from its hint cell and has none, or that cell is one of its own cells (see **Hint cell** below). A
  drawing (a display without a rule) gets the warning about its cells too, and a number display the one about
  overlapping another.
- **Hint** (a clue that is part of the rules): what the clue says, in its type's format (a number, a choice, a few
  numbers). Several values separated by `|` mean "one of these". Empty: not known; building works it out. The hint of
  any other clue is part of the task: see [Editing the task](#editing-the-task).
- **Hint cell** (**Use selected cell**, **None**): the hint becomes the number of a cell, like the circle of a sum
  arrow, or a cell added outside the grid (with the Cells tool) for an outside clue such as a sandwich. It is then
  solved like that cell's numbers, and building can give or hide it like a given number; in a hand-made task you type it
  while editing the task, in the clue's properties or in the cell (Board mode, Givens tool). A cell holds numbers from 1
  to 31 at most, and only the ones it can hold (**Let … hold 1-31** widens them, when the cell is in no other clue), so
  a larger hint (a long sum, say) can't be in a cell. Without a hint cell (**none**), the drawing shows the hint. An
  arrow with a circle (sum arrow, mean arrow, skyscraper arrow, count different ones, count the even or odd ones) is
  drawn from its hint cell: the circle is the hint cell, and the clue's cells are only the arrow's, so place the arrow
  on its cells without the circle, then select the circle and **Use selected cell** (without a hint cell it isn't drawn
  at all). For an outside clue whose first cell has a cell before it, **Use … (before it)** puts the hint there; the
  drawing then no longer needs the clue to start at the edge of the cells (its warning about that suggests it too). Only
  for hints that can be one number from 1 to 31 (a sum, a count, …; not, say, a first seen odd and even pair), and not
  for a clue that is part of the rules.
- **Cells**: change its cells. The selection starts as its cells; change it (Shift adds or removes), then Enter applies
  and Escape cancels.
- **Advanced**:
  - **Rule (solve)**: the rule it is solved with (see [Repeated numbers](#repeated-numbers)).
  - **Numbers can't repeat in its cells**: adds a normal ("different numbers") clue on the same cells.
  - **Part of the rules (default)**: the clue is a rule of the puzzle, like the rows: the solution must obey it (and its
    hint, if you typed one), and the task always shows it.
  - **Must be in the task (forced)**: building never removes the clue from the task. Without it, building removes the
    clue if the task can be solved without it. A placed clue starts forced; untick it to let building leave the clue out
    when the task doesn't need it (see [When to force a clue](#when-to-force-a-clue)).
  - **Remove priority**: the order building tries to remove clues in, as for the givens (see
    [Board mode](board.md#the-tools)).

### When to force a clue

A clue that isn't forced may be left out of a built task, and the solver can't tell a missing clue from one that was
never placed. That is fine when a missing clue says nothing: a killer cage that isn't there is no cage. Force a clue
when its absence would mislead:

- **Its drawing can show nothing.** A clue drawn with **none**, or a hint drawn as nothing (kropki's "no dot", hint 0):
  if building kept it, the solver couldn't see it, and if it removed it, nothing would change on the page. Make such a
  clue forced (and say in the puzzle's rules text that it is there), or part of the rules.
- **The rules talk about the clues that aren't there.** "All dots are given" (no dot: neither), "every row has its
  outside sum": the solver reads something from every missing clue, so every place needs its clue and building may
  remove none of them. Place them as a group and force all of them. (The variants that show all of their clues do
  exactly this.)
- **The clue must be on the page anyway**: a picture, a theme, a clue the puzzle is about.

Forcing can't keep a clue that has no hint for the solution (a first seen even clue in a row without an even number):
building leaves it out even when it is forced. If the rules promise a clue on every row, say what a missing one means.

A clue that is part of the rules is always in the task, so it needs no forcing; but if its drawing shows nothing (a
normal region drawn as **none**, an anti-knight rule), the solver only knows about it from the rules text. Forced clues
also count, with the rules, when building and checking decide whether numbers can repeat in a clue (see below); clues
that building may remove don't.

### Repeated numbers

A clue's numbers may repeat in its cells, unless something forbids it. When other clues already do (every two of its
cells are in the same row, column or box, say; only clues that are part of the rules or forced count, since building may
remove the others), building and checking switch the clue to a stronger version of its rule that knows the numbers are
different. **Rule (solve)** shows the version stored in the puzzle: a name ending in `.digitsRepeat` allows repeats (and
is switched as described), one without it always assumes the numbers are different. A new clue gets the version that
allows repeats, if its type has one. A clue type's facts in [the rules](rules/README.md) say whether its rule can forbid
repeats itself.

## Editing the task

The left panel has no palette, and the list puts a box before every clue: ticked, the task has the clue. The drawings
and number displays belong to the rules, so they aren't listed. A clue's properties are whether the task has it, and its
hint.

- **Which clues the task has**: tick or untick a clue's box (in the list or in its properties). A clue that is part of
  the rules, or forced, is always in the task: its box is greyed (to leave such a clue out, untick **Part of the rules**
  or **Must be in the task** while editing the rules). A built task has the clues building kept; ticking a box puts back
  one it removed. A puzzle without a task has every clue.
- **A hand-made task** (without a solution): type each clue's hint in its properties, in its type's format (several
  values separated by `|` mean "one of these"; empty: not known: **Check** leaves the clue out, and the board shows a
  [placeholder](board.md#hint-placeholders)). A clue with a hint cell takes its hint from that cell: type it here, or as
  a given in the cell (Board mode, Givens tool).
- **A task over a solution**: the hints are the solution's, and are only shown. A clue put in the task gets its hint
  from the solution (a clue that has no hint for the solution can't be put in); the solution stays.
- The hint of a clue that is part of the rules is only shown: it belongs to the rules. So is where a hint goes (a clue's
  hint cell): it is set while editing the rules, even for a clue that isn't part of them.

Placing, changing and removing clues is done while editing the rules. See also
[When to force a clue](#when-to-force-a-clue) and [Checking and building](checking-and-building.md).
