import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint tells you, that the binary is smaller or equal/bigger or equal
// first binary tells you whether to use this clue - 1 means do use it, second binary is the correct binary, third you solve
export const EstimateVariation = {
    logic: {
        verify(binaries: number[], fullBinary: number, hintValue: number, isBiggest: boolean): number[] | null {
            let binary = binaries[2];

            let hintBinary = 1 << (hintValue - 1);
            let mask = isBiggest ? hintBinary | hintBinary - 1 : ~(hintBinary - 1);
            if ((binary & mask) === 0) {
                binaries[2] = 0;
                return [];
            }

            return null;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let isBiggest: boolean = parameters[0];

            let hintBinary = 1 << (hintValue - 1);
            let mask = isBiggest ? hintBinary | hintBinary - 1 : ~(hintBinary - 1);
            binaries[2] &= mask;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, isBiggest: boolean): HintValues {
            if (hintValues === null) {
                throw new SudokuError("Internal", "EstimateVariation.logic.solve", "HintValues is null in lowerUpperEstimateVariation.");
            }
            let hintValue = hintValues[0];

            if (BinaryUtils.countBits32(binaries[0]) !== 1) { // skip this clue
                binaries[0] = 0b10;
            }
            if (binaries[0] === 0b10) {
                return null;
            }
            let solutionBinary = binaries[1];
            if (BinaryUtils.countBits32(solutionBinary) !== 1) { // does not have solution
                return null;
            }
            let solutionValue = BinaryUtils.getFirstBitShift(solutionBinary) + 1;
            if ((isBiggest && hintValue < solutionValue) || ( !isBiggest && hintValue > solutionValue)) { // hint impossible for the solution
                binaries[0] = 0b10;
                return null;
            }
            switch (solveType) {
                case (SolveType.GET_HINT):
                    throw new SudokuError("InvalidArgument", "EstimateVariation.logic.solve", "Can't use lowerUpperEstimateVariation with clues that aren't rules");
                case (SolveType.VERIFY):
                    if (hintValues!.length > 1) {
                        throw new SudokuError("InvalidArgument", "EstimateVariation.logic.solve", "hintValues.length must not be greater than 1 for lowerUpperEstimateVariation");
                    }
                    return EstimateVariation.logic.verify(binaries, fullBinary, hintValue, isBiggest);
                case (SolveType.SOLVE_HINT):
                    throw new SudokuError("Internal", "EstimateVariation.logic.solve", "Solve hint solve type should not be able to be called on lowerUpperEstimateVariation.");
                case (SolveType.SOLVE_BINARIES):
                    EstimateVariation.logic.solveBinaries(binaries, fullBinary, hintValue, [isBiggest]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    throw new SudokuError("InvalidArgument", "EstimateVariation.logic.solve", "LowerUpperEstimateVariation cannot have more than one hintValue.");
                default:
                    return null;
            }
        },
    },

    lowerEstimateVariation: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return EstimateVariation.logic.solve(binaries, fullBinary, hintValues, solveType, false);
        },
    },

    upperEstimateVariation: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return EstimateVariation.logic.solve(binaries, fullBinary, hintValues, solveType, true);
        },
    },

    // first region pos is 1 or 3, 3 means do not render hintValues - hintValues get rendered in the square of region[2] position
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintPos !== null || hintValues === null || hintValues.length === 0) {
            return;
        }
        let printIndicatorSquare = frame.squares[region[0][0]][region[0][1]];
        if (printIndicatorSquare.binary !== 1) {
            return;
        }
        let square = frame.squares[region[2][0]][region[2][1]];
        let text = hintValues.length === 1 ? hintValues[0] : "?";
        let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text,
            {color: Style.color.darkgray, sizeMultiplier: 0.4, textMultiplier: 1.8});
        square.addContent(div);
    },
};
