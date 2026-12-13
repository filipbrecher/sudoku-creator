// Editor test: changes puzzle files the way the editor's clue functions do (src/editor/clues.ts) and checks that the
// engine still reads, draws, validates and builds them.
//
//   npm run test:editor
import fs from "fs";
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = async file => import(pathToFileURL(path.join(ROOT, "build", file)).href);
const {Engine} = await load("engine/engine.js");
const {Log} = await load("log.js");
const {Patterns} = await load("catalog/patterns.js");
const Clues = await load("editor/clues.js");
const sets = await load("editor/clueSets.js");
const Puzzle = await load("editor/puzzle.js");
const {removeCells} = await load("editor/puzzle.js");
const {solvable} = await load("editor/solveBar.js");
const Keep = await load("editor/solutionKeep.js");
Log.echo = null;

let failed = 0;
let id = 0;
function ask(request) {
    const answer = Engine.handle({id: ++id, ...request});
    if (answer.error) {
        throw new Error(`${answer.error.kind}: ${answer.error.message}`);
    }
    return answer.result;
}
function check(name, test) {
    let problem;
    try {
        problem = test();
    } catch (error) {
        problem = `error: ${error.message}`;
    }
    if (typeof problem === "string") {
        failed++;
        console.log(`FAIL  ${name}: ${problem}`);
    } else {
        console.log(`ok    ${name}`);
    }
}
const copy = value => JSON.parse(JSON.stringify(value));
// the same data, whatever the order of the keys
const canonical = value => JSON.stringify(value, (_, v) => v !== null && typeof v === "object" && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(key => [key, v[key]])) : v);
const template = name => ask({type: "read", text: fs.readFileSync(path.join(ROOT, "data", "templates", name), "utf8")}).file;
const catalog = ask({type: "catalog"}).catalog;
const type = name => catalog.clueTypes.find(type => type.name === name);
// the file survives what the editor does with it: written, read back the same, and drawn
function roundTrip(file) {
    const back = ask({type: "read", text: ask({type: "write", file}).text}).file;
    if (canonical(back) !== canonical(file)) {
        return "not read back the same";
    }
    const task = file.task ?? {numbers: file.definition.cells.map(() => null), clues: file.definition.clues.map(() => true), hints: file.definition.clues.map(() => null)};
    const scene = ask({type: "draw", file: {...file, task}, state: "task", cellSize: 30}).scene;
    return scene.items.length > 0 ? true : "nothing drawn";
}

const base = template("4x4.json");
const templateClues = base.definition.clues.length;

check("a placed clue: general solve, first display, forced; with a hint not part of the rules", () => {
    const killer = Clues.newClue(type("killer"), [0, 1]);
    const thermometer = Clues.newClue(type("thermometer"), [0, 1]);
    const normal = Clues.newClue(type("normal"), [0, 5]);
    if (killer.solve !== "killer.digitsRepeat" || killer.display !== "killer" || killer.default || !killer.forced || !killer.hasHint) {
        return `killer: ${JSON.stringify(killer)}`;
    }
    if (thermometer.solve !== "thermometer" || thermometer.display !== "thermometer" || !thermometer.default || !thermometer.forced) {
        return `thermometer: ${JSON.stringify(thermometer)}`;
    }
    return normal.default && !normal.hasHint ? true : `normal: ${JSON.stringify(normal)}`;
});

check("killer comes with no repeats; its clue is killer.digitsRepeat (with a companion)", () => {
    const killer = type("killer");
    if ( !killer.noRepeats || catalog.clueTypes.some(type => type.name === "killerRepeat")) {
        return JSON.stringify(killer);
    }
    const clue = Clues.newClue(killer, [0, 1]);
    return clue.solve === "killer.digitsRepeat" && Clues.typeOf(catalog, clue.solve)?.name === "killer" ? true : JSON.stringify(clue);
});

