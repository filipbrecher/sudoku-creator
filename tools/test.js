// Puzzle regression test.
// Builds every case from tools/cases.js with the same fixed random seed and compares the result with
// tools/golden.json, so a refactor can be checked to not change any generated puzzle.
//
//   npm test                    compile, then run the fast cases
//   npm run test:slow           also run the slow cases (takes several minutes)
//   npm run test:update         compile, then write the current results of all cases into tools/golden.json
//   node tools/test.js <text>   only run the cases whose code contains <text> (add --slow to include slow ones)
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const GOLDEN_FILE = path.join(__dirname, "golden.json");
const cases = require("./cases.js");

const args = process.argv.slice(2);
const update = args.includes("--update");
const withSlow = update || args.includes("--slow");
const filter = args.find(arg => !arg.startsWith("--"));

// Loads the compiled scripts in the order index.html lists them, into one sandbox.
// The sandbox gets a stand-in DOM (any property or call returns itself), a quiet console,
// a seedable Math.random and a fake clock, so the results don't depend on the browser or the machine's speed.
function loadProject() {
    const dom = new Proxy(function () {}, {
        get: (target, key) => key === Symbol.toPrimitive ? () => 0 : key === "length" ? 0 : dom,
        apply: () => dom,
        construct: () => dom,
        set: () => true,
    });
    const quietConsole = {log() {}, info() {}, warn() {}, error() {}, table() {}, time() {}, timeEnd() {}};
    const context = vm.createContext({console: quietConsole, document: dom, window: dom, getComputedStyle: dom});

    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    for (const [, file] of html.matchAll(/<script src="(src\/[^"]+\.js)"/g)) {
        vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), context, {filename: file});
    }
    vm.runInContext(`
        // RegionCreator stops by elapsed time; every clock read advances the fake clock by 0.01 ms instead
        let __clock = 0;
        Date = class FakeDate {
            constructor() { __clock += 0.01; this.time = __clock; }
            getTime() { return this.time; }
            static now() { return __clock += 0.01; }
        };
        globalThis.__reset = function (seed) {
            __clock = 0;
            let state = seed >>> 0;
            Math.random = () => {
                state = (state * 1664525 + 1013904223) >>> 0;
                return state / 4294967296;
            };
            globalThis.__captured = [];
        };
        // batch functions don't return their sudokus, they hand them to a Creator
        const __nextSudoku = Object.getOwnPropertyDescriptor(Creator.prototype, "nextSudoku");
        Object.defineProperty(Creator.prototype, "nextSudoku", {
            set(sudoku) { globalThis.__captured.push(sudoku); __nextSudoku.set.call(this, sudoku); },
            configurable: true,
        });
        Builder.doPrint = false;
        Builder.doPrintEach = false;
    `, context, {filename: "tools/test.js (setup)"});
    return context;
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

function runCase(context, code) {
    context.__reset(1);
    const start = Date.now();
    let snapshot;
    try {
        const result = vm.runInContext(code, context, {filename: "case"});
        const sudokus = context.__captured.slice();
        if (result && result.clues && !sudokus.includes(result)) {
            sudokus.push(result);
        }
        snapshot = {sudokus: sudokus.map(snapshotSudoku)};
    } catch (error) {
        snapshot = {error: String(error)};
    }
    const json = JSON.stringify(snapshot);
    return {
        hash: crypto.createHash("sha1").update(json).digest("hex").slice(0, 16),
        puzzles: snapshot.sudokus ? snapshot.sudokus.length : 0,
        built: snapshot.sudokus ? snapshot.sudokus.filter(sudoku => sudoku.hasTask).length : 0,
        error: snapshot.error,
        ms: Date.now() - start,
    };
}

function main() {
    const golden = fs.existsSync(GOLDEN_FILE) ? JSON.parse(fs.readFileSync(GOLDEN_FILE, "utf8")) : {};
    const selected = cases.fast.concat(withSlow ? cases.slow : []).filter(code => !filter || code.includes(filter));
    const context = loadProject();

    const results = {};
    let changed = 0, added = 0;
    const totalStart = Date.now();
    for (const code of selected) {
        const result = results[code] = runCase(context, code);
        const expected = golden[code];
        let status = "ok";
        if ( !expected) {
            status = "new";
            added++;
        } else if (expected.hash !== result.hash) {
            status = "CHANGED";
            changed++;
        }
        const details = result.error ? `error: ${result.error.slice(0, 100)}` : `${result.built}/${result.puzzles} built`;
        if (status !== "ok" || args.includes("--verbose")) {
            console.log(`${status.padEnd(8)} ${String(result.ms).padStart(6)} ms  ${code}  (${details})`);
        }
    }
    const seconds = ((Date.now() - totalStart) / 1000).toFixed(1);

    if (update) {
        const merged = {};
        for (const code of cases.fast.concat(cases.slow)) {
            const result = results[code] || golden[code];
            if (result) {
                merged[code] = {hash: result.hash, puzzles: result.puzzles, built: result.built, ...(result.error ? {error: result.error} : {})};
            }
        }
        fs.writeFileSync(GOLDEN_FILE, JSON.stringify(merged, null, 2) + "\n");
        console.log(`Wrote ${Object.keys(merged).length} cases to tools/golden.json (${seconds} s).`);
        return;
    }
    const unchanged = selected.length - changed - added;
    console.log(`${unchanged} unchanged, ${changed} changed, ${added} without a golden result, in ${seconds} s.`);
    if (changed > 0 || added > 0) {
        process.exitCode = 1;
    }
}

main();
