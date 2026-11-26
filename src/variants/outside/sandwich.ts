import { NextToSmallestBiggest } from "../../constraints/line/nextToSmallestBiggest.js";
import { Sandwich } from "../../constraints/line/sandwich.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueDisplay, ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export function sandwichVariant(rule: "sandwich" | "nextToSmallest" | "nextToBiggest", constraint: typeof Sandwich | typeof NextToSmallestBiggest.nextToSmallest | typeof NextToSmallestBiggest.nextToBiggest): OutsideVariant["add"] {
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, area, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, areForced, orthogonals} = ctx;
        let solve: ClueSolve;
        let display: ClueDisplay | null;
        let flattenedDirs: number;
        flattenedDirs = RegionUtils.flattenDirs(orthogonals, RegionUtils.RIGHT | RegionUtils.DOWN, false);
        flattenedDirs = RegionUtils.getOppositeDirs(flattenedDirs);
        regions = RegionUtils.getGridlinesForArea(area, sudoku.width, flattenedDirs & RegionUtils.ALL_DIRS_4);
        hintPos = hintPos === null ? null : RegionUtils.getHintPosForDirectionalRegions(regions);

        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        if (rule === "sandwich") {
            display = Sandwich.display;
        } else {
            display = NextToSmallestBiggest.display;
        }

        sudoku.addClues(regions, {
            solve,
            ruleFlags,
            display,
            isDefault: false,
            isForced: areForced,
            hasHint: true,
            removePriority,
        });
        // DOESN'T WORK WITH DIAGONAL REGIONS
        diagonalRegions = [];
        diagonalHintPos = [];
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

export const SandwichVariants = {
    sandwich: {
        placement: "outside",
        names: {en: "sandwich", cz: "sendvič"},
        add: sandwichVariant("sandwich", Sandwich),
    },
} satisfies Record<string, OutsideVariant>;
