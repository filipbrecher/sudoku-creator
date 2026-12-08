import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// first free cells in order from the edge, -1 means the cells go in ascending order, 0 means neither -1 nor 1,
// 1 means the cells go in descending order
export const Rossini = {
    hint: HintFormats.choice([-1, "increasing from the edge"], [0, "neither"], [1, "decreasing from the edge"]),
    logic: {
        getHint(binaries: number[]): number {
            let first = binaries[0];
            let second = binaries[1];
            let third = binaries[2];
            if (((second - 1) & first) !== 0 && ((third - 1) & second) !== 0) {
                return -1;
            }
            if (((first - 1) & second) !== 0 && ((second - 1) & third) !== 0) {
                return 1;
            }
            return 0;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (hintValue === 0) {
                let newBinaries = [0, 0, 0];
                let middle = binaries[1];
                let firstBits: [number, number]; let thirdBits: [number, number]; // [smallerBits, biggerBits]
                while (middle !== 0) {
                    let nextBit = BinaryUtils.getFirstBit(middle);
                    middle &= ~nextBit;

                    firstBits = [0, 0];
                    thirdBits = [0, 0];
                    if (digitsRepeat) {
                        firstBits[0] = ((nextBit << 1) - 1) & binaries[0];
                        thirdBits[0] = ((nextBit << 1) - 1) & binaries[2];
                        firstBits[1] = ~(nextBit - 1) & binaries[0];
                        thirdBits[1] = ~(nextBit - 1) & binaries[2];
                    } else { // !digitsRepeat
                        firstBits[0] = (nextBit - 1) & binaries[0];
                        thirdBits[0] = (nextBit - 1) & binaries[2];
                        firstBits[1] = ((~(nextBit - 1)) << 1) & binaries[0];
                        thirdBits[1] = ((~(nextBit - 1)) << 1) & binaries[2];
                    }

                    let isPossible = false;
                    for (let i = 0; i < 2; i++) { // smaller and bigger
                        let first = firstBits[i];
                        let third = thirdBits[i];
                        let firstBitCount = BinaryUtils.countBits32(first);
                        let thirdBitCount = BinaryUtils.countBits32(third);
                        if (firstBitCount !== 0 && thirdBitCount !== 0) {
                            if (BinaryUtils.countBits32(first | third) !== 1 || digitsRepeat) {
                                newBinaries[2] |= (firstBitCount === 1 && !digitsRepeat) ? third & ~first : third;
                                newBinaries[0] |= (thirdBitCount === 1 && !digitsRepeat) ? first & ~third : first;
                                isPossible = true;
                            }
                        }
                    }
                    if (isPossible) {
                        newBinaries[1] |= nextBit;
                    }
                }
                for (let i = 0; i < 3; i++) {
                    binaries[i] = newBinaries[i];
                }
            } else if (hintValue === -1) {
                binaries[1] &= BinaryUtils.getLastBit(binaries[2]) - 1;
                binaries[0] &= BinaryUtils.getLastBit(binaries[1]) - 1;
                binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[0]) << 1) - 1)
                binaries[2] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
            } else if (hintValue === 1) {
                binaries[1] &= BinaryUtils.getLastBit(binaries[0]) - 1;
                binaries[2] &= BinaryUtils.getLastBit(binaries[1]) - 1;
                binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[2]) << 1) - 1)
                binaries[0] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
            }
            if (binaries[1] === 0 || binaries[2] === 0) {
                binaries[0] = 0;
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Rossini.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(Rossini.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Rossini.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return hintValues;
                    }
                    return ConstraintCommon.solveAll(Rossini.logic, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Rossini.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Rossini.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintPos !== null || hintValues === null || (hintValues.length === 1 && hintValues[0] === 0)) {
            return;
        }
        let [y, x] = GraphicUtils.getHintPosForDirectionalRegion(region);
        let square = frame.squares[y][x];
        if (hintValues.length > 1) {
            let div = CellContent.getText(square, "?");
            square.addContent(div);
        } else {
            let dir = GraphicUtils.getDirForTwoPositions([y, x], region[0]);
            let rotation = GraphicUtils.getRotationByDir(dir);
            let shape = hintValues[0] === -1 ? Style.shape.triangleDownHollowThin : Style.shape.triangleUpHollowThin;
            let div = CellContent.getShape(square, shape, Style.color.black, {rotation, shapeMultiplier: 0.7});
            square.addContent(div);
        }
    },
};
