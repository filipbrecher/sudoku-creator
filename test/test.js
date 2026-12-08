// Puzzle regression test.
// Builds every case from test/cases.js with the same fixed random seed and compares the result with
// test/golden.json, so a refactor can be checked to not change any generated puzzle.
//
//   npm test                    compile, then run the fast cases
//   npm run test:slow           also run the slow cases
//   npm run test:update         compile, then write the current results of all cases into test/golden.json
//   node test/test.js <text>    only run the cases whose code contains <text>
//
// Every built sudoku is also saved to a puzzle file and loaded back, which must give the same sudoku (see roundTrip),
// and it must fit what the catalog says (see catalogError).
// Besides what was built (hash), the golden result has a hash of how the built sudokus are drawn (drawing: the
// scenes of their task and solution at a cell size of 50 px), so a change of only the drawing shows up as DRAWN.
//
// Options: --slow (include the slow cases), --update, --verbose (list every case), --jobs N (cases run in
// parallel, default: one per CPU core). Every case resets the seed, so the results don't depend on --jobs;
// a case can start from another seed with seed(n), e.g. "(seed(3), Puzzles.fourConnected.random6666(\"kropki\"))".
import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import {fileURLToPath, pathToFileURL} from "url";
import {Worker, isMainThread, parentPort} from "worker_threads";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(TEST_DIR, "..");
const GOLDEN_FILE = path.join(TEST_DIR, "golden.json");

// ---- worker: loads the project once, then runs the cases it is sent ----

// the pages' and the worker's entry points, which start things when they are imported
const ENTRY_POINTS = [path.join(ROOT, "src", "index.ts"), path.join(ROOT, "src", "engine", "engineWorker.ts"), path.join(ROOT, "src", "editor", "main.ts")];

// the compiled build/ file of every .ts file under src/ except the entry points;
// stale files in build/ without a .ts file are ignored
function moduleFiles(dir) {
    const files = [];
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...moduleFiles(full));
        } else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".d.ts") && !ENTRY_POINTS.includes(full)) {
            files.push(path.join(ROOT, "build", path.relative(path.join(ROOT, "src"), full)).slice(0, -3) + ".js");
        }
    }
    return files;
}

// The worker's own globals get a stand-in DOM (any property or call returns itself), a quiet console,
// a seedable Math.random and a fake clock, so the results don't depend on the browser or the machine's speed.
// Then all modules are imported, and the cases run with every exported name in scope.
async function loadProject() {
    const dom = new Proxy(function () {}, {
        get: (target, key) => key === Symbol.toPrimitive ? () => 0 : key === "length" ? 0 : dom,
        apply: () => dom,
        construct: () => dom,
        set: () => true,
    });
    globalThis.document = dom;
    globalThis.window = dom;
    globalThis.getComputedStyle = dom;
    for (const method of ["log", "info", "warn", "error", "table", "time", "timeEnd"]) {
        console[method] = () => {};
    }
    // RegionCreator stops by elapsed time; every clock read advances the fake clock by 0.01 ms instead
    globalThis.Date = class FakeDate {
        constructor() { clock.now += 0.01; this.time = clock.now; }
        getTime() { return this.time; }
        static now() { return clock.now += 0.01; }
    };

    const scope = {};
    for (const file of moduleFiles(path.join(ROOT, "src"))) {
        Object.assign(scope, await import(pathToFileURL(file).href));
    }
    // batch functions don't return their sudokus, they hand them to a Printer
    const nextSudoku = Object.getOwnPropertyDescriptor(scope.Printer.prototype, "nextSudoku");
    Object.defineProperty(scope.Printer.prototype, "nextSudoku", {
        set(sudoku) { captured.push(sudoku); nextSudoku.set.call(this, sudoku); },
        configurable: true,
    });
    scope.Log.echo = null; // the console is quiet anyway; this also skips formatting the echoed entries
    return scope;
}

