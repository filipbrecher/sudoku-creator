# 2×2 clues

Clues on a 2×2 square of cells, selected in the order top left, top right, bottom right, bottom left (the drawings
expect it, and some rules use it). Every clue type has a heading by its name; the Help panel shows its label, its
cells, its hint and how it can be drawn under it.

[All the rules](README.md)

## clockface

A white dot: going around the square clockwise from its smallest number, the numbers increase. A black dot: they
increase going around anticlockwise. No dot (hint 0): neither (also when two of them are equal).

## fullOrHalf

Hint 0: the four numbers are all odd or all even. Hint 1: exactly one of them is odd, or exactly one is even. Hint 2:
two are odd and two are even.

## groupSum

The hint is the sum of the four numbers.

## productInASquare

Read the two bottom numbers as one number, left then right (2 and 4 make 24). A dot (hint 1): it is the product of
the two top numbers (4 and 6, since 4 × 6 = 24). No dot (hint 0): it isn't.

## quadSum

A dot (hint 1): one of the four numbers is the sum of the other three (1, 2, 3 and 6). No dot (hint 0): none is.

## quadro

There is at least one odd and at least one even number among the four. No hint: it is placed as a group, on every
2×2 square.

## quadruple

The hint is the four numbers of the square (written where the four cells meet).
