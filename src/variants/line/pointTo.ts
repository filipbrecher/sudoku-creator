import { PointToSmallestBiggest } from "../../constraints/line/pointToSmallestBiggest.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Directions } from "../../regions/directions.js";
import { RayRegions } from "../../regions/rays.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

const constraints = {
    pointToSmallest: PointToSmallestBiggest.pointToSmallest,
    pointToBiggest: PointToSmallestBiggest.pointToBiggest,
};

function pointToVariant(name: keyof typeof constraints): InsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
        let regions: number[][] = [];
        regions = RayRegions.getRaysForArea(area, sudoku.width, Directions.ALL_DIRS_4);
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
        add: pointToVariant("pointToSmallest"),
    },

    pointToBiggest: {
        placement: "inside",
        names: {en: "point to biggest", cz: "kde je největší?"},
        canHaveNoGivens: true,
        add: pointToVariant("pointToBiggest"),
    },
} satisfies Record<string, InsideVariant>;
