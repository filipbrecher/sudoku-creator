import { HintValues } from "../../model/types.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { SolveType } from "../solveType.js";
import { Killer } from "./killer.js";

// hint is the average of all the binaries
export const Mean = {
    logic: {
        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let killer = Killer.logic;
            let killerHintValues: number[] | null;
            if (hintValues === null) {
                killerHintValues = null;
            } else {
                killerHintValues = [];
                for (let i = 0; i < hintValues.length; i++) {
                    killerHintValues.push(hintValues[i] * binaries.length);
                }
            }
            let newHintValues: number[] | null = null;
            switch (solveType) {
                case (SolveType.GET_HINT):
                    newHintValues = [killer.getHint(binaries)];
                    if (newHintValues[0] % binaries.length !== 0) {
                        binaries[0] = 0;
                        return [];
                    }
                    break;
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    newHintValues = killer.solveHint(binaries, killerHintValues!);
                    break;
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(killer, binaries, fullBinary, killerHintValues![0], digitsRepeat, null);
                    break;
                case (SolveType.SOLVE_ALL):
                    newHintValues = <number[]>ConstraintCommon.solveAllWithBruteforce(killer, binaries, fullBinary, killerHintValues!, digitsRepeat);
                    break;
                default:
                    break;
            }
            if (newHintValues === null) {
                return null;
            } else {
                let hintOut: number[] = [];
                for (let i = 0; i < newHintValues.length; i++) {
                    hintOut.push(Math.round(newHintValues[i] / binaries.length));
                }
                return hintOut;
            }
        },
    },
};
