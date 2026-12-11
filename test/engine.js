// Engine smoke test: sends each kind of request to Engine.handle (what the engine worker answers) with the puzzle
// files in test/files and checks the answers.
//
//   npm run test:engine
import fs from "fs";
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const {Engine} = await import(pathToFileURL(path.join(ROOT, "build", "engine", "engine.js")).href);
const {Log} = await import(pathToFileURL(path.join(ROOT, "build", "log.js")).href);
const {PuzzleFiles} = await import(pathToFileURL(path.join(ROOT, "build", "storage", "puzzleFile.js")).href);
Log.echo = null;

const file = name => PuzzleFiles.read(fs.readFileSync(path.join(ROOT, "test", "files", name), "utf8"));
let failed = 0;
let id = 0;
function check(name, request, test) {
    const answer = Engine.handle({id: ++id, ...request});
    let problem = answer.id !== id ? "wrong id" : answer.error ? `error: ${answer.error.kind}: ${answer.error.message}` : test(answer.result);
    if (typeof problem === "string") {
        failed++;
        console.log(`FAIL  ${name}: ${problem}`);
    } else {
        console.log(`ok    ${name}`);
    }
}
function checkError(name, request, kind) {
    const answer = Engine.handle({id: ++id, ...request});
    if (answer.error && answer.error.kind === kind) {
        console.log(`ok    ${name}`);
    } else {
        failed++;
        console.log(`FAIL  ${name}: expected a ${kind} error, got ${JSON.stringify(answer.error ?? answer.result).slice(0, 200)}`);
    }
}

check("build a definition", {type: "build", file: file("killer-4x4-definition.json")},
    result => result.built && result.file.solution && result.file.task ? true : "not built");
check("build a task from a solution", {type: "build", file: file("thermometer-6x6-solution.json")},
    result => result.built && result.file.task ? true : "no task");
check("validate a unique task", {type: "validate", file: file("thermometer-6x6.json")},
    result => result.solutionCount === 1 && result.solution.length === 36 ? true : `${result.solutionCount} solutions`);
check("validate a task that isn't unique", {type: "validate", file: file("thermometer-6x6-task-not-unique.json")},
    result => result.solutionCount === 2 && result.atLeast && result.solution === null && result.solutions.length === 0 ? true : `${result.solutionCount} solutions`);
check("validate and return some of the solutions", {type: "validate", file: file("thermometer-6x6-task-not-unique.json"), solutions: 3},
    result => {
        if (result.solutionCount < 2 || result.solutions.length !== Math.min(3, result.solutionCount) || result.solutions.some(numbers => numbers.length !== 36)) {
            return `${result.solutionCount} found, ${result.solutions.length} returned`;
        }
        const texts = new Set(result.solutions.map(numbers => numbers.join(",")));
        return texts.size === result.solutions.length ? true : "the same solution twice";
    });
check("candidates of a task", {type: "candidates", file: file("thermometer-6x6-task.json")},
    result => result.numbers.length === 36 && result.numbers.every(numbers => numbers === null || numbers.length >= 1) ? true : "wrong numbers");
check("candidates with no techniques", {type: "candidates", file: file("thermometer-6x6-task.json"), levels: {normal: "singles"}},
    result => result.numbers.length === 36 ? true : "wrong numbers");
check("draw a task", {type: "draw", file: file("thermometer-6x6.json"), state: "task", cellSize: 40},
    result => result.scene.items.length > 0 && Math.abs(result.scene.width - 6 * 40) < 4 ? true : `scene ${result.scene.width} wide`);
check("draw the solution with the task's clues", {type: "draw", file: file("thermometer-6x6.json"), state: "solutionWithTaskClues", cellSize: 30},
    result => result.scene.items.some(item => item.owner.kind === "clue") ? true : "no clues drawn");
