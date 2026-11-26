import { JapaneseArrow } from "../constraints/line/japaneseArrow.js";
import { HintValues } from "../model/types.js";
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
                return JapaneseArrow.logic.solve(binaries, fullBinary, hintValues, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
                return JapaneseArrow.logic.solve(binaries, fullBinary, hintValues, solveType, true);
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

    }

    public static quad = {
    }

    public static pair = {
    }

    public static single = {
    }
}