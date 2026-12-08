import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormat } from "../hintFormat.js";
import { Normal } from "../region/normal.js";
import { SolveType } from "../solveType.js";
import { QuadCommon } from "./quadCommon.js";

// hint - four numbers that appear in the 2x2 region
export const Quadruple = {
    hint: <HintFormat>{kind: "numbers", order: "firstLowest", sorted: false, count: {min: 4, max: 4}},
    logic: {
        getHint(binaries: number[]): number {
            let hintValue = 0;
            let multiplier = 1;
            for (let i = 0; i < 4; i++) {
                hintValue += (BinaryUtils.getFirstBitShift(binaries[i]) + 1) * multiplier;
                multiplier *= 100;
            }
            return hintValue;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let actualHintValue = 0;
            let multiplier = 1;
            let actualHintValues = [];
            for (let i = 0; i < 4; i++) {
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                actualHintValues.push(value);
                actualHintValue += value * multiplier;
                multiplier *= 100;
            }
            if (hintValues[0] === actualHintValue) {
                return [actualHintValue];
            }
            ArrayUtils.sortNumbers(actualHintValues);
            for (let i = 0; i < hintValues.length; i++) {
                let nextHintValues = hintValues[i];
                let nextNumbers = [];
                for (let j = 0; j < 4; j++) {
                    nextNumbers.push(nextHintValues % 100);
                    nextHintValues = Math.floor(nextHintValues / 100);
                }
                ArrayUtils.sortNumbers(nextNumbers);
                let isPossible = true;
                for (let j = 0; j < 4; j++) {
                    if (actualHintValues[j] !== nextNumbers[j]) {
                        isPossible = false;
                        break;
                    }
                }
                if (isPossible) {
                    return [actualHintValue];
                }
            }
            binaries[0] = 0;
            return [];
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let once = 0;
            let twice = 0;
            let thrice = 0;
            let fourTimes = 0;
            for (let j = 0; j < 4; j++) {
                let hintBinary = 1 << (hintValue % 100 - 1);
                hintValue = Math.floor(hintValue / 100);
                fourTimes |= thrice & hintBinary;
                thrice |= twice & hintBinary;
                twice |= once & hintBinary;
                once |= hintBinary;
            }
            let all = once;
            once &= ~twice;
            twice &= ~thrice;
            thrice &= ~fourTimes;

            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= all;
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }

            if (fourTimes !== 0) {
                return;
            } else if (thrice !== 0) {
                let threeCount = 0;
                let oneCount = 0;
                let bothPos = [];
                for (let i = 0; i < binaries.length; i++) {
                    if (binaries[i] === once) {
                        oneCount++;
                    } else if (binaries[i] === thrice) {
                        threeCount++;
                    } else {
                        bothPos.push(i);
                        oneCount++;
                        threeCount++;
                    }
                }
                if (oneCount < 1 || threeCount < 3) {
                    binaries[0] = 0;
                    return;
                }
                if (oneCount === 1 || threeCount === 3) {
                    for (let i = 0; i < bothPos.length; i++) {
                        binaries[bothPos[i]] = oneCount === 1 ? once : thrice;
                    }
                }
            } else if (twice !== 0) {
                if (once === 0) { // has two times two numbers
                    let first = BinaryUtils.getFirstBit(twice);
                    let second = BinaryUtils.getLastBit(twice);
                    let firstCount = 0;
                    let secondCount = 0;
                    let bothPos = [];
                    for (let i = 0; i < binaries.length; i++) {
                        if (binaries[i] === first) {
                            firstCount++;
                        } else if (binaries[i] === second) {
                            secondCount++;
                        } else {
                            bothPos.push(i);
                            firstCount++;
                            secondCount++;
                        }
                    }
                    if (firstCount < 2 || secondCount < 2) {
                        binaries[0] = 0;
                        return;
                    }
                    if (firstCount === 2 || secondCount === 2) {
                        for (let i = 0; i < bothPos.length; i++) {
                            binaries[bothPos[i]] = firstCount === 2 ? first : second;
                        }
                    }
                } else { // has exactly one number twice
                    let twiceCount = 0;
                    let twicePos = [];
                    for (let i = 0; i < binaries.length; i++) {
                        if ((binaries[i] & twice) !== 0) {
                            twiceCount++;
                            twicePos.push(i);
                        }
                    }
                    if (twiceCount < 2) {
                        binaries[0] = 0;
                        return;
                    } else if (twiceCount === 2) {
                        for (let i = 0; i < twicePos.length; i++) {
                            binaries[twicePos[i]] = twice;
                        }
                    }
                    let first = BinaryUtils.getFirstBit(once);
                    let second = BinaryUtils.getLastBit(once);
                    let firstCount = 0;
                    let secondCount = 0;
                    let bothPos = [];
                    let lastPos = [-1, -1];
                    for (let i = 0; i < binaries.length; i++) {
                        let onceBits = binaries[i] & once;
                        if (onceBits === first) {
                            firstCount++;
                            lastPos[0] = i;
                        } else if (onceBits === second) {
                            secondCount++;
                            lastPos[1] = i;
                        } else if (onceBits !== 0) {
                            bothPos.push(i);
                            firstCount++;
                            secondCount++;
                        }
                    }
                    if (firstCount < 1 || secondCount < 1) {
                        binaries[0] = 0;
                        return;
                    } else if (firstCount === 1 && secondCount === 1) {
                        if (bothPos.length === 1) {
                            binaries[0] = 0;
                            return;
                        } else {
                            binaries[lastPos[0]] = first;
                            binaries[lastPos[1]] = second;
                        }
                    } else if (firstCount === 1 || secondCount === 1) {
                        if (bothPos.length === 1) {
                            binaries[bothPos[0]] = firstCount === 1 ? first : second;
                            if (firstCount === 2 || secondCount === 2) {
                                binaries[lastPos[firstCount === 2 ? 0 : 1]] = firstCount === 2 ? first : second;
                            }
                        } else {
                            binaries[lastPos[firstCount === 1 ? 0 : 1]] = firstCount === 1 ? first : second;
                        }
                    } else if (firstCount === 2 && secondCount === 2) {
                        if (bothPos.length === 2) {
                            binaries[bothPos[0]] = once;
                            binaries[bothPos[1]] = once;
                        }
                    }
                }
            } else { // numbers do not repeat
                Normal.logic.solve("doubles", binaries, once);
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Quadruple.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return Quadruple.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Quadruple.logic.solveBinaries(binaries, hintValues![0], []);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return QuadCommon.solveAllCommon(Quadruple.logic, binaries, hintValues!, []);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Quadruple.logic.solve(binaries, hintValues, solveType);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || hintPos !== null || region.length < 4) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = Style.BOTTOM_RIGHT;

        let numbers = [];
        let hintValue = hintValues[0];
        while (hintValue !== 0) {
            numbers.push(hintValue % 100);
            hintValue = Math.floor(hintValue / 100);
        }
        ArrayUtils.sortNumbers(numbers);

        let div = CellContent.getBorderText(square, dir, hintValues.length > 1 ? "?" : numbers,
            {bgColor: Style.color.transparent, textShadow: true, shadowColor: Style.color.white, sizeMultiplier: 0.9, textMultiplier: 1.4});
        square.addContent(div);
    },
};
