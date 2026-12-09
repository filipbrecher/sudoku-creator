# The rules of the clues

What each clue type means, by the shape of cells it takes. In the editor, the **?** next to the picked clue type
(Clues mode) opens its rule.

- [One-cell clues](cell.md): even, odd, estimates
- [Two-cell clues](pair.md): kropki, XV, sums, differences, greater than, anti-knight and the like
- [2×2 clues](quad.md): quadruples, clockfaces, quad sums
- [Line clues](line.md): thermometers, arrows, palindromes, sequences
- [Outside clues](outside.md): skyscrapers, sandwiches, outside sums, first seen
- [Region clues](region.md): killer cages, renban, clones, the normal "different numbers" regions

Most clues have a hint (a number, a choice or a few numbers) and a drawing that shows it; some have neither, like
anti-knight. The rule says what the hint means for the numbers in the clue's cells. "Hint 0", "hint 1" and so on
are the values as the hint's format numbers them; the Help panel lists them under each heading.

Numbers may repeat in a clue's cells unless something forbids it. Where the other clues say that every two of its
cells must hold different numbers (they are in the same row, for example), building and checking use a stronger
version of its rule that knows it (see [Clues mode](../clues.md#repeated-numbers)).
