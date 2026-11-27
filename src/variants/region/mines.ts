import { Mines } from "../../constraints/region/mines.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Directions } from "../../regions/directions.js";
import { NeighborRegions } from "../../regions/neighbors.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const MinesVariants = {
    mines: {
        placement: "inside",
        names: {en: "mines", cz: "miny"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
            let regions: number[][] = [];
            regions = NeighborRegions.getNeighborsForIdsOfArea(area, sudoku.width, true, Directions.ALL_DIRS_8);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                Mines.solve,
                Mines.solveDigitsRepeat,
                regions,
                {
                    levels,
                    display: Mines.display,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                }
            );
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
