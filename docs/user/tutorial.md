# Tutorial

This tutorial makes one puzzle step by step and visits most of the editor on the way: a 6×6 sudoku with a killer cage, a
sum arrow, skyscrapers and a little 4×4 sudoku attached to it. Each part is short; stop wherever you have seen enough.

Undo (Ctrl+Z) and Redo (Ctrl+Y), also in the top bar, take back any step. The names of the parts of the page (top bar,
mode bar, solve bar, left and right panel) are explained in [the editor at a glance](README.md#the-editor-at-a-glance).

## 1. The editor

The page has three parts, picked in the mode bar:

- **Board** and **Clues**: editing the open puzzle. Board mode edits the grid and its numbers, Clues mode its clues. Tab
  switches between the two.
- **Generate**: generators that make whole puzzles by themselves.
- **Pages**: puzzles laid out on pages, for a PDF.

Next to Board and Clues is **Editing**, which says what you edit:

- **Editing: Rules**: the puzzle itself: its cells, their numbers and its clues. From the rules, **Build** (in the solve
  bar) first makes a solution, then a task: it removes givens and clues from the solution for as long as the task can
  still be solved.
- **Editing: Task**: what the solver gets: the givens, which clues are shown, and their hints.

## 2. A first sudoku

1. Click **New** in the top bar (if you don't see it, switch to Board or Clues mode first) and pick **6x6 (2x3)**: a
   classic 6×6 sudoku, its rows, columns and 2×3 boxes already in place.
2. With **Editing: Rules**, click **Build** in the solve bar.
3. The result is a preview. **Keep** puts its solution and task into the puzzle, **Build again** tries once more, and
   **Discard** drops it. (Keeping replaces a solution or task the puzzle already has; the editor asks first if you would
   lose a task.) Click **Keep**.
4. Keeping switches to **Editing: Task**. The choice at the end of the solve bar says what the board shows: **the
   task**; **the solution with the task's clues** (the task, solved); or **the solution** (with the clues of the rules
   only, so clues of the task are missing from it).

## 3. Guiding the builder

The rules can say more than the clues: which numbers the solution must have, and which cells must be given.

1. Switch to **Editing: Rules** and **Board** mode. The left panel has the tools.
2. Pick the **Solution** tool and select a cell. Shift + click **1**, **2** and **3** below the tools (or Shift + the
   digit keys): the solution must now have one of these three numbers in that cell.
3. Pick the **Builder** tool, select a few cells and click **Must be given** (or **Must be hidden**): the task will show
   (or never show) their numbers. **Either** lets the builder decide again.
4. Click **Build only solution** in the solve bar, then **Build again** a few times: the cell from step 2 only ever gets
   1, 2 or 3. **Keep** one.
5. With **Editing: Task**, **New task** builds a task for that solution (try it), and **Remove solution** removes it
   again.

These settings guide the builder only. A task you write yourself (part 8) doesn't have to follow them.

## 4. A killer cage

1. Switch to **Editing: Rules** and **Clues** mode. The left panel is now the palette of clue types.
2. Type `killer` into the search box and pick **Killer**.
3. Select a few neighbouring cells on the board and press **Enter**. If the puzzle has a solution, the editor asks
   first: changing the rules removes it. Click **OK**: the cage is placed and selected.
4. Its properties are in the right panel. (If the Help panel covers them, ⇤ at its top moves it to the left.)
   - **Change cells** moves the cage to other cells; **Display** changes how it is drawn (leave it as it is).
   - Open **Advanced**. **Rule (solve)** says `killer.digitsRepeat`: the killer rule alone lets numbers repeat, but
     **Numbers can't repeat in its cells** is ticked, which adds a "different numbers" clue on the same cells.
   - **Part of the rules** is unticked: the solution is built without the cage, and the cage gets its sum from the
     solution afterwards.
   - **Must be in the task** is ticked, as for every clue you place: building never removes the cage from the task.
5. Click **Build** and **Keep**: the builder made a solution, worked out the cage's sum from it, then built the task.

Now make the sum part of the rules:

6. Switch to **Editing: Rules** and select the cage (right-click it on the board, or click it in the clue list).
7. Under **Advanced**, tick **Part of the rules**. It takes the cage's current sum (and asks to remove the built
   solution). A **Hint** field appears above.