const clock = {now: 0};
let captured = [];

function seedRandom(seed) {
    let state = seed >>> 0;
    Math.random = () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

function reset(seed) {
    clock.now = 0;
    seedRandom(seed);
    captured = [];
}

function snapshotState(state) {
    return {
        board: state.board,
        cluesArePresent: state.cluesArePresent,
        hints: state.hints.map(hint => hint === null || hint.isSavedInBoard ? null : hint.getHintValues(state.board, null)),
    };
}

function snapshotSudoku(sudoku) {
    return {
        name: sudoku.name,
        hasSolution: sudoku.hasSolution,
        hasTask: sudoku.hasTask,
        solution: sudoku.hasSolution ? snapshotState(sudoku.solution) : null,
        task: sudoku.hasTask ? snapshotState(sudoku.task) : null,
    };
}

// JSON with the fields of every object sorted, to compare values whatever the order of their fields
function canonical(value) {
    return JSON.stringify(value, (key, v) => v !== null && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
}

// every built sudoku must survive saving and loading: the loaded sudoku saves to the same file and has the same
// solution, task and render margin; returns what differs, or null
function roundTrip(scope, sudoku) {
    try {
        const file = scope.PuzzleFiles.save(sudoku);
        const text = scope.PuzzleFiles.write(file);
        if (canonical(scope.PuzzleFiles.read(text)) !== canonical(file)) {
            return "reading the written file doesn't give the same file";
        }
        const loaded = scope.PuzzleFiles.load(scope.PuzzleFiles.read(text));
        if (scope.PuzzleFiles.write(scope.PuzzleFiles.save(loaded)) !== text) {
            return "the loaded sudoku saves to a different file";
        }
        if (JSON.stringify(snapshotSudoku(loaded)) !== JSON.stringify(snapshotSudoku(sudoku))) {
            return "the loaded sudoku has a different solution or task";
        }
        if (sudoku.hasTask && JSON.stringify(loaded.renderMargin) !== JSON.stringify(sudoku.renderMargin ?? [0, 0, 0, 0])) {
            return `the render margin differs: ${JSON.stringify(sudoku.renderMargin)} -> ${JSON.stringify(loaded.renderMargin)}`;
        }
        return catalogError(scope, file);
    } catch (error) {
        return String(error);
    }
}

// what the catalog (src/catalog) says must cover every built puzzle: each clue's display is one its clue type offers,
// its cells fit the shape the display needs, and every hint of the task fits its constraint's hint format (written as
// numbers and back, it is the same value)
let clueTypesByName = null;
function catalogError(scope, file) {
    clueTypesByName ??= new Map(scope.clueTypes().map(type => [type.name, type]));
    const definition = file.definition;
    const isCell = id => definition.cells[id] !== null;
    for (let i = 0; i < definition.clues.length; i++) {
        const clue = definition.clues[i];
        const type = clueTypesByName.get(clue.solve.replace(/\.digitsRepeat$/, ""));
        const display = type.displays.find(display => display.name === clue.display);
        if (display === undefined) {
            return `clue ${i} (${clue.solve}) has the display ${clue.display}, which its clue type doesn't offer`;
        }
        const problem = scope.shapeProblem(display.shape, clue.region, definition.width, isCell, clue.hintPos !== null);
        if (problem !== null) {
            return `clue ${i} (${clue.solve}, ${clue.display}) doesn't fit its display's shape: ${problem}`;
        }
        if (clue.hasHint && type.hint.kind === "none") {
            return `clue ${i} (${clue.solve}) has a hint, but its constraint's hint format is none`;
        }
        for (const value of (file.task && file.task.hints[i]) ?? []) {
            const back = scope.hintValue(type.hint, scope.hintNumbers(type.hint, value));
            if (back !== value) {
                return `the hint ${JSON.stringify(value)} of clue ${i} (${clue.solve}) doesn't fit its format (back: ${JSON.stringify(back)})`;
            }
        }
    }
    return null;
}

// the scenes of a sudoku's task and solution (with the task's clues), as the page draws them
function drawSudoku(scope, sudoku) {
    if ( !sudoku.hasTask) {
        return null;
    }
    return [scope.Renderer.draw(sudoku.task, 50), scope.Renderer.draw(sudoku.solutionWithTaskClues, 50)];
}

function runCase(scope, code) {
    reset(1);
    const start = performance.now();
    let snapshot;
    let drawing = null;
    let roundTripError = null;
    try {
        // a case can call seed(n) to start from another random seed, e.g. "(seed(3), Puzzles.x())",
        // and file(name) gives the text of test/files/<name>
        const caseScope = {...scope, seed: seedRandom, file: name => fs.readFileSync(path.join(TEST_DIR, "files", name), "utf8")};
        const result = new Function(...Object.keys(caseScope), `return (${code});`)(...Object.values(caseScope));
        const sudokus = captured.slice();
        for (const sudoku of Array.isArray(result) ? result : [result]) { // a case can return a sudoku or a list of them
            if (sudoku && sudoku.clues && !sudokus.includes(sudoku)) {
                sudokus.push(sudoku);
            }
        }
        snapshot = {sudokus: sudokus.map(snapshotSudoku)};
        for (const sudoku of sudokus) {
            roundTripError ??= roundTrip(scope, sudoku);
        }
        drawing = crypto.createHash("sha1").update(JSON.stringify(sudokus.map(sudoku => drawSudoku(scope, sudoku)))).digest("hex").slice(0, 16);
    } catch (error) {
        snapshot = {error: String(error)};
    }
    return {
        hash: crypto.createHash("sha1").update(JSON.stringify(snapshot)).digest("hex").slice(0, 16),
        drawing,
        puzzles: snapshot.sudokus ? snapshot.sudokus.length : 0,
        built: snapshot.sudokus ? snapshot.sudokus.filter(sudoku => sudoku.hasTask).length : 0,
        error: snapshot.error,
        roundTripError,
        ms: Math.round(performance.now() - start),
    };
}

async function workerMain() {
    const scope = await loadProject();
    parentPort.on("message", ({index, code}) => {
        parentPort.postMessage({index, result: runCase(scope, code)});
    });
    parentPort.postMessage({ready: true});
}

// ---- main thread: hands out the cases, shows progress, compares with golden.json ----

function formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

async function main() {
    const {cases} = await import("./cases.js");
    const args = process.argv.slice(2);
    const update = args.includes("--update");
    const withSlow = update || args.includes("--slow");
    const verbose = args.includes("--verbose");
    const jobsIndex = args.indexOf("--jobs");
    const jobsArg = jobsIndex >= 0 ? Number(args[jobsIndex + 1]) : NaN;
    const filter = args.find((arg, i) => !arg.startsWith("--") && !(jobsIndex >= 0 && i === jobsIndex + 1));

    const golden = fs.existsSync(GOLDEN_FILE) ? JSON.parse(fs.readFileSync(GOLDEN_FILE, "utf8")) : {};
    const selected = cases.fast.concat(withSlow ? cases.slow : []).filter(code => !filter || code.includes(filter));
    const jobs = Math.max(1, Math.min(selected.length, jobsArg > 0 ? jobsArg : os.availableParallelism()));

    const results = new Array(selected.length);
    const running = new Map(); // worker -> {code, start}
    let next = 0, done = 0, changed = 0, drawn = 0, added = 0, notSaved = 0;
    const totalStart = Date.now();
    const interactive = process.stdout.isTTY;

    // the progress line is redrawn in place; other output is printed above it
    function progressLine() {
        let longest = null;
        for (const run of running.values()) {
            if (longest === null || run.start < longest.start) {
                longest = run;
            }
        }
        let line = `[${String(done).padStart(String(selected.length).length)}/${selected.length}] ${formatTime(Date.now() - totalStart)}`;
        if (longest !== null) {
            line += `  running ${((Date.now() - longest.start) / 1000).toFixed(0)} s: ${longest.code}`;
        }
        return line.slice(0, (process.stdout.columns || 120) - 1);
    }
    function drawProgress() {
        if (interactive) {
            process.stdout.write("\r\x1b[2K" + progressLine());
        }
    }
    function print(text) {
        if (interactive) {
            process.stdout.write("\r\x1b[2K");
        }
        console.log(text);
        drawProgress();
    }

    function report(index, result) {
        const code = selected[index];
        const expected = golden[code];
        let status = "ok";
        if ( !expected) {
            status = "new";
            added++;
        } else if (expected.hash !== result.hash) {
            status = "CHANGED";
            changed++;
        } else if ((expected.drawing ?? null) !== result.drawing) {
            status = "DRAWN";
            drawn++;
        }
        if (result.roundTripError) {
            notSaved++;
            print(`SAVE     ${code}  (${result.roundTripError.slice(0, 200)})`);
        }
        if (status !== "ok" || verbose) {
            const details = result.error ? `error: ${result.error.slice(0, 100)}` : `${result.built}/${result.puzzles} built`;
            print(`${status.padEnd(8)} ${String(result.ms).padStart(6)} ms  ${code}  (${details})`);
        }
    }

    function finish(workers) {
        clearInterval(timer);
        workers.forEach(worker => worker.terminate());
        if (interactive) {
            process.stdout.write("\r\x1b[2K");
        }
        const seconds = ((Date.now() - totalStart) / 1000).toFixed(1);
        if (update) {
            const merged = {};
            for (const code of cases.fast.concat(cases.slow)) {
                const index = selected.indexOf(code);
                const result = index >= 0 ? results[index] : golden[code];
                if (result) {
                    merged[code] = {hash: result.hash, ...(result.drawing ? {drawing: result.drawing} : {}), puzzles: result.puzzles, built: result.built,
                        ...(result.error ? {error: result.error} : {})};
                }
            }
            fs.writeFileSync(GOLDEN_FILE, JSON.stringify(merged, null, 2) + "\n");
            console.log(`Wrote ${Object.keys(merged).length} cases to test/golden.json (${seconds} s, ${jobs} jobs).`);
            return;
        }
        const unchanged = selected.length - changed - drawn - added;
        console.log(`${unchanged} unchanged, ${changed} changed, ${drawn} drawn differently, ${added} without a golden result, in ${seconds} s (${jobs} jobs).`);
        if (notSaved > 0) {
            console.log(`${notSaved} cases don't load back the same from a puzzle file (SAVE above).`);
        }
        if (changed > 0 || drawn > 0 || added > 0 || notSaved > 0) {
            process.exitCode = 1;
        }
    }

    function sendNext(worker) {
        if (next >= selected.length) {
            running.delete(worker);
            return;
        }
        const index = next++;
        running.set(worker, {code: selected[index], start: Date.now()});
        worker.postMessage({index, code: selected[index]});
    }

    const timer = setInterval(drawProgress, 1000);
    const workers = [];
    for (let i = 0; i < jobs; i++) {
        const worker = new Worker(new URL(import.meta.url));
        workers.push(worker);
        worker.on("message", message => {
            if ( !message.ready) {
                results[message.index] = message.result;
                done++;
                report(message.index, message.result);
            }
            sendNext(worker);
            drawProgress();
            if (done === selected.length) {
                finish(workers);
            }
        });
        worker.on("error", error => {
            clearInterval(timer);
            workers.forEach(other => other.terminate());
            console.error("\n" + (error && error.stack || error));
            process.exitCode = 1;
        });
    }
    if (selected.length === 0) {
        finish(workers);
    }
}

if (isMainThread) {
    main();
} else {
    workerMain();
}
