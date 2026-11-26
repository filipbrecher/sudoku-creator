import { XPositionValue } from "../../constraints/line/xPositionValue.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export const XPositionValueVariants = {
    xPositionValue: {
        placement: "outside",
        names: {en: "number at the Xth position", cz: "číslo na pozici X"},
        canHaveNoGivens: true,
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos, areForced} = ctx;
            let solve: ClueSolve;
            solve = digitsRepeat ? XPositionValue.solveDigitsRepeat : XPositionValue.solve;
            sudoku.addClues(regions, {
                solve,
                ruleFlags,
                display: XPositionValue.display,
                isDefault: hasHintPos,
                isForced: areForced,
                hasHint: true,
                removePriority,
            }, {hintPos});
            sudoku.addClues(diagonalRegions, {
                solve: XPositionValue.solveDigitsRepeat,
                ruleFlags,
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
