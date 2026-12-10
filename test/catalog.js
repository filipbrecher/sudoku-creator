// Catalog checks: what the constraints say about themselves must match what they do.
//   - forbidsRepeats: where a constraint says its cells can't repeat a number, its general solve (solveDigitsRepeat,
//     or solve if it has none) must find a contradiction when all its cells hold the same number
//   - Repeats.resolve: switches a clue to its stronger solve exactly when its numbers can't repeat
//   - every recipe (in data/collections and the test cases) fits its generator's arguments (catalog/generators.ts)
//   - every clue type has its rule in docs/user/rules/<its shape>.md (a "## <name>" heading), and no heading there
//     names an unknown type, and every rule has a text
//   - every variant has a text in docs/user/variants.md (a "### <name>" heading)
// (The regression tests check every built puzzle against the clue types, display shapes and hint formats.)
//
//   npm run test:catalog
import fs from "fs";
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = file => import(pathToFileURL(path.join(ROOT, "build", file)).href);
await load("puzzles/index.js"); // the registry is loaded after the puzzles, as on the page
const {ConstraintNames} = await load("storage/registry.js");
const {SolveType} = await load("constraints/solveType.js");
const {resolveLevels} = await load("engine/levels.js");
const {Repeats} = await load("engine/repeats.js");
const {Sudoku} = await load("model/sudoku.js");
const {Shapes} = await load("regions/shapes.js");
const {GeneratorDescriptions, checkArgs} = await load("catalog/generators.js");
const {knownNames} = await load("catalog/catalog.js");
const {clueTypes} = await load("catalog/clueTypes.js");
const {cases} = await import(pathToFileURL(path.join(ROOT, "test", "cases.js")).href);

let failed = 0;
function report(ok, message) {
    if ( !ok) {
        failed++;
        console.log(`FAIL  ${message}`);
    }
}

// forbidsRepeats
{
    const levels = resolveLevels({}, {});
    let checked = 0;
    for (const [name, constraint] of Object.entries(ConstraintNames)) {
        if ( !constraint.forbidsRepeats) {
            continue;
        }
        const solve = constraint.solveDigitsRepeat ?? constraint.solve;
        const hintSets = constraint.hint.kind === "choice" ? constraint.hint.values.map(choice => [choice.value])
            : constraint.hint.kind === "none" ? [null] : [[0], [1], [2], [3], [101], [102]];
        for (const cells of [2, 3, 4]) {
            for (const digits of [2, 9]) {
                const maxBinary = (1 << digits) - 1;
                for (const hints of hintSets) {
                    if ( !constraint.forbidsRepeats(cells, maxBinary, hints)) {
                        continue;
                    }
                    for (let digit = 1; digit <= digits; digit++) {
                        const binaries = new Array(cells).fill(1 << (digit - 1));
                        const type = hints === null ? -1 : SolveType.get(binaries, hints);
                        const result = type === SolveType.IMPOSSIBLE ? [] : solve(levels, binaries, maxBinary, hints === null ? null : hints.slice(), type);
                        checked++;
                        report(binaries.some(binary => binary === 0) || (Array.isArray(result) && result.length === 0),
                            `${name} says ${cells} cells (numbers 1-${digits}, hint ${JSON.stringify(hints)}) can't repeat, but all ${digit}s pass`);
                    }
                }
            }
        }
    }
    console.log(`forbidsRepeats: ${checked} checked`);
}

// Repeats.resolve on a 4x4 sudoku (rows, columns and 2x2 boxes as normal clues) with killer cages
{
    // cells: 0 1 | 2 3
    //        4 5 | 6 7
    function resolved(numbers, cages, normalClues = true, cageOptions = {}) {
        const sudoku = new Sudoku(4, 4);
        const all = Array.from({length: 16}, (_, i) => i);
        sudoku.updateBoardPreset("fullBinary", all, (1 << numbers) - 1);
        if (normalClues) {
            const regions = [...Shapes.getRowsForAreaByDirection(all, 4), ...Shapes.getColumnsForAreaByDirection(all, 4), ...Shapes.getRegionsForRectangle(all, 2, 2)];
            sudoku.addClues(regions, {solve: ConstraintNames.normal.solve, isDefault: true, isForced: true});
        }
        sudoku.addClues(cages, {solve: ConstraintNames.killer.solveDigitsRepeat, isDefault: false, isForced: true, hasHint: true, ...cageOptions});
        const changed = Repeats.resolve(sudoku);
        return {changed, plain: sudoku.clues.slice(-cages.length).map(clue => clue.solveFunction === ConstraintNames.killer.solve)};
    }
    const check = (name, result, expected) => report(JSON.stringify(result.plain) === JSON.stringify(expected), `resolve: ${name}: ${JSON.stringify(result.plain)}, expected ${JSON.stringify(expected)}`);
    check("a cage in a box", resolved(4, [[0, 1, 4]]), [true]);
    check("a cage in a row across two boxes", resolved(4, [[0, 1, 2]]), [true]);
    check("a cage across two boxes, rows and columns", resolved(4, [[1, 2, 6]]), [false]);
    check("two cells only diagonally apart in different boxes", resolved(4, [[1, 6]]), [false]);
    check("fewer numbers than cells in the rows", resolved(3, [[0, 1]]), [false]);
    check("no normal clues", resolved(4, [[0, 1]], false), [false]);
    // a kropki dot with a known hint forbids repeats in its own two cells, so a cage over them can't repeat either
    {
        const sudoku = new Sudoku(1, 2);
        sudoku.updateBoardPreset("fullBinary", [0, 1], 0b1111);
        sudoku.addClue([0, 1], {solve: ConstraintNames.kropki.solveDigitsRepeat, isDefault: true, isForced: true, hasHint: true, defaultHintValues: [1]});
        sudoku.addClue([0, 1], {solve: ConstraintNames.killer.solveDigitsRepeat, isDefault: false, isForced: true, hasHint: true});
        Repeats.resolve(sudoku);
        report(sudoku.clues[0].solveFunction === ConstraintNames.kropki.solve && sudoku.clues[1].solveFunction === ConstraintNames.killer.solve,
            "resolve: a white kropki dot with a given hint makes its cells (and a cage over them) unable to repeat");
        const unknown = new Sudoku(1, 2);
        unknown.updateBoardPreset("fullBinary", [0, 1], 0b1111);
        unknown.addClue([0, 1], {solve: ConstraintNames.kropki.solveDigitsRepeat, isDefault: false, isForced: true, hasHint: true});
        Repeats.resolve(unknown);
        report(unknown.clues[0].solveFunction === ConstraintNames.kropki.solveDigitsRepeat, "resolve: a kropki dot whose hint isn't known yet forbids nothing");
    }
    console.log("resolve: checked");
}

