import { PointToSmallestBiggest } from "../../constraints/line/pointToSmallestBiggest.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function pointToVariant(constraint: typeof PointToSmallestBiggest.pointToSmallest | typeof PointToSmallestBiggest.pointToBiggest): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
        let regions: number[][] = [];
        regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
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
                display: PointToSmallestBiggest.display,
                isDefault: false,
                isForced: true,
                hasHint: true,
            }
        );
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const PointToVariants = {
    pointToSmallest: {
        placement: "inside",
        names: {en: "point to smallest", cz: "kde je nejmenší?"},
        canHaveNoGivens: true,
        add: pointToVariant(PointToSmallestBiggest.pointToSmallest),
    },

    pointToBiggest: {
        placement: "inside",
        names: {en: "point to biggest", cz: "kde je největší?"},
        canHaveNoGivens: true,
        add: pointToVariant(PointToSmallestBiggest.pointToBiggest),
    },
} satisfies Record<string, InsideVariant>;
