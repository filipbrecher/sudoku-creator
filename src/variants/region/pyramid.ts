import { Difference } from "../../constraints/pair/difference.js";
import { SumOrDifference } from "../../constraints/pair/sumOrDifference.js";
import { SumThenDifference } from "../../constraints/pair/sumThenDifference.js";
import { Normal } from "../../constraints/region/normal.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Frame } from "../../rendering/frame.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

// the grey cells of one pyramid clue: the pair and the cell with the hint (was Display.orthogonal.pyramidPair)
function pyramidPairDisplay(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
    if (region.length < 2 || hintPos === null) {
        return;
    }
    Normal.displayGreyBackground(frame, [region[0], region[1], hintPos], null, null);
}

function pyramidVariant(rule: "differencePyramid" | "sumOrDifferencePyramid" | "sumThenDifferencePyramid"): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
        let copy: Sudoku;
        let regions: number[][] = [];
        let solve: ClueSolve;
        let solveDigitsRepeat: ClueSolve;
        let min: number;
        let max: number;
        let count: number;
        let triesLeft;
        if (rule === "differencePyramid") {
            solve = Difference.solve;
            solveDigitsRepeat = Difference.solveDigitsRepeat;
        } else if (rule === "sumOrDifferencePyramid") {
            solve = SumOrDifference.solve;
            solveDigitsRepeat = SumOrDifference.solveDigitsRepeat;
        } else {
            solve = SumThenDifference.solve;
            solveDigitsRepeat = SumThenDifference.solveDigitsRepeat;
        }
        count = Math.floor(Math.random() * Math.floor(area.length**0.27)) + 1;
        max = Math.max(2, Math.floor(Math.min(height, width) / 2));
        min = count === 1 ? Math.ceil((2 + max) / 2) : 2;

        let pyramidTriples: number[][];
        let pyramidHints: number[] = [];
        sudoku.updateBuilderTries(50, 2, 100);
        sudoku.hasSolution = false;
        copy = sudoku.deepcopy();
        triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            triesLeft--;
            pyramidTriples = RegionUtils.getPyramidsForArea(area, sudoku.width, min, max, count, RegionUtils.ALL_DIRS_8);
            pyramidHints = [];
            for (let i = 0; i < pyramidTriples.length; i++) {
                pyramidHints.push(pyramidTriples[i].shift()!);
            }
            regions = pyramidTriples;
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                solve,
                solveDigitsRepeat,
                regions,
                {
                    ruleFlags,
                    display: pyramidPairDisplay,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                },
                {hintPos: pyramidHints}
            )
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
        }
        if ( !sudoku.hasSolution) {
            console.log("  pyramid creation was unsuccessful");
            return copy;
        }
        if (noGivens) {
            sudoku.updateBoardPreset("task", pyramidHints, 0);
        }
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const PyramidVariants = {
    differencePyramid: {
        placement: "inside",
        names: {en: "difference pyramid", cz: "rozdílová pyramida"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: pyramidVariant("differencePyramid"),
    },

    sumOrDifferencePyramid: {
        placement: "inside",
        names: {en: "sum or difference pyramid", cz: "pyramida součtů nebo rozdílů"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: pyramidVariant("sumOrDifferencePyramid"),
    },

    sumThenDifferencePyramid: {
        placement: "inside",
        names: {en: "sum then difference pyramid", cz: "pyramida součtů potom rozdílů"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: pyramidVariant("sumThenDifferencePyramid"),
    },
} satisfies Record<string, InsideVariant>;
