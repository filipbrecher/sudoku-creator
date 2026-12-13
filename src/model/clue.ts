import { SolveType } from "../constraints/solveType.js";
import { Levels, ResolvedLevels, resolveLevels } from "../engine/levels.js";
import { SudokuError } from "../errors.js";
import { Display } from "../rendering/display.js";
import { Frame } from "../rendering/frame.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Hint } from "./hint.js";
import { ClueDisplay, ClueOptions, ClueSolve, HintValues } from "./types.js";

// One clue of a sudoku: a region of cells, its solve function (from a constraint), its display, and whether it has
// a hint (e.g. a killer sum). A default clue is always there (like the rows of a sudoku); a forced one can't be
// removed from the task.
export class Clue {
    // the solve of a clue that doesn't restrict anything
    private static doNothing(levels: ResolvedLevels, binaries: number[], maxBinary: number, hintValues: number[] | null = null): null {
        return null;
    }

    public solveFunction: ClueSolve = Clue.doNothing;
    public readonly levels: Levels = {}; // the strategy levels of this clue (the sudoku's levels win)
    private lastSudokuLevels: Levels | null = null; // resolveLevels is cached for the last sudoku levels object
    private lastResolvedLevels: ResolvedLevels | null = null;
    public displayFunction: ClueDisplay = Display.none;

    public readonly isDefault: boolean;
    public readonly isForced: boolean;
    public readonly removePriority: number;

    public readonly region: number[]; // indexes of board cells

    public readonly hasHint: boolean;
    public readonly hintIsSavedInBoard: boolean;
    public readonly hintPos: number | null; // if this is set, hintValues in Hint is null and is saved as binary in the board at this position instead
    public readonly defaultHintValues: HintValues;

    public readonly group: number | null; // the group (Sudoku.groups) that made this clue, if any

    constructor(region: number[], options: ClueOptions) { // region: positions of the binaries
        const {solve, levels = null, display = null, isDefault, isForced, hasHint = false, hintPos = null, defaultHintValues = null, group = null} = options;
        let removePriority = options.removePriority ?? null;
        this.solveFunction = solve;
        if (levels !== null) {
            this.levels = levels;
        }
        if (display !== null) {
            this.displayFunction = display;
        }

        this.isDefault = isDefault || hintPos !== null; // (a clue whose hint is a cell's number always guides the builder)
        this.isForced = isForced;
        if (removePriority === null) {
            removePriority = 2;
        } else if (removePriority < -1) {
            throw new SudokuError("InvalidArgument", "Clue.constructor", "Can't set a removePriority of binaries to a value smaller than -1.");
        }
        this.removePriority = removePriority;

        this.region = region;
        this.group = group;

        this.hasHint = hasHint;
        this.hintIsSavedInBoard = hintPos !== null;
        this.hintPos = hintPos;

        if (defaultHintValues !== null) {
            if (defaultHintValues.length === 0) {
                throw new SudokuError("InvalidArgument", "Clue.constructor", "defaultHintValues can not be an empty array [].");
            } else if (this.hintIsSavedInBoard && typeof defaultHintValues[0] === "string") {
                throw new SudokuError("InvalidArgument", "Clue.constructor", "defaultHintValues can't be of type string[] and the hint saved in the board.");
            }
        }
        this.defaultHintValues = defaultHintValues;

        // parameter collision inspection
        if ( !this.hasHint) {
            if ( !this.isDefault) {
                throw new SudokuError("InvalidArgument", "Clue.constructor", "A Clue without a Hint must be default.");
            } else if (this.defaultHintValues !== null || this.hintPos !== null) { // && this.isDefault
                throw new SudokuError("InvalidArgument", "Clue.constructor", "A default Clue without a Hint can not have a hintPos or defaultHintValues");
            }
        } else { // this.hasHint
            if ( !this.isDefault) {
                if (this.defaultHintValues !== null) {
                    throw new SudokuError("InvalidArgument", "Clue.constructor", "A non-default Clue with a Hint can not have a defaultHintValues");
                }
            } else { // this.isDefault
                if (this.hintIsSavedInBoard) {
                    if (this.defaultHintValues !== null) {
                        throw new SudokuError("InvalidArgument", "Clue.constructor", "A default Clue with hintValues saved as binary can not have defaultHintValues." +
                        " To set a default value, set it in sudoku.board.fullBinary[hintPos]");
                    }
                } else { // hintValues are not saved in the board
                    if (this.defaultHintValues === null) { // VERY IMPORTANT
                        throw new SudokuError("InvalidArgument", "Clue.constructor", "A default Clue with hintValues saved in Hint must have defaultHintValues." +
                        " Because then this Clue could just be set to non-default and work the same way.");
                    }
                }
            }
        }
    }

