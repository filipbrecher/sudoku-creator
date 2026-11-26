import { HintValues } from "../model/types.js";
import { LineRule } from "./lineRule.js";
import { QuadRule } from "./quadRule.js";
import { RegionRule } from "./regionRule.js";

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
    }

    public static single = {
    }
}