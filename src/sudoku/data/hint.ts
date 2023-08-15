class Hint {

    public readonly isSavedInBoard: boolean;
    // hintValues saved in this object, hint values saved in the board are not saved here
    private hintValues: number[] | null = null; // null means that there can be any hint ([] means no hint is possible)

    constructor(isSavedInBoard: boolean, defaultHintValues: number[] | null) {
        this.isSavedInBoard = isSavedInBoard;
        this.hintValues = defaultHintValues;
    }

    public getHintValues(board: (number | null)[], hintPos: number | null): number[] | null {
        if (this.isSavedInBoard) {
            if (hintPos === null) {
                throw "GetHintValuesFunctionError: Can't get hintValues from a board with given hintPos === null.";
            }
            let hintValues = board[hintPos];
            if (hintValues === null) {
                throw "GetHintValuesFunctionError: binaries in the board on the given hintPos position were null.";
            }
            return BinaryUtils.binary32ToNumbers(hintValues);
        } else {
            return this.hintValues;
        }
    }

    public setHintValues(board: (number | null)[], hintPos: number | null, values: number[] | null): void {
        if (values === null) {
            return;
        }
        if (this.isSavedInBoard) {
            if (hintPos === null) {
                throw "SetHintValuesFunctionError: Can't save hintValues in a board with given hintPos === null.";
            }
            board[hintPos] = BinaryUtils.numbersToBinary32(values);
        } else {
            this.hintValues = values;
        }
    }
    
    public deepcopy(): Hint {
        let objectHintValues: number[] | null = null;
        if (this.hintValues !== null) {
            objectHintValues = ArrayUtils.deepcopy(this.hintValues);
        }
        return new Hint(this.isSavedInBoard, objectHintValues);
    }
}