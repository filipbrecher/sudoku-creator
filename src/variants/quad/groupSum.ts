import { GroupSum } from "../../constraints/quad/groupSum.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Shapes } from "../../regions/shapes.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const GroupSumVariants = {
    groupSum: {
        placement: "inside",
        names: {en: "2x2 sums", cz: "2x2 součty"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels, removePriority} = ctx;
            let regions: number[][] = [];
            regions = Shapes.getQuadsForArea(area, sudoku.width);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                GroupSum.solve,
                GroupSum.solveDigitsRepeat,
                regions,
                {
                    levels,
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
