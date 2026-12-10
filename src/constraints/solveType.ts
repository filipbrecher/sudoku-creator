import { SudokuError } from "../errors.js";
import { HintValues } from "../model/types.js";
import { BinaryUtils } from "../utils/binaryUtils.js";

// what a clue's solve should do, given its binaries and hintValues
export class SolveType {
    // CLUE WITH HINT
    public static IMPOSSIBLE = -1; // no possible solution
    public static VERIFY = 0; // is already solved
    public static GET_HINT = 1; // binaries are all known and there are no hintValues restrictions
    public static SOLVE_HINT = 2; // binaries are all known, and we have multiple hintValues
    public static SOLVE_BINARIES = 3; // we know the hintValues and want to solve binaries
    public static SOLVE_ALL = 4; // we know some binaries and have multiple hintValues

    public static get(binaries: number[], hintValues: HintValues): number {
        let binariesAreKnown = true;
        for (let i = 0; i < binaries.length; i++) {
            let bitCount = BinaryUtils.countBits32(binaries[i])
            if (bitCount === 0) {
                return SolveType.IMPOSSIBLE;
            }
            binariesAreKnown = bitCount === 1 ? binariesAreKnown : false;
        }
        if (hintValues !== null && hintValues.length === 0) { // no possible hintValues
            return SolveType.IMPOSSIBLE;
        }

        if (hintValues === null) { // if hintValues is null, then binaries must be known (clue isn't a rule, hints saved in the object)
            if ( !binariesAreKnown) {
                throw new SudokuError("Internal", "SolveType.get", "Binaries are not all known and hintValues === null, calling to solve." +
                "By the time we call a clue that isn't a rule with a hintValues saved in the object, all binaries should be solved(solution found).");
            }
            return SolveType.GET_HINT;
        } else if (binariesAreKnown) {
            if (hintValues.length > 1) {
                return SolveType.SOLVE_HINT;
            }
        } else { // !binariesAreKnown
            if (hintValues.length === 1) {
                return SolveType.SOLVE_BINARIES;
            } else { // hintValues.length > 1
                return SolveType.SOLVE_ALL;
            }
        }
        return SolveType.VERIFY;
    }
}
