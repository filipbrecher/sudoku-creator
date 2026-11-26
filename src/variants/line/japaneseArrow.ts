import { JapaneseArrow } from "../../constraints/line/japaneseArrow.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function japaneseArrowVariant(rule: "japaneseArrowDiagonal" | "japaneseArrowAllDirs"): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
        let regions: number[][] = [];
        if (rule === "japaneseArrowDiagonal") {
            regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_DIAGONAL);
        } else {
            regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_8);
        }
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            normalRegions,
            digitsRepeat,
            true,
            JapaneseArrow.solve,
            JapaneseArrow.solveDigitsRepeat,
            regions,
            {
                ruleFlags,
                display: JapaneseArrow.displaySmallArrow,
                isDefault: false,
                isForced: true,
                hasHint: true,
            }
        );
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const JapaneseArrowVariants = {
    japaneseArrowDiagonal: {
        placement: "inside",
        names: {en: "diagonal japanese arrows", cz: "diagonální japonské šipky"},
        add: japaneseArrowVariant("japaneseArrowDiagonal"),
    },

    japaneseArrowAllDirs: {
        placement: "inside",
        names: {en: "japanese arrows", cz: "japonské šipky"},
        add: japaneseArrowVariant("japaneseArrowAllDirs"),
    },
} satisfies Record<string, InsideVariant>;
