import { HintValues } from "../../model/types.js";
import { LineRule } from "./lineRule.js";
import { PairRule } from "./pairRule.js";
import { QuadRule } from "./quadRule.js";
import { RegionRule } from "./regionRule.js";
import { SingleRule } from "./singleRule.js";

export class Solve {
    public static doNothing(flags: number, binaries: number[], maxBinary: number, hintValues: number[] | null = null): null {
        return null;
    }

    public static region = {
        normal: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                RegionRule.normal.solve(flags, binaries, fullBinary);
            },
        },
        clone: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                RegionRule.clone.solve(binaries);
            },
        },
        killer: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        starProduct: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.starProduct.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.starProduct.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        renban: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                RegionRule.renban.solve(binaries);
            },
        },
        countNeighbors: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        mines: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.mines.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.mines.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
    }

    public static line = {
        antianti: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.antiAnti.solve(binaries);
            },
        },
        skyscraper: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraper.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraper.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        skyscraperVisible: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraperVisible.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraperVisible.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        skyscraperFirstHidden: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraperFirstHidden.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraperFirstHidden.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        xSkyscraperVisible: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.xSkyscraperVisible.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.xSkyscraperVisible.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        outsideSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        xSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.xSum.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.xSum.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        evenOddSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.evenOddSum.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.evenOddSum.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        evenPlusOddSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.evenPlusOddSum.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.evenPlusOddSum.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        firstPairOfSameParitySum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstPairOfSameParitySum.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstPairOfSameParitySum.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        sandwich: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.sandwich.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.sandwich.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        rossini: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.rossini.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.rossini.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        xPositionValue: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.xPositionValue.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.xPositionValue.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        xLoopLengths: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.xLoopLengths.solve(binaries, fullBinary, hintValues, solveType);
            },
        },
        nextToSmallest: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.nextToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, false, true);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.nextToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, true, true);
            },
        },
        nextToBiggest: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.nextToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, false, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.nextToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, true, false);
            },
        },
        outside: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.outside.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.outside.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        firstSeenEven: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [1], [2]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [1], [2]);
            },
        },
        secondSeenEven: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [2], [2]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [2], [2]);
            },
        },
        firstSeenOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [1], [1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [1], [1]);
            },
        },
        secondSeenOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [2], [1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [2], [1]);
            },
        },
        firstSeenEvenOrFirstOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [1], [0]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [1], [0]);
            },
        },
        secondSeenEvenOrSecondOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [2], [0]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [2], [0]);
            },
        },
        firstSeenEvenFirstOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [1, 1], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [1, 1], [2, 1]);
            },
        },
        firstSeenEvenSecondOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [1, 2], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [1, 2], [2, 1]);
            },
        },
        secondSeenEvenFirstOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [2, 1], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [2, 1], [2, 1]);
            },
        },
        secondSeenEvenSecondOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [2, 2], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [2, 2], [2, 1]);
            },
        },
        secondSeenSameParity: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [2], [3]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [2], [3]);
            },
        },
        firstSeenOtherParity: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [1], [4]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [1], [4]);
            },
        },
        secondSeenOtherParity: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, false, [2], [4]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hintValues, solveType, true, [2], [4]);
            },
        },
        childSudoku: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.childSudoku.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.childSudoku.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        neighbors: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, false, null);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, true, null);
            },
        },
        neighbors2: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, false, 2);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, true, 2);
            },
        },
        neighbors3: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, false, 3);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, true, 3);
            },
        },
        neighbors4: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, false, 4);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, true, 4);
            },
        },
        neighbors5: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, false, 5);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
                return LineRule.neighbors.solve(binaries, fullBinary, hintValues, solveType, true, 5);
            },
        },

        palindrome: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.palindrome.solve(binaries);
            },
        },
        arithmeticSequence: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.arithmeticSequence.solve(binaries, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.arithmeticSequence.solve(binaries, true);
            },
        },
        geometricSequence: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.geometricSequence.solve(binaries, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.geometricSequence.solve(binaries, true);
            },
        },
        thermometer: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.thermometer.solve(binaries);
            },
        },
        upAndDown: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.upAndDown.solve(binaries);
            },
        },
        thermometerUnoriented: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.thermometerUnoriented.solve(binaries);
            },
        },
        skyscraperArrow: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraper.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.skyscraper.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        sumArrow: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        meanArrow: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.mean.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.mean.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        countTheEvenOnes: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.countTheParityOnes.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        countTheOddOnes: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.countTheParityOnes.solve(binaries, fullBinary, hintValues, solveType, false);
            },
        },
        countDifferentOnes: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.countDifferentOnes.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.countDifferentOnes.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        sanmoku: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.mokunarabe.solve(binaries, 3);
            },
        },
        yonmoku: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.mokunarabe.solve(binaries, 4);
            },
        },
        gomoku: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.mokunarabe.solve(binaries, 5);
            },
        },
        japaneseArrow: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        detection: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.detection.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.detection.solve(binaries, hintValues, solveType, true);
            },
        },
        pointToSmallest: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.pointToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, false, true);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.pointToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, true, true);
            },
        },
        pointToBiggest: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.pointToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, false, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return LineRule.pointToSmallestBiggest.solve(binaries, fullBinary, hintValues, solveType, true, false);
            },
        },
        offset: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.offset.solve(binaries, fullBinary);
            },
        },
    }

    public static quad = {
        quadruple: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.quadruple.solve(binaries, hintValues, solveType);
            },
        },
        quadro: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                QuadRule.quadro.solve(binaries);
            },
        },
        fullOrHalf: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.fullOrHalf.solve(binaries, hintValues, solveType);
            },
        },
        groupSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        quadSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.quadSum.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.quadSum.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        clockface: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.clockface.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.clockface.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        productInASquare: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.productInASquare.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return QuadRule.productInASquare.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
    }

    public static pair = {
        anti: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                PairRule.anti.solve(binaries);
            },
        },
        disparity: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                PairRule.disparity.solve(binaries);
            },
        },
        nonconsecutive: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                PairRule.nonconsecutive.solve(binaries, false);
            },
            // recommended with bruteforce
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number): void {
                PairRule.nonconsecutive.solve(binaries, true);
            },
        },
        consecutive: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.consecutive.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            // recommended with bruteforce
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.consecutive.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        greaterThanConsecutive: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.greaterThanConsecutive.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            // recommended with bruteforce
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.greaterThanConsecutive.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        greaterThanOrEqual: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.greaterThanOrEqual.solve(binaries, hintValues, solveType);
            },
        },
        kropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.kropki.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.kropki.solve(binaries, hintValues, solveType, true);
            },
        },
        antikropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.antikropki.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.antikropki.solve(binaries, hintValues, solveType, true);
            },
        },
        fadedKropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.fadedKropki.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.fadedKropki.solve(binaries, hintValues, solveType, true);
            },
        },
        twoThreeKropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.twoThreeKropki.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.twoThreeKropki.solve(binaries, hintValues, solveType, true);
            },
        },
        doubleKropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.doubleKropki.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.doubleKropki.solve(binaries, hintValues, solveType, true);
            },
        },
        kropkiSquared: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.kropkiSquared.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.kropkiSquared.solve(binaries, hintValues, solveType, true);
            },
        },
        romanIntersection: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.romanIntersection.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.romanIntersection.solve(binaries, hintValues, solveType, true);
            },
        },
        XV: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.romanSum.solve(binaries, hintValues, solveType, false, [5, 10]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.romanSum.solve(binaries, hintValues, solveType, true, [5, 10]);
            },
        },
        XVIXV: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.romanSum.solve(binaries, hintValues, solveType, false, [6, 10, 15]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.romanSum.solve(binaries, hintValues, solveType, true, [6, 10, 15]);
            },
        },
        sum: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.sum.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.sum.solve(binaries, hintValues, solveType, true);
            },
        },
        difference: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.difference.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.difference.solve(binaries, hintValues, solveType, true);
            },
        },
        sumOrDifference: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.sumOrDifference.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.sumOrDifference.solve(binaries, hintValues, solveType, true);
            },
        },
        sumThenDifference: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.sumThenDifference.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.sumThenDifference.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
        plusLine: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.plusMinusLine.solve(binaries, hintValues, solveType, false, true);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.plusMinusLine.solve(binaries, hintValues, solveType, true, true);
            },
        },
        minusLine: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.plusMinusLine.solve(binaries, hintValues, solveType, false, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.plusMinusLine.solve(binaries, hintValues, solveType, true, false);
            },
        },
        product: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.product.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.product.solve(binaries, hintValues, solveType, true);
            },
        },
        quotient: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.quotient.solve(binaries, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.quotient.solve(binaries, hintValues, solveType, true);
            },
        },
        square: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.squarePrime.solve(binaries, hintValues, solveType, true, false, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.squarePrime.solve(binaries, hintValues, solveType, true, false, true);
            },
        },
        prime: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.squarePrime.solve(binaries, hintValues, solveType, false, true, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.squarePrime.solve(binaries, hintValues, solveType, false, true, true);
            },
        },
        squarePrime: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.squarePrime.solve(binaries, hintValues, solveType, true, true, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.squarePrime.solve(binaries, hintValues, solveType, true, true, true);
            },
        },
        makodoku: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.makodoku.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return PairRule.makodoku.solve(binaries, fullBinary, hintValues, solveType, true);
            },
        },
    }

    public static single = {
        evenOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return SingleRule.evenOdd.solve(binaries, hintValues, solveType, true, true);
            }
        },
        even: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return SingleRule.evenOdd.solve(binaries, hintValues, solveType, true, false);
            }
        },
        odd: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return SingleRule.evenOdd.solve(binaries, hintValues, solveType, false, true);
            }
        },
        lowerEstimate: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return SingleRule.lowerUpperEstimate.solve(binaries, fullBinary, hintValues, solveType, false);
            }
        },
        upperEstimate: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return SingleRule.lowerUpperEstimate.solve(binaries, fullBinary, hintValues, solveType, true);
            }
        },
        lowerEstimateVariation: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return SingleRule.lowerUpperEstimateVariation.solve(binaries, fullBinary, hintValues, solveType, false);
            }
        },
        upperEstimateVariation: {
            solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return SingleRule.lowerUpperEstimateVariation.solve(binaries, fullBinary, hintValues, solveType, true);
            }
        },
    }
}