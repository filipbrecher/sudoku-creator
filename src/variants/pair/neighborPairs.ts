import { Sudoku } from "../../model/sudoku.js";
import { ClueDisplay, ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

// The placements several pair variants share. PairConstraint is what they need of a constraint.
type PairConstraint = {solve: ClueSolve, solveDigitsRepeat: ClueSolve, display: ClueDisplay};

// a forced clue with a hint on every pair of neighboring cells (a missing dot or sign means something too)
export function onEveryNeighborPair(constraint: PairConstraint): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, digitsRepeat, noGivens, ruleFlags} = ctx;
        let regions: number[][] = [];
        let solve: ClueSolve;
        regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        sudoku.addClues(regions, {
            solve,
            ruleFlags,
            display: constraint.display,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

// an optional clue with a hint on every pair of neighboring cells (the builder may remove it)
export function onNeighborPairsOptional(constraint: PairConstraint): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, digitsRepeat, noGivens, ruleFlags, removePriority} = ctx;
        let regions: number[][] = [];
        let solve: ClueSolve;
        regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        sudoku.addClues(regions, {
            solve,
            ruleFlags,
            display: constraint.display,
            isDefault: false,
            isForced: false,
            hasHint: true,
            removePriority,
        });
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}
