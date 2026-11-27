import { Difference } from "../../constraints/pair/difference.js";
import { PlusMinusLine } from "../../constraints/pair/plusMinusLine.js";
import { Sum } from "../../constraints/pair/sum.js";
import { SumOrDifference } from "../../constraints/pair/sumOrDifference.js";
import { SumThenDifference } from "../../constraints/pair/sumThenDifference.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Directions } from "../../regions/directions.js";
import { NeighborRegions } from "../../regions/neighbors.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";
import { onNeighborPairsOptional } from "./neighborPairs.js";

export const SumDifferenceVariants = {
    sum: {
        placement: "inside",
        names: {en: "sums", cz: "součty"},
        canHaveNoGivens: true,
        add: onNeighborPairsOptional(Sum),
    },

    difference: {
        placement: "inside",
        names: {en: "differences", cz: "rozdíly"},
        add: onNeighborPairsOptional(Difference),
    },

    sumOrDifference: {
        placement: "inside",
        names: {en: "sums or differences", cz: "součty nebo rozdíly"},
        canHaveNoGivens: true,
        add: onNeighborPairsOptional(SumOrDifference),
    },

    sumThenDifference: {
        placement: "inside",
        names: {en: "sums then differences", cz: "součty potom rozdíly"},
        canHaveNoGivens: true,
        add: onNeighborPairsOptional(SumThenDifference),
    },

    plusMinusLine: {
        placement: "inside",
        names: {en: "plus| minus- lines", cz: "plus| mínus- čáry"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let plusNeighbors = NeighborRegions.getNeighborsForIdsOfArea(area, sudoku.width, true, Directions.UP | Directions.DOWN);
            let minusNeighbors = NeighborRegions.getNeighborsForIdsOfArea(area, sudoku.width, true, Directions.RIGHT | Directions.LEFT);
            let correctedPlus = [];
            for (let i = 0; i < plusNeighbors.length; i++) {
                if (plusNeighbors[i].length === 3) {
                    correctedPlus.push(plusNeighbors[i]);
                }
            }
            let correctedMinus = [];
            for (let i = 0; i < minusNeighbors.length; i++) {
                if (minusNeighbors[i].length === 3) {
                    correctedMinus.push(minusNeighbors[i]);
                }
            }
            regions = correctedPlus.concat(correctedMinus);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                PlusMinusLine.plusLine.solve,
                PlusMinusLine.plusLine.solveDigitsRepeat,
                correctedPlus,
                {
                    levels,
                    display: PlusMinusLine.displayPlus,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                }
            );
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                PlusMinusLine.minusLine.solve,
                PlusMinusLine.minusLine.solveDigitsRepeat,
                correctedMinus,
                {
                    levels,
                    display: PlusMinusLine.displayMinus,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                }
            );
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
