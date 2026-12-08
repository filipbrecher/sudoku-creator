import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { HintFormats, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// with hint - 0 means nothing, 1 means difference of one, 2 means one is two times bigger
export const Kropki = {
    hint: HintFormats.choice([0, "no dot"], [1, "white dot (consecutive)"], [2, "black dot (double)"]),
    // a dot: consecutive or double
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value === 1 || value === 2);
    },
    logic: {
        getHint(binaries: number[], determinate: boolean): number {
            let hintValue = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            hintValue |= (first === second + 1 || first + 1 === second) ? 1 : 0; // are consecutive
            hintValue |= (first === second * 2 || first * 2 === second) ? 2 : 0; // are double
            if (determinate) {
                return BinaryUtils.getRandomBit(hintValue);
            }
            return hintValue;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let hintValue = Kropki.logic.getHint(binaries, false);
            if (hintValue < 3) {
                return hintValues.indexOf(hintValue) === -1 ? [] : [hintValue];
            } else if (hintValue === 3) {
                let possible = [];
                if (hintValues.indexOf(1) !== -1) {
                    possible.push(1);
                }
                if (hintValues.indexOf(2) !== -1) {
                    possible.push(2);
                }
                if (possible.length === 2) {
                    return [BinaryUtils.getRandomBit(3)];
                }
                return possible;
            }
            return [];
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (hintValue === 0) {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    for (let j = 0; j < second.length; j++) {
                        if (
                            first[i] === second[j] + 1 || first[i] + 1 === second[j] ||
                            first[i] === second[j] * 2 || first[i] * 2 === second[j] ||
                            ( !digitsRepeat && first[i] === second[j])
                        ) {
                            continue;
                        }
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= 1 << (second[j] - 1);
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            } else if (hintValue === 1) {
                binaries[1] &= (binaries[0] << 1) | (binaries[0] >>> 1);
                binaries[0] &= (binaries[1] << 1) | (binaries[1] >>> 1);
            } else if (hintValue === 2) {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    if (second.indexOf(first[i] * 2) !== -1) {
                        newSecond |= 1 << (first[i] * 2 - 1);
                    }
                    if (second.indexOf(first[i] / 2) !== -1) {
                        newSecond |= 1 << (first[i] / 2 - 1);
                    }
                }
                for (let i = 0; i < second.length; i++) {
                    if (first.indexOf(second[i] * 2) !== -1) {
                        newFirst |= 1 << (second[i] * 2 - 1);
                    }
                    if (first.indexOf(second[i] / 2) !== -1) {
                        newFirst |= 1 << (second[i] / 2 - 1);
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Kropki.logic.getHint(binaries, true)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return Kropki.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Kropki.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(Kropki.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Kropki.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Kropki.logic.solve(binaries, hintValues, solveType, true);
    },

    colors: [Style.color.purple, Style.color.white, Style.color.black, Style.color.purple, Style.color.darkgray], // together with kropkiSquared
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
        if (hintValues.length > 1) {
            let div = CellContent.getBorderText(square, dir, "?");
            square.addContent(div);
        } else {
            let color = Kropki.colors[hintValues[0]];
            let div = CellContent.getBorderShape(square, dir, Style.shape.circle, color, {borderColor: Style.color.black});
            square.addContent(div);
        }
    },
    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 ||(hintValues.length === 1 && hintValues[0] === 0)) {
            return;
        }
        let y = (region[0][0] + region[1][0]) / 2;
        let x = (region[0][1] + region[1][1]) / 2;
        let square = frame.squares[y][x];
        if (hintValues.length > 1) {
            let div = CellContent.getText(square, "?");
            square.addContent(div);
        } else {
            let color = Kropki.colors[hintValues[0]];
            let div = CellContent.getShape(square, Style.shape.circle, color, {borderColor: Style.color.black, opacity: 1, shapeMultiplier: 0.5});
            square.addContent(div);
        }
    },
};
