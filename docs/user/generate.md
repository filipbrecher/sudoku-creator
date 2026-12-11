# Generate mode

Generate mode runs the generators: each makes whole puzzles of one kind, from a few arguments.

1. Pick a generator. The **?** next to it opens this page at that generator, with the list of its arguments.
2. Fill in its arguments. The form comes from the generator's description:
   - **default** (checked): the argument is left out, and the generator uses its default value.
   - **none** (checked): the argument is given as `null` (empty); what that means is up to the generator. For a whole
     argument the checkbox is called **the generator chooses**, which is what `null` means there.
   - **Example arguments** fills in the arguments of the generator's example (every generator has one).
   - **From the open puzzle** fills in the generator and arguments the open puzzle was made with (if it was made by a
     generator).
3. **Run** it, once or several times (**Times**). The results show up on the right. A run in progress shows in the
   status bar, with **Cancel**.

Click a result (in the right panel) to look at it on the board; the choice above the buttons shows its task, its
solution, or the solution with the task's clues. Then:

- **Open in the editor**: opens it in Board mode instead of the open puzzle (asking first if that isn't saved). It keeps
  its recipe, which Save writes into the file.
- **Save**: downloads it as a puzzle file.
- **Export image**: saves its task, its solution, or its solution with the task's clues as a picture (see
  [Files](files.md#pictures)).
- **Add to pages**: puts it into the list of [Pages mode](pages.md).
- **Use its arguments**: puts its generator and arguments into the form.
- **Drop**: removes it from the results.

A run that made no puzzle (the generator gave up) is in the results too: select it and **Retry** runs its recipe once
more, or **Drop** it. Results are kept until the page is left or reloaded.

## Sudoku with variants

`basic` is the generator for most puzzles: a sudoku of one size with any variants. Its arguments:

| argument               | what it is                                                                              |
|------------------------|-----------------------------------------------------------------------------------------|
| `size`                 | rows and columns                                                                        |
| `binarySize`           | the numbers: n means 1 to n, or a list of numbers (usual: 1 to `size`)                  |
| `variants`             | a variant, or a list of them (killer, thermometer, kropki, …; the **?** next to one opens it in [Variants](variants.md)) |
| `regionType`           | the regions besides the rows and columns: none, region (boxes), irregular or scattered  |
| `subHeight`, `subWidth`| the size of the boxes                                                                   |
| `noGivens`             | the task has no given numbers, only clues (where the variants can do without)           |
| `outsideCluesAreForced`| outside clues must all be in the task (usual: yes)                                      |
| `diagonalOutsideClues` | outside clues also look along the diagonals (usual: no)                                 |
| `solutionTries`        | how often it tries to make a solution (usual: 200)                                      |
| `givens`               | how many given numbers the task may have: at most n, or at least and at most            |
| `levels`, `require`    | the levels the task must be solvable with, and the ones it must need (see [Levels](checking-and-building.md#levels)) |

## The generators

Every generator, by its label and name, with its arguments; an argument with `?` may be left out. (The list comes from
the editor, so it only shows in its Help panel.)
