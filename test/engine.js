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
// version 1 called a clue's "rule" "default": such a file is read as version 2
check("read a version 1 file", {type: "read", text: JSON.stringify({format: "sudoku-creator/puzzle", version: 1, definition: {height: 1, width: 2,
    cells: [1, 2], clues: [{solve: "normal", region: [0, 1], default: true}, {solve: "killer", region: [0, 1], hasHint: true}]}})},
    result => {
        const [normal, killer] = result.file.definition.clues;
        return result.file.version === 2 && normal.rule === true && killer.rule === false && !("default" in normal) && !("default" in killer)
            ? true : JSON.stringify(result.file.definition.clues);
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
