import { Quadruple } from "../../constraints/quad/quadruple.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const QuadrupleVariants = {
    quadruple: {
        placement: "inside",
        names: {en: "quadruples", cz: "čtveřice"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, ruleFlags, removePriority} = ctx;
            let regions: number[][] = [];
            regions = RegionUtils.getQuadsForArea(area, sudoku.width);
            sudoku.addClues(regions, {
                solve: Quadruple.solve,
                ruleFlags,
                display: Quadruple.display,
                isDefault: false,
                isForced: false,
                hasHint: true,
                removePriority,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
