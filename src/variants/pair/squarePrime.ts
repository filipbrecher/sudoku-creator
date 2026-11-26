import { SquarePrime } from "../../constraints/pair/squarePrime.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function squarePrimeVariant(constraint: typeof SquarePrime.square | typeof SquarePrime.prime | typeof SquarePrime.squarePrime): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, digitsRepeat, noGivens, ruleFlags} = ctx;
        let regions: number[][] = [];
        let solve: ClueSolve;
        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
        sudoku.addClues(regions, {
            solve,
            ruleFlags,
            display: SquarePrime.display,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const SquarePrimeVariants = {
    square: {
        placement: "inside",
        names: {en: "squares", cz: "druhé mocniny"},
        add: squarePrimeVariant(SquarePrime.square),
    },

    prime: {
        placement: "inside",
        names: {en: "primes", cz: "prvočísla"},
        add: squarePrimeVariant(SquarePrime.prime),
    },

    squarePrime: {
        placement: "inside",
        names: {en: "squares and primes", cz: "druhé mocniny a prvočísla"},
        add: squarePrimeVariant(SquarePrime.squarePrime),
    },
} satisfies Record<string, InsideVariant>;
