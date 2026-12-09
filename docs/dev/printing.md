# Printing while developing

The editor's address can put puzzles onto its pages (Pages mode), ready to be saved as a PDF:

- `?collection=data/collections/examples/killer.json` adds a collection's puzzles to the list (its recipes are
  generated, puzzles without a task are built).
- `&place=2x3` also puts them onto pages: 2 in a row, 3 rows on a page, in the collection's order.
- `&solutions` then adds pages with their solutions after them.
- `?main` puts on the pages whatever `Main.main` (`src/main.ts`) returns, instead of a collection named in the
  address. The engine's worker runs it; edit it to return one of:

  ```ts
  return Main.printCollection("data/collections/examples/basic.json");            // place "2x3", with solutions
  return Main.printCollection("data/collections/examples/basic.json", null, false); // only into the list
  return Main.printSudokus([Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
      Puzzles.samurai.custom()], "2x2", true);                                       // sudokus made in code
  ```

  (import `Puzzles` from `./puzzles/index.js`). `&place` and `&solutions` in the address win over what `Main.main`
  says.

Other ways to get a puzzle onto the pages:

- **A generator** (a `Puzzles` function): add a recipe with its arguments to a collection, or run it in the editor's
  Generate mode. A recipe names the generator by its name in `src/storage/generators.ts`, so a new generator is
  added there first (see [Adding things](adding.md#a-generator)).
- **A puzzle file:** add `{"file": "data/puzzles/..."}` to a collection, or open it in the editor.
- **Saving it as a puzzle file:** see [Files](files.md#saving-a-sudoku-made-in-code).
