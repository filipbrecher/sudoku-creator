import { JapaneseArrow } from "../../constraints/line/japaneseArrow.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Directions } from "../../regions/directions.js";
import { RayRegions } from "../../regions/rays.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function japaneseArrowVariant(name: "japaneseArrowDiagonal" | "japaneseArrowAllDirs"): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
        let regions: number[][] = [];
        if (name === "japaneseArrowDiagonal") {
            regions = RayRegions.getRaysForArea(area, sudoku.width, Directions.ALL_DIRS_DIAGONAL);
        } else {
            regions = RayRegions.getRaysForArea(area, sudoku.width, Directions.ALL_DIRS_8);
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
                levels,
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
