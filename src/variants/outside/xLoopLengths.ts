import { XLoopLengths } from "../../constraints/line/xLoopLengths.js";
import { Sudoku } from "../../model/sudoku.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export const XLoopLengthsVariants = {
    xLoopLengths: {
        placement: "outside",
        names: {en: "lengths of X loops", cz: "délky X cyklů"},
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, digitsRepeat, noGivens, ruleFlags, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos, areForced} = ctx;
            if (digitsRepeat) {
                throw "xLoopLengths cannot be added in sudoku, where digits can repeat.";
            }
            sudoku.addClues(regions, {
                solve: XLoopLengths.solve,
                ruleFlags,
                display: XLoopLengths.display,
                isDefault: hasHintPos,
                isForced: areForced,
                hasHint: true,
            }, {hintPos});
            // DOESN'T WORK WITH DIAGONAL REGIONS
            diagonalRegions = [];
            diagonalHintPos = [];
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, OutsideVariant>;
