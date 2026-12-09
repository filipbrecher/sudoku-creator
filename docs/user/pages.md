# Pages mode

Pages mode lays puzzles and images out on A4 pages and saves them as a PDF.

## The list

The list on the left holds what can go onto the pages:

- **Add puzzles, collections or images**: puzzle files, collections (their recipes are generated, and puzzles
  without a task are built) and images. They can also be dropped there, and images pasted (Ctrl+V).
- **Add the open puzzle**: the puzzle open in Board and Clues mode.
- **Add to pages** in [Generate mode](generate.md) adds a result.

**Only unused** hides what is already on a page; **Empty the list** removes everything from it.

## Laying out

- Drag a puzzle or an image from the list onto an empty page or between rows to start a new row, or next to another
  to put it into that row. Placed ones can be dragged too, also to other pages.
- The things in a row are as high as they can be while the row fills the page width.
- Drag the bottom edge of a row to make it lower; the things in it then move apart. A double click on the edge undoes
  it.
- If the rows don't fit on the page, they all get lower by the same factor until they do.
- Delete, or the red ×, removes the selected one from the page.

**Add page** and **Clear pages** add a page and empty them all. **Add solution pages** copies the pages with puzzles
after them, with every puzzle showing its solution. The margins and the gaps between things are set in mm.

## The selected puzzle

Click a puzzle or an image on a page to select it. Its **title**, what it **shows** (its task, its solution, or the
solution with the task's clues) and its row's **height** can be changed (**Auto** gives the row back its height).

## Titles

Every puzzle can have a title, above it and centred or left of it at the top, in a size in pt. **Number all** gives
every puzzle a numbered title instead ("#." makes 1., 2., …). A **page title** can be shown on every page ("Page #"
makes "Page 1/2").

## The PDF

**Download PDF** saves the pages. The puzzles are drawn as vectors at their size on paper, with the fonts the editor
comes with (only the letters it uses go into the file). **Save collection** saves the list's puzzles as a collection,
with the puzzles in it (see [Files](files.md)).

Nothing in Pages mode is kept after the page is left, except what is saved.
