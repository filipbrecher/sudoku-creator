import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { HintValues } from "./types.js";
import { SudokuError } from "../errors.js";

// The hint values of a clue in a State: the possible values while solving, kept in the clue or saved in the board
// at hintPos.
export class Hint {

    public readonly isSavedInBoard: boolean;
    // hintValues saved in this object, hint values saved in the board are not saved here
    private hintValues: HintValues = null; // null means that there can be any hint ([] means no hint is possible)

    constructor(isSavedInBoard: boolean, defaultHintValues: HintValues) {
        this.isSavedInBoard = isSavedInBoard;
        this.hintValues = defaultHintValues;
    }

    public getHintValues(board: (number | null)[], hintPos: number | null): HintValues {
        if (this.isSavedInBoard) {
            if (hintPos === null) {
                throw new SudokuError("Internal", "Hint.getHintValues", "Can't get hintValues from a board with given hintPos === null.");
            }
            let hintValues = board[hintPos];
            if (hintValues === null) {
                throw new SudokuError("Internal", "Hint.getHintValues", "Binaries in the board on the given hintPos position were null.");
            }
            return BinaryUtils.binary32ToNumbers(hintValues);
        } else {
            return this.hintValues;
        }
    }

    public setHintValues(board: (number | null)[], hintPos: number | null, values: HintValues): void {
        if (values === null) {
            return;
        }
        if (this.isSavedInBoard) {
            if (hintPos === null) {
                throw new SudokuError("Internal", "Hint.setHintValues", "Can't save hintValues in board with given hintPos === null.");
            }
            if (values.length > 0 && typeof values[0] === "string") {
                throw new SudokuError("Internal", "Hint.setHintValues", "Can't save hintValues of type string[] in board.");
            }
            board[hintPos]! &= BinaryUtils.numbersToBinary32(<number[]>values);
        } else {
            this.hintValues = values;
        }
    }
    
    public deepcopy(): Hint {
        let objectHintValues: HintValues = null;
        if (this.hintValues !== null) {
            objectHintValues = ArrayUtils.deepcopy(this.hintValues);
        }
        return new Hint(this.isSavedInBoard, objectHintValues);
    }
}