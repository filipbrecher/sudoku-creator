import { FullOrHalf } from "../../constraints/quad/fullOrHalf.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const FullOrHalfVariants = {
    fullOrHalf: {
        placement: "inside",
        names: {en: "full or half", cz: "full or half"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            regions = RegionUtils.getQuadsForArea(area, sudoku.width);
            sudoku.addClues(regions, {
                solve: FullOrHalf.solve,
                ruleFlags,
                display: FullOrHalf.display,
                isDefault: false,
                isForced: true,
                hasHint: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