check("a killer with a hand-made hint: task entries, validate, round trip", () => {
    const file = copy(base);
    const index = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    Clues.setClueHint(file, index, [3]);
    if (file.task.clues.length !== file.definition.clues.length || JSON.stringify(file.task.hints[index]) !== "[3]") {
        return "task entries wrong";
    }
    // givens 1 2 / 3 4 in the first row make the 4x4 unique enough to check that the killer is applied
    const result = ask({type: "validate", file});
    if (result.solutionCount !== 2) {
        return `${result.solutionCount} solutions (expected more than one)`;
    }
    Clues.setClueHint(file, index, [99]);
    if (ask({type: "validate", file}).solutionCount !== 0) {
        return "a sum of 99 should have no solution";
    }
    return roundTrip(file);
});

check("hint text both ways", () => {
    const killer = type("killer").hint;
    const parsed = Clues.parseHint(killer, "12 | 15");
    if (JSON.stringify(parsed.values) !== "[12,15]" || Clues.hintText(killer, parsed.values) !== "12 | 15") {
        return JSON.stringify(parsed);
    }
    if ( !("error" in Clues.parseHint(killer, "x")) || Clues.parseHint(killer, " ").values !== null) {
        return "bad text accepted";
    }
    const numbers = catalog.clueTypes.find(type => type.hint.kind === "numbers");
    if (numbers) {
        const values = Clues.parseHint(numbers.hint, Array(numbers.hint.count.min).fill(3).join(" ")).values;
        if (values === null || Clues.hintText(numbers.hint, values) !== Array(numbers.hint.count.min).fill(3).join(" ")) {
            return `${numbers.name}: ${JSON.stringify(values)}`;
        }
    }
    return true;
});

check("possible hints guide the builder; the task's hint is its own", () => {
    const file = copy(base);
    const index = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    if (Clues.setPossibleHints(file, index, [7]) !== null || !file.definition.clues[index].default) {
        return "not guiding";
    }
    // (the task's hint isn't held to the possible hints)
    if (Clues.setClueHint(file, index, [5]) !== null || JSON.stringify(Clues.clueHint(file, index)) !== "[5]") {
        return "the task's hint not set";
    }
    const built = ask({type: "build", file: {...copy(file), task: undefined}});
    if ( !built.built) {
        return "not built";
    }
    const sum = built.file.solution.numbers[0] + built.file.solution.numbers[1];
    if (sum !== 7 || JSON.stringify(built.file.task.hints[index]) !== "[7]") {
        return `the solution's sum is ${sum}, the built task's hint ${JSON.stringify(built.file.task.hints[index])}`;
    }
    if (Clues.setPossibleHints(file, index, null) !== null || file.definition.clues[index].default || file.definition.clues[index].defaultHints !== null) {
        return "still guiding";
    }
    const arrow = Clues.addClues(file, [Clues.newClue(type("sumArrow"), [5, 6])]);
    Clues.setHintPos(file, arrow, 4);
    if ( !file.definition.clues[arrow].default || Clues.setPossibleHints(file, arrow, [3]) === null) {
        return "a clue with a hint cell doesn't always guide the builder";
    }
    return roundTrip(file);
});

check("a file's clue flags are fitted: a hint cell or no hint guides the builder, another hint only with possible hints", () => {
    const file = copy(base);
    const killer = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    const arrow = Clues.addClues(file, [Clues.newClue(type("sumArrow"), [5, 6])]);
    file.definition.clues[arrow].hintPos = 4;
    file.definition.clues[killer].default = true; // (without possible hints)
    Puzzle.fitClueFlags(file);
    return !file.definition.clues[killer].default && file.definition.clues[arrow].default ? true : "not fitted";
});

check("a new task: every clue, the hint of a clue with a single possible hint", () => {
    const file = copy(base);
    const one = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    const two = Clues.addClues(file, [Clues.newClue(type("killer"), [2, 3])]);
    Clues.setPossibleHints(file, one, [5]);
    Clues.setPossibleHints(file, two, [5, 6]);
    const task = Puzzle.emptyTask(file);
    return task.clues.every(on => on) && JSON.stringify(task.hints[one]) === "[5]" && task.hints[two] === null ? true : JSON.stringify(task.hints);
});

