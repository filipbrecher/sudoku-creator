import { ArithmeticSequence } from "../../constraints/line/arithmeticSequence.js";
import { GeometricSequence } from "../../constraints/line/geometricSequence.js";
import { Consecutive } from "../../constraints/pair/consecutive.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function sequenceVariant(rule: "arithmeticSequence" | "geometricSequence", constraint: typeof ArithmeticSequence | typeof GeometricSequence): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
        let copy: Sudoku;
        let regions: number[][] = [];
        let turnability: number;
        let min: number;
        let max: number;
        let count: number;
        let triesLeft;
        turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
        min = Math.min(3, area.length);
        if (rule === "arithmeticSequence") {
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
        triesLeft = Math.floor((1.6)**(area.length**0.5) * 20);
        sudoku.hasTask = false;
        copy = sudoku.deepcopy();
        while ( !sudoku.hasTask && triesLeft > 0) {
            sudoku = copy.deepcopy();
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
                        ruleFlags,
                        display: Display.line.sequence.display,
                        isDefault: true,
                        isForced: true,
                    }
                );
                Builder.build(sudoku);
            }
            triesLeft--;
        }
        if ( !sudoku.hasTask) {
            console.log(`  ${rule} line creation was unsuccessful`);
            return copy;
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
        add: sequenceVariant("arithmeticSequence", ArithmeticSequence),
    },

    geometricSequence: {
        placement: "inside",
        names: {en: "geometric sequences", cz: "geometrické posloupnosti"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: sequenceVariant("geometricSequence", GeometricSequence),
    },

    consecutiveLine: {
        placement: "inside",
        names: {en: "consecutive lines", cz: "sousledné na čáře"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, noGivens, ruleFlags} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            let turnability: number;
            let min: number;
            let max: number;
            let count: number;
            let triesLeft;
            turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
            min = Math.min(4, area.length);
            max = Math.min(Math.floor(3 * Math.sqrt(area.length)), Math.floor(area.length / 4));
            count = Math.floor(Math.random()*Math.ceil(area.length / 25)) + 1;

            sudoku.updateBuilderTries(5, 1, 5);
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
            while ( !sudoku.hasSolution && triesLeft > 0) {
                sudoku = copy.deepcopy();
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
                        ruleFlags,
                        isDefault: true,
                        isForced: true,
                        hasHint: true,
                        defaultHintValues: [1],
                    }
                );
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                triesLeft--;
            }
            if ( !sudoku.hasSolution) {
                console.log("  consecutiveLine line creation was unsuccessful");
                return copy;
            }
            for (let i = 0; i < regions.length; i++) {
                sudoku.addCustomDisplay(Display.line.sequence.display, regions[i]);
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
