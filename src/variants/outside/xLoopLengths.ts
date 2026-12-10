import { XLoopLengths } from "../../constraints/line/xLoopLengths.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { OutsideContext, OutsideVariant, checkRegions, emptyClueRegions } from "../variant.js";

export const XLoopLengthsVariants = {
    xLoopLengths: {
        placement: "outside",
        names: {en: "lengths of X loops", cz: "délky X cyklů"},
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, digitsRepeat, noGivens, levels, regions, diagonalRegions, hintPos, hasHintPos, areForced} = ctx;
            if (digitsRepeat) {
                throw new SudokuError("Unsupported", "Variants.add(xLoopLengths)", "xLoopLengths cannot be added in sudoku, where digits can repeat.");
            }
            checkRegions("xLoopLengths", XLoopLengths, sudoku, regions);
            sudoku.addClues(regions, {
                solve: XLoopLengths.solve,
                levels,
                display: XLoopLengths.display,
                isDefault: hasHintPos,
                isForced: areForced,
                hasHint: true,
            }, {hintPos});
            // DOESN'T WORK WITH DIAGONAL REGIONS
            diagonalRegions = [];
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, OutsideVariant>;
