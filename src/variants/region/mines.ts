import { Mines } from "../../constraints/region/mines.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const MinesVariants = {
    mines: {
        placement: "inside",
        names: {en: "mines", cz: "miny"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            regions = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.ALL_DIRS_8);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                Mines.solve,
                Mines.solveDigitsRepeat,
                regions,
                {
                    ruleFlags,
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
