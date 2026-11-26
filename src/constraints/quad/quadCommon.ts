import { CommonSolveAllQuadRule, NullFreeHintValues } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";

export const QuadCommon = {
    solveAllCommon(rule: CommonSolveAllQuadRule, binaries: number[], hintValues: NullFreeHintValues, parameters: any[]): NullFreeHintValues {
        let newBinaries = [0, 0, 0, 0];
        let newHintValues = [];
        for (let i = 0; i < hintValues.length; i++) {
            let copy = ArrayUtils.deepcopy(binaries);
            rule.solveBinaries(copy, hintValues[i], parameters);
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
