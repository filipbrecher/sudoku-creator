# Files

## Puzzle files

A puzzle file (`.json`) holds a puzzle's definition (its grid, its clues and its build settings) and, if it has
them, its solution, its task and the recipe it was generated with. **Open** and **Save** in Board and Clues mode
read and download them. The open puzzle is also kept in the browser until it is saved, and comes back when the page
is opened again.

## Pictures

**Export image** (at the top in Board and Clues mode, and for the selected result in Generate mode) saves a puzzle
as a picture:

- **Show**: the task, the solution, or the solution with the task's clues (what the puzzle has; the board's choice
  comes first).
- **Format**: PNG (a picture of pixels, for documents, websites and messages) or SVG (lines and letters, which stay
  sharp at any size; it names its fonts, so they depend on the program that shows it).
- **Cell size**: the size of a cell in the drawing, in px. Grid lines and cages keep their width, so they look
  thicker in smaller cells, as on the board.
- **Margin**: the room around the grid, in px.
- **Resolution** (PNG): 2× makes a picture with twice the pixels each way and the same look: sharper when printed
  or on a fine screen.
- **transparent around the grid**: no white background around the cells.

The file is named after the puzzle and what it shows (`killer-solution.png`). A PNG uses the same font as the PDF.

## Collections

A collection is a list of puzzles: puzzle files, puzzles written into it, or recipes (a generator and its
arguments). Pages mode adds a collection's puzzles to its list (generating the recipes and building the puzzles
without a task) and saves its list as one. A collection looks like this:

```json
{
  "format": "sudoku-creator/collection",
  "version": 1,
  "name": "my puzzles",
  "puzzles": [
    {"file": "data/puzzles/figural/beer10x10.json"},
    {"recipe": {"generator": "basic", "args": [{"size": 6, "variants": "killer", "regionType": "region", "subHeight": 2, "subWidth": 3, "noGivens": true}]}}
  ]
}
```

A `file` is a path on the site (the puzzles that come with it are in `data/puzzles/`); `{"puzzle": {...}}` has the
puzzle file itself in it. The collections that come with the editor are in `data/collections/`;
`data/collections/examples/` has an example of every generator.

## Opening puzzles from the address

The editor's address can put a collection onto its pages (Pages mode), ready to be saved as a PDF:

| address                                             | what it does                                                     |
|-----------------------------------------------------|------------------------------------------------------------------|
| `?collection=data/collections/examples/killer.json` | adds the collection's puzzles to the list                        |
| `&place=2x3`                                        | also puts them onto pages: 2 in a row, 3 rows on a page          |
| `&solutions`                                        | then adds pages with their solutions after them                  |
