# Outside clues

Clues outside the grid that look along a row, a column or a diagonal: the clue's line starts at the edge, next to
the clue, and goes into the grid, in order. "The first number" is the one at the edge. Where a rule speaks of the
smallest or the biggest number, it means the smallest or biggest number the line's cells can hold (1 and 9 in a 9×9
sudoku). If a line has no number that a clue asks for (no even number, say), building leaves the clue out of the
task. Every clue type has a heading by its name; the Help panel shows its label, its cells, its hint and how it can
be drawn under it.

[All the rules](README.md)

## childSudoku

Cut the line into runs, starting at its far end: a run takes the next numbers as long as their sum stays at most the
biggest number. The hint lists the sums of the runs, from the far end to the clue. In a 6×6 row 5 1 4 3 6 2 with the
clue on the right, the runs from the left are 5 1 | 4 | 3 | 6 | 2, so the hint is 6 4 3 6 2.

## evenOddSum

The hint is the sum of the numbers from the edge up to the first one whose parity differs from the first number's
(the first numbers that are all even, or all odd).

## evenPlusOddSum

Take the first run of even numbers on the line (neighbours, from the first even one on) and the first run of odd
numbers; the hint is the sum of both runs. A parity that isn't on the line adds 0.

## firstPairOfSameParitySum

The hint is the sum of the first two neighbouring numbers on the line that are both even or both odd. Hint 0: the
numbers alternate between even and odd along the whole line.

## firstSeen.firstSeenEven

The hint is the first even number seen from the edge.

## firstSeen.secondSeenEven

The hint is the second even number seen from the edge.

## firstSeen.firstSeenOdd

The hint is the first odd number seen from the edge.

## firstSeen.secondSeenOdd

The hint is the second odd number seen from the edge.

## firstSeen.firstSeenEvenOrFirstOdd

The hint is either the first even or the first odd number seen from the edge; it doesn't say which.

## firstSeen.secondSeenEvenOrSecondOdd

The hint is either the second even or the second odd number seen from the edge; it doesn't say which.

## firstSeen.firstSeenEvenFirstOdd

The hint is two numbers: the first even number and the first odd number seen from the edge.

## firstSeen.firstSeenEvenSecondOdd

The hint is two numbers: the first even number and the second odd number seen from the edge.

## firstSeen.secondSeenEvenFirstOdd

The hint is two numbers: the second even number and the first odd number seen from the edge.

## firstSeen.secondSeenEvenSecondOdd

The hint is two numbers: the second even number and the second odd number seen from the edge.

## firstSeen.secondSeenSameParity

The hint is the next number after the first one that has the same parity as the first one.

## firstSeen.firstSeenOtherParity

The hint is the first number whose parity differs from the first number's.

## firstSeen.secondSeenOtherParity

The hint is the second number whose parity differs from the first number's.

## neighbors.neighbors

The hint is a few numbers (at least two, fewer than the whole line) that stand next to each other somewhere on the
line, in the order they have read from the far end towards the clue.

## neighbors.neighbors2

Like neighbors, with exactly two numbers.

## neighbors.neighbors3

Like neighbors, with exactly three numbers.

## neighbors.neighbors4

Like neighbors, with exactly four numbers.

## neighbors.neighbors5

Like neighbors, with exactly five numbers.

## nextToSmallestBiggest.nextToSmallest

The hint is the numbers on both sides of the smallest number on the line, in their order from the edge (just one
number when the smallest is at an end of the line).

## nextToSmallestBiggest.nextToBiggest

The hint is the numbers on both sides of the biggest number on the line, in their order from the edge (just one
number when the biggest is at an end of the line).

## outside

The hint is one to three different numbers that are among the first three cells from the edge. It doesn't say in
which of them, and it needn't name all of them.

## outsideSum

The hint is the sum of the numbers on its line (for example along a diagonal, as in little killer).

## rossini

About the first three cells from the edge (drawn as a triangle). Hint −1: their numbers
increase from the edge. Hint 1: they decrease from the edge. Nothing (hint 0): neither.

## sandwich

The hint is the sum of the numbers between the smallest and the biggest number on the line (0 if they are
neighbours). Each line has both of them.

## skyscraper

The numbers are skyscrapers of those heights, seen from the edge: a skyscraper is seen when it is taller than all the
ones before it. The hint is how many are seen.

## skyscraperFirstHidden

Skyscrapers seen from the edge (see skyscraper): the hint is the height of the first one that is hidden, behind a
taller one. Hint 0: none is hidden.

## skyscraperVisible

Skyscrapers seen from the edge (see skyscraper): the hint is the height of one of the skyscrapers that are seen.

## xLoopLengths

The line holds the numbers 1 to its length. Each number X points to the X-th cell from the edge; following the
pointers from any cell comes back to it in a loop. The hint is the lengths of all the loops, in the order of their
first cell from the edge.

## xPositionValue

The first number, X, points along the line: the hint is the number in the X-th cell from the edge (the first cell
is the 1st).

## xSkyscraperVisible

The first number is X. Hint 1: exactly X skyscrapers are seen from the edge (see skyscraper). Hint 0: not X.

## xSum

The first number is X: the hint is the sum of the first X numbers from the edge (the first one included).
