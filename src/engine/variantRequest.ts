import { SudokuError } from "../errors.js";
import { Directions } from "../regions/directions.js";
import { PuzzleClue, PuzzleFile, PuzzleFiles } from "../storage/puzzleFile.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { VariantName, Variants } from "../variants/index.js";

// Adds a variant to a puzzle file (the editor's "Sets of clues"): its clues (and drawings) go on an area of the grid,
// as the generators add them, and come back as ordinary clues of the file. Only the definition is used: the variant
// may build a solution of its own while it picks its clues, but its hints and that solution are left out, so a
// hand-made task stays as it is (building works the hints out).

export type VariantOptions = {
    tries?: number, // how many times to try until the variant adds a clue (default 1)
    noGivens?: boolean, // the cells of its clues can't be givens (only for variants that allow it)
    diagonals?: boolean, // outside variants: also clues on the diagonals
};

// the variants that use the area's height and width (so the area must be a whole rectangle; a square for some)
const RECTANGLE: string[] = ["diagonal", "productInASquare", "pyramid", "clone", "extraRegion", "starProduct", "rossini"];

export function addVariantToFile(file: PuzzleFile, name: string, area: number[], options: VariantOptions):
        {file: PuzzleFile, added: number, problem: string | null} {
    if ( !Object.prototype.hasOwnProperty.call(Variants.all, name)) {
        throw new SudokuError("InvalidArgument", "addVariantToFile", `Unknown variant: ${name}`);
    }
    const variantName = <VariantName>name;
    const definition = file.definition;
    const width = definition.width;
    const ids = [...new Set(area)].sort((a, b) => a - b).filter(id => (definition.cells[id] ?? null) !== null);
    if (ids.length === 0) {
        return {file, added: 0, problem: "Select the cells of its area first."};
    }
    // the area's rectangle
    const ys = ids.map(id => Math.floor(id / width)), xs = ids.map(id => id % width);
    const top = Math.min(...ys), left = Math.min(...xs);
    const height = Math.max(...ys) - top + 1, areaWidth = Math.max(...xs) - left + 1;
    const rectangle = ids.length === height * areaWidth;
    const outside = Variants.isOutside(variantName);
    if ((outside || RECTANGLE.indexOf(name) !== -1) && !rectangle) {
        return {file, added: 0, problem: `${Variants.translate(variantName, "en")} needs a whole rectangle of cells.`};
    }
    // the normal regions (rows, columns, boxes, ...) inside the area, and whether numbers repeat in them
    const inArea = new Set(ids);
    const normalRegions = definition.clues
        .filter(clue => clue.solve.split(".")[0] === "normal" && clue.region.every(id => inArea.has(id)))
        .map(clue => [...clue.region]);
    let numbers = 0;
    ids.forEach(id => (definition.cells[id] ?? []).forEach(number => numbers |= 1 << (number - 1)));
    const digitsRepeat = normalRegions.some(region => region.length > BinaryUtils.countBits32(numbers));

    const base = PuzzleFiles.load({format: file.format, version: file.version, name: file.name, definition});
    const before = base.clues.length;
    const tries = Math.max(1, Math.min(50, Math.floor(options.tries ?? 1)));
    const noGivens = options.noGivens === true && Variants.canHaveNoGivens(variantName);
    let added = 0;
    let result = base;
    let problem: string | null = null;
    for (let i = 0; i < tries && added === 0; i++) {
        let sudoku = base.deepcopy();
        let ok: boolean;
        try {
            [sudoku, ok] = Variants.tryAdd(sudoku, variantName, {
                area: ids, height, width: areaWidth, normalRegions, digitsRepeat, noGivens,
                hasHintPos: false, directions: options.diagonals ? Directions.ALL_DIRS_8 : Directions.ALL_DIRS_4,
            });
        } catch (error) {
            problem = error instanceof SudokuError ? error.message : String(error);
            break;
        }
        if ( !ok) {
            problem = `${Variants.translate(variantName, "en")} can't be added here (see the log).`;
            break;
        }
        added = sudoku.clues.length - before;
        result = sudoku;
    }
    if (added === 0) {
        return {file, added: 0, problem: problem ?? `${Variants.translate(variantName, "en")} added no clue in ${tries} ${tries === 1 ? "try" : "tries"}.`};
    }
    // only what the variant added (and its builder settings): the file's own clues stay as they are
    const made = PuzzleFiles.save(result).definition;
    const newClues: PuzzleClue[] = made.clues.slice(before).map(clue => ({...clue, group: null}));
    const next: PuzzleFile = JSON.parse(JSON.stringify(file));
    const nextDefinition = next.definition;
    nextDefinition.clues.push(...newClues);
    nextDefinition.displays.push(...made.displays.slice(definition.displays.length));
    nextDefinition.numberDisplays.push(...made.numberDisplays.slice(definition.numberDisplays.length));
    nextDefinition.build.tries = made.build.tries;
    if (noGivens) {
        nextDefinition.taskCells = nextDefinition.taskCells.map((value, id) => made.taskCells[id] === "hidden" ? "hidden" : value);
    }
    for (const state of [next.task, next.solution]) {
        if (state) {
            newClues.forEach(() => {
                state.clues.push(true);
                state.hints.push(null);
            });
        }
    }
    return {file: next, added: newClues.length, problem: null};
}
