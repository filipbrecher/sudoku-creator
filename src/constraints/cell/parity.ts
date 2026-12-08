import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// 1 means odd, 2 means even
export const Parity = {
    logic: {
        getHint(binaries: number[]): number {
            return BinaryUtils.getEvenBits(binaries[0]) === 0 ? 1 : 2;
        },

        solveBinaries(binaries: number[], hintValue: number, solveEven: boolean, solveOdd: boolean): void {
            if (hintValue === 1 && solveOdd) {
                binaries[0] = BinaryUtils.getOddBits(binaries[0]);
            } else if (hintValue === 2 && solveEven) {
                binaries[0] = BinaryUtils.getEvenBits(binaries[0]);
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, solveEven: boolean, solveOdd: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Parity.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(Parity.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Parity.logic.solveBinaries(binaries, hintValues![0], solveEven, solveOdd);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    evenOdd: {

        hint: HintFormats.choice([1, "odd"], [2, "even"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return Parity.logic.solve(binaries, hintValues, solveType, true, true);
        },
    },

    even: {

        hint: HintFormats.choice([2, "even"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return Parity.logic.solve(binaries, hintValues, solveType, true, false);
        },
        display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            Parity.evenAndOdd.display(frame, region, hintValues, hintPos);
        },
    },

    odd: {

        hint: HintFormats.choice([1, "odd"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return Parity.logic.solve(binaries, hintValues, solveType, false, true);
        },
        display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            Parity.evenAndOdd.display(frame, region, hintValues, hintPos);
        },
    },

    evenOrOdd: {
    // 1 odd, 2 even, all even cells are highlighted
        display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 1) {
                return;
            }
            let square = frame.squares[region[0][0]][region[0][1]];
            square.setBackgroundColor(Style.color.gray);
        },
    },

    evenAndOdd: {
    // 1 odd, 2 even, cells with squares are even, cells with circles are odd
        display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || hintValues.length !== 1) {
                return;
            }
            if (hintValues[0] === 1) {
                let square = frame.squares[region[0][0]][region[0][1]];
                let div = CellContent.getShape(square, Style.shape.circle, Style.color.black, {borderColor: Style.color.black, opacity: 0.22, shapeMultiplier: 1});
                square.addContent(div);
            } else {
                Parity.evenOrOdd.display(frame, region, hintValues, hintPos);
            }
        },
    },
};
