import { GroupSum } from "../../constraints/quad/groupSum.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const GroupSumVariants = {
    groupSum: {
        placement: "inside",
        names: {en: "2x2 sums", cz: "2x2 součty"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags, removePriority} = ctx;
            let regions: number[][] = [];
            regions = RegionUtils.getQuadsForArea(area, sudoku.width);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                GroupSum.solve,
                GroupSum.solveDigitsRepeat,
                regions,
                {
                    ruleFlags,
                    display: GroupSum.display,
                    isDefault: false,
                    isForced: false,
                    hasHint: true,
                    removePriority,
                }
            );
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
