import { FullOrHalf } from "../../constraints/quad/fullOrHalf.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const FullOrHalfVariants = {
    fullOrHalf: {
        placement: "inside",
        names: {en: "full or half", cz: "full or half"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels} = ctx;
            let regions: number[][] = [];
            regions = Shapes.getQuadsForArea(area, sudoku.width);
            sudoku.addClues(regions, {
                solve: FullOrHalf.solve,
                levels,
                display: FullOrHalf.display,
                isDefault: false,
                isForced: true,
                hasHint: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
