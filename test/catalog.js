// Catalog checks: what the constraints say about themselves must match what they do.
//   - forbidsRepeats: where a constraint says its cells can't repeat a number, its general solve (solveDigitsRepeat,
//     or solve if it has none) must find a contradiction when all its cells hold the same number
//
//   npm run test:catalog
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = file => import(pathToFileURL(path.join(ROOT, "build", file)).href);
await load("puzzles/index.js"); // the registry is loaded after the puzzles, as on the page
const {ConstraintNames} = await load("storage/registry.js");
const {SolveType} = await load("constraints/solveType.js");
const {resolveLevels} = await load("engine/levels.js");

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

console.log(failed === 0 ? "all ok" : `${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
