// Variant check: builds Puzzles.basic with one variant for many sizes, region types and sets of numbers, and prints
// whether each one got a task ("success"), didn't ("FAIL") or threw an error ("ERROR").
//
//   npm run test:variant -- <variant> [--noGivens] [--tries N]
//   node test/variant.js <variant> [--noGivens] [--tries N]      (after npm run build)
//
// <variant> is a variant name (see src/variants/index.ts), e.g. killer. --noGivens builds the tasks without given
// numbers, --tries N is the number of tries for a solution (default 1000).
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const variant = args.find((arg, i) => !arg.startsWith("--") && args[i - 1] !== "--tries");
const noGivens = args.includes("--noGivens");
const triesIndex = args.indexOf("--tries");
const solutionTries = triesIndex === -1 ? 1000 : Number(args[triesIndex + 1]);
if (variant === undefined || Number.isNaN(solutionTries)) {
    console.log("usage: node test/variant.js <variant> [--noGivens] [--tries N]");
    process.exit(1);
}

// the page's modules expect a DOM: a stand-in where any property or call returns itself
const dom = new Proxy(function () {}, {
    get: (target, key) => key === Symbol.toPrimitive ? () => 0 : key === "length" ? 0 : dom,
    apply: () => dom,
    construct: () => dom,
    set: () => true,
});
globalThis.document = dom;
globalThis.window = dom;
globalThis.getComputedStyle = dom;

const {Puzzles} = await import(pathToFileURL(path.join(ROOT, "build", "puzzles", "index.js")).href);
const {GraphicUtils} = await import(pathToFileURL(path.join(ROOT, "build", "utils", "graphicUtils.js")).href);

const parameters = [
    // sizes 1-9
    {size: 1, binarySize: 1, regionType: "none", subHeight: null, subWidth: null},
    {size: 2, binarySize: 2, regionType: "none", subHeight: null, subWidth: null},
    {size: 3, binarySize: 3, regionType: "none", subHeight: null, subWidth: null},
    {size: 4, binarySize: 4, regionType: "region", subHeight: 2, subWidth: 2},
    {size: 5, binarySize: 5, regionType: "none", subHeight: null, subWidth: null},
    {size: 6, binarySize: 6, regionType: "region", subHeight: 2, subWidth: 3},
    {size: 7, binarySize: 7, regionType: "none", subHeight: null, subWidth: null},
    {size: 8, binarySize: 8, regionType: "region", subHeight: 2, subWidth: 4},
    {size: 9, binarySize: 9, regionType: "region", subHeight: 3, subWidth: 3},
    // irregular and scattered regions
    {size: 6, binarySize: 6, regionType: "irregular", subHeight: null, subWidth: null},
    {size: 6, binarySize: 6, regionType: "scattered", subHeight: null, subWidth: null},
    {size: 9, binarySize: 9, regionType: "irregular", subHeight: null, subWidth: null},
    {size: 9, binarySize: 9, regionType: "scattered", subHeight: null, subWidth: null},
    // starting from a bigger number, with some numbers skipped
    {size: 6, binarySize: [2, 3, 4, 9, 10, 11], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 9, binarySize: [2, 3, 4, 9, 10, 11, 15, 16, 17], regionType: "region", subHeight: 3, subWidth: 3},
    // more even numbers
    {size: 6, binarySize: [2, 4, 6, 8, 10, 12], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [2, 4, 6, 8, 10, 11], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [2, 4, 6, 8, 9, 11], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 16, 18], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 16, 17], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 15, 17], regionType: "region", subHeight: 3, subWidth: 3},
    // more odd numbers
    {size: 6, binarySize: [3, 5, 7, 9, 11, 13], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [3, 5, 7, 9, 11, 12], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [3, 5, 7, 9, 10, 12], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 17, 19], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 17, 18], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 16, 18], regionType: "region", subHeight: 3, subWidth: 3},
    // fewer or more numbers than the size
    {size: 6, binarySize: 1, regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [2], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [1, 2], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [1, 3], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [2, 4], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [1, 2, 3], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [2, 3, 4], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: 5, regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: 7, regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: 10, regionType: "region", subHeight: 2, subWidth: 3},
    {size: 9, binarySize: 1, regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [2], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [1, 2], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [1, 3], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [2, 4], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [1, 2, 3], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [2, 3, 4], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: 7, regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: 8, regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: 10, regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: 15, regionType: "region", subHeight: 3, subWidth: 3},
    // up to number 31 (32 isn't supported by every constraint, see src/utils/binaryUtils.ts)
    {size: 6, binarySize: [25, 26, 27, 28, 29, 30], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 6, binarySize: [26, 27, 28, 29, 30, 31], regionType: "region", subHeight: 2, subWidth: 3},
    {size: 9, binarySize: [22, 23, 24, 25, 26, 27, 28, 29, 30], regionType: "region", subHeight: 3, subWidth: 3},
    {size: 9, binarySize: [23, 24, 25, 26, 27, 28, 29, 30, 31], regionType: "region", subHeight: 3, subWidth: 3},
];

console.log(`TEST VARIANT: ${variant}, noGivens: ${noGivens}, solutionTries: ${solutionTries}`);
let failed = false;
let error = false;
for (const parameter of parameters) {
    const bS = parameter.binarySize;
    const numbers = GraphicUtils.getNumberListSortedShort(Array.isArray(bS) ? bS : [bS]);
    const name = `${parameter.size}x${parameter.size} ${parameter.regionType} binary: ${Array.isArray(bS) ? `(${numbers})` : numbers}`;
    try {
        const sudoku = Puzzles.basic({...parameter, variants: variant, noGivens, outsideCluesAreForced: true, solutionTries});
        if ( !sudoku.hasTask) {
            failed = true;
        }
        console.log(`${sudoku.hasTask ? "success" : "FAIL"} - ${name}`);
    } catch (exception) {
        error = true;
        console.log(`ERROR - ${exception} - ${name}`);
    }
}
if (error) {
    console.log("SOMEWHERE ERROR");
}
if (failed) {
    console.log("SOMEWHERE FAILED");
}
if ( !error && !failed) {
    console.log("EVERYTHING seems OK");
}
