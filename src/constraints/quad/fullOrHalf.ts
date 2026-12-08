import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { QuadCommon } from "./quadCommon.js";

// with hint - 0 means all four numbers are either odd or even, 1 means there is exactly one even or one odd number,
// 2 means that two numbers are odd and two numbers are even
export const FullOrHalf = {
    hint: HintFormats.choice([0, "all odd or all even"], [1, "one odd or one even"], [2, "two odd, two even"]),
    logic: {
        getHint(binaries: number[]): number {
            let oddCount = 0;
            let evenCount = 0;
            for (let i = 0; i < 4; i++) {
                if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                    evenCount++;
                } else {
                    oddCount++;
                }
            }
            if (oddCount === 2) {
                return 2;
            } else if (oddCount === 0 || oddCount === 4) {
                return 0;
            } else {
                return 1;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            if (hintValue === 1) {
                let oddCount = 0;
                let evenCount = 0;
                let onlyOdd = 0;
                let onlyEven = 0;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                        onlyEven++;
                    } else {
                        oddCount++;
                    }
                    if (BinaryUtils.getEvenBits(binaries[i]) === 0) {
                        onlyOdd++;
                    } else {
                        evenCount++;
                    }
                }
                if ((oddCount < 3 && evenCount < 3) || oddCount === 0 || evenCount === 0) {
                    binaries[0] = 0;
                    return;
                }
                if (oddCount + evenCount === 5) {
                    let noMoreOdd = (onlyOdd === 1 || onlyOdd === 3);
                    for (let i = 0; i < 4; i++) {
                        if (BinaryUtils.getOddBits(binaries[i]) !== 0 && BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                            if (noMoreOdd) {
                                binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                            } else {
                                binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                            }
                        }
                    }
                }
            } else if (hintValue === 0) {
                let mustBeOdd = false;
                let mustBeEven = false;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                        mustBeEven = true;
                    } else if (BinaryUtils.getEvenBits(binaries[i]) === 0) {
                        mustBeOdd = true;
                    }
                }
                if (mustBeEven || mustBeOdd) {
                    for (let i = 0; i < 4; i++) {
                        if (mustBeOdd) {
                            binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                        }
                        if (mustBeEven) {
                            binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                        }
                    }
                }
            } else { // hintValue === 2
                let oddCount = 0;
                let evenCount = 0;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) !== 0) {
                        oddCount++;
                    }
                    if (BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                        evenCount++;
                    }
                }
                if (oddCount < 2 || evenCount < 2) {
                    binaries[0] = 0;
                    return;
                }
                if (oddCount === 2) {
                    for (let i = 0; i < 4; i++) {
                        let oddBits = BinaryUtils.getOddBits(binaries[i]);
                        if (oddBits !== 0) {
                            binaries[i] = oddBits;
                        }
                    }
                } else if (evenCount === 2) {
                    for (let i = 0; i < 4; i++) {
                        let evenBits = BinaryUtils.getEvenBits(binaries[i]);
                        if (evenBits !== 0) {
                            binaries[i] = evenBits;
                        }
                    }
                }
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [FullOrHalf.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(FullOrHalf.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    FullOrHalf.logic.solveBinaries(binaries, hintValues![0], []);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return QuadCommon.solveAllCommon(FullOrHalf.logic, binaries, hintValues!, []);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return FullOrHalf.logic.solve(binaries, hintValues, solveType);
    },

    // 0 black same parity, 1 no color quadro, 2 white two even two odd
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.quad.displayDots(frame, region, hintValues, [Style.color.black, null, Style.color.white]);
    },
};
