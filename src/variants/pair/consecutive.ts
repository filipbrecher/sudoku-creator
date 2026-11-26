import { Consecutive } from "../../constraints/pair/consecutive.js";
import { GreaterThanConsecutive } from "../../constraints/pair/greaterThanConsecutive.js";
import { Nonconsecutive } from "../../constraints/pair/nonconsecutive.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueDisplay, ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function consecutiveVariant(rule: "consecutive" | "greaterThanConsecutive"): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, digitsRepeat, noGivens, ruleFlags} = ctx;
        let regions: number[][] = [];
        let solve: ClueSolve;
        let display: ClueDisplay | null;
        regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
        if (rule === "consecutive") {
            solve = digitsRepeat ? Consecutive.solveDigitsRepeat : Consecutive.solve;
            display = Consecutive.display;
        } else {
            solve = digitsRepeat ? GreaterThanConsecutive.solveDigitsRepeat : GreaterThanConsecutive.solve;
            display = GreaterThanConsecutive.display;
        }
        sudoku.addClues(regions, {
            solve,
            ruleFlags,
            display,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const ConsecutiveVariants = {
    nonconsecutive: {
        placement: "inside",
        names: {en: "non-consecutive", cz: "nesousledné"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, digitsRepeat, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            let solve: ClueSolve;
            regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
            solve = digitsRepeat ? Nonconsecutive.solveDigitsRepeat : Nonconsecutive.solve;
            sudoku.addClues(regions, {
                solve,
                ruleFlags,
                isDefault: true,
                isForced: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },

    consecutive: {
        placement: "inside",
        names: {en: "consecutive", cz: "sousledné"},
        add: consecutiveVariant("consecutive"),
    },

    greaterThanConsecutive: {
        placement: "inside",
        names: {en: "greater than consecutive", cz: "sousledné zobáčky"},
        canHaveNoGivens: true,
        add: consecutiveVariant("greaterThanConsecutive"),
    },
} satisfies Record<string, InsideVariant>;
