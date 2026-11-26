import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { CustomBinaryDisplay } from "../rendering/customBinaryDisplay.js";
import { CustomDisplay } from "../rendering/customDisplay.js";
import { Rule } from "../rules/rule.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Clue } from "./clue.js";
import { State } from "./state.js";
import { BinaryDisplay, ClueDisplay, ClueOptions, PerClueOptions } from "./types.js";

export class Sudoku {
    public name: string | null = null;
    public renderScope: {from: {y: number, x: number}, to: {y: number, x: number}} | null = null; // anything outside the renderScope won't be rendered
    public renderMargin: [number, number, number, number] | null = null; // [up, right, down, left] - units in square cell widths

    public readonly height: number;
    public readonly width: number;

    public clues: Clue[] = [];
    public customBinaryDisplays: CustomBinaryDisplay[] = []; // if empty, use default display
    public customDisplays: CustomDisplay[] = [];

    public hasSolution: boolean = false;
    public hasTask: boolean = false;

    public solution: State;
    public task: State;
    public solutionWithTaskClues: State;

    public flags: {
        builder: number,
        solver: number,
        rule: number, // if this is set to Rule.flags.DEFAULT, then Clue.ruleFlags will be used, otherwise this flag is used in the Clue.solve function
    } = {
        builder: Builder.flags.NO_FLAG,
        solver: Solver.flags.NO_FLAG,
        rule: Rule.flags.DEFAULT,
    }

    public board: {
        fullBinaries: (number | null)[], // binary value of each cell, null means there is no cell
        defaults: {
            solution: (number | null)[], // null - unknown value(whatever value), otherwise default binary (should never equal to 0)
            task: (number | null)[], // null - unknown, 0 - must not be present, 1 - must be present
        }
        // priority of each cell binary to get deleted in task, -1(or any negative number) means no priority is set (it will be removed last) - 1 by default
        // 0 means it will be removed first, continuing to Infinity are the numbers that get removed last
        removePriority: number[],
    };

    public givens: { // how many of what must be in the final task -- board.defaults.task === 1 AND isForced === true DO NOT count
        binaries: {
            min: number | null,
            max: number | null,
        },
        clues: {
            min: number | null,
            max: number | null,
        },
    } = {
        binaries: {
            min: null,
            max: null,
        },
        clues: {
            min: null,
            max: null,
        }
    }

    public builderTries: {
        solution: number,
        taskPerSolution: number,
        task: number,
    } = {
        solution: Builder.defaultTries.SOLUTION,
        taskPerSolution: Builder.defaultTries.TASK_PER_SOLUTION,
        task: Builder.defaultTries.TASK,
    }

    constructor(height: number, width: number) {
        this.height = height;
        this.width = width;

        let cellCount = this.height * this.width;

        this.board = {
            fullBinaries: ArrayUtils.createArray1d(cellCount, null),
            defaults: {
                solution: ArrayUtils.createArray1d(cellCount, null),
                task: ArrayUtils.createArray1d(cellCount, null),
            },
            removePriority: ArrayUtils.createArray1d(cellCount, 1),
        };

        this.solution = new State(this, ArrayUtils.deepcopy(this.board.fullBinaries), [], []);
        this.task = this.solution.deepcopy();
        this.solutionWithTaskClues = this.task.deepcopy();
    }

    public setRenderScope(renderScope: {from: {y: number, x: number}, to: {y: number, x: number}} | null) {
        this.renderScope = renderScope;
    }

    public setRenderMargin(renderMargin: [number, number, number, number] | null) {
        this.renderMargin = renderMargin;
    }

    public addBinaryDisplay(
        binaryDisplay: BinaryDisplay,
        region: number[],
        parameters: any[] | null = null,
    ): void {
        let customBinaryDisplay = new CustomBinaryDisplay(binaryDisplay, region, parameters);
        this.customBinaryDisplays.push(customBinaryDisplay);
    }

    public addBinaryDisplays(
        displays: BinaryDisplay[] | BinaryDisplay,
        regions: number[][],
        parameterss: (any[] | null)[] | (any[] | null) = null,
    ): void {
        for (let i = 0; i < regions.length; i++) {
            let display = Array.isArray(displays) ? displays[i] : displays;
            let parameters: any[] | null;
            if (parameterss === null) {
                parameters = null;
            } else if (parameterss.length === 0) {
                throw "addBinaryDisplaysError: parameterss cannot be an empty array [].";
            } else if (parameterss[0] !== null && !Array.isArray(parameterss[0])) { // one list of parameters for all regions
                parameters = parameterss;
            } else {
                parameters = parameterss[i];
            }

            this.addBinaryDisplay(display, regions[i], parameters);
        }
    }

    public addCustomDisplay(
        display: ClueDisplay,
        region: number[],
        parameters: any[] | null = null,
    ): void {
        let customDisplay = new CustomDisplay(display, region, parameters);
        this.customDisplays.push(customDisplay);
    }

    public addCustomDisplays(
        displays: ClueDisplay[] | ClueDisplay,
        regions: number[][],
        parameterss: (any[] | null)[] | (any[] | null) = null,
    ): void {
        for (let i = 0; i < regions.length; i++) {
            let display = Array.isArray(displays) ? displays[i] : displays;
            let parameters: any[] | null;
            if (parameterss === null) {
                parameters = null;
            } else if (parameterss.length === 0) {
                throw "addCustomDisplaysError: parameterss cannot be an empty array [].";
            } else if (parameterss[0] !== null && !Array.isArray(parameterss[0])) { // one list of parameters for all regions
                parameters = parameterss;
            } else {
                parameters = parameterss[i];
            }

            this.addCustomDisplay(display, regions[i], parameters);
        }
    }

