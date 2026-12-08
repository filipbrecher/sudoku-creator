import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormat, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// with hint - the simplest form of the fraction first/second but the first is 100x so 17/31 would be saved as 1731
// the fraction is always smaller or equal to one (smaller/larger)
export const Quotient = {
    hint: <HintFormat>{kind: "numbers", order: "firstHighest", sorted: true, count: {min: 2, max: 2}, labels: ["numerator", "denominator"]},
    // not 1/1
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value !== 101);
    },
    logic: {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let smaller = first > second ? second : first;
            let bigger = first > second ? first : second;
            for (let i = 2; i <= smaller; i++) {
                if (smaller % i === 0 && bigger % i === 0) {
                    smaller = Math.round(smaller / i);
                    bigger = Math.round(bigger / i);
                    i -= 1;
                }
            }
            return smaller * 100 + bigger;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (hintValue === 101 && !digitsRepeat) {
                binaries[0] = 0;
                return;
            }
            let numerator = Math.floor(hintValue / 100);
            let denominator = hintValue % 100;
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                for (let j = 0; j < second.length; j++) {
                    let smaller = first[i] > second[j] ? second[j] : first[i];
                    let bigger = first[i] > second[j] ? first[i] : second[j];
                    if ((smaller / numerator).toFixed(10) === (bigger / denominator).toFixed(10)) {
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= 1 << (second[j] - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Quotient.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(Quotient.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Quotient.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return PairCommon.solveAllCommon(Quotient.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Quotient.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Quotient.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2) {
            return;
        }

        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
        let text = "1";
        if (hintValues.length > 1) {
            text = "?";
        } else if (hintValues[0] !== 101) {
            let numerator = Math.floor(hintValues[0] / 100);
            let denominator = hintValues[0] % 100;
            text = `${numerator}/${denominator}`;
        }
        let div = CellContent.getBorderText(square, dir, text, {bgColor: Style.color.transparent, textMultiplier: 2});
        square.addContent(div);
        div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.black, shapeMultiplier: 1.6});
        square.addContent(div);
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2) {
            return;
        }
        let y = (region[0][0] + region[1][0]) / 2;
        let x = (region[0][1] + region[1][1]) / 2;
        let square = frame.squares[y][x];
        let text = "1";
        if (hintValues.length > 1) {
            text = "?";
        } else if (hintValues[0] !== 101) {
            let numerator = Math.floor(hintValues[0] / 100);
            let denominator = hintValues[0] % 100;
            text = `${numerator}/${denominator}`;
        }
        let div = CellContent.getText(square, text);
        square.addContent(div);
    },
};