// recipes
{
    const known = knownNames();
    const recipes = [];
    const walk = dir => {
        for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                walk(full);
            } else if (entry.name.endsWith(".json")) {
                for (const puzzle of JSON.parse(fs.readFileSync(full, "utf8")).puzzles) {
                    if (puzzle.recipe) {
                        recipes.push([path.relative(ROOT, full), puzzle.recipe]);
                    }
                }
            }
        }
    };
    walk(path.join(ROOT, "data", "collections"));
    for (const code of [...cases.fast, ...cases.slow]) {
        for (const match of code.matchAll(/Recipes\.run\((\{.*\})\)/g)) {
            recipes.push(["test/cases.js", new Function(`return (${match[1]});`)()]);
        }
    }
    for (const [where, recipe] of recipes) {
        const description = GeneratorDescriptions[recipe.generator];
        if (description === undefined) {
            report(false, `${where}: no generator ${recipe.generator}`);
            continue;
        }
        const problems = checkArgs(description, recipe.args, known);
        report(problems.length === 0, `${where}: ${recipe.generator}(${JSON.stringify(recipe.args).slice(0, 120)}): ${problems.join("; ")}`);
    }
    // and checkArgs notices wrong arguments
    report(checkArgs(GeneratorDescriptions["nonstandard.shifted"], [5], known).length === 1, "checkArgs: a size that isn't offered");
    report(checkArgs(GeneratorDescriptions["basic"], [{size: 4, regionType: "region", variant: "killer"}], known).length === 1, "checkArgs: an unknown option");
    report(checkArgs(GeneratorDescriptions["mashup.threeSideBySide6x6"], ["killer", "none", "nope", "sum", "sum", "x"], known).length === 1, "checkArgs: an unknown variant");
    console.log(`recipes: ${recipes.length} checked`);
}

// the rule texts
{
    const RULES = path.join(ROOT, "docs", "user", "rules");
    const types = new Map(clueTypes().map(type => [type.name, type]));
    const found = new Map(); // name -> [file, ...]
    const unwritten = [];
    for (const file of fs.readdirSync(RULES).filter(file => file.endsWith(".md") && file !== "README.md").sort()) {
        const text = fs.readFileSync(path.join(RULES, file), "utf8");
        const sections = text.split(/^## /m).slice(1);
        for (const section of sections) {
            const name = section.slice(0, section.indexOf("\n")).trim();
            const body = section.slice(section.indexOf("\n")).trim();
            found.set(name, [...(found.get(name) ?? []), file]);
            const type = types.get(name);
            if (type === undefined) {
                report(false, `rules: ${file} has a heading "${name}", which is no clue type`);
            } else if (file !== `${type.shape}.md`) {
                report(false, `rules: ${name} is in ${file}, but its shape is ${type.shape}`);
            }
            if (body === "" || body === "*Not written yet.*") {
                unwritten.push(name);
                report(false, `rules: ${name} (${file}) has no text yet`);
            }
        }
    }
    for (const [name, files] of found) {
        report(files.length === 1, `rules: ${name} has ${files.length} headings (${files.join(", ")})`);
    }
    for (const [name, type] of types) {
        report(found.has(name), `rules: ${name} has no rule (a "## ${name}" heading in docs/user/rules/${type.shape}.md)`);
    }
    console.log(`rules: ${types.size - unwritten.length} of ${types.size} clue types written`);
}

// the variant texts: a "### <name>" heading with a text for every variant, and none for an unknown one
{
    const {Variants} = await load("variants/index.js");
    const names = new Set(Object.keys(Variants.all));
    const text = fs.readFileSync(path.join(ROOT, "docs", "user", "variants.md"), "utf8");
    const found = new Map();
    for (const section of text.split(/^### /m).slice(1)) {
        const name = section.slice(0, section.indexOf("\n")).trim();
        const body = section.slice(section.indexOf("\n")).split(/^#/m)[0].trim();
        found.set(name, (found.get(name) ?? 0) + 1);
        report(names.has(name), `variants: docs/user/variants.md has a heading "${name}", which is no variant`);
        report(body !== "", `variants: ${name} has no text`);
    }
    for (const name of names) {
        report(found.get(name) === 1, `variants: ${name} has ${found.get(name) ?? 0} headings in docs/user/variants.md`);
    }
    console.log(`variants: ${names.size} described`);
}

console.log(failed === 0 ? "all ok" : `${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