check("any clue can leave the task (forced only binds building)", () => {
    const file = copy(base);
    const index = Clues.addClues(file, [Clues.newClue(type("thermometer"), [0, 1, 2])]);
    return Clues.setInTask(file, index, false) === null && !file.task.clues[index] ? true : "refused";
});

check("a change of the rules fits the task's givens to the cells", () => {
    const file = copy(base);
    file.task = Puzzle.emptyTask(file);
    file.task.numbers[0] = [1, 2];
    file.task.numbers[1] = 3;
    file.definition.cells[0] = [2, 3, 4];
    file.definition.cells[1] = [1, 2];
    Puzzle.fitGivens(file);
    return file.task.numbers[0] === 2 && file.task.numbers[1] === null ? true : JSON.stringify(file.task.numbers.slice(0, 2));
});

check("a hint cell", () => {
    const file = copy(base);
    const index = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    Clues.setClueHint(file, index, [3]);
    if (Clues.setHintPos(file, index, 4) !== null || file.task.numbers[4] !== 3 || file.task.hints[index] !== null) {
        return `hint not moved: ${JSON.stringify(file.task)}`;
    }
    if (JSON.stringify(Clues.clueHint(file, index)) !== "[3]") {
        return "hint not read from the cell";
    }
    Clues.setHintPos(file, index, null);
    return file.task.numbers[4] === null && JSON.stringify(file.task.hints[index]) === "[3]" ? true : "hint not moved back";
});

check("a hint cell holds only numbers its cell can hold, from 1 to 31", () => {
    const file = copy(base);
    const index = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    Clues.setClueHint(file, index, [7]);
    // the cell holds 1-4: the hint 7 doesn't fit, so it is left out
    if (Clues.setHintPos(file, index, 4) !== null || file.definition.clues[index].hintPos !== 4 || Clues.clueHint(file, index) !== null) {
        return `7 put in a cell of 1-4: ${JSON.stringify(Clues.clueHint(file, index))}`;
    }
    if (Clues.setClueHint(file, index, [7]) === null || Clues.setClueHint(file, index, [40]) === null) {
        return "a hint the cell can't hold accepted";
    }
    Clues.letHintCellHoldAll(file, index);
    if (Clues.setClueHint(file, index, [7]) !== null || file.task.numbers[4] !== 7 || Clues.setClueHint(file, index, [32]) === null) {
        return `after letting it hold 1-31: ${JSON.stringify(file.definition.cells[4])}`;
    }
    return Clues.setHintPos(file, index, 9999) !== null ? true : "a place that isn't a cell accepted";
});