// unknown hints: a 6x6 grid whose first row and column have no cells (room for hints drawn outside), with one clue of
// each display that draws its hint (not one drawn from its hint cell), the hint not known
{
    const catalog = Engine.handle({id: ++id, type: "catalog"}).result.catalog;
    const W = 6;
    const REGION = {region: [7, 8, 9], line: [7, 8, 9], outside: [7, 8, 9, 10], edge: [7, 8], gap: [7, 9], corner: [7, 8, 14, 13]};
    const base = file("thermometer-6x6-definition.json");
    const unknown = (solve, display, region) => {
        const puzzle = JSON.parse(JSON.stringify(base));
        for (let i = 0; i < W; i++) {
            puzzle.definition.cells[i] = null;
            puzzle.definition.cells[i * W] = null;
        }
        puzzle.definition.clues = [{solve, display, region, levels: {}, default: false, forced: true, hasHint: true, hintPos: null,
            defaultHints: null, removePriority: 2, group: null}];
        puzzle.definition.render.scope = null;
        puzzle.task = {numbers: new Array(W * W).fill(null), clues: [true], hints: [null]};
        puzzle.solution = undefined;
        return puzzle;
    };
    const placeholders = items => items.filter(item => item.owner.kind === "clue" && item.primitive.kind === "group"
        && item.primitive.items.some(inner => inner.kind === "text" && inner.text === "?"));
    const missing = [];
    for (const type of catalog.clueTypes.filter(type => type.hint.kind !== "none")) {
        for (const display of type.displays) {
            const entry = catalog.displays.find(entry => entry.name === display.name);
            const region = display.name === "line.littleKiller" ? [8, 15, 22] : REGION[display.shape];
            if (display.name === "none" || entry.needsHintCell || region === undefined) {
                continue;
            }
            const answer = Engine.handle({id: ++id, type: "draw", file: unknown(type.constraint, display.name, region), state: "task", cellSize: 40, unknownHints: true});
            if (answer.error || answer.result.unknownHints !== 1 || placeholders(answer.result.scene.items).length === 0) {
                missing.push(`${type.name} (${display.name})${answer.error ? ": " + answer.error.message : ""}`);
            }
        }
    }
    // (estimateVariation: drawn only on a cell that holds one number; starProduct.stars: doesn't draw the hint)
    const expected = ["estimateVariation", "starProduct.stars"];
    const unexpected = missing.filter(name => !expected.some(display => name.indexOf(`(${display})`) !== -1));
    console.log(unexpected.length === 0 ? "ok    unknown hints: every display draws a placeholder" : `FAIL  unknown hints without a placeholder: ${unexpected.join(", ")}`);
    failed += unexpected.length === 0 ? 0 : 1;
    check("unknown hints: without placeholders, a killer isn't drawn", {type: "draw", file: unknown("killer", "killer", [7, 8, 14]), state: "task", cellSize: 40},
        result => result.unknownHints === 1 && !result.scene.items.some(item => item.owner.kind === "clue") ? true : "drawn");
    check("unknown hints: a killer's cage stays, its sum is a placeholder", {type: "draw", file: unknown("killer", "killer", [7, 8, 14]), state: "task", cellSize: 40, unknownHints: true},
        result => {
            const items = result.scene.items.filter(item => item.owner.kind === "clue");
            return items.some(item => item.primitive.kind === "path" && item.primitive.paint.dash === "dashed") && placeholders(items).length === 1
                && !items.some(item => item.primitive.kind === "text") ? true : JSON.stringify(items).slice(0, 300);
        });
    const known = unknown("killer", "killer", [7, 8, 14]);
    known.task.hints = [[12]];
    check("unknown hints: a known hint is drawn as it is", {type: "draw", file: known, state: "task", cellSize: 40, unknownHints: true},
        result => result.unknownHints === 0 && placeholders(result.scene.items).length === 0
            && result.scene.items.some(item => item.primitive.kind === "text" && item.primitive.text === "12") ? true : "not as it is");
}

