import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { CountDifferentOnes } from "./countDifferentOnes.js";

// hint - 1 means the first numbers tells you, how many distinct numbers are in the next cells, 0 means this is not true
export const JapaneseArrow = {
    hint: HintFormats.yesNo("not the count of different numbers after it", "the count of different numbers after it"),
    logic: {
        getHint(binaries: number[]): number {
            let allBits = 0;
            for (let i = 1; i < binaries.length; i++) {
                allBits |= binaries[i];
            }
            if (binaries[0] === 1 << (BinaryUtils.countBits32(allBits) - 1)) {
                return 1;
            } else {
                return 0;
            }
        },

        solveBinaries(firstNumber: number, binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 1) {
                CountDifferentOnes.logic.solveBinaries(binaries, fullBinary, firstNumber, [digitsRepeat]);
                return;
            }
            if ( !digitsRepeat) {
                if (binaries.length === firstNumber) {
                    binaries[0] = 0;
                }
                return;
            }

            if (firstNumber > binaries.length) {
                return;
            }

            let multipleId = [];
            let multipleCount = [];
            let common = 0;
            let forcedSeen = 0;
            for (let i = 0; i < binaries.length; i++) {
                let binary = binaries[i];
                common |= binary;
                if (BinaryUtils.countBits32(binary) === 1) {
                    forcedSeen |= binary;
                } else {
                    let index = multipleId.indexOf(i);
                    if (index === -1) {
                        multipleId.push(i)
                        multipleCount.push(1);
                    } else {
                        multipleCount[index]++;
                    }
                }
            }
            let commonCount = BinaryUtils.countBits32(common);
            let forcedSeenCount = BinaryUtils.countBits32(forcedSeen);
            if (firstNumber < forcedSeenCount || firstNumber > commonCount) {
                return;
            }
            if (firstNumber === forcedSeenCount) {
                if (common === forcedSeen) {
                    binaries[0] = 0;
                    return;
                }
            } else if (firstNumber === forcedSeenCount + 1) {
                if (commonCount === forcedSeenCount + 1) {
                    let extraBit = common & ~forcedSeen;
                    for (let i = 0; i < binaries.length; i++) {
                        binaries[i] &= ~extraBit;
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                    return;
                }
            }

            let lastFound = -1;
            let foundCount = 0;
            for (let i = 0; i < binaries.length; i++) {
                if ((binaries[i] & ~forcedSeen) !== 0) {
                    if (foundCount === 1) {
                        foundCount++;
                        break;
                    }
                    lastFound = i;
                    foundCount++;
                }
            }
            if (foundCount === 1) {
                if (firstNumber === forcedSeenCount) {
                    binaries[lastFound] &= ~forcedSeen;
                } else if (firstNumber === forcedSeenCount + 1) {
                    binaries[lastFound] &= forcedSeen;
                }
                if (binaries[lastFound] === 0) {
                    binaries[0] = 0;
                }
                return;
            }

            let seenMin = forcedSeen;
            let minCount = BinaryUtils.countBits32(seenMin);
            let seenOverflow = seenMin;
            let interfereLast = -1;
            let interfereCount = 0;
            for (let i = 0; i < multipleId.length; i++) {
                let id = multipleId[i]
                let multiple = binaries[id];
                let hasCommon = false;
                if ((multiple & seenOverflow) !== 0 || multipleCount[i] !== 1) {
                    hasCommon = true;
                } else {
                    for (let j = i + 1; j < multipleId.length; j++) {
                        let nextMultiple = binaries[multipleId[j]];
                        if ((multiple & nextMultiple) !== 0) {
                            hasCommon = true;
                        }
                    }
                }
                if (hasCommon) {
                    seenOverflow |= multiple;
                    interfereLast = id;
                    interfereCount += multipleCount[i];
                } else {
                    seenMin |= multiple;
                    minCount++;
                }
            }
            if (firstNumber < minCount) {
                return;
            }
            if (interfereCount === 0 && minCount === firstNumber) {
                binaries[0] = 0;
                return;
            } else if (interfereCount === 1) {
                if (firstNumber === minCount) {
                    binaries[interfereLast] &= ~seenMin;
                } else if (firstNumber === minCount + 1) {
                    binaries[interfereLast] &= seenMin;
                }
                if (binaries[interfereLast] === 0) {
                    binaries[0] = 0;
                }
                return;
            } else if (commonCount === BinaryUtils.countBits32(seenMin) + 1 && firstNumber === minCount + 1) {
                let extraBit = common & ~seenMin;
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= ~extraBit;
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
                return;
            }
        },

        solveAll(binaries: number[], fullBinary: number, hintValues: number[], digitsRepeat: boolean): void {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < 32; i++) {
                if ((binaries[0] & (1 << i)) === 0) {
                    continue;
                }
                let copy = [];
                for (let i = 1; i < binaries.length; i++) {
                    copy.push(binaries[i]);
                }
                JapaneseArrow.logic.solveBinaries(i + 1, copy, fullBinary, hintValues[0], digitsRepeat);
                if (copy[0] !== 0) {
                    newBinaries[0] |= 1 << i;
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j + 1] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [JapaneseArrow.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(JapaneseArrow.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    JapaneseArrow.logic.solveAll(binaries, fullBinary, hintValues!, digitsRepeat);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return JapaneseArrow.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return JapaneseArrow.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    // for japaneseArrows variation with the countDifferentOnes constraint
    displayBigArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintPos === null || region.length < 1) {
            return;
        }
        let square = frame.squares[hintPos[0]][hintPos[1]];
        let dir = GraphicUtils.getDirForTwoPositions(hintPos, region[0]);
        let rotation = GraphicUtils.getRotationByDir(dir);
        let div = CellContent.getShape(square, Style.shape.arrowThick, Style.color.black, {opacity: 0.22, rotation, shapeMultiplier: 0.8});
        square.addContent(div);
    },
    displaySmallArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.line.displaySmallArrowInFirstCell(frame, region, hintValues, hintPos);
    },
};
