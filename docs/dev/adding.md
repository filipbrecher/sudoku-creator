# Adding things

The compiler keeps the lists in step: the catalog's records are declared with `satisfies Record<…>` over the
registry's names, so a name missing from one of them doesn't compile.

## A constraint and its clue type

1. Write the constraint in `src/constraints/<shape>/` (cell, pair, quad, line or region; outside clues are lines).
   It has a `solve` (and a `solveDigitsRepeat` if numbers may repeat in its cells), a `hint` format
   (`src/constraints/hintFormat.ts`), and `forbidsRepeats` if its rule can forbid a number twice in its cells.
2. Register it by a new, stable name in `ConstraintNames` in `src/storage/registry.ts`, and its drawings in
   `DisplayNames` (see below).
3. Give it a clue type in `src/catalog/clueTypes.ts`: its label, its shape and its displays (the first is the
   default).
4. Write its rule under a `## <name>` heading in `docs/user/rules/<shape>.md`. `npm run test:catalog` fails on a
   clue type without one.
5. `npm run test:catalog` also checks `forbidsRepeats` against its general solve.

## A display

Add the drawing function by a new, stable name to `DisplayNames` in `src/storage/registry.ts`, and the shape of
cells it needs to `DisplayShapes` in `src/catalog/displays.ts`.

## A variant

Variants are records in the files of `src/variants/` (by clue shape). Add the variant to such a record; a new file's
record goes into `Variants.all` in `src/variants/index.ts`. Describe it under a `### <name>` heading in
`docs/user/variants.md` (`npm run test:catalog` fails on a variant without one). `npm run test:variant -- <name>` builds it in many sizes
and sets of numbers.

## A generator

1. Write it as a `Puzzles` function in `src/puzzles/`.
2. Register it by a new, stable name in `GeneratorNames` in `src/storage/generators.ts` (recipes name it).
3. Describe its arguments in `GeneratorDescriptions` in `src/catalog/generators.ts`: the editor's Generate mode
   makes its form from that, and the Help panel lists it.
4. Add an example recipe to a collection in `data/collections/examples/` (the editor's Example arguments come from
   there; `npm run test:catalog` checks every recipe against the arguments).
5. Add a case to `test/cases.js` and run `npm run test:update` (see [Tests](testing.md)).
