import { NullFreeHintValues, SolveAllPairConstraint } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";

// The shared solve of the pair constraints: tries each hint value and keeps the numbers that work with one of them.
export const PairCommon = {
    solveAllCommon(constraint: SolveAllPairConstraint, binaries: number[], hintValues: NullFreeHintValues, parameters: any[]): NullFreeHintValues {
        let newBinaries = [0, 0];
        let newHintValues = [];
        for (let i = 0; i < hintValues.length; i++) {
            let copy = ArrayUtils.deepcopy(binaries);
            constraint.solveBinaries(copy, hintValues[i], parameters);
            if (copy[0] !== 0) {
                newHintValues.push(hintValues[i]);
                newBinaries[0] |= copy[0];
                newBinaries[1] |= copy[1];
            }
        }
        binaries[0] &= newBinaries[0];
        binaries[1] &= newBinaries[1];
        return <NullFreeHintValues>newHintValues;
    },
};
