# Clues mode

Clues mode places the puzzle's clues: its rules (rows, columns and boxes are clues too: "different numbers" regions)
and the clues of the task (cages, dots, arrows, …). What each clue type means is in
[the rules of the clues](rules/README.md).

## Placing a clue

1. Select the cells of the clue **in order**: for a line, the first cell is where it starts; an outside clue looks
   along its cells from the first one, at the edge, inwards; a 2×2 clue goes top left, top right, bottom right,
   bottom left; for a two-cell clue, some rules speak of the first and the second number.
2. Pick a clue type in the list (search by its name). The two steps can come in either order.
3. **Enter** (or **Place on selection**) places the clue. The type stays picked for the next one; a click on it
   unpicks it.

The **?** next to the picked type opens its rule. **Drawings only** (instead of **Clue types**) places a drawing
without a rule, for decorations and marks.

## Groups of clues

**Add as group** puts a clue of the picked type on every place of a pattern in the selected cells, or in the whole
grid if none are selected. Two-cell clues go on every two orthogonal or diagonal neighbours, or on every two cells a
chess piece's move apart (king, knight, camel, …); 2×2 clues on every 2×2 square; outside clues on the rows and
columns, from one side or from every side. This is how
anti-knight, nonconsecutive or "all dots are given" kropki are made.

A group remembers its pattern, its area and its drawing; changing them changes all its clues. A clue of a group
keeps its own changes while it stays on the same cells, but its cells come from the group and can't be changed alone.

## Selecting a clue

Select a clue in the **Clues** list (on the right), or right-click it on the board (again on the same place: the next
clue there). Its name is written above it on the board. A click on the selected clue (or group) in the list
unselects it. Delete removes the selected clue.

## A clue's properties

- **Display**: how it is drawn. A warning says when its cells don't fit the drawing.
- **Hint**: what the clue says, as its type writes it (a number, a choice, a few numbers). Several possible values
  are separated by `|`. Empty: building finds it.
- **Cells**: change its cells. The selection starts as its cells; change it (Shift adds or removes), then Enter
  applies and Escape cancels.
- **Advanced**:
  - **Rule (solve)**: the rule it is solved with (see [Repeated numbers](#repeated-numbers)).
  - **Numbers can't repeat in its cells**: adds a normal ("different numbers") clue on the same cells.
  - **Part of the rules (default)**: the hint is fixed, and building must make a solution that fits it.
  - **Must be in the task (forced)**: otherwise building may leave the clue out of the task.
  - **Remove priority**: the order building tries to remove clues in, as for the givens (see
    [Board mode](board.md#the-tools)).
  - **Hint cell**: a cell to write the hint in, instead of where the drawing puts it.

## Repeated numbers

A clue may have numbers that repeat in its cells when its rule allows it. When other clues already forbid it (every
two of its cells are in the same row, column or box, say), building and checking switch the clue to a stronger
version of its rule that knows the numbers are different. A clue type's facts in
[the rules](rules/README.md) say whether its rule can forbid repeats itself.

## Built puzzles

A built solution fits the rules it was built for: changing the rules (placing, changing or removing a clue that is
part of them) removes the solution and the task built from it, after asking.
