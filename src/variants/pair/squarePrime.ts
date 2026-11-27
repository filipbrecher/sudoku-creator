import { SquarePrime } from "../../constraints/pair/squarePrime.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

const constraints = {
    square: SquarePrime.square,
    prime: SquarePrime.prime,
    squarePrime: SquarePrime.squarePrime,
};

function squarePrimeVariant(name: keyof typeof constraints): InsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, digitsRepeat, noGivens, levels} = ctx;
        let regions: number[][] = [];
        let solve: ClueSolve;
        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
        sudoku.addClues(regions, {
            solve,
            levels,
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
        add: squarePrimeVariant("square"),
    },

    prime: {
        placement: "inside",
        names: {en: "primes", cz: "prvočísla"},
        add: squarePrimeVariant("prime"),
    },

    squarePrime: {
        placement: "inside",
        names: {en: "squares and primes", cz: "druhé mocniny a prvočísla"},
        add: squarePrimeVariant("squarePrime"),
    },
} satisfies Record<string, InsideVariant>;
