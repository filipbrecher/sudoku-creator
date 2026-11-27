import { XPositionValue } from "../../constraints/line/xPositionValue.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, checkRegions, emptyClueRegions } from "../variant.js";

export const XPositionValueVariants = {
    xPositionValue: {
        placement: "outside",
        names: {en: "number at the Xth position", cz: "číslo na pozici X"},
        canHaveNoGivens: true,
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos, areForced} = ctx;
            checkRegions("xPositionValue", XPositionValue, sudoku, regions, diagonalRegions);
            let solve: ClueSolve;
            solve = digitsRepeat ? XPositionValue.solveDigitsRepeat : XPositionValue.solve;
            sudoku.addClues(regions, {
                solve,
                levels,
                display: XPositionValue.display,
                isDefault: hasHintPos,
                isForced: areForced,
                hasHint: true,
                removePriority,
            }, {hintPos});
            sudoku.addClues(diagonalRegions, {
                solve: XPositionValue.solveDigitsRepeat,
                levels,
                display: XPositionValue.display,
                isDefault: hasHintPos,
                isForced: areForced,
                hasHint: true,
                removePriority,
            }, {hintPos: diagonalHintPos});
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, OutsideVariant>;