check("sets of clues: a sudoku's rows, columns and boxes on a square", () => {
    const Sets = sets;
    const file = copy(base); // 4x4
    const wrong = Sets.squareOf(file, [0, 1, 4]);
    const square = Sets.squareOf(file, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    if ( !("error" in wrong) || "error" in square || square.size !== 4) {
        return `squareOf: ${JSON.stringify(wrong)} ${JSON.stringify(square)}`;
    }
    const sudoku = Sets.CLUE_SETS.find(set => set.name === "sudoku");
    if (sudoku.options(6).map(o => o.value).join(" ") !== "2x3 3x2 none" || sudoku.options(4).map(o => o.value).join(" ") !== "2x2 none") {
        return `options: ${JSON.stringify(sudoku.options(6))}`;
    }
    const made = sudoku.make(square.square, 4, "2x2");
    const boxes = made.clues.filter(clue => clue.display === "normal").map(clue => clue.region.join(","));
    if (made.clues.length !== 12 || boxes.join(" ") !== "0,1,4,5 2,3,6,7 8,9,12,13 10,11,14,15") {
        return JSON.stringify(made.clues.map(clue => clue.region));
    }
    file.definition.clues = [];
    file.task = undefined;
    Clues.addClues(file, made.clues);
    return roundTrip(file);
});

check("number displays: a mapped one, its texts, overlaps, drawn with the other cells as usual", () => {
    const file = copy(base);
    const mapped = Clues.addNumberDisplay(file, "default.mapped", [0, 1]);
    Clues.setMappedText(file, mapped, 2, "B");
    const texts = file.definition.numberDisplays[mapped].parameters;
    if (texts.length !== 31 || texts[0] !== "1" || texts[1] !== "B") {
        return `texts: ${JSON.stringify(texts)}`;
    }
    const plain = Clues.addNumberDisplay(file, "default", [1, 5]);
    const overlaps = Clues.numberOverlaps(file, plain);
    if (overlaps.length !== 1 || overlaps[0].index !== mapped || overlaps[0].cells.join() !== "1") {
        return `overlaps: ${JSON.stringify(overlaps)}`;
    }
    Clues.setNumberDisplay(file, plain, "default.mapped");
    if (file.definition.numberDisplays[plain].parameters?.length !== 31) {
        return "no texts after becoming mapped";
    }
    file.definition.numberDisplays.pop();
    file.task = {numbers: file.definition.cells.map((_, id) => id === 1 ? 2 : id === 2 ? 3 : null), clues: file.definition.clues.map(() => true), hints: file.definition.clues.map(() => null)};
    const scene = ask({type: "draw", file, state: "task", cellSize: 30}).scene;
    const shown = (JSON.stringify(scene).match(/"text":"[^"]*"/g) ?? []).map(text => text.slice(8, -1)).join(" ");
    if ( !/\bB\b/.test(shown) || !/\b3\b/.test(shown)) {
        return `drawn: ${shown}`;
    }
    return roundTrip(file);
});

check("a clue with a hint cell (not part of the rules) builds: the solution's hint cell is its hint", () => {
    for (let i = 0; i < 10; i++) {
        const file = copy(base);
        file.task = undefined;
        const index = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
        Clues.setHintPos(file, index, 10);
        const built = ask({type: "build", file: {...file, task: undefined}});
        if ( !built.built) {
            return "not built";
        }
        const numbers = built.file.solution.numbers;
        if (numbers[0] + numbers[1] !== numbers[10]) {
            return `the solution's hint cell is ${numbers[10]}, the sum ${numbers[0] + numbers[1]}`;
        }
    }
    return true;
});

check("warnings: a rule's number of cells, a drawing that doesn't fit, a hint drawn outside the grid", () => {
    const file = copy(base); // 4x4, no room around the grid
    const kropki = Clues.addClues(file, [Clues.newClue(type("kropki"), [8, 9, 10])]);
    const problems = Clues.clueProblems(catalog, file, kropki);
    if (problems.length !== 2 || !/needs two cells; it has 3 cells/.test(problems[1])) {
        return `kropki: ${JSON.stringify(problems)}`;
    }
    const xsum = Clues.addClues(file, [Clues.newClue(type("xSum"), [0, 1, 2, 3])]);
    if ( !/outside the grid/.test(Clues.clueProblems(catalog, file, xsum).join(" "))) {
        return `xsum: ${JSON.stringify(Clues.clueProblems(catalog, file, xsum))}`;
    }
    Clues.setHintPos(file, xsum, 15);
    if (Clues.clueProblems(catalog, file, xsum).length !== 0) {
        return `xsum with a hint cell: ${JSON.stringify(Clues.clueProblems(catalog, file, xsum))}`;
    }
    // a cell before the first: the warning offers it as the hint cell, but only for a hint that fits a cell
    const inner = copy(base);
    const sandwich = Clues.addClues(inner, [Clues.newClue(type("sandwich"), [5, 6, 7])]);
    if ( !/edge of the cells.*Use r2c1 \(before it\)/.test(Clues.clueProblems(catalog, inner, sandwich).join(" "))) {
        return `sandwich: ${JSON.stringify(Clues.clueProblems(catalog, inner, sandwich))}`;
    }
    const oddEven = catalog.clueTypes.find(t => t.hint.kind === "numbers" && t.shape === "outside");
    if (oddEven !== undefined) {
        const pair = Clues.addClues(inner, [Clues.newClue(oddEven, [9, 10, 11])]);
        if (/Use r3c1/.test(Clues.clueProblems(catalog, inner, pair).join(" "))) {
            return `${oddEven.name}: its hint can't be in a cell, yet the warning offers one`;
        }
    }
    const good = Clues.addClues(file, [Clues.newClue(type("kropki"), [12, 13])]);
    return Clues.clueProblems(catalog, file, good).length === 0 ? true : "a fine kropki warned about";
});

check("check: a clue with a hint cell counts, given or not; one with an unknown hint is left out", () => {
    const file = copy(base); // 4x4
    const arrow = Clues.addClues(file, [Clues.newClue(type("sumArrow"), [1, 2])]);
    Clues.setHintPos(file, arrow, 0);
    const killer = Clues.addClues(file, [Clues.newClue(type("killer"), [8, 9])]);
    file.task = Puzzle.emptyTask(file);
    const {file: checked, leftOut} = solvable(file);
    return checked.task.clues[arrow] && !checked.task.clues[killer] && leftOut === 1 ? true
        : `arrow ${checked.task.clues[arrow]}, killer ${checked.task.clues[killer]}, ${leftOut} left out`;
});

check("warnings: an arrow drawn from its hint cell, without one or with one of its own cells", () => {
    const file = copy(base); // 4x4
    const arrow = Clues.addClues(file, [Clues.newClue(type("sumArrow"), [0, 1, 2])]);
    if ( !/without a hint cell/.test(Clues.clueProblems(catalog, file, arrow).join(" "))) {
        return `no hint cell: ${JSON.stringify(Clues.clueProblems(catalog, file, arrow))}`;
    }
    Clues.setHintPos(file, arrow, 0);
    if ( !/Its hint cell \(r1c1\) is one of its own cells/.test(Clues.clueProblems(catalog, file, arrow).join(" "))) {
        return `own cell: ${JSON.stringify(Clues.clueProblems(catalog, file, arrow))}`;
    }
    Clues.setRegion(file, arrow, [1, 2]);
    return Clues.clueProblems(catalog, file, arrow).length === 0 ? true : `fine: ${JSON.stringify(Clues.clueProblems(catalog, file, arrow))}`;
});

check("grid size: growing and then shrinking a side gives the same puzzle back; shrinking takes the line away", () => {
    const file = copy(base);
    file.task = undefined;
    const killer = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    Clues.setHintPos(file, killer, 10);
    Clues.addGroup(file, type("kropki"), "neighbors", [12, 13, 14, 15], [[12, 13], [13, 14], [14, 15]]);
    Clues.addDisplay(file, "parity.even", [5]);
    Clues.addNumberDisplay(file, "default.mapped", [15]);
    file.definition.render.scope = {from: {y: 0, x: 0}, to: {y: 3, x: 3}};
    const built = ask({type: "build", file: {...file, task: undefined}}).file; // (as the editor builds: from the definition)
    for (const side of ["top", "bottom", "left", "right"]) {
        const grown = copy(built);
        if (Puzzle.resizeGrid(grown, side, 1) !== null || grown.definition.height * grown.definition.width !== 20) {
            return `${side}: not grown`;
        }
        roundTrip(grown);
        const moved = grown.definition.clues[killer];
        const expected = side === "top" ? [4, 5] : side === "left" ? [1, 2] : [0, 1];
        if (moved.region.join() !== expected.join()) {
            return `${side}: the killer is on ${moved.region}`;
        }
        if (Puzzle.edgeLoss(grown, side).cells !== 0 || Puzzle.resizeGrid(grown, side, -1) !== null) {
            return `${side}: the new line isn't empty`;
        }
        if (JSON.stringify(grown) !== JSON.stringify(built)) {
            return `${side}: grown and shrunk isn't the same`;
        }
    }
    // the top row holds the killer's cells: taking it away takes the killer (and its kropki-free cells) with it
    const shrunk = copy(built);
    const loss = Puzzle.edgeLoss(shrunk, "top");
    Puzzle.resizeGrid(shrunk, "top", -1);
    if (loss.cells !== 4 || loss.clues < 1 || shrunk.definition.height !== 3 || shrunk.definition.clues.some(clue => clue.solve.startsWith("killer"))) {
        return `top taken away: ${JSON.stringify(loss)}`;
    }
    return roundTrip(shrunk);
});

check("variants (Sets of clues): their clues on an area, a hand-made task kept, outside ones with room", () => {
    const file = copy(base); // 4x4 with a hand-made task
    file.task = {numbers: file.definition.cells.map((_, id) => id === 0 ? 1 : null), clues: file.definition.clues.map(() => true), hints: file.definition.clues.map(() => null)};
    const all = file.definition.cells.map((_, id) => id);
    const clues = file.definition.clues.length;
    const kropki = ask({type: "addVariant", file, variant: "kropki", area: all, options: {tries: 1}});
    if (kropki.problem !== null || kropki.added !== 24 || kropki.file.definition.clues.length !== clues + 24) {
        return `kropki: ${kropki.problem} ${kropki.added}`;
    }
    if (kropki.file.task.numbers[0] !== 1 || kropki.file.task.clues.length !== clues + 24 || roundTrip(kropki.file) !== true) {
        return "kropki: the hand-made task isn't kept";
    }
    const diagonal = ask({type: "addVariant", file, variant: "diagonal", area: [0, 1, 4], options: {}});
    if (diagonal.problem === null || !/rectangle/.test(diagonal.problem)) {
        return `diagonal on three cells: ${diagonal.problem}`;
    }
    const roomy = copy(base);
    for (const side of ["top", "bottom", "left", "right"]) {
        Puzzle.resizeGrid(roomy, side, 1);
    }
    const cells = roomy.definition.cells.map((cell, id) => cell === null ? null : id).filter(id => id !== null);
    const sandwich = ask({type: "addVariant", file: roomy, variant: "sandwich", area: cells, options: {tries: 3}});
    const warned = sandwich.file.definition.clues.filter((_, index) => Clues.clueProblems(catalog, sandwich.file, index).length > 0);
    if (sandwich.problem !== null || sandwich.added === 0 || warned.length > 0) {
        return `sandwich: ${sandwich.problem} ${sandwich.added} ${warned.length} with warnings`;
    }
    return ask({type: "build", file: {...sandwich.file, task: undefined}}).built ? true : "the sandwich puzzle didn't build";
});

check("a clue drawn further out (increaseMargin) draws without a hint too", () => {
    const file = copy(base);
    Puzzle.resizeGrid(file, "left", 1);
    Clues.addClues(file, [Clues.newClue(type("childSudoku"), [1, 2, 3, 4])]);
    ask({type: "draw", file: Puzzle.fileToDraw(file), state: "task", cellSize: 30});
    return true;
});

check("solutionHints: the hint of every clue for the solution, as building works it out", () => {
    const file = copy(base);
    file.task = undefined;
    const killer = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1, 2])]);
    const built = ask({type: "build", file}).file;
    const hints = ask({type: "solutionHints", file: built}).hints;
    const numbers = built.solution.numbers;
    const sum = numbers[0] + numbers[1] + numbers[2];
    if (JSON.stringify(hints[killer]) !== JSON.stringify([sum]) || hints.some((hint, i) => !built.definition.clues[i].hasHint && hint !== null)) {
        return `killer ${JSON.stringify(hints[killer])}, sum ${sum}`;
    }
    return true;
});

