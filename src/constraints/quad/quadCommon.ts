import { NullFreeHintValues, SolveAllQuadConstraint } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";

// The shared solve of the quad constraints: tries each hint value and keeps the numbers that work with one of them.
export const QuadCommon = {
    solveAllCommon(constraint: SolveAllQuadConstraint, binaries: number[], hintValues: NullFreeHintValues, parameters: any[]): NullFreeHintValues {
        let newBinaries = [0, 0, 0, 0];
        let newHintValues = [];
        for (let i = 0; i < hintValues.length; i++) {
            let copy = ArrayUtils.deepcopy(binaries);
            constraint.solveBinaries(copy, hintValues[i], parameters);
            if (copy[0] !== 0) {
                newHintValues.push(hintValues[i]);
                for (let j = 0; j < 4; j++) {
                    newBinaries[j] |= copy[j];
                }
            }
        }
        for (let i = 0; i < 4; i++) {
            binaries[i] &= newBinaries[i];
        }
        return <NullFreeHintValues>newHintValues;
    },
};