    public updateFlags(type: "builder" | "solver" | "rule", flags: number): void {
        this.flags[type] = flags;
    }

    // null will reset the value to default (null)
    public updateBoardPreset(type: "fullBinary" | "solution" | "task", indexes: number[], binary: (number | null)[] | (number | null)): void {
        if (typeof binary !== "number" && binary !== null && binary.length !== indexes.length) {
            throw "UnexpectedValue: indexes and binary arrays are not the same length.";
        }
        let array;
        switch (type) {
            case "fullBinary":
                array = this.board.fullBinaries;
                break;
            case "solution":
            case "task":
                array = this.board.defaults[type];
                break;
            default:
                throw "Invalid board preset type: " + type;
        }
        let isArray = Array.isArray(binary);
        for (let i = 0; i < indexes.length; i++) {
            if (isArray) {
                array[indexes[i]] = (<(number | null)[]>binary)[i];
            } else {
                array[indexes[i]] = <number | null>binary;
            }
        }
    }

    public updateRemovePriority(indexes: number[], priority: number[] | number): void {
        let isArray = Array.isArray(priority);
        for (let i = 0; i < indexes.length; i++) {
            let newPriority: number;
            if (isArray) {
                newPriority = (<number[]>priority)[i];
            } else {
                newPriority = <number>priority;
            }
            if (newPriority < -1) {
                throw "Can't set a removePriority of binaries to a value smaller than -1";
            }
            this.board.removePriority[indexes[i]] = newPriority;
        }
    }

    public updateGivens(type: "binaries" | "clues", min: number | null, max: number | null): void {
        this.givens[type].min = min;
        this.givens[type].max = max;
    }

    public updateBuilderTries(solutionTries: number | null, taskTriesPerSolution: number | null, taskTries: number | null): void {
        if (solutionTries !== null) {
            this.builderTries.solution = solutionTries;
        }
        if (taskTriesPerSolution !== null) {
            this.builderTries.taskPerSolution = taskTriesPerSolution;
        }
        if (taskTries !== null) {
            this.builderTries.task = taskTries;
        }
    }

    public addClue(region: number[], options: ClueOptions): void {
        this.clues.push(new Clue(region, options));
    }

    // adds one clue per region; the options are shared, perClue gives some of them per clue (arrays parallel to regions).
    // Options given in perClue can be left out of the shared options.
    public addClues<P extends PerClueOptions = {}>(
        regions: number[][],
        options: Omit<ClueOptions, keyof P> & Partial<ClueOptions>,
        perClue?: P,
    ): void {
        for (let i = 0; i < regions.length; i++) {
            const clueOptions: any = {...options};
            if (perClue !== undefined) {
                for (const key of <(keyof ClueOptions)[]>Object.keys(perClue)) {
                    const values = perClue[key];
                    if (values !== undefined && values !== null) {
                        clueOptions[key] = values[i];
                    }
                }
            }
            this.addClue(regions[i], <ClueOptions>clueOptions);
        }
    }

    public deepcopy(): Sudoku {
        let sudoku = new Sudoku(this.height, this.width);
        sudoku.name = this.name;
        sudoku.setRenderScope(this.renderScope);
        sudoku.setRenderMargin(this.renderMargin);

        for (let i = 0; i < this.clues.length; i++) {
            let clue = this.clues[i].deepcopy();
            sudoku.clues.push(clue);
        }
        for (let i = 0; i < this.customBinaryDisplays.length; i++) {
            let binaryDisplay = this.customBinaryDisplays[i].deepcopy();
            sudoku.customBinaryDisplays.push(binaryDisplay);
        }
        for (let i = 0; i < this.customDisplays.length; i++) {
            let customDisplay = this.customDisplays[i].deepcopy();
            sudoku.customDisplays.push(customDisplay);
        }

        sudoku.hasSolution = this.hasSolution;
        sudoku.hasTask = this.hasTask;
        sudoku.solution = this.solution.deepcopy(sudoku);
        sudoku.task = this.task.deepcopy(sudoku);
        sudoku.solutionWithTaskClues = this.solutionWithTaskClues.deepcopy(sudoku);

        let area = ArrayUtils.createArray1dIncremented(this.height * this.width, 0, 1);
        sudoku.updateBoardPreset("fullBinary", area, this.board.fullBinaries);
        sudoku.updateBoardPreset("solution", area, this.board.defaults.solution);
        sudoku.updateBoardPreset("task", area, this.board.defaults.task);
        sudoku.updateRemovePriority(area, this.board.removePriority)

        sudoku.updateGivens("binaries", this.givens.binaries.min, this.givens.binaries.max);
        sudoku.updateGivens("clues", this.givens.clues.min, this.givens.clues.max);

        sudoku.updateFlags("builder", this.flags.builder);
        sudoku.updateFlags("solver", this.flags.solver);
        sudoku.updateFlags("rule", this.flags.rule);
        sudoku.updateBuilderTries(this.builderTries.solution, this.builderTries.taskPerSolution, this.builderTries.task);

        return sudoku;
    }
}