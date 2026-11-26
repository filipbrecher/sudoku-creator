import { Makodoku } from "../../constraints/pair/makodoku.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const MakodokuVariants = {
    makodoku: {
        placement: "inside",
        names: {en: "makodoku", cz: "makodoku"},
        canHaveNoGivens: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, digitsRepeat, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            let solve: ClueSolve;
            regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
            solve = digitsRepeat ? Makodoku.solveDigitsRepeat : Makodoku.solve
            sudoku.addClues(regions, {
                solve,
                ruleFlags,
                display: Makodoku.display,
                isDefault: false,
                isForced: true,
                hasHint: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
