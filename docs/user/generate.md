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
3. Set how often, then **Run** it:
   - **Times**: how many puzzles to make (each is one *run*);
   - **Tries**: how many times a run tries before it gives up (some generators give up now and then; a run that made a
     puzzle stops trying).

   The results show up in the right panel as the runs finish.

## The queue

**Run** puts the generator into a queue, as one row: its arguments, to run that many times. The rows are worked off in
order, as threads become free, so a second **Run** while the first is still going waits behind it (and can use another
generator). Generating doesn't stop the editor: the open puzzle can be edited, built and checked meanwhile.

The bottom of the left panel has **Threads**: how many runs at most go on at once, each on a worker of its own (up to
the number of the computer's processor cores; a change applies as soon as a thread is free, or another can start). Below
it, it says how many puzzles are being generated and how many are waiting, and has:

- **Stop all**: stops the runs going on and empties the queue (a stopped run makes nothing);
- **Clear queue**: empties the queue, and lets the runs going on finish;
- **Queue**: shows each run going on (which try of how many, and for how long), with **Stop**, and each row of the queue
  (how many of its runs are still waiting), with **Remove** for all of them.

## The results

Click a result (in the right panel) to look at it on the board. The selected result stays at the top of the panel: the
choice there shows its task, its solution, or the solution with the task's clues. Then:

- **Open in the editor**: opens it in Board mode instead of the open puzzle (asking first if that isn't saved). It keeps
  its recipe, which Save writes into the file.
- **Save**: downloads it as a puzzle file.
- **Export image**: saves its task, its solution, or its solution with the task's clues as a picture (see
  [Files](files.md#pictures)).
- **Add to pages**: puts it into the list of [Pages mode](pages.md).
- **Use its arguments**: puts its generator and arguments into the form.
- **Drop**: removes it from the results.

A run that made no puzzle (the generator gave up every try) is in the results too: select it and **Retry** queues its
recipe once more (with the form's **Tries**), or **Drop** it. Results are kept until the page is left or reloaded.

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