    // sudokuLevels: the levels of the sudoku, they win over the levels of the clue
    public solve(board: (number | null)[], hint: (Hint | null), fullBinaries: (number | null)[], sudokuLevels: Levels): void {
        if (sudokuLevels !== this.lastSudokuLevels) {
            this.lastSudokuLevels = sudokuLevels;
            this.lastResolvedLevels = resolveLevels(sudokuLevels, this.levels);
        }
        let levels = this.lastResolvedLevels!;

        let binaries: number[] = [];
        let maxBinary = 0;
        for (let i = 0; i < this.region.length; i++) {
            let binary = <number>board[this.region[i]];
            let fullBinary = <number>fullBinaries[this.region[i]];
            if (levels.clueInput === "all" || BinaryUtils.countBits32(binary) === 1) {
                binaries.push(binary);
            } else {
                binaries.push(fullBinary);
            }
            maxBinary |= fullBinary;
        }

        // binaries get changed within the solve function
        let newHintValues: HintValues;
        if (this.hasHint) {
            if (hint === null) {
                throw new SudokuError("Internal", "Clue.solve", "Clue's this.hasHint is true but given hint is null.");
            }
            let oldHintValues = hint.getHintValues(board, this.hintPos);
            let solveType = SolveType.get(binaries, oldHintValues);
            if (solveType === SolveType.IMPOSSIBLE) {
                binaries[0] = 0;
                newHintValues = [];
            } else {
                newHintValues = this.solveFunction(levels, binaries, maxBinary, ArrayUtils.deepcopy(oldHintValues), solveType)!;
            }
            let setHintValues = false;
            if (oldHintValues !== null && newHintValues !== null && levels.clueOutput === "solved") {
                if (newHintValues.length < 2) {
                    setHintValues = true;
                }
            } else {
                setHintValues = true;
            }
            if (oldHintValues === null && newHintValues === null) {
                throw new SudokuError("Internal", "Clue.solve", "OldHintValues and NewHintValues are both null. This state should be impossible to reach.");
            }
            if (setHintValues) {
                hint.setHintValues(board, this.hintPos, newHintValues);
            }
        } else { // !this.hasHint
            this.solveFunction(levels, binaries, maxBinary, null, -1); // the third and fourth parameter should be non-existent
        }

        for (let i = 0; i < this.region.length; i++) {
            if (levels.clueOutput === "all" || BinaryUtils.countBits32(binaries[i]) < 2) {
                board[this.region[i]]! = binaries[i];
            }
        }
    }

    public display(frame: Frame, hint: Hint | null): void {
        this.displayWith(frame, this.drawnHintValues(frame.state.board, hint));
    }

    // the hint values its drawing shows (null: none, or not known yet; a hint in a cell is drawn as that cell's number)
    public drawnHintValues(board: (number | null)[], hint: Hint | null): HintValues {
        if ( !this.hasHint || this.hintIsSavedInBoard) {
            return null;
        }
        if (hint === null) {
            throw new SudokuError("Internal", "Clue.display", "Clue object's hasHint === true but given hint is null.");
        }
        return hint.getHintValues(board, this.hintPos);
    }

    // draws the clue as if its hint were these values
    public displayWith(frame: Frame, hintValues: HintValues): void {
        let region = ArrayUtils.createArrayXYFrom1d(this.region, frame.sudokuWidth);
        let hintPos: [number, number] | null = this.hintPos === null ? null : ArrayUtils.getPosXYFromId(this.hintPos, frame.sudokuWidth);
        this.displayFunction(frame, region, <(number[] & string[]) | null>hintValues, hintPos, null);
    }

    public deepcopy(): Clue {
        return new Clue(this.region, {
            solve: this.solveFunction,
            levels: this.levels,
            display: this.displayFunction,
            isDefault: this.isDefault,
            isForced: this.isForced,
            hasHint: this.hasHint,
            hintPos: this.hintPos,
            defaultHintValues: this.defaultHintValues,
            removePriority: this.removePriority,
            group: this.group,
        });
    }
}