check("numbers can't repeat: the companion clue", () => {
    const file = copy(base);
    const index = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 5])]);
    if (Clues.noRepeatClue(file, index) !== -1) {
        return "found one before adding";
    }
    Clues.addClues(file, [Clues.noRepeatCompanion([5, 0])]);
    const companion = Clues.noRepeatClue(file, index);
    if (companion === -1) {
        return "not found";
    }
    Clues.removeClues(file, [companion]);
    return file.definition.clues.length === templateClues + 1 ? roundTrip(file) : "not removed";
});

check("a kropki group: made, regenerated keeping clues, built, removed", () => {
    const file = copy(base);
    const all = file.definition.cells.map((_, i) => i);
    const regions = Clues.groupRegions(file, Patterns.neighbors.regions, all);
    if (regions.length !== 24) {
        return `${regions.length} pairs`;
    }
    const group = Clues.addGroup(file, type("kropki"), "neighbors", all, regions);
    const first = file.definition.clues.findIndex(clue => clue.group === group);
    file.definition.clues[first].display = "kropki.inOneCellGap"; // a change of one clue survives regenerating
    const kept = file.definition.clues[first].region.join(",");
    const top = [0, 1, 2, 3, 4, 5, 6, 7];
    Clues.regenerateGroup(file, group, type("kropki"), "neighbors", top, Clues.groupRegions(file, Patterns.neighbors.regions, top));
    const clues = file.definition.clues.filter(clue => clue.group === group);
    if (clues.length !== 10) {
        return `${clues.length} clues after regenerating`;
    }
    const same = clues.find(clue => clue.region.join(",") === kept);
    if ( !same || same.display !== "kropki.inOneCellGap") {
        return "the changed clue wasn't kept";
    }
    const trip = roundTrip(file);
    if (trip !== true) {
        return trip;
    }
    if ( !ask({type: "build", file: copy(file)}).built) {
        return "not built";
    }
    Clues.removeGroup(file, group);
    return file.definition.clues.length === templateClues && file.definition.groups.length === 0 ? true : "not removed";
});

