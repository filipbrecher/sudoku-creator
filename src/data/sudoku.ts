class Sudoku {
    public readonly height: number;
    public readonly width: number;

    private clues: Clue[] = [];

    public hasSolution: boolean = false;
    public hasTask: boolean = false;

    public solution: State;
    public task: State;

    public board: {
        fullBinary: (number | null)[], // binary value of each square, null means there is no cell
        defaults: {
            solution: (number | null)[], // null - unknown value(whatever value), otherwise default binary (should never equal to 0)
            task: number[], // -1 - unknown, 0 - must not be present, 1 - must be present
        }
    };

    constructor(height: number, width: number) {
        this.height = height;
        this.width = width;

        let cellCount = this.height * this.width;

        this.board = {
            fullBinary: ArrayUtils.createArray1d(cellCount, null),
            defaults: {
                solution: ArrayUtils.createArray1d(cellCount, null),
                task: ArrayUtils.createArray1d(cellCount, -1),
            },
        };

        this.solution = new State(this, ArrayUtils.deepcopy(this.board.fullBinary), []);
        this.task = this.solution.deepcopy();
    }

    // can not update with null
    public updateBoardPreset(type: string, indexes: number[], binary: number[] | number): void {
        if (typeof binary !== "number" && binary.length !== indexes.length) {
            throw "Unexpected value: indexes and binary arrays are not the same length.";
        }
        let array;
        switch (type) {
            case "fullBinary":
                array = this.board.fullBinary;
                break;
            case "solution":
                array = this.board.defaults.solution;
                break;
            case "task":
                array = this.board.defaults.task;
                break;
            default:
                throw "Invalid board preset type: " + type;
        }
        for (let i = 0; i < indexes.length; i++) {
            array[indexes[i]] = typeof binary === "number" ? binary : binary[i];
        }
    }
}