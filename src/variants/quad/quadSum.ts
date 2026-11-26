import { Clockface } from "../../constraints/quad/clockface.js";
import { QuadSum } from "../../constraints/quad/quadSum.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export function onEveryQuad(constraint: typeof QuadSum | typeof Clockface): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
        let regions: number[][] = [];
        regions = RegionUtils.getQuadsForArea(area, sudoku.width);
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
                display: constraint.display,
                isDefault: false,
                isForced: true,
                hasHint: true,
            }
        );
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const QuadSumVariants = {
    quadSum: {
        placement: "inside",
        names: {en: "quad sum", cz: "součtovka"},
        add: onEveryQuad(QuadSum),
    },
} satisfies Record<string, InsideVariant>;
