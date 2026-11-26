import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { Rule } from "../../rules/rule.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";

// hint tells you, that the binary is smaller or equal/bigger or equal
export const Estimate = {
    logic: {
        getHint(binaries: number[], fullBinary: number, isBiggest: boolean): number {
            let binary = binaries[0];
            let mask = isBiggest ? ~(binary - 1) : binary | (binary - 1);
            let hintBit = BinaryUtils.getRandomBit(fullBinary & mask);
            return BinaryUtils.getFirstBitShift(hintBit) + 1;
        },

        solveHint(binaries: number[], fullBinary: number, hintValues: number[], isBiggest: boolean): number[] {
            let binary = binaries[0];
            let mask = isBiggest ? ~(binary - 1) : binary | (binary - 1);
            let possibleBitHintValues = fullBinary & mask;
            let bitHintValues = BinaryUtils.numbersToBinary32(hintValues);
            let newBitHintValues = possibleBitHintValues & bitHintValues;
            let newHintValues = BinaryUtils.binary32ToNumbers(newBitHintValues);
            if (newHintValues.length === 0) {
                binaries[0] = 0;
            }
            return newHintValues;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let isBiggest: boolean = parameters[0];
            if (isBiggest) {
                let highestBit = 1 << (hintValue - 1);
                binaries[0] &= highestBit | (highestBit - 1);
            } else { // isSmallest
                let smallestBit = 1 << (hintValue - 1);
                binaries[0] &= ~(smallestBit - 1);
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, isBiggest: boolean): HintValues {
            let _this = Estimate.logic;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, fullBinary, isBiggest)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, fullBinary, hintValues!, isBiggest);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [isBiggest]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [isBiggest]);
                default:
                    return null;
            }
        },
    },

    lowerEstimate: {
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return Estimate.logic.solve(binaries, fullBinary, hintValues, solveType, false);
        },
    },

    upperEstimate: {
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return Estimate.logic.solve(binaries, fullBinary, hintValues, solveType, true);
        },
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintPos !== null || hintValues === null || hintValues.length === 0) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let text = hintValues.length === 1 ? hintValues[0] : "?";
        let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text,
            {color: Style.color.darkgray, sizeMultiplier: 0.4, textMultiplier: 1.8});
        square.addContent(div);
    },
};
