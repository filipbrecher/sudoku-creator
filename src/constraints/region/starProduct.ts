import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// first value is not used for solving
export const StarProduct = {
    hint: HintFormats.positive,
    logic: {
        getHint(binaries: number[]): number {
            let product = 1;
            for (let i = 0; i < binaries.length; i++) {
                product *= BinaryUtils.getFirstBitShift(binaries[i]) + 1;
            }
            return product;
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minProduct = 1;
            let maxProduct = 1;
            for (let i = 0; i < binaries.length; i++) {
                minProduct *= BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                maxProduct *= BinaryUtils.getLastBitShift(binaries[i]) + 1;
            }
            return [minProduct, maxProduct];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = StarProduct.logic.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let actualBins = [];
            for (let i = 1; i < binaries.length; i++) {
                actualBins.push(binaries[i]);
            }
            let updatedHintValues: number[] | null;
            switch (solveType) {
                case (SolveType.GET_HINT):
                    updatedHintValues = [StarProduct.logic.getHint(actualBins)];
                    break;
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValues = StarProduct.logic.getHint(actualBins);
                    if (hintValues!.indexOf(newHintValues) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    updatedHintValues = [newHintValues];
                    break;
                }
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(StarProduct.logic, actualBins, fullBinary, hintValues![0], digitsRepeat, null);
                    for (let i = 0; i < actualBins.length; i++) {
                        binaries[i + 1] = actualBins[i];
                    }
                    updatedHintValues = null;
                    break;
                case (SolveType.SOLVE_ALL):
                    updatedHintValues = <number[]>ConstraintCommon.solveAllWithBruteforce(StarProduct.logic, actualBins, fullBinary, hintValues!, digitsRepeat);
                    for (let i = 0; i < actualBins.length; i++) {
                        binaries[i + 1] = actualBins[i];
                    }
                    break;
                default:
                    updatedHintValues = null;
                    break;
            }
            return updatedHintValues;
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return StarProduct.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return StarProduct.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    displayHint(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (region.length < 2 || hintPos !== null || hintValues === null || hintValues.length === 0) {
            return;
        }
        let yDiff = region[region.length - 1][0] - region[0][0];
        let xDiff = region[region.length - 1][1] - region[0][1];
        let dir: number;
        if (yDiff === 0) {
            dir = xDiff > 0 ? Style.LEFT : Style.RIGHT;
        } else {
            dir = yDiff > 0 ? Style.TOP : Style.BOTTOM;
        }
        let y = region[0][0] + Style.DIRS_8_XY[dir].y;
        let x = region[0][1] + Style.DIRS_8_XY[dir].x;
        let square = frame.squares[y][x];
        let text: string = hintValues.length > 1 ? "?" : hintValues[0].toString();
        let textMultiplier = text.length > 2 ? 1.5 : 1;
        let div = CellContent.getText(square, text, {textMultiplier});
        square.addContent(div);
    },
    displayStars(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        for (let i = 0; i < region.length; i++) {
            let square = frame.squares[region[i][0]][region[i][1]];
            let div = CellContent.getShape(square, Style.shape.star, Style.color.black, {opacity: 0.25, rotation: 0, shapeMultiplier: 0.7});
            square.addContent(div);
        }
    },
};
