class Sudoku {
    public readonly height: number;
    public readonly width: number;

    public clues: Clue[] = [];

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

    public givens: { // how many of what must be in the final task -- board.defaults.task === 1 AND isForced === true DO NOT count
        binaries: {
            min: number | null,
            max: number | null,
        },
        cluesWithHints: {
            min: number | null,
            max: number | null,
        },
        cluesWithoutHints: {
            min: number | null,
            max: number | null,
        },
    } = {
        binaries: {
            min: null,
            max: null,
        },
        cluesWithHints: {
            min: null,
            max: null,
        },
        cluesWithoutHints: {
            min: null,
            max: null,
        }
    }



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

    // can not update with null, only overwritten
    public updateBoardPreset(type: "fullBinary" | "solution" | "task", indexes: number[], binary: number[] | number): void {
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

    public updateGivens(type: "binaries" | "cluesWithHints" | "cluesWithoutHints", min: number | null, max: number | null): void {
        switch (type) {
            case "binaries":
                this.givens.binaries.min = min;
                this.givens.binaries.max = max;
                break;
            case "cluesWithHints":
                this.givens.cluesWithHints.min = min;
                this.givens.cluesWithHints.max = max;
                break;
            case "cluesWithoutHints":
                this.givens.cluesWithoutHints.min = min;
                this.givens.cluesWithoutHints.max = max;
                break;
            default:
                throw "Invalid givens type: " + type;
        }
    }

    public addClue(
        solve: ClueRuleSolve,
        flags: number,
        display: CustomDisplay | null,
        isDefault: boolean,
        isForced: boolean,
        region: number[],
        hasHint: boolean = false,
        hintPos: (number | null) = null,
        defaultObjectHint: number[] | null = null
    ): void {
        let clue = new Clue(solve, flags, display, isDefault, isForced, region, hasHint, hintPos, defaultObjectHint);
        this.clues.push(clue);
    }

    public addSameCluesDiffRegions(
        solve: ClueRuleSolve,
        flags: number,
        display: CustomDisplay | null,
        isDefault: boolean,
        isForced: boolean,
        regions: number[][],
        hasHint: boolean = false,
        hintPos: (number | null) = null,
        defaultObjectHint: number[] | null = null
    ): void {
        for (let i = 0; i < regions.length; i++) {
            this.addClue(solve, flags, display, isDefault, isForced, regions[i], hasHint, hintPos, defaultObjectHint);
        }
    }

    public addClues(
        count: number,
        inputTypes: [(1 | 2), (1 | 2), (1 | 2), (1 | 2), (1 | 2), (1 | 2), (1 | 2), (1 | 2), (1 | 2)],
        solves: ClueRuleSolve[] | ClueRuleSolve,
        flagss: number[] | number,
        displays: (CustomDisplay | null)[] | CustomDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        regions: number[][] | number[],
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultObjectHints: (number[] | null)[] | (number | null) = null
    ): void {
        for (let i = 0; i < count; i++) {
            // @ts-ignore
            let solve = inputTypes[0] === 1 ? solves : solves[i];
            // @ts-ignore
            let flags = inputTypes[1] === 1 ? flagss : flagss[i];
            // @ts-ignore
            let display = inputTypes[2] === 1 ? displays: displays[i];
            // @ts-ignore
            let isDefault = inputTypes[3] === 1 ? areDefault : areDefault[i];
            // @ts-ignore
            let isForced = inputTypes[4] === 1 ? areForced : areForced[i];
            // @ts-ignore
            let region = inputTypes[5] === 1 ? regions : regions[i];
            // @ts-ignore
            let hasHint = inputTypes[6] === 1 ? haveHint : haveHint[i];
            // @ts-ignore
            let hintPos = inputTypes[7] === 1 ? hintPoss : hintPoss[i];
            // @ts-ignore
            let defaultObjectHint = inputTypes[8] === 1 ? defaultObjectHints : defaultObjectHints[i];
            // @ts-ignore
            this.addClue(solve, flags, display, isDefault, isForced, region, hasHint, hintPos, defaultObjectHint);
        }
    }
}