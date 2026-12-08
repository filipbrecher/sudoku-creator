import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormat } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint tells you the lengths of all the cycles in the region - it is saved as a string
// each cycle is defined as follows: the number X on given position points to the next number in the cycle, which
// is on the Xth position, and so on
export const XLoopLengths = {
    hint: <HintFormat>{kind: "numbersText", count: {min: 1, max: null}},
    logic: {
        getHint(binaries: number[]): string {
            let shifts = [];
            for (const binary of binaries) {
                shifts.push(BinaryUtils.binary32ToShifts(binary)[0]);
            }
            let hint = [];
            let already = ArrayUtils.createArray1d(shifts.length, false);
            for (let i = 0; i < shifts.length; i++) {
                if (! already[i]) {
                    let loopLength = 0;
                    let position = i;
                    while (! already[position]) {
                        already[position] = true;
                        loopLength++;
                        position = shifts[position];
                        if (position >= shifts.length) {
                            throw new SudokuError("InvalidArgument", "XLoopLengths.logic.getHint", "Number in region of xLoopLengths is too high");
                        }
                    }
                    hint.push(loopLength);
                }
            }
            hint.sort((a, b) => a - b);
            return hint.join(" ");
        },

        parseHint(hintValue: string): number[] {
            let output = [];
            for (const character of hintValue.split(" ")) {
                output.push(parseInt(character));
            }
            return output;
        },

        // if binary has 1 1-bit, it is converted into shift. otherwise it is null
        binariesToShifts(binaries: number[]): (number | null)[] {
            let shifts = ArrayUtils.createArray1d(binaries.length, null);
            for (let i = 0; i < binaries.length; i++) {
                if (BinaryUtils.countBits32(binaries[i]) === 1) {
                    shifts[i] = BinaryUtils.binary32ToShifts(binaries[i])[0];
                }
            }
            return shifts;
        },

        getClosedLoopsLength(shifts: (number | null)[]): number[] {
            let loopLengths = [];
            let already = ArrayUtils.createArray1d(shifts.length, false);
            for (let start = 0; start < shifts.length; start++) {
                if (!already[start]) {
                    let position: number | null = start;
                    let loopLength = 0;
                    while (position !== null && !already[position]) {
                        already[position] = true;
                        loopLength++;
                        position = shifts[position];
                    }
                    if (position === start) {
                        loopLengths.push(loopLength);
                    }
                }
            }
            loopLengths.sort((a, b) => a - b);
            return loopLengths;
        },

        // [length (number of cells), first cell, last cell][]
        getUnclosedLoops(shifts: (number | null)[]): [number, number, number][] {
            let isStart = ArrayUtils.createArray1d(shifts.length, true);
            for (const shift of shifts) {
                if (shift !== null) {
                    isStart[shift] = false;
                }
            }
            let loops: [number, number, number][] = [];
            for (let start = 0; start < shifts.length; start++) {
                if (isStart[start]) {
                    let position: number = start;
                    let loopLength = 1;
                    while (shifts[position] !== null) {
                        position = shifts[position]!;
                        loopLength++;
                    }
                    loops.push([loopLength, start, position]);
                }
            }
            return loops;
        },

        // return only lengths of loops. order them ASC
        getUnclosedLoopsLength(loops: [number, number, number][]): number[] {
            let loopLengths = [];
            for (const loop of loops) {
                loopLengths.push(loop[0]);
            }
            loopLengths.sort((a, b) => a - b);
            return loopLengths;
        },

        assessHintLimit(binaries: number[], hintValue: string): boolean {
            let shifts = XLoopLengths.logic.binariesToShifts(binaries);
            let realHint = XLoopLengths.logic.parseHint(hintValue);
            let closedLoopsLength = XLoopLengths.logic.getClosedLoopsLength(shifts);
            for (const loopLength of closedLoopsLength) {
                if (!realHint.includes(loopLength)) {
                    return false;
                }
                realHint.splice(realHint.indexOf(loopLength), 1);
            }
            let unclosedLoopsLength = XLoopLengths.logic.getUnclosedLoopsLength(XLoopLengths.logic.getUnclosedLoops(shifts));
            for (const loopLength of ArrayUtils.deepcopyArray1d(unclosedLoopsLength)) {
                if (realHint.includes(loopLength)) {
                    realHint.splice(realHint.indexOf(loopLength), 1);
                    unclosedLoopsLength.splice(unclosedLoopsLength.indexOf(loopLength), 1);
                }
            }
            if (Math.min(...unclosedLoopsLength) > Math.min(...realHint)) {
                return false;
            } else if (Math.max(...unclosedLoopsLength) > Math.max(...realHint)) {
                return false;
            }
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [XLoopLengths.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(XLoopLengths.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(XLoopLengths.logic, binaries, fullBinary, hintValues![0], false, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(XLoopLengths.logic, binaries, fullBinary, hintValues!, false);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
        return XLoopLengths.logic.solve(binaries, fullBinary, hintValues, solveType);
    },
    // why the regions can't have this constraint, checked by the variant before adding it
    unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
        for (let i = 0; i < region.length; i++) {
            if (BinaryUtils.getLastBitShift(fullBinaries[region[i]] ?? 0) + 1 > region.length) {
                return "A cell can have a number bigger than the region's length.";
            }
        }
        return null;
    },

    display(frame: Frame, region: [number, number][], hintValues: string[] | null, hintPos: [number, number] | null): void {
        let renderPosition = GraphicUtils.getHintPosForDirectionalRegion(region);
        let square = frame.squares[renderPosition[0]][renderPosition[1]];
        let text;
        if (hintValues === null) {
            text = "";
        }
        else if (hintValues.length === 1) {
            text = hintValues[0].split(" ");
        }
        else {
            text = "?";
        }
        let div = CellContent.getText(square, text, {textMultiplier: 1.7, centerMultiText: true});
        square.addContent(div);
    },
};
