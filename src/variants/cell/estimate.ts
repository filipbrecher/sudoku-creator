import { Estimate } from "../../constraints/cell/estimate.js";
import { Sudoku } from "../../model/sudoku.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function estimateVariant(constraint: typeof Estimate.lowerEstimate | typeof Estimate.upperEstimate): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, noGivens, ruleFlags, removePriority} = ctx;
        let regions: number[][] = [];
        for (let i = 0; i < area.length; i++) {
            sudoku.addClue([area[i]], {
                solve: constraint.solve,
                ruleFlags,
                display: Estimate.display,
                isDefault: false,
                isForced: false,
                hasHint: true,
                removePriority,
            });
        }
        regions = [area];
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const EstimateVariants = {
    lowerEstimate: {
        placement: "inside",
        names: {en: "lower limit", cz: "spodní odhad"},
        canHaveNoGivens: true,
        add: estimateVariant(Estimate.lowerEstimate),
    },

    upperEstimate: {
        placement: "inside",
        names: {en: "upper limit", cz: "horní odhad"},
        canHaveNoGivens: true,
        add: estimateVariant(Estimate.upperEstimate),
    },
} satisfies Record<string, InsideVariant>;
