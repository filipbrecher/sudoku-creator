import { Quadro } from "../../constraints/quad/quadro.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const QuadroVariants = {
    quadro: {
        placement: "inside",
        names: {en: "quadro", cz: "quadro"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels} = ctx;
            let regions: number[][] = [];
            regions = Shapes.getQuadsForArea(area, sudoku.width);
            sudoku.addClues(regions, {
                solve: Quadro.solve,
                levels,
                isDefault: true,
                isForced: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
