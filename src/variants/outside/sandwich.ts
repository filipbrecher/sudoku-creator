import { NextToSmallestBiggest } from "../../constraints/line/nextToSmallestBiggest.js";
import { Sandwich } from "../../constraints/line/sandwich.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueDisplay, ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { OutsideContext, OutsideVariant, checkRegions, emptyClueRegions } from "../variant.js";

const constraints = {
    sandwich: Sandwich,
    nextToSmallest: NextToSmallestBiggest.nextToSmallest,
    nextToBiggest: NextToSmallestBiggest.nextToBiggest,
};

export function sandwichVariant(name: keyof typeof constraints): OutsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, area, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, hintPos, areForced, orthogonals} = ctx;
        let solve: ClueSolve;
        let display: ClueDisplay | null;
        let flattenedDirs: number;
        flattenedDirs = RegionUtils.flattenDirs(orthogonals, RegionUtils.RIGHT | RegionUtils.DOWN, false);
        flattenedDirs = RegionUtils.getOppositeDirs(flattenedDirs);
        regions = RegionUtils.getGridlinesForArea(area, sudoku.width, flattenedDirs & RegionUtils.ALL_DIRS_4);
        hintPos = hintPos === null ? null : RegionUtils.getHintPosForDirectionalRegions(regions);
        // the region must contain the smallest and the biggest number, which is only certain when digits don't repeat
        if (digitsRepeat) {
            throw new SudokuError("Unsupported", `Variants.add(${name})`, `${name} can't be added in a sudoku where digits can repeat.`);
        }
        checkRegions(name, constraint, sudoku, regions);

        solve = constraint.solve;
        if (name === "sandwich") {
            display = Sandwich.display;
        } else {
            display = NextToSmallestBiggest.display;
        }

        sudoku.addClues(regions, {
            solve,
            levels,
            display,
            isDefault: false,
            isForced: areForced,
            hasHint: true,
            removePriority,
        });
        // DOESN'T WORK WITH DIAGONAL REGIONS
        diagonalRegions = [];
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

export const SandwichVariants = {
    sandwich: {
        placement: "outside",
        names: {en: "sandwich", cz: "sendvič"},
        add: sandwichVariant("sandwich"),
    },
} satisfies Record<string, OutsideVariant>;
