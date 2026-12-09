# Region clues

Clues on any group of cells. Most rules don't care about the order of the cells; the ones that do say so. Every clue
type has a heading by its name; the Help panel shows its label, its cells, its hint and how it can be drawn under
it.

[All the rules](README.md)

## offset

The cells, in order: a grey cell, a pointer cell, and then the cells of the next row. The grey cell's number is in
that row at the position the pointer cell's number gives (1 is the row's first cell). Its variant places it.

## antiAnti

Four cells, in order, taken as two pairs in two ways: the 1st and 2nd against the 3rd and 4th, and the 1st and 4th
against the 2nd and 3rd. The two pairs never hold the same two numbers: 4 5 5 4 isn't allowed (4, 5 against 5, 4),
4 4 4 5 is. No hint; its variant places it.

## plusMinusLine.plusLine

Three cells, in order. Hint 1: the first number is the sum of the other two. Hint 0: it isn't.

## plusMinusLine.minusLine

Three cells, in order. Hint 1: the first number is the difference of the other two (the bigger minus the
smaller). Hint 0: it isn't.

## clone

Two shapes of the same size, joined: the first half of the cells is one shape and the second half the other. Cells
at the same position in both shapes hold the same number.

## countNeighbors

A cell and its neighbours (all eight for a circle, the four diagonal ones for a cross), the cell first. Hint 1: the
cell's number is how many different numbers its neighbours hold. Hint 0: it isn't.

## killer

The hint is the sum of the numbers in the cage. Numbers may repeat in it unless something else forbids it; tick
**Numbers can't repeat in its cells** (in the clue's properties) for a classic killer cage.

## mines

A cell and its neighbours (up to eight), the cell first. The biggest numbers are mines: the biggest third of the
numbers the cells can hold, rounded up (2 numbers in a 4×4 or 6×6 sudoku, 3 in a 9×9). Hint 1: the cell's number
is how many of its neighbours hold a mine. Hint 0: it isn't.

## normal

No number repeats in its cells: the rows, columns and boxes of a sudoku are normal regions, and so is an irregular
region or a diagonal. No hint. It is placed without a drawing (like the rows and columns); pick a display to draw it.

## normal.region

The same rule as `normal`, placed with a bold border around its cells: the quick way to add the boxes or irregular
regions of a sudoku. Once placed, it is a normal clue like any other (its drawing can be changed).

## renban

The numbers in it don't repeat and, sorted, make a run of consecutive numbers (like 4 2 5 3, which is 2 3 4 5). No
hint.

## starProduct

Stars mark some cells of a row or a column; the hint, outside it, is the product of the numbers in its starred
cells. The clue's first cell only says where the hint is drawn. Its variant places it.
