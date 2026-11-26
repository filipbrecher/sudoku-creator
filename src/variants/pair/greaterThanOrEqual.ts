import { GreaterThanOrEqual } from "../../constraints/pair/greaterThanOrEqual.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const GreaterThanOrEqualVariants = {
    greaterThanOrEqual: {
        placement: "inside",
        names: {en: "greater than or equal", cz: "(ne)rovnosti"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, ruleFlags, removePriority} = ctx;
            let regions: number[][] = [];
            regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
            sudoku.addClues(regions, {
                solve: GreaterThanOrEqual.solve,
                ruleFlags,
                display: GreaterThanOrEqual.display,
                isDefault: false,
                isForced: false,
                hasHint: true,
                removePriority,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