check("a group's clue keeps its cells; a group left without clues goes", () => {
    const file = copy(base);
    const area = [0, 1, 4, 5];
    const group = Clues.addGroup(file, type("kropki"), "neighbors", area, Clues.groupRegions(file, Patterns.neighbors.regions, area));
    const own = file.definition.clues.map((clue, i) => clue.group === group ? i : -1).filter(i => i !== -1);
    const before = file.definition.clues[own[0]].region.join(",");
    if (Clues.setRegion(file, own[0], [8, 9]) === null || file.definition.clues[own[0]].region.join(",") !== before) {
        return "the cells were changed";
    }
    Clues.removeClues(file, own);
    return file.definition.groups.length === 0 && file.definition.clues.every(clue => clue.group === null) ? roundTrip(file) : "the empty group stayed";
});

check("a second group's index follows when the first goes", () => {
    const file = copy(base);
    const all = file.definition.cells.map((_, i) => i);
    Clues.addGroup(file, type("kropki"), "neighbors", all, Clues.groupRegions(file, Patterns.neighbors.regions, all));
    Clues.addGroup(file, type("anti"), "moves.knight", all, Clues.groupRegions(file, Patterns["moves.knight"].regions, all));
    Clues.removeGroup(file, 0);
    return file.definition.groups.length === 1 && file.definition.groups[0].constraint === "anti"
        && file.definition.clues.every(clue => clue.group === null || clue.group === 0) ? roundTrip(file) : JSON.stringify(file.definition.groups);
});

