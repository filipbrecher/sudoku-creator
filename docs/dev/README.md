# Sudoku Creator: developer documentation

How the code works and how to change it. The user manual is in [docs/user](../user/README.md) (the editor's Help
panel shows it).

- [The model](model.md): what a sudoku, a clue, a hint and a state are, what exists when, and how the solver and
  the builder work on them (start here)
- [Architecture](architecture.md): cells and numbers, constraints, variants, building, repeats, drawing, the project
  layout
- [Files](files.md): puzzle files, recipes, collections and the registry of names
- [The engine and the editor](engine.md): the engine API, its workers, and how the editor uses them
- [Adding things](adding.md): a constraint and its clue type, a display, a variant, a generator
- [Tests](testing.md): the regression tests and the other checks, and the GitHub workflow that runs them
- [Printing while developing](printing.md): putting puzzles onto pages from the address or from code
- [The website and the docs](site.md): `npm start`, `npm run site`, GitHub Pages, and the Help panel

## Commands

```
npm install
npm start
```

| command                          | what it does                                                            |
|----------------------------------|-------------------------------------------------------------------------|
| `npm start`                      | compile in watch mode and serve the editor at http://localhost:8080     |
| `npm run build`                  | compile once into `build/`                                              |
| `npm run site`                   | compile and write the website into `site/`                              |
| `npm test`                       | compile and run the fast regression tests                               |
| `npm run test:slow`              | also run the slow tests                                                 |
| `npm run test:update`            | record the current results as the expected ones (`test/golden.json`)    |
| `npm run test:all`               | compile and run every test but the slow cases (what the workflow runs)  |
| `npm run test:variant -- killer` | build one variant in many sizes and sets of numbers and list what fails |
| `npm run test:engine`            | check the engine API (what the engine worker answers)                   |
| `npm run test:catalog`           | check the catalog: repeat rules, recipe arguments, rule texts           |
| `npm run test:editor`            | check the editor's clue changes with the engine (read, draw, build)     |
| `npm run test:pdf`               | check the fonts and the PDF writer (`-- out.pdf` keeps the PDF)         |
| `npm run test:markdown`          | check the Markdown converter, and the links between the docs            |
