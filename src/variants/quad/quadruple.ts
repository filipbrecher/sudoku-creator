import { Quadruple } from "../../constraints/quad/quadruple.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const QuadrupleVariants = {
    quadruple: {
        placement: "inside",
        names: {en: "quadruples", cz: "čtveřice"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels, removePriority} = ctx;
            let regions: number[][] = [];
            regions = Shapes.getQuadsForArea(area, sudoku.width);
            sudoku.addClues(regions, {
                solve: Quadruple.solve,
                levels,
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
