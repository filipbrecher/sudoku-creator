import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormat } from "../hintFormat.js";
import { Normal } from "../region/normal.js";
import { SolveType } from "../solveType.js";

// the hint tells you the numbers that appear in the region (3 cells), saved sorted like this: 12, 3, 5 = 30512 or 1, 4 = 104
export const Outside = {
    hint: <HintFormat>{kind: "numbers", order: "firstHighest", sorted: true, count: {min: 1, max: 3}},
    logic: {
        getHint(binaries: number[], determinate: boolean): number {
            let numbers = [];
            for (let i = 0; i < binaries.length; i++) {
                let next = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if (numbers.indexOf(next) === -1) {
                    numbers.push(next);
                }
            }
            ArrayUtils.sortNumbers(numbers);
            if (determinate) {
                let hintCount = Math.floor(Math.random() * numbers.length) + 1;
                if (hintCount === 1) {
                    return(ArrayUtils.getRandomElement(numbers));
                } else if (hintCount === 2) {
                    if (numbers.length === 2) {
                        return numbers[0] * 100 + numbers[1];
                    }
                    let omitted = Math.floor(Math.random() * 3);
                    let hintValue = 0;
                    for (let i = 0; i < 3; i++) {
                        if (i !== omitted) {
                            hintValue *= 100;
                            hintValue += numbers[i];
                        }
                    }
                    return hintValue;
                }
            }
            let hintValue = 0;
            for (let i = 0; i < numbers.length; i++) {
                hintValue *= 100;
                hintValue += numbers[i];
            }
            return hintValue;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let mask = 0;
            for (let i = 0; i < binaries.length; i++) {
                mask |= binaries[i];
            }
            let possibleHints: number[] = [];
            for (let i = 0; i < hintValues.length; i++) {
                let first = Math.floor(hintValues[i] / 10000);
                let second = Math.floor((hintValues[i] % 10000) / 100);
                let third = hintValues[i] % 100;
                if (
                    (first !== 0 && (mask & (1 << (first - 1))) === 0) ||
                    (second !== 0 && (mask & (1 << (second - 1))) === 0) ||
                    ((mask & (1 << (third - 1))) === 0)
                ) {
                    continue;
                }
                possibleHints.push(hintValues[i]);
            }
            return possibleHints;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let first = Math.floor(hintValue / 10000);
            let second = Math.floor((hintValue % 10000) / 100);
            let third = hintValue % 100;
            let hintBinary = [1 << (third - 1)];
            if (first !== 0) {
                hintBinary.push(1 << (first - 1));
            }
            if (second !== 0) {
                hintBinary.push(1 << (second - 1));
            }
            let commonMask = 0;
            for (let i = 0; i < hintBinary.length; i++) {
                commonMask |= hintBinary[i];
            }
            if (hintBinary.length === 3) {
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= commonMask;
                }
                Normal.logic.solve("singles", binaries, commonMask);
            } else if (hintBinary.length === 2) {
                let counts = [0, 0];
                let secondLastPos = [-1, -1];
                let lastPos = [-1, -1];
                for (let i = 0; i < binaries.length; i++) {
                    for (let j = 0; j < 2; j++) {
                        if ((binaries[i] & hintBinary[j]) !== 0) {
                            counts[j]++;
                            secondLastPos[j] = lastPos[j];
                            lastPos[j] = i;
                        }
                    }
                }
                if (counts[0] === 0 || counts[1] === 0) {
                    binaries[0] = 0;
                    return;
                } else if (counts[0] === 2 && counts[1] === 2) {
                    if (secondLastPos[0] === secondLastPos[1] && lastPos[0] === lastPos[1]) {
                        binaries[secondLastPos[0]] = commonMask;
                        binaries[lastPos[0]] = commonMask;
                        return;
                    }
                } else if (counts[0] === 1 && counts[1] === 1) {
                    if (lastPos[0] === lastPos[1]) {
                        binaries[0] = 0;
                        return;
                    } else {
                        binaries[lastPos[0]] = hintBinary[0];
                        binaries[lastPos[1]] = hintBinary[1];
                    }
                } else if (counts[0] === 1 || counts[1] === 1) {
                    let once = counts[0] === 1 ? 0 : 1;
                    binaries[lastPos[once]] = hintBinary[once];
                    if (counts[0] === 2 || counts[1] === 2) {
                        let twice = counts[0] === 2 ? 0 : 1;
                        if (lastPos[once] === lastPos[twice]) {
                            binaries[secondLastPos[twice]] = hintBinary[twice];
                        } else if (lastPos[once] === secondLastPos[twice]) {
                            binaries[lastPos[twice]] = hintBinary[twice];
                        }
                    }
                }
            } else {
                let count = 0;
                let lastPos = -1;
                for (let i = 0; i < binaries.length; i++) {
                    if ((binaries[i] & commonMask) !== 0) {
                        count++;
                        lastPos = i;
                    }
                }
                if (count === 0) {
                    binaries[0] = 0;
                    return;
                } else if (count === 1) {
                    binaries[lastPos] = commonMask;
                    return;
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Outside.logic.getHint(binaries, true)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return Outside.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Outside.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(Outside.logic, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Outside.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Outside.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayLikeOutside(frame, region, hintValues, hintPos, true, false);
    },
};