{
    // exact candidates: what the solutions have (a task with its givens thinned out, so it has many solutions)
    const loose = file("thermometer-6x6.json");
    loose.task.numbers = loose.task.numbers.map((number, cell) => cell % 3 === 0 ? number : null);
    loose.solution = undefined;
    const all = Engine.handle({id: ++id, type: "validate", file: loose, solutions: 5000}).result;
    const union = loose.task.numbers.map(() => new Set());
    all.solutions.forEach(solution => solution.forEach((number, cell) => number !== null && union[cell].add(number)));
    check("candidates: bruteforce gives what the solutions have", {type: "candidates", file: loose, exact: true}, result => {
        if (all.atLeast || all.solutions.length < 2) {
            return `the test task has ${all.solutionCount} solutions`;
        }
        const wrong = result.numbers.findIndex((numbers, cell) => numbers !== null && numbers.join() !== [...union[cell]].sort((a, b) => a - b).join());
        return wrong === -1 ? true : `cell ${wrong}: ${result.numbers[wrong]} but the solutions have ${[...union[wrong]]}`;
    });
}

check("write and read a file", {type: "write", file: file("thermometer-6x6.json")},
    result => {
        const back = Engine.handle({id: 99, type: "read", text: result.text});
        return back.result && JSON.stringify(back.result.file) === JSON.stringify(file("thermometer-6x6.json")) ? true : "not the same file";
    });
check("generate a puzzle from a recipe", {type: "generate", recipe: {generator: "basic", args: [{size: 4, regionType: "region", subHeight: 2, subWidth: 2}]}},
    result => result.file !== null && result.file.task && result.file.recipe.generator === "basic" ? true : "no puzzle");
checkError("generate with wrong arguments", {type: "generate", recipe: {generator: "basic", args: [{size: "big"}]}}, "InvalidArgument");
checkError("generate with an unknown generator", {type: "generate", recipe: {generator: "nothing", args: []}}, "InvalidArgument");
check("read and write a collection with a puzzle in it", {type: "readCollection", text: fs.readFileSync(path.join(ROOT, "test", "files", "collection-inline.json"), "utf8")},
    result => {
        const puzzle = result.collection.puzzles[0].puzzle;
        if ( !puzzle || puzzle.definition.cells.length !== 16) {
            return "no puzzle in it";
        }
        const text = Engine.handle({id: 0, type: "writeCollection", collection: result.collection}).result.text;
        return text === fs.readFileSync(path.join(ROOT, "test", "files", "collection-inline.json"), "utf8") ? true : "written differently";
    });
checkError("read a text that isn't a puzzle file", {type: "read", text: "{}"}, "InvalidArgument");
checkError("validate without a task", {type: "validate", file: file("killer-4x4-definition.json")}, "InvalidArgument");
checkError("draw a missing solution", {type: "draw", file: file("thermometer-6x6-task.json"), state: "solution", cellSize: 30}, "InvalidArgument");

// a task cell can hold several numbers ("one of these"): written, read, loaded and saved back the same
{
    const original = file("thermometer-6x6-task.json");
    const edited = JSON.parse(JSON.stringify(original));
    edited.task.numbers[0] = [1, 2];
    edited.task.numbers[7] = [3, 5, 6];
    const text = PuzzleFiles.write(edited);
    const back = PuzzleFiles.read(text);
    const saved = PuzzleFiles.save(PuzzleFiles.load(back));
    const same = JSON.stringify(back.task.numbers) === JSON.stringify(edited.task.numbers)
        && JSON.stringify(saved.task.numbers) === JSON.stringify(edited.task.numbers);
    // every cell the same list: still a whole list in the text
    const all = JSON.parse(JSON.stringify(original));
    all.task.numbers = all.task.numbers.map(() => [1, 2]);
    const allBack = PuzzleFiles.read(PuzzleFiles.write(all));
    const allSame = JSON.stringify(allBack.task.numbers) === JSON.stringify(all.task.numbers);
    if (same && allSame) {
        console.log("ok    task cells with several numbers");
    } else {
        failed++;
        console.log(`FAIL  task cells with several numbers: ${JSON.stringify(back.task.numbers.slice(0, 8))}`);
    }
}

// answers must be plain data, as a worker sends them with postMessage
const answer = Engine.handle({id: ++id, type: "build", file: file("killer-4x4-definition.json")});
try {
    structuredClone(answer);
    console.log("ok    answers can be posted");
} catch (error) {
    failed++;
    console.log(`FAIL  answers can be posted: ${error}`);
}

console.log(failed === 0 ? "all ok" : `${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
