# Variants

A variant is a ready-made way to put a kind of clue into a sudoku: it chooses the places (every pair of neighbours,
random lines, random cages, the edges of the rows and columns, …) and places the clues there. Variants are what the
`variants` argument of the generators takes, mostly in **Sudoku with variants** (`basic`, see
[Generate mode](generate.md)); a few other generators use one or two of them (diagonal, skyscraper, the mashups). In
Clues mode they are at the end of **Sets of clues** (see [Clues mode](clues.md#sets-of-clues-and-variants)): a variant
puts its clues on the selected cells.

Each variant has a heading by its name, as the generator form shows it; the Help panel shows its label and whether it
goes inside the grid or outside it. The text says what the solver of the finished puzzle is told. What
each clue type means in detail is in [the rules of the clues](rules/README.md).

A few words the texts use:

- **neighbours**: two cells side by side or one above the other (not diagonally).
- **all shown**: the clue is on every place and stays in the task, so a place without a symbol is a clue too (no dot in
  a kropki or a nonconsecutive sudoku). **Some shown**: building removes the ones the task doesn't need, so a missing
  symbol says nothing (no symbol in a greater than or equal sudoku, or in a difference sudoku).
- **outside clues** sit at the edges of the rows and columns (and of the diagonals, with `diagonalOutsideClues`);
  with `outsideCluesAreForced` (the usual) all of them are shown.

## One cell

### evenOrOdd

All even: every cell with an even number is shaded. (Rule: [parity.evenOdd](rules/cell.md#parityevenodd), all shown.)

### evenAndOdd

Some cells are marked even (a square) or odd (a circle). (Rule: [parity.evenOdd](rules/cell.md#parityevenodd).)

### even

Some cells are marked; their numbers are even. (Rule: [parity.even](rules/cell.md#parityeven).)

### odd

Some cells are marked; their numbers are odd. (Rule: [parity.odd](rules/cell.md#parityodd).)

### lowerEstimate

Some cells have a small number in the corner; the cell's number is at least that big. (Rule:
[estimate.lowerEstimate](rules/cell.md#estimatelowerestimate).)

### upperEstimate

Some cells have a small number in the corner; the cell's number is at most that big. (Rule:
[estimate.upperEstimate](rules/cell.md#estimateupperestimate).)

## Anti and pairs of neighbours

### antiferz

Two cells diagonally next to each other never hold the same number.

### antiking

Two cells a king's move apart (touching, also diagonally) never hold the same number.

### antiknight

Two cells a knight's move apart (2 and 1) never hold the same number.

### anticamel

Two cells a camel's move apart (3 and 1) never hold the same number.

### antignu

Two cells a knight's or a camel's move apart never hold the same number.

### antielephant

Two cells two steps apart diagonally (2 and 2) never hold the same number.

### antikangaroo

Two cells a knight's move or two diagonal steps apart never hold the same number.

### antigiraffe

Two cells a giraffe's move apart (4 and 1) never hold the same number.

### antizebra

Two cells a zebra's move apart (3 and 2) never hold the same number.

### antibison

Two cells a camel's or a zebra's move apart never hold the same number.

### antiantelope

Two cells an antelope's move apart (4 and 3) never hold the same number.

### antiwizard

Two cells diagonally next to each other or a camel's move apart never hold the same number.

### antiAntiknight

Cells a knight's move apart may hold the same number, but chains of knight's moves may not repeat a pair: in each of
the generator's groups of four cells joined by knight's moves, the two pairs never hold the same two numbers.
(Rule: [antiAnti](rules/region.md#antianti).)

### disparity

Two neighbours on the two sides of a bold line (in different boxes) hold one even and one odd number.

### nonconsecutive

Two neighbours never hold consecutive numbers.

### consecutive

A mark between two neighbours: their numbers are consecutive; no mark: they aren't (all shown).

### greaterThanConsecutive

A sign between two neighbours whose numbers are consecutive says which one is bigger; no sign: they aren't
consecutive (all shown).

### greaterThanOrEqual

Some neighbours have a sign between them that says whether the first number is smaller than, equal to or bigger
than the second.

### kropki

A white dot: the two neighbours are consecutive; a black dot: one is double the other; no dot: neither (all
shown). (Rule: [kropki](rules/pair.md#kropki).)

### antikropki

Every dot is wrong: a white dot: not consecutive; a black dot: not double; no dot: consecutive or double (all
shown).

### fadedKropki

A dot: the two neighbours are consecutive or one is double the other; no dot: neither (all shown).

### twoThreeKropki

A white dot: the neighbours differ by 2; a black dot: one is three times the other; no dot: neither (all shown).

### doubleKropki

A white dot: the neighbours differ by 2; a black dot: one is four times the other; no dot: neither (all shown).

### kropkiSquared

Kropki with a third symbol: one number is the square of the other (all shown).

### romanIntersection

Some neighbours have a number between them: the value of the Roman letters their numbers share. (Rule:
[romanIntersection](rules/pair.md#romanintersection).)

### XV

X: the two neighbours add up to 10; V: to 5; nothing: neither (all shown).

### XVIXV

X: the two neighbours add up to 10; VI: to 6; XV: to 15; nothing: none of these (all shown).

### sum

Some neighbours have their sum between them.

### difference

Some neighbours have their difference between them.

### sumOrDifference

Some neighbours have a number between them: their sum or their difference.

### sumThenDifference

Some neighbours have a number between them: their sum if it isn't bigger than the biggest number, otherwise their
difference.

### plusMinusLine

A vertical line through a cell: its number is the sum of the numbers above and below it. A horizontal line: its
number is the difference of the numbers left and right of it. No line: not true (all shown).

### product

Some neighbours have their product between them.

### quotient

Some neighbours have a fraction between them: the smaller number divided by the bigger one.

### square

A mark between two neighbours: the two numbers written one after the other (first the left or upper one) make a
square number; no mark: they don't (all shown).

### prime

A mark between two neighbours: the two numbers written one after the other make a prime; no mark: they don't (all
shown).

### squarePrime

Marks for squares and for primes, as in square and prime (all shown).

### makodoku

A symbol between every two neighbours compares their sum and product with the biggest number. (Rule:
[makodoku](rules/pair.md#makodoku), all shown.)

## 2×2 squares

### quadruple

Some places where four cells meet have four numbers: the numbers of those four cells.

### quadro

Every 2×2 square has at least one even and one odd number.

### fullOrHalf

A symbol where four cells meet says whether they are all the same parity, three and one, or two and two (all
shown). (Rule: [fullOrHalf](rules/quad.md#fullorhalf).)

### groupSum

Some places where four cells meet have the sum of the four numbers.

### quadSum

A dot where four cells meet: one of the four numbers is the sum of the other three; no dot: none is (all shown).

### clockface

A white dot where four cells meet: going clockwise from the smallest, the numbers increase; a black dot: they
increase anticlockwise; no dot: neither (all shown).

### productInASquare

A dot where four cells meet: the two bottom numbers, read as one number, are the product of the two top ones; no
dot: they aren't (all shown).

## Lines

### diagonal

The main diagonals are regions too: no number repeats on them.

### palindrome

Each palindrome line reads the same from both ends.

### arithmeticSequence

Along each line the numbers change by the same amount from cell to cell.

### geometricSequence

Along each line each number is the one before it times the same factor.

### consecutiveLine

Along each line every two neighbouring cells hold consecutive numbers.

### thermometer

Along each thermometer the numbers increase from the bulb.

### thermometerUnoriented

Along each line the numbers increase from one end to the other (from which end isn't said).

### upAndDown

Along each line the numbers go up and down by turns.

### skyscraperArrow

The number in each circle is how many skyscrapers are seen along its arrow, from the circle.

### sumArrow

The number in each circle is the sum of the numbers on its arrow.

### meanArrow

The number in each circle is the mean of the numbers on its arrow.

### countTheEvenOnes

The number in the circle at the start of each line is how many even numbers are on the rest of the line.

### countTheOddOnes

The number in the circle at the start of each line is how many odd numbers are on the rest of the line.

### countDifferentOnes

The number in the circle at the start of each line is how many different numbers are on the rest of the line.

### japaneseArrowDiagonal

A small arrow in a cell, pointing diagonally: the cell's number is how many different numbers are in that direction,
up to the edge. Every true arrow is shown.

### japaneseArrowAllDirs

Like diagonal japanese arrows, with arrows in all eight directions.

### detection

A mark in a cell pointing diagonally: the cell's number appears again in that direction; no mark: it doesn't (all
shown).

### pointToSmallest

A mark in a cell pointing in a direction: counting that many cells (the cell's number) in that direction reaches the
smallest number; no mark: it doesn't (all shown).

### pointToBiggest

Like point to smallest, for the biggest number.

## Regions

### countNeighbors

A circle in a cell: its number is how many different numbers its eight neighbours hold. A cross: how many different
numbers its four diagonal neighbours hold. Every true one is shown.

### mines

The biggest numbers are mines (the biggest third). A mark in a cell: its number is how many mines its neighbours
(also diagonal) hold; no mark: it isn't (all shown). (Rule: [mines](rules/region.md#mines).)

### fortress

Every grey cell is bigger than its neighbours that aren't grey.

### differencePyramid

In each pyramid, every number is the difference of the two numbers right below it (toward the pyramid's base).

### sumOrDifferencePyramid

In each pyramid, every number is the sum or the difference of the two numbers below it.

### sumThenDifferencePyramid

In each pyramid, every number is the sum of the two numbers below it if that isn't bigger than the biggest number,
otherwise their difference.

### offset

A grey cell and the cell to its right: the grey cell's number is in the row below, at the position the right-hand
cell's number gives. (Rule: [offset](rules/region.md#offset).)

### extraRegion

The extra marked regions are regions too: no number repeats in them.

### clone

Shapes come in pairs of the same shape (and size); cells at the same place in both shapes hold the same number.

### killer

The number in a cage is the sum of its numbers; no number repeats in a cage.

### killerRepeat

The number in a cage is the sum of its numbers; numbers may repeat in a cage.

### renban

The numbers in each renban region don't repeat and, sorted, are consecutive.

## Outside clues

### skyscraper

A number outside the grid is how many skyscrapers are seen from there, looking into the grid (a skyscraper is seen
when it is taller than all the ones before it).

### skyscraperVisible

A number outside the grid is the height of one of the skyscrapers seen from there.

### skyscraperFirstHidden

A number outside the grid is the height of the first skyscraper hidden from there (0: none is hidden).

### xSkyscraperVisible

A mark outside the grid: as many skyscrapers are seen from there as the first number says; no mark: not as many.

### outsideSum

A number outside the grid is the sum of the numbers from there up to the first bold line (the cells of the first
box).

### outsideSumOfTwo

A number outside the grid is the sum of the first two numbers from there.

### outsideSumOfThree

A number outside the grid is the sum of the first three numbers from there.

### xSum

A number outside the grid is the sum of the first X numbers from there, where X is the first number.

### evenOddSum

A number outside the grid is the sum of the first numbers from there that have the same parity as the first one.

### evenPlusOddSum

A number outside the grid is the sum of the first run of even numbers plus the sum of the first run of odd numbers.

### firstPairOfSameParitySum

A number outside the grid is the sum of the first two neighbouring numbers of the same parity (0: the parities
alternate).

### sandwich

A number outside the grid is the sum of the numbers between the smallest and the biggest number of its row or
column.

### littleKiller

A number outside the grid with an arrow along a diagonal is the sum of the numbers on that diagonal.

### starProduct

Stars mark some cells; a number outside the grid is the product of the starred numbers in its row or column.

### rossini

A mark outside the grid: the first three numbers from there increase, or decrease, as the mark shows; no mark:
they do neither.

### xPositionValue

A number outside the grid is the number in the X-th cell from there, where X is the first number.

### xLoopLengths

Each number X in a row or column points to the X-th cell of it (from the clue's side); the numbers outside are the
lengths of the loops these pointers make.

### nextToSmallest

The numbers outside the grid are the numbers next to the smallest number of the row or column.

### nextToBiggest

The numbers outside the grid are the numbers next to the biggest number of the row or column.

### outside

The numbers outside the grid are among the first three numbers from there.

### firstSeenEven

A number outside the grid is the first even number seen from there.

### secondSeenEven

A number outside the grid is the second even number seen from there.

### firstSeenOdd

A number outside the grid is the first odd number seen from there.

### secondSeenOdd

A number outside the grid is the second odd number seen from there.

### firstSeenEvenOrFirstOdd

A number outside the grid is the first even or the first odd number seen from there.

### secondSeenEvenOrSecondOdd

A number outside the grid is the second even or the second odd number seen from there.

### firstSeenEvenFirstOdd

Two numbers outside the grid: the first even and the first odd number seen from there.

### firstSeenEvenSecondOdd

Two numbers outside the grid: the first even and the second odd number seen from there.

### secondSeenEvenFirstOdd

Two numbers outside the grid: the second even and the first odd number seen from there.

### secondSeenEvenSecondOdd

Two numbers outside the grid: the second even and the second odd number seen from there.

### secondSeenSameParity

A number outside the grid is the next number after the first one with the same parity as the first one.

### firstSeenOtherParity

A number outside the grid is the first number whose parity differs from the first number's.

### secondSeenOtherParity

A number outside the grid is the second number whose parity differs from the first number's.

### childSudoku

The numbers outside the grid are the sums of the runs the row or column splits into (see
[childSudoku](rules/outside.md#childsudoku)).

### neighbors

The numbers outside the grid stand next to each other in that row or column, in the order read from its far end.

### neighbors2

Like neighbors, always two numbers.

### neighbors3

Like neighbors, always three numbers.

### neighbors4

Like neighbors, always four numbers.

### neighbors5

Like neighbors, always five numbers.
