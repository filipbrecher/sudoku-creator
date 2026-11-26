import { Quadro } from "../../constraints/quad/quadro.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const QuadroVariants = {
    quadro: {
        placement: "inside",
        names: {en: "quadro", cz: "quadro"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            regions = RegionUtils.getQuadsForArea(area, sudoku.width);
            sudoku.addClues(regions, {
                solve: Quadro.solve,
                ruleFlags,
                isDefault: true,
                isForced: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
