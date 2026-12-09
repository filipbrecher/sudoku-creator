# Pages mode

Pages mode lays puzzles and images out on A4 pages and saves them as a PDF.

## The list

The list on the left holds what can go onto the pages:

- **Add puzzles, collections or images**: puzzle files, collections and images (PNG, JPEG, …). A collection's
  recipes are generated, and its puzzles without a task are built. Files can also be dropped onto the list, and an
  image pasted (Ctrl+V).
- **Add the open puzzle**: the puzzle open in Board and Clues mode.
- **Add to pages** in [Generate mode](generate.md) adds a result.

**Only unused** hides what is already on a page; **Empty the list** removes everything from it.

## Laying out

- Drag a puzzle or an image from the list onto a page: onto an empty page or between two rows, it starts a new row;
  next to something placed, it joins that row. What is placed can be dragged too, also to another page.
- The things in a row all get the same height, as big as possible while the row still fits the page width.
- Drag the bottom edge of a row up to make the row lower (its things get smaller and move apart). A double click on
  the edge gives the row its full height back.
- If the rows don't fit on the page one below the other, they all shrink by the same factor until they do.
- Delete, or the red ×, takes the selected one off its page (it stays in the list).

**Add page** adds an empty page; **Clear pages** takes everything off the pages. **Add solution pages** adds, after
the last page, a copy of every page that has puzzles on it, with each puzzle showing its solution. The margins and
the gaps between things are set in mm.

## The selected puzzle

Click a puzzle or an image on a page to select it (a double click also puts the cursor into its title). Its
**title**, what it **shows** (its task, its solution, or the solution with the task's clues) and its row's
**height** can be changed; **Auto** gives the row its full height back.

## Titles

Every puzzle can have a title: centred above it, or to its left, level with its top; the size is in pt. **Number
all** gives every puzzle a number as its title instead, from a pattern where # is the number ("#." gives 1., 2., …).
A **page title** can be shown at the top of every page; there # is the page number and the page count ("Page #"
gives "Page 1/2").

## The PDF

**Download PDF** saves the pages. The puzzles are drawn as lines and letters (not pixels), so they stay sharp when
printed, with the fonts the editor comes with (only the letters used go into the file). **Save collection** saves
the puzzles of the list as a collection, with each puzzle written into it (see [Files](files.md)).

Pages mode keeps nothing when the page is left or reloaded: save the PDF or the collection first.
