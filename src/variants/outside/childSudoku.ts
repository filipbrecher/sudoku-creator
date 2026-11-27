import { ChildSudoku } from "../../constraints/line/childSudoku.js";
import { Neighbors } from "../../constraints/line/neighbors.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { OutsideContext, OutsideVariant, checkRegions, emptyClueRegions } from "../variant.js";

const constraints = {
    childSudoku: ChildSudoku,
    neighbors: Neighbors.neighbors,
    neighbors2: Neighbors.neighbors2,
    neighbors3: Neighbors.neighbors3,
    neighbors4: Neighbors.neighbors4,
    neighbors5: Neighbors.neighbors5,
};

export function neighborsVariant(name: keyof typeof constraints): OutsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, normalRegions, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, areForced} = ctx;
        checkRegions(name, constraint, sudoku, regions, diagonalRegions);
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            normalRegions,
            digitsRepeat,
            true,
            constraint.solve,
            constraint.solveDigitsRepeat,
            regions,
            {
                levels,
                display: Display.line.displayIncreaseMargin,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            }
        );
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            normalRegions,
            digitsRepeat,
            true,
            constraint.solve,
            constraint.solveDigitsRepeat,
            diagonalRegions,
            {
                levels,
                display: Display.line.displayIncreaseMargin,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            }
        );
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

export const ChildSudokuVariants = {
    childSudoku: {
        placement: "outside",
        names: {en: "child sudoku", cz: "dětské sudoku"},
        canHaveNoGivens: true,
        increasesMargin: true,
        directions: RegionUtils.RIGHT | RegionUtils.DOWN_RIGHT,
        add: neighborsVariant("childSudoku"),
    },
} satisfies Record<string, OutsideVariant>;
