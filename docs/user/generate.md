# Generate mode

Generate mode runs the generators: each makes whole puzzles of one kind, from a few arguments.

1. Pick a generator. The **?** next to it shows its arguments here.
2. Fill in its arguments. The form comes from the generator's description: an argument that may be left out has a
   **default** checkbox, one that may be empty a **none** checkbox (**the generator chooses**, for a whole
   argument). **Example arguments** takes the arguments of
   its example (every generator has one), **From the open puzzle** those of the recipe the open puzzle was generated
   with.
3. **Run** it, once or several times (**Times**). The results show up on the right, and a long run in the bottom
   bar, where it can be cancelled.

Click a result to look at it on the board, with its task, its solution, or the solution with the task's clues.
Then:

- **Open in the editor**: opens it in Board mode, with its recipe (Save keeps it in the file).
- **Save**: downloads it as a puzzle file.
- **Export image**: saves its task, its solution, or its solution with the task's clues as a picture (see
  [Files](files.md#pictures)).
- **Add to pages**: puts it into the list of [Pages mode](pages.md).
- **Use its arguments**: puts its generator and arguments into the form.
- **Drop**: removes it from the results.

A run that made no puzzle is reported in the results: **Retry** runs its recipe once more. Results are kept until
the page is left.

## Sudoku with variants

`basic` is the generator for most puzzles: a sudoku of one size with any variants. Its arguments:

| argument               | what it is                                                                              |
|------------------------|-----------------------------------------------------------------------------------------|
| `size`                 | rows and columns                                                                        |
| `binarySize`           | the numbers: n means 1 to n, or a list of them (usual: 1 to `size`)                     |
| `variants`             | a variant, or a list of them (killer, thermometer, kropki, …)                           |
| `regionType`           | the regions besides the rows and columns: none, region (boxes), irregular or scattered  |
| `subHeight`, `subWidth`| the size of the boxes                                                                   |
| `noGivens`             | the task has no given numbers, only clues (where the variants can do without)           |
| `outsideCluesAreForced`| outside clues must all be in the task (usual: yes)                                      |
| `diagonalOutsideClues` | outside clues also look along the diagonals (usual: no)                                 |
| `solutionTries`        | how often it tries to make a solution (usual: 200)                                      |
| `givens`               | how many givens: at most n, or at least and at most                                     |
| `levels`, `require`    | the levels the task must be solvable with, and the ones it must need (see [Levels](checking-and-building.md#levels)) |

## The generators

Every generator, by its label and name, with its arguments (`?`: may be left out).
