import { CountNeighbors } from "../../constraints/region/countNeighbors.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Directions } from "../../regions/directions.js";
import { NeighborRegions } from "../../regions/neighbors.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const CountNeighborsVariants = {
    countNeighbors: {
        placement: "inside",
        names: {en: "count neighbors", cz: "počet různých sousedů"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let circleNeighbors = NeighborRegions.getNeighborsForIdsOfArea(area, sudoku.width, true, Directions.ALL_DIRS_8);
            let crossNeighbors = NeighborRegions.getNeighborsForIdsOfArea(area, sudoku.width, true, Directions.ALL_DIRS_DIAGONAL);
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
                    levels,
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
                    levels,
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
