# Line clues

Clues on a line of cells, in order: the first selected cell is where the line starts (the bulb of a thermometer,
the circle of an arrow). Every clue type has a heading by its name; the Help panel shows its label, its cells, its
hint and how it can be drawn under it.

[All the rules](README.md)

## arithmeticSequence

The numbers along the line make an arithmetic sequence: every two neighbours on the line differ by the same amount
(2, 4, 6, 8 or 7, 4, 1).

## countDifferentOnes

The hint is how many different numbers are on the line.

## countTheParityOnes.countTheEvenOnes

The hint is how many numbers on the line are even.

## countTheParityOnes.countTheOddOnes

The hint is how many numbers on the line are odd.

## detection

Hint 1: the first number of the line is somewhere else on the line too. Hint 0: it is nowhere else on it.

## geometricSequence

The numbers along the line make a geometric sequence: each number is the one before it times the same factor (1, 2,
4, 8 or 9, 6, 4).

## japaneseArrow

Hint 1: the first number of the line is how many different numbers are in the rest of the line. Hint 0: it isn't.

## meanArrow

The hint (in the circle) is the mean (average) of the numbers on the arrow, a whole number.

## mokunarabe.sanmoku

No three cells in a row on the line hold the same number.

## mokunarabe.yonmoku

No four cells in a row on the line hold the same number.

## mokunarabe.gomoku

No five cells in a row on the line hold the same number.

## palindrome

The line reads the same from both ends: its first and last number are equal, so are the second and the second to
last, and so on.

## pointToSmallestBiggest.pointToSmallest

The first number of the line, X, points along the line: hint 1 says that the cell X places after the first one holds
the smallest number the line's cells can hold (1 in a classic sudoku); hint 0 says it doesn't.

## pointToSmallestBiggest.pointToBiggest

The first number of the line, X, points along the line: hint 1 says that the cell X places after the first one holds
the biggest number the line's cells can hold (9 in a 9×9 sudoku); hint 0 says it doesn't.

## skyscraperArrow

The numbers along the arrow are skyscrapers of those heights, seen from its start: a skyscraper is seen when it is
taller than all the ones before it. The hint is how many are seen.

## sumArrow

The hint (in the circle) is the sum of the numbers on the arrow.

## thermometer

The numbers increase along the thermometer, from the bulb to the tip (each is bigger than the one before it).

## thermometerUnoriented

The numbers increase along the line from one end to the other, but it doesn't say from which end.

## upAndDown

The numbers along the line go up and down by turns: each number is either bigger than both its neighbours on the
line or smaller than both.
