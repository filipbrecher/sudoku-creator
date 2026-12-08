import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Kropki } from "./kropki.js";

// with hint - 0 means nothing, 1 means either difference of one or one is two times bigger
export const FadedKropki = {
    hint: HintFormats.yesNo("no dot", "dot (consecutive or double)"),
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value === 1);
    },
    logic: {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let hasSymbol = first === second + 1 || first + 1 === second || first === second * 2 || first * 2 === second;
            return hasSymbol ? 1 : 0;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                let one = first[i];
                for (let j = 0; j < second.length; j++) {
                    let two = second[j];
                    if (one === two && !digitsRepeat) {
                        continue;
                    }
                    let hasSymbol = one === two + 1 || one + 1 === two || one === two * 2 || one * 2 === two;
                    if ((hintValue === 0 && !hasSymbol) || (hintValue === 1 && hasSymbol)) {
                        newFirst |= 1 << (one - 1);
                        newSecond |= 1 << (two - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [FadedKropki.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(FadedKropki.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    FadedKropki.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return FadedKropki.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return FadedKropki.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.display(frame, region, hintValues, hintPos);
    },
    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
    },
};
