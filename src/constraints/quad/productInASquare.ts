import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint - 1 means that the number below(read from left to right - so 2 and 10 is 210) is the product of the two numbers above
// 0 means the condition is not valid
export const ProductInASquare = {
    hint: HintFormats.yesNo("not true", "true"),
    logic: {
        getHint(binaries: number[]): number {
            let numbers = [];
            for (let i = 0; i < binaries.length; i++) {
                numbers.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
            }
            let product = BinaryUtils.concatenateTwoDigitNumbers(numbers[3], numbers[2]);
            return product === numbers[0] * numbers[1] ? 1 : 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            return true;
        },

        solveForProduct(binaries: number[], newBinaries: number[], one: number, two: number, digitsRepeat: boolean): void {
            let product = one * two;
            let leftSides: number[] = [];
            let rightSides: number[] = [];
            if (product < 10) {
                return;
            } else if (product < 100) {
                leftSides.push(Math.floor(product / 10));
                rightSides.push(product % 10);
            } else if (product < 1000) {
                leftSides.push(Math.floor(product / 10));
                rightSides.push(product % 10);
                leftSides.push(Math.floor(product / 100));
                rightSides.push(product % 100);
            } else {
                leftSides.push(Math.floor(product / 100));
                rightSides.push(product % 100);
            }
            let oneBinary = 1 << (one - 1);
            let twoBinary = 1 << (two - 1);
            for (let i = 0; i < leftSides.length; i++) {
                let leftSide = leftSides[i];
                if (leftSide === 0 || leftSide > 32) {
                    continue;
                }
                let leftBinary = 1 << (leftSide - 1);
                if ((binaries[3] & leftBinary) === 0) {
                    continue;
                }
                for (let j = 0; j < rightSides.length; j++) {
                    let rightSide = rightSides[j];
                    if (rightSide === 0 || rightSide > 32) {
                        continue;
                    }
                    let rightBinary = 1 << (rightSide - 1);
                    if ((binaries[2] & rightBinary) === 0) {
                        continue;
                    }

                    if ( !digitsRepeat) {
                        let commonBinary = oneBinary | twoBinary | leftBinary | rightBinary;
                        if (BinaryUtils.countBits32(commonBinary) !== 4) {
                            continue;
                        }
                    }
                    newBinaries[0] |= oneBinary;
                    newBinaries[1] |= twoBinary;
                    newBinaries[2] |= rightBinary;
                    newBinaries[3] |= leftBinary;
                }
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let fullBinary: number = parameters[1];
            if (hintValue === 0) {
                ConstraintCommon.solveBinariesWithBruteforce(ProductInASquare.logic, binaries, fullBinary, hintValue, digitsRepeat, null);
            } else {
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                let newBinaries = [0, 0, 0, 0];
                for (let i = 0; i < first.length; i++) {
                    let one = first[i];
                    for (let j = 0; j < second.length; j++) {
                        let two = second[j];
                        if ( !digitsRepeat && one === two) {
                            continue;
                        }
                        ProductInASquare.logic.solveForProduct(binaries, newBinaries, one, two, digitsRepeat);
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
                    return [ProductInASquare.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(ProductInASquare.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ProductInASquare.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat, fullBinary]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return ProductInASquare.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return ProductInASquare.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    // 0 no color, 1 black
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.quad.displayDots(frame, region, hintValues, [null, Style.color.black]);
    },
};