8. Type multiple sums into it, such as `9|10|11` (`|` means "one of these"). Every solution built from now on gives the
   cage one of these sums.

A clue that is part of the rules is always in the task. For the other clues, unticking **Must be in the task** lets
building remove them when the task doesn't need them (part 6 does that).

## 5. A sum arrow and a little killer

Some clues keep their hint in a cell: the circle of a sum arrow holds the sum of the numbers on its line.

1. Pick **Sum arrow** in the palette. The **?** that appears next to its name (below the palette) opens its rule,
   including what its hint means; every clue type has one.
2. Select the cells of the arrow's line, starting with the one next to the circle (small blue numbers show the order),
   but not the circle itself. Press **Enter**.
3. Nothing seems to appear, and the clue list shows a warning: the arrow is drawn from its circle, which it doesn't have
   yet. Select the circle's cell and click **Use selected cell** (under **Hint cell**): the arrow appears.

The circle is now the clue's *hint cell*: its number is the sum, and the solution always obeys the arrow, whether it is
part of the rules or not.

A hint cell can also be an ordinary cell of the grid, for a strange little killer:

4. Pick **Killer** and select three cells on a diagonal that doesn't start at the edge of the grid, in order away from
   the edge (r2c4, r3c5, r4c6, say). Press **Enter**.
5. A little killer's numbers may repeat, so under **Advanced**, untick **Numbers can't repeat in its cells**.
6. Change its **Display** to `line.littleKiller` (the second one in the list): a box with a question mark marks where
   its sum goes, in the cell before its line.
7. Click **Use r1c3 (before it)** under **Hint cell**: the sum is now that cell's number.

An ordinary little killer would start at the edge of the grid (r1c3, r2c4, r3c5, r4c6) and keep **Hint cell** at
**none**: its sum is then drawn outside the grid, next to the line's first cell, once there is room there (part 6 shows
how to make room).

## 6. Outside clues and placeholders

1. Pick **Skyscraper**, press **Ctrl+A** to select every cell, choose **columns, from the bottom** below the palette and
   click **Add as group**: a skyscraper clue for every column.
2. Their warnings (the red triangles in the clue list; select a clue to read its warning) say there is no room for the
   hints: they would be drawn outside the grid.
3. Make room: in **Board** mode, pick the **Cells** tool and click **+** at the bottom under **Grid size**. A row
   without cells is added below the grid, and the warnings go.
4. A box with a question mark now stands below every column: a *placeholder* for a hint that isn't known yet. It becomes
   a number once a task is built. (**Hint placeholders** under the board hides them.)
5. **Build** and **Keep**: every skyscraper clue is in the task, since placed clues are forced.
6. Back in **Editing: Rules** and **Clues** mode, select a few of the skyscraper clues and untick **Must be in the
   task** for each. Build again, a few times: the builder now keeps only those it needs.

## 7. Two sudokus in one grid

Next, a 4×4 sudoku with the numbers 2 to 5, sharing two cells with the 6×6.

1. In **Board** mode with the **Cells** tool, use **Grid size** to add three rows at the top and two columns on the
   right.
