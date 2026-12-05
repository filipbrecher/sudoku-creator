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
    result => result.solutionCount === 2 && result.solution === null ? true : `${result.solutionCount} solutions`);
check("candidates of a task", {type: "candidates", file: file("thermometer-6x6-task.json")},
    result => result.numbers.length === 36 && result.numbers.every(numbers => numbers === null || numbers.length >= 1) ? true : "wrong numbers");
check("candidates with no techniques", {type: "candidates", file: file("thermometer-6x6-task.json"), levels: {normal: "singles"}},
    result => result.numbers.length === 36 ? true : "wrong numbers");
check("draw a task", {type: "draw", file: file("thermometer-6x6.json"), state: "task", cellSize: 40},
    result => result.scene.items.length > 0 && Math.abs(result.scene.width - 6 * 40) < 4 ? true : `scene ${result.scene.width} wide`);
check("draw the solution with the task's clues", {type: "draw", file: file("thermometer-6x6.json"), state: "solutionWithTaskClues", cellSize: 30},
    result => result.scene.items.some(item => item.owner.kind === "clue") ? true : "no clues drawn");
checkError("validate without a task", {type: "validate", file: file("killer-4x4-definition.json")}, "InvalidArgument");
checkError("draw a missing solution", {type: "draw", file: file("thermometer-6x6-task.json"), state: "solution", cellSize: 30}, "InvalidArgument");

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
