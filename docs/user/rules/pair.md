# Two-cell clues

Clues on two cells, usually neighbours (the drawings ending in `.inOneCellGap` are for two cells with one cell
between them). The cells are in the order they were selected in: a few rules speak of the first and the second
number. Every clue type has a heading by its name; the Help panel shows its label, its cells, its hint and how it
can be drawn under it.

Where a hint means "nothing" (no dot, none), the clue draws nothing. A solver can only read a missing drawing as
that hint when the puzzle says that every such clue is shown (often said as "all dots are given").

[All the rules](README.md)

## anti

The two numbers are different. No hint and no drawing: it is placed as a group to make anti-knight, anti-king and
the like (no two cells a knight's or a king's move apart hold the same number).

## antikropki

Kropki with every dot wrong. A white dot: the two numbers are **not** consecutive. A black dot: neither number is
double the other. No dot (hint 0): the numbers are consecutive or one is double the other.

## consecutive

A dot (hint 1): the two numbers are consecutive (they differ by 1). No dot (hint 0): they aren't.

## difference

The hint is the difference of the two numbers (the bigger minus the smaller). It is 0 only where numbers may repeat.

## disparity

One number is even and the other odd. No hint.

## doubleKropki

A white dot: the two numbers differ by 2. A black dot: one number is four times the other. No dot (hint 0):
neither.

## fadedKropki

A dot (hint 1): the two numbers are consecutive, or one is double the other (the dot doesn't say which). No dot
(hint 0): neither.

## greaterThanConsecutive

The hint says how the first number compares with the second: smaller by exactly 1 (hint −1), bigger by exactly 1
(hint 1), or not consecutive (hint 0).

## greaterThanOrEqual

The hint says how the first number compares with the second: smaller (hint −1), equal (hint 0) or bigger (hint 1).
Equal is only possible where numbers may repeat.

## kropki

A white dot: the two numbers are consecutive (they differ by 1). A black dot: one number is double the other. No dot
(hint 0): neither. Where both are true (1 and 2), either dot can be given.

## kropkiSquared

Kropki with a third symbol. A white dot: consecutive. A black dot: one number is double the other. A square
(hint 4): one number is the square of the other (2 and 4, 3 and 9). No symbol (hint 0): none of these. Where several
are true (2 and 4 are double and square), any of them can be given.

## makodoku

Compares the sum and the product of the two numbers with the biggest number the two cells can hold (9 in a 9×9
sudoku). Hint 2: the product isn't bigger than it. Hint 1: the sum isn't, but the product is. Hint 0: both are
bigger.

## nonconsecutive

The two numbers aren't consecutive (they don't differ by 1). No hint: it is placed as a group, for example on every
two neighbouring cells.

## product

The hint is the product of the two numbers.

## quotient

The hint is the smaller number divided by the bigger one, as a fraction in lowest terms: 2 and 6 give 1/3, 4 and 6
give 2/3. It is written as two numbers, numerator and denominator.

## romanIntersection

Write both numbers in Roman numerals (4 is IV, 9 is IX, 12 is XII). The hint is the value of the letters they have
in common, each letter counted as often as it is in both (I is 1, V is 5, X is 10): 4 (IV) and 6 (VI) share I and V,
so the hint is 6; 7 (VII) and 12 (XII) share II, so it is 2. Hint 0: they share no letter.

## romanSum.XV

An X: the two numbers add up to 10. A V: they add up to 5. Nothing (hint 0): their sum is neither.

## romanSum.XVIXV

An X: the two numbers add up to 10. VI: they add up to 6. XV: they add up to 15. Nothing (hint 0): their sum is
none of these.

## squarePrime.square

Write the first number and then the second as one number (1 and 6 make 16; 2 and 25 make 225). A square (hint 1):
that number is a square. Nothing (hint 0): it isn't.

## squarePrime.prime

Write the first number and then the second as one number (1 and 3 make 13). Prime (hint 2): that number is a prime.
Nothing (hint 0): it isn't.

## squarePrime.squarePrime

Write the first number and then the second as one number. Hint 1: it is a square. Hint 2: it is a prime. Hint 0:
neither.

## sum

The hint is the sum of the two numbers.

## sumOrDifference

The hint is either the sum or the difference of the two numbers; it doesn't say which.

## sumThenDifference

The hint is the sum of the two numbers if the sum isn't bigger than the biggest number the two cells can hold (9 in
a 9×9 sudoku); otherwise it is their difference.

## twoThreeKropki

A white dot: the two numbers differ by 2. A black dot: one number is three times the other. No dot (hint 0):
neither. Where both are true (1 and 3), either dot can be given.