2. Select the 4×4 square in the top right corner (its bottom row's two left cells are the top right corner of the 6×6)
   and press **Enter**: its places become cells. A new cell holds no number yet (☒).
3. Pick the **Numbers** tool, select the 16 cells of the square, press **Delete** (no numbers), then Shift + click
   **2**, **3**, **4** and **5**. (With the keys, type them slowly: the Numbers tool goes up to 31, so 2 and 3 typed
   quickly make 23.)
4. **Build**: the task gives almost every number of the 4×4, since nothing but the shared cells ties them yet.
   **Discard** it.
5. In **Clues** mode, select the 16 cells and switch the palette's list from **Clue types** to **Sets of clues**. Pick
   **Sudoku: rows, columns and boxes**, choose **2x2 boxes** and press **Enter**: rows, columns and boxes, with their
   borders drawn. (The status bar notes that the cells hold 2–5 rather than 1–4; that is what we want.)
6. Switch back to **Clue types**, pick **Kropki**, select the 16 cells, choose **orthogonal neighbors** and **Add as
   group**: a kropki clue between every two neighbouring cells. They are all forced, so the task will show every dot,
   and a missing dot says "neither".
7. **Build** and **Keep**.

## 8. Your own task

The builder's task can be changed, or replaced by your own, which the editor checks for you.

1. With **Editing: Task**, click **Remove solution** in the solve bar: the task stays, as a *hand-made* task you can
   change freely.
2. In **Board** mode, pick the **Givens** tool, press **Ctrl+A** and **Delete**: no givens left.
3. Click **Check**: it counts the solutions, up to the number set in **if several, show**. Its choice shows the cells
   where they differ, or one solution at a time (in purple), or hides them.
4. Click **Candidates**: the numbers each cell can still hold, with the strategies of the levels chosen next to it.
   Strategies that don't guess may leave numbers that no solution has, but a number they rule out is truly impossible.
   **bruteforce** gives exactly the numbers of the solutions (it can be slow). Tick **auto** to update them after every
   change.
5. Type givens into a few cells. Shift + digit gives a cell several numbers: one of them is right, like a pencil mark.
6. In **Clues** mode, the clue list has a box before every clue: tick or untick the clues that aren't forced (some
   skyscrapers) to put them into the task or take them out. A selected clue's **Hint** can be typed too; `2|3` means the
   skyscraper sees 2 or 3 buildings.
7. When **Check** finds one solution, **Solve task** keeps it with the task (for the solution pages and pictures).

## 9. Changing the rules under your own task

A built task belongs to its solution: changing the rules removes both. A task without a solution is yours, and it stays
when the rules change.

1. If you kept a solution with **Solve task**, click **Remove solution** again.
2. Switch to **Editing: Rules** and change the puzzle: place another killer cage, say. The editor doesn't ask this time,
   and the givens stay.
3. Back in **Editing: Task**, the new cage is in the task, with a placeholder for its sum: type the sum in its
   properties (Clues mode), and **Check** again.

## 10. Saving and pictures

1. Click **Save** in the top bar to download the puzzle as a file. Do save it: step 3 replaces the open puzzle with a
   new one.
2. Reload the page (Ctrl+R): the puzzle is still there, since the browser keeps the open puzzle.
3. Click **New** and pick any template, then **Open** and choose the file you saved: your puzzle is back.
4. **Export image** saves its task, its solution, or the solution with the task's clues as a PNG or SVG picture. Tick
   **transparent but the cells** for a picture whose only white is the cells (handy on a colored page), and look at the
   preview before you save.

## 11. Generating

A generator makes a whole puzzle (rules, solution and task) from a few arguments.

1. Switch to **Generate** mode and pick **Sudoku with variants**. Set its size (and **binarySize**, the numbers of the
   cells); untick **default** next to an argument to give it your own value.
2. Add a variant or two. The **?** next to a variant tells what it puts into the puzzle.
3. **Run** it. The results appear in the right panel: click one to see it, **Open in the editor** to change it, or **Add
   to pages**.
4. Now try other generators. Pick **Four connected 6x6** and set **Tries** to more than 1 before you **Run**: this
   generator sometimes gives up, and each run then tries again. A run that made no puzzle anyway is in the results too:
   select it and **Retry**. (**Threads**, at the bottom of the left panel, makes several puzzles at once, and **Queue**
   there shows what is being generated.)
5. Try some unusual ones: **Duodoku**, **Halved squares**, **Mokunarabe** and **Japanese arrows**. **Example arguments**
   fills in arguments that work, and the **?** next to the generator says what they mean.

## 12. Printing

1. Switch to **Pages** mode. The left panel lists what can go on the pages: add puzzle files, images, or **Add the open
   puzzle** (results from Generate mode are already there if you clicked **Add to pages**).
2. Drag them onto a page: onto an empty page (or between two rows) for a new row, next to something placed to share its
   row.
3. Click a placed puzzle to change its title or what it shows; **Add solution pages** adds the solutions.
4. **Download PDF** saves the pages.

Next:

- [Board mode](board.md), [Clues mode](clues.md) and [Checking and building](checking-and-building.md) in detail
- [Controls](controls.md): every key and mouse action
- [The rules of the clues](rules/README.md), [Generate mode](generate.md) and [Pages mode](pages.md)
