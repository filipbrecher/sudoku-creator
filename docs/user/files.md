# Files

## Puzzle files

A puzzle file (`.json`) holds a puzzle's definition (its grid, its clues and its build settings) and, if it has them,
its solution, its task and the recipe it was generated with. **Open** and **Save** in Board and Clues mode read and
download them. The browser also keeps the open puzzle, saved or not, and opens it again the next time.

## Pictures

**Export image** (in the top bar in Board and Clues mode, and for the selected result in Generate mode) saves a puzzle
as a picture:

- **Show**: the task, the solution, or the solution with the task's clues. Only what the puzzle has can be picked; the
  dialog starts with what the board shows.
- **Format**: PNG (a picture of pixels, for documents, websites and messages) or SVG (lines and letters, which stay
  sharp at any size; it names its fonts, so they depend on the program that shows it).
- **Cell size**: the size of a cell in the drawing, in px. Grid lines and cages keep their width, so they look thicker
  in smaller cells, as on the board.
- **Margin**: the room around the grid, in px.
- **Resolution** (PNG): 2× makes a picture with twice the pixels each way and the same look: sharper when printed or on
  a fine screen.
- **transparent but the cells**: only the cells get a white background; the margin and the places without cells (outside
  the grid, or holes in it) are transparent. What is drawn there, such as the hints of outside clues, stays.

The preview next to the settings shows the very file that **Export** saves, made again shortly after a setting changes
(zoom and move it as in [Controls](controls.md#files-and-pictures)). **Fit** shows all of it, **100%** puts one pixel of
the picture on one pixel of the screen, and past 100% the PNG's pixels show as squares, so you can see how thick the
lines really come out. Under it are the picture's size in pixels and the file's size.

The file is named after the puzzle and what it shows (`killer-solution.png`). A PNG uses the same font as the PDF.

## Collections

A collection (also a `.json` file) is a list of puzzles. Each entry is a puzzle file (by its path), a puzzle written
into the collection, or a recipe (a generator and its arguments, to make a new puzzle every time). Pages mode adds a
collection's puzzles to its list (it runs the recipes and builds the puzzles that have no task), and saves its list as a
collection. A collection looks like this:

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

The editor's address can put a collection onto its pages (Pages mode), ready to be saved as a PDF. Add these to the
address, the first one after `?` and the others after `&`, like
`…/sudoku-creator/?collection=data/collections/examples/killer.json&place=2x3&solutions`:

| address                                             | what it does                                                     |
|-----------------------------------------------------|------------------------------------------------------------------|
| `collection=data/collections/examples/killer.json`  | adds the collection's puzzles to the list                        |
| `place=2x3`                                         | also puts them onto pages: 2 in a row, 3 rows on a page          |
| `solutions`                                         | then adds the solution pages (see [Pages mode](pages.md))        |
