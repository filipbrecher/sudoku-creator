# The website and the docs

## npm start

`npm start` (`tools/start.js`) compiles the TypeScript in watch mode and serves the editor at http://localhost:8080
(or the next free port; set `PORT` to choose one). The page is `src/editor/editor.html`; every other file is served
by its path from the project's root, as on the website. Browsers only load ES modules over http, not from
`file://`.

## npm run site

`npm run site` (`tools/site.js`) compiles the project and writes the website into `site/`: the editor as
`index.html`, with the files it loads (`build/`, `css/`, `fonts/`, `data/`, `images/`) and the docs (`docs/`, for
the Help panel). Only the compiled files of sources that still exist are copied.

`.github/workflows/pages.yml` builds it on every push to `master` and publishes it on GitHub Pages (the
repository's Settings > Pages > Source must be GitHub Actions). Both workflows run `npm ci`, which needs
`package-lock.json` to match `package.json`.

## The Help panel

The editor's Help panel (`src/editor/help.ts`) shows the Markdown files of `docs/user`, converted by
`src/docs/markdown.ts` (no library: headings with GitHub's anchors, emphasis, code, links, images, lists, quotes,
tables). Links between the docs open in the panel, others in a new tab. Two pages get the catalog's facts:

- `docs/user/rules/<shape>.md`: every `## <clue type's name>` heading shows the type's label, and its cells, hint,
  drawings and repeats under it.
- `docs/user/generate.md`: the `## The generators` heading gets every generator with its arguments.
- `docs/user/variants.md`: every `### <variant's name>` heading shows the variant's label and whether it goes inside
  or outside the grid.

The **?** buttons open a page at a heading: `data-help="user/clues.md"` on a button in `editor.html`, or the rule of
the picked clue type and the generator of the form (`ruleTarget`, `generatorTarget`). The docs read on GitHub as
they are; write links between them as relative paths, so they work in both places.
