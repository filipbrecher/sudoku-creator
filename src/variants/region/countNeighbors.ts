import { CountNeighbors } from "../../constraints/region/countNeighbors.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const CountNeighborsVariants = {
    countNeighbors: {
        placement: "inside",
        names: {en: "count neighbors", cz: "počet různých sousedů"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            let circleNeighbors = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.ALL_DIRS_8);
            let crossNeighbors = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.ALL_DIRS_DIAGONAL);
            regions = circleNeighbors.concat(crossNeighbors);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                CountNeighbors.solve,
                CountNeighbors.solveDigitsRepeat,
                circleNeighbors,
                {
                    ruleFlags,
                    display: CountNeighbors.displayCircle,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                }
            );
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                CountNeighbors.solve,
                CountNeighbors.solveDigitsRepeat,
                crossNeighbors,
                {
                    ruleFlags,
                    display: CountNeighbors.displayCross,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                }
            );
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