check("another solve: the hint goes when the new one has none", () => {
    const file = copy(base);
    const index = Clues.addClues(file, [Clues.newClue(type("killer"), [0, 1])]);
    Clues.setClueHint(file, index, [3]);
    Clues.setSolve(file, index, "normal", type("normal"));
    const clue = file.definition.clues[index];
    return clue.default && !clue.hasHint && file.task.hints[index] === null ? roundTrip(file) : JSON.stringify(clue);
});

check("a custom display and removing cells under clues", () => {
    const file = copy(base);
    Clues.addDisplay(file, "renban.greyBackground", [0, 1, 2]);
    const index = Clues.addClues(file, [Clues.newClue(type("thermometer"), [0, 4, 8])]);
    removeCells(file, [4]);
    if (JSON.stringify(file.definition.clues[index].region) !== "[0,8]") {
        return "the clue kept the removed cell";
    }
    return roundTrip(file);
});

check("a change of the task keeps the solution only if the task got stricter and still fits it", () => {
    let file;
    for (let i = 0; i < 20 && file === undefined; i++) {
        const start = copy(base);
        start.task = undefined;
        Clues.addClues(start, [Clues.newClue(type("killer"), [0, 1]), Clues.newClue(type("thermometer"), [4, 5])]);
        start.definition.clues[start.definition.clues.length - 2].forced = false;
        const built = ask({type: "build", file: start}).file;
        if (built.task && built.task.clues[built.definition.clues.length - 2]) {
            file = built;
        }
    }
    if (file === undefined) {
        return "no task with the killer built";
    }
    const killer = file.definition.clues.length - 2;
    const thermo = file.definition.clues.length - 1;
    const hints = ask({type: "solutionHints", file}).hints;
    const solution = file.solution.numbers;
    const hidden = file.task.numbers.findIndex((value, id) => value === null && file.definition.cells[id] !== null);
    const shown = file.task.numbers.findIndex(value => value !== null);
    const keeps = change => {
        const after = copy(file);
        change(after);
        return Keep.keepsSolution(file, after, hints);
    };
    const other = n => n % 4 + 1;
    const results = {
        reveal: keeps(f => f.task.numbers[hidden] = solution[hidden]),
        revealTwo: keeps(f => f.task.numbers[hidden] = [solution[hidden], other(solution[hidden])]),
        wrongGiven: !keeps(f => f.task.numbers[hidden] = other(solution[hidden])),
        hideGiven: !keeps(f => f.task.numbers[shown] = null),
        hideClue: !keeps(f => f.task.clues[killer] = false),
        wrongHint: !keeps(f => f.task.hints[killer] = [hints[killer][0] + 1]),
        noHint: !keeps(f => f.task.hints[killer] = null),
    };
    // a clue put in again: kept with the solution's hint, not with another
    const without = copy(file);
    without.task.clues[killer] = false;
    const back = copy(without);
    back.task.clues[killer] = true;
    results.clueBack = Keep.keepsSolution(without, back, hints);
    back.task.hints[killer] = [hints[killer][0] + 1];
    results.clueBackWrong = !Keep.keepsSolution(without, back, hints);
    results.unknownHints = !Keep.keepsSolution(without, copy(back), null);
    const otherHint = copy(without);
    otherHint.task.hints[killer] = [99]; // (a clue that isn't in the task can have any hint)
    results.hiddenClueHint = Keep.keepsSolution(without, otherHint, hints);
    // a clue without a hint put in: kept only if the solution has it (built with it)
    const noThermo = copy(file);
    noThermo.task.clues[thermo] = false;
    const thermoBack = copy(noThermo);
    thermoBack.task.clues[thermo] = true;
    results.thermoBack = Keep.keepsSolution(noThermo, thermoBack, hints);
    noThermo.solution.clues[thermo] = false;
    thermoBack.solution.clues[thermo] = false;
    results.thermoNotObeyed = !Keep.keepsSolution(noThermo, thermoBack, hints);
    const wrong = Object.keys(results).filter(key => !results[key]);
    return wrong.length === 0 ? true : `wrong: ${wrong.join(", ")}`;
});

