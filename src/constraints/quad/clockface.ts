import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { QuadCommon } from "./quadCommon.js";

// 1 means numbers increase in the clockwise direction(white), 2 means they increase in the anti-clockwise direction(black), 0 means neither 1 nor 2
export const Clockface = {
    hint: HintFormats.choice([0, "neither"], [1, "white (clockwise)"], [2, "black (anticlockwise)"]),
    logic: {
        getHint(binaries: number[]): number {
            let smallerCount = 0;
            let biggerCount = 0;
            for (let i = 0; i < 4; i++) {
                let first = binaries[i];
                let second = binaries[(i + 1) % 4];
                if ((first & (second - 1)) !== 0) {
                    smallerCount++;
                } else if ((second & (first - 1)) !== 0) {
                    biggerCount++;
                } else {
                    return 0;
                }
            }
            if (smallerCount === 3 && biggerCount === 1) {
                return 1;
            } else if (smallerCount === 1 && biggerCount === 3) {
                return 2;
            }
            return 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            return true;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let fullBinary: number = parameters[1];
            if (hintValue === 0) {
                ConstraintCommon.solveBinariesWithBruteforce(Clockface.logic, binaries, fullBinary, hintValue, digitsRepeat, null);
            } else {
                let newBinaries = [0, 0, 0, 0];
                for (let i = 0; i < 4; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    let isPossible = true;
                    let increment = hintValue === 1 ? 1 : -1;
                    for (let j = 0; j * increment < 3; j += increment) {
                        let idOne = (i + j + 4) % 4;
                        let idTwo = (idOne + 4 + increment) % 4;
                        copy[idTwo] &= (~(BinaryUtils.getFirstBit(copy[idOne]) - 1)) << 1;
                        if (copy[idTwo] === 0) {
                            isPossible = false;
                            break;
                        }
                    }
                    if ( !isPossible) {
                        continue;
                    }
                    increment = hintValue === 1 ? -1 : 1;
                    for (let j = 0; j < 3; j++) {
                        let idOne = (hintValue === 1 ? (i + 3 - j) : (i + 1 + j)) % 4;
                        let idTwo = (idOne + 4 + increment) % 4;
                        copy[idTwo] &= BinaryUtils.getLastBit(copy[idOne]) - 1;
                        if (copy[idTwo] === 0) {
                            isPossible = false;
                            break;
                        }
                    }
                    if (isPossible) {
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < newBinaries.length; i++) {
                    binaries[i] = newBinaries[i];
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Clockface.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(Clockface.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Clockface.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat, fullBinary]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return QuadCommon.solveAllCommon(Clockface.logic, binaries, hintValues!, [digitsRepeat, fullBinary]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Clockface.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Clockface.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    // 0 no color, 1 white clockwise, 2 black anti-clockwise
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.quad.displayDots(frame, region, hintValues, [null, Style.color.white, Style.color.black]);
    },
};
