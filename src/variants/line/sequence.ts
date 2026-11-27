import { ArithmeticSequence } from "../../constraints/line/arithmeticSequence.js";
import { GeometricSequence } from "../../constraints/line/geometricSequence.js";
import { Consecutive } from "../../constraints/pair/consecutive.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, VariantContext, emptyClueRegions, retry } from "../variant.js";

const constraints = {
    arithmeticSequence: ArithmeticSequence,
    geometricSequence: GeometricSequence,
};

function sequenceVariant(name: keyof typeof constraints): InsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
        let regions: number[][] = [];
        let turnability: number;
        let min: number;
        let max: number;
        let count: number;
        turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
        min = Math.min(3, area.length);
        if (name === "arithmeticSequence") {
            max = Math.ceil(Math.sqrt(area.length) * 2/3);
            count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2.5);
        } else {
            max = Math.floor(Math.log2(area.length**0.5)) + 1;
            count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2.5);
        }
        if (min > max) {
            max = min;
        }
        if (area.length * 2 / 3 < count * min) {
            count = Math.floor((area.length * 2 / 3) / min);
        }

        sudoku.updateBuilderTries(5, 2, 10);
        let succeeded: boolean;
        [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 20), "task", `${name} line creation`, sudoku => {
            regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
            if (regions.length > 0) {
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    digitsRepeat,
                    true,
                    constraint.solve,
                    constraint.solveDigitsRepeat,
                    regions,
                    {
                        levels,
                        display: Display.line.sequence.display,
                        isDefault: true,
                        isForced: true,
                    }
                );
                Builder.build(sudoku);
            }
        });
        if ( !succeeded) {
            return sudoku;
        }
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const SequenceVariants = {
    arithmeticSequence: {
        placement: "inside",
        names: {en: "arithmetic sequences", cz: "aritmetické posloupnosti"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: sequenceVariant("arithmeticSequence"),
    },

    geometricSequence: {
        placement: "inside",
        names: {en: "geometric sequences", cz: "geometrické posloupnosti"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: sequenceVariant("geometricSequence"),
    },

    consecutiveLine: {
        placement: "inside",
        names: {en: "consecutive lines", cz: "sousledné na čáře"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let turnability: number;
            let min: number;
            let max: number;
            let count: number;
            turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
            min = Math.min(4, area.length);
            max = Math.min(Math.floor(3 * Math.sqrt(area.length)), Math.floor(area.length / 4));
            count = Math.floor(Math.random()*Math.ceil(area.length / 25)) + 1;

            sudoku.updateBuilderTries(5, 1, 5);
            let succeeded: boolean;
            [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 10), "solution", "consecutiveLine line creation", sudoku => {
                regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
                let pairs = [];
                for (let i = 0; i < regions.length; i++) {
                    for (let j = 0; j < regions[i].length - 1; j++) {
                        pairs.push([regions[i][j], regions[i][j + 1]]);
                    }
                }
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    false,
                    true,
                    Consecutive.solve,
                    Consecutive.solveDigitsRepeat,
                    pairs,
                    {
                        levels,
                        isDefault: true,
                        isForced: true,
                        hasHint: true,
                        defaultHintValues: [1],
                    }
                );
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            });
            if ( !succeeded) {
                return sudoku;
            }
            for (let i = 0; i < regions.length; i++) {
                sudoku.addCustomDisplay(Display.line.sequence.display, regions[i]);
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
