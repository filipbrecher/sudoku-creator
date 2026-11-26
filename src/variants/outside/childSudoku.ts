import { ChildSudoku } from "../../constraints/line/childSudoku.js";
import { Neighbors } from "../../constraints/line/neighbors.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export function neighborsVariant(constraint: typeof ChildSudoku | typeof Neighbors.neighbors | typeof Neighbors.neighbors2 | typeof Neighbors.neighbors3 | typeof Neighbors.neighbors4 | typeof Neighbors.neighbors5): OutsideVariant["add"] {
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, normalRegions, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, areForced} = ctx;
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            normalRegions,
            digitsRepeat,
            true,
            constraint.solve,
            constraint.solveDigitsRepeat,
            regions,
            {
                ruleFlags,
                display: Display.line.displayIncreaseMarginRule,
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
                ruleFlags,
                display: Display.line.displayIncreaseMarginRule,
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
        add: neighborsVariant(ChildSudoku),
    },
} satisfies Record<string, OutsideVariant>;
