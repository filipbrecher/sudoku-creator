import { CountDifferentOnes } from "../../constraints/line/countDifferentOnes.js";
import { CountTheParityOnes } from "../../constraints/line/countTheParityOnes.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions, retry } from "../variant.js";

function countVariant(rule: "countTheEvenOnes" | "countTheOddOnes" | "countDifferentOnes", constraint: typeof CountTheParityOnes.countTheEvenOnes | typeof CountTheParityOnes.countTheOddOnes | typeof CountDifferentOnes): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
        let regions: number[][] = [];
        let turnability: number;
        let min: number;
        let max: number;
        let count: number;
        turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
        min = Math.min(3, area.length);
        max = Math.ceil(area.length**0.25 * 2.2);
        count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);

        sudoku.updateBuilderTries(5, 2, 10);
        let succeeded: boolean;
        [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 100), "task", `${rule} line creation`, sudoku => {
            if (Math.random() < 0.1) {
                count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);
            }
            regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
            for (let i = 0; i < regions.length; i++) {
                let sumRegion = ArrayUtils.deepcopy(regions[i]);
                let sumPos = sumRegion.shift();
                if (rule === "countDifferentOnes") {
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku,
                        normalRegions,
                        digitsRepeat,
                        true,
                        CountDifferentOnes.solve,
                        CountDifferentOnes.solveDigitsRepeat,
                        [sumRegion],
                        {
                            levels,
                            display: CountDifferentOnes.display,
                            isDefault: true,
                            isForced: true,
                            hasHint: true,
                            hintPos: sumPos,
                        }
                    );
                } else {
                    sudoku.addClue(sumRegion, {
                        solve: constraint.solve,
                        levels,
                        display: CountTheParityOnes.display,
                        isDefault: true,
                        isForced: true,
                        hasHint: true,
                        hintPos: sumPos,
                    });
                }
            }
            if (regions.length > 0) {
                if (noGivens) {
                    for (let i = 0; i < regions.length; i++) {
                        sudoku.updateBoardPreset("task", regions[i], 0);
                    }
                }
                Builder.build(sudoku);
            }
        });
        if ( !succeeded) {
            return sudoku;
        }
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const CountVariants = {
    countTheEvenOnes: {
        placement: "inside",
        names: {en: "count the even ones", cz: "počet sudých"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: countVariant("countTheEvenOnes", CountTheParityOnes.countTheEvenOnes),
    },

    countTheOddOnes: {
        placement: "inside",
        names: {en: "count the odd ones", cz: "počet lichých"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: countVariant("countTheOddOnes", CountTheParityOnes.countTheOddOnes),
    },

    countDifferentOnes: {
        placement: "inside",
        names: {en: "count the different ones", cz: "počet různých"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: countVariant("countDifferentOnes", CountDifferentOnes),
    },
} satisfies Record<string, InsideVariant>;
