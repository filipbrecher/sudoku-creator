# Files

## Puzzle files

A puzzle file (`src/storage/puzzleFile.ts`) has a puzzle's definition (the grid, its clues and the build settings)
and optionally its solution and task; `PuzzleFiles.build` builds whatever a file doesn't have yet. Values that are
the default are left out of a file (`src/storage/puzzleDefaults.ts` has them per file version, with the current
version, `PUZZLE_VERSION`). A puzzle file looks like this (shortened):

```json
{
  "format": "sudoku-creator/puzzle",
  "version": 2,
  "name": "killer",
  "recipe": {"generator": "basic", "args": [{"size": 4, "variants": "killer", "regionType": "region", "subHeight": 2, "subWidth": 2, "noGivens": true}]},
  "definition": {
    "height": 4,
    "width": 4,
    "cells": [1, 2, 3, 4],
    "clues": [
      {"solve": "normal", "region": [0, 1, 2, 3], "levels": {"normal": "triples"}, "rule": true, "forced": true},
      {"solve": "killer", "display": "killer", "region": [0, 1], "forced": true, "hasHint": true}
    ],
    "displays": [{"display": "border.area", "region": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]}]
  },
  "solution": {"numbers": [...], "clues": [...], "hints": [...]},
  "task": {"numbers": [...], "clues": [...], "hints": [...]}
}
```

Versions: in version 1 a clue's `rule` (part of the rules, `Clue.isRule`) was called `default`. `PuzzleFiles.read`
reads a version 1 file as version 2 (renaming the field), so old files and the files in `data/` (still version 1)
open as before; files are written as version 2. The editor brings a draft it kept in the browser up to date the same
way.

The `definition` is the grid (`cells`: the numbers each cell can hold, here 1 to 4 in every cell), its clues and the
build settings. `recipe`, `solution` and `task` are optional.

## Names

Files name functions by the stable names in `src/storage/registry.ts` (solves and displays) and
`src/storage/generators.ts` (generators): never change or reuse a name that may be in a saved file.

## Recipes and collections

A recipe runs a generator (a `Puzzles` function, by its name in `src/storage/generators.ts`) with its arguments. A
collection (`data/collections/`) lists puzzles: a puzzle file by its path (`{"file": path}`), a puzzle file in it
(`{"puzzle": {...}}`), or a recipe (`{"recipe": {"generator": ..., "args": [...]}}`):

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

`data/collections/examples/` has an example of every generator (the 25x19 clump in `mashup.json` takes a few minutes
to generate). The hand-made puzzles are files in `data/puzzles/`; the generators are code in `src/puzzles/`.

## Saving a sudoku made in code

`console.log(PuzzleFiles.write(PuzzleFiles.save(sudoku)))` (from `./storage/puzzleFile.js`) prints the file's text;
save it in `data/puzzles/<group>/<name>.json`. When the sudoku came from a generator,
`PuzzleFiles.save(sudoku, {generator: "basic", args: [...]})` also records its recipe.
