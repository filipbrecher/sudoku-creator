# Sudoku Creator

Makes printable variant sudokus (killer, thermometer, skyscraper, kropki and many more) and some other grid puzzles.
It is an editor that runs in the browser: make puzzles by hand or with the generators, check and build them, lay
them out on pages for a PDF, or save them as PNG or SVG pictures. It is published at
https://filipbrecher.github.io/sudoku-creator/.

## Running it locally

Requires [Node.js](https://nodejs.org/).

```
npm install
npm start
```

This serves the editor at http://localhost:8080.

| command            | what it does                                                  |
|--------------------|---------------------------------------------------------------|
| `npm start`        | compile in watch mode and serve the editor                    |
| `npm run site`     | compile and write the website into `site/`                    |
| `npm run test:all` | run the tests (more in [Tests](docs/dev/testing.md))          |

## Documentation

- [The manual](docs/user/README.md): how to use the editor, and the rules of every clue type. The editor shows it in
  its Help panel.
- [The developer documentation](docs/dev/README.md): the model (sudokus, clues, hints, the solver and the builder),
  how the code works, how to add clue types, variants and generators, the tests, and printing while developing.

## License

This project is licensed under the terms of the Creative Commons Zero v1.0 Universal license.
