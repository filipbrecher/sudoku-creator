# One-cell clues

Clues on one cell. Every clue type has a heading by its name; the Help panel shows its label, its cells, its hint and
how it can be drawn under it.

[All the rules](README.md)

## estimate.lowerEstimate

The small number in the corner is a lower estimate: the cell's number is at least that big (equal or bigger).
Building picks it at random from the numbers that fit.

## estimate.upperEstimate

The small number in the corner is an upper estimate: the cell's number is at most that big (equal or smaller).
Building picks it at random from the numbers that fit.

## estimateVariation.lowerEstimateVariation

A lower estimate (the cell's number is at least the hint) for the lower estimate puzzles of the generator: its clue
has three cells (a hidden switch that says whether the estimate is used, a hidden copy of the solution, and the cell
it is about), and the generator places it. Not meant to be placed by hand.

## estimateVariation.upperEstimateVariation

An upper estimate (the cell's number is at most the hint) for the upper estimate puzzles of the generator, made like
the lower one. Not meant to be placed by hand.

## parity.evenOdd

The cell's number is odd (hint 1) or even (hint 2), as its drawing shows.

## parity.even

The cell's number is even. Where the solution's number is odd, building leaves the clue out of the task.

## parity.odd

The cell's number is odd. Where the solution's number is even, building leaves the clue out of the task.