check("solving a task: the solution has the task's clues that guide the builder, and ignores the possible hints", () => {
    const file = copy(base);
    file.task = undefined;
    const thermo = Clues.addClues(file, [Clues.newClue(type("thermometer"), [0, 1, 2])]);
    const killer = Clues.addClues(file, [Clues.newClue(type("killer"), [4, 5])]);
    const built = ask({type: "build", file}).file;
    const sum = built.solution.numbers[4] + built.solution.numbers[5];
    // the task: all of the solution as givens, the thermometer left out, the killer's possible hints not its hint
    const task = {numbers: [...built.solution.numbers], clues: built.definition.clues.map(() => true), hints: built.definition.clues.map(() => null)};
    task.clues[thermo] = false;
    task.hints[killer] = [sum];
    const definition = copy(built.definition);
    definition.clues[killer].default = true;
    definition.clues[killer].defaultHints = [sum === 3 ? 4 : 3];
    const solved = ask({type: "build", file: {format: built.format, version: built.version, name: null, definition, task}}).file;
    if (solved.solution === undefined) {
        return "not solved";
    }
    if (solved.solution.clues[thermo] || !solved.solution.clues[killer]) {
        return `the solution's clues: ${JSON.stringify(solved.solution.clues)}`;
    }
    const hints = ask({type: "solutionHints", file: solved}).hints;
    return JSON.stringify(hints[killer]) === JSON.stringify([sum]) ? true : `the killer's hint ${JSON.stringify(hints[killer])}, sum ${sum}`;
});

console.log(failed === 0 ? "All passed." : `${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
