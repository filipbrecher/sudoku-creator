import { Levels, ResolvedLevels } from "../engine/levels.js";
import { Frame } from "../rendering/frame.js";
import { Square } from "../rendering/square.js";
import { VariantName } from "../variants/index.js";

// the solve of a clue (e.g. Killer.solve)
// The binaries a clue's solve gets are the cells of its region. What the region is depends on the folder of the constraint
// (src/constraints/...):
//   cell - one cell
//   pair - always a pair of two cells
//   quad - always four squares in the order from top left in the clockwise direction
//   line - a line of cells which is considered to be in order (but the order may not matter for some constraints), has length bigger than 1
//   region - cells can be in any order and form an area of interconnected cells
export type ClueSolve =
// => number[] are values of possible hints. If it returns null, then nothing changed
    ((levels: ResolvedLevels, binaries: number[], maxBinary: number, hintValues: number[] | null, solveType: number) => HintValues) |
    ((levels: ResolvedLevels, binaries: number[], maxBinary: number, hintValues: string[] | null, solveType: number) => HintValues) |
    ((levels: ResolvedLevels, binaries: number[], maxBinary: number) => void);

// the display of a clue (e.g. Killer.display) and custom sudoku renders
export type ClueDisplay = (frame: Frame, region: [number, number][], hintValues: (number[] & string[]) | null, hintPos: [number, number] | null, parameters: any[] | null) => void;
// for renderer
export type BinaryDisplay = (square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null) => void;

// Hint
export type NullFreeHintValues = number[] | string[];
export type HintValues = number[] | string[] | null;
export type HintValue = number | string;

// options of a Clue (Sudoku.addClue, Sudoku.addClues); a missing or null option gets its default
export type ClueOptions = {
    solve: ClueSolve;
    levels?: Levels | null; // strategy levels of this clue (see engine/levels.ts); the sudoku's levels win
    display?: ClueDisplay | null; // default: Display.none
    isDefault: boolean; // guides the builder: the solution is built with it (always for a clue without a hint or with a hintPos)
    isForced: boolean; // a built task must include this clue (independent of isDefault)
    hasHint?: boolean; // default: false
    hintPos?: number | null; // whether we save hintValues in Hint or on the board
    defaultHintValues?: HintValues; // this MUST BE SET if isDefault === true && hasHint && hintPos === null
    removePriority?: number | null; // 2 by default, -1 means it will be removed last
    group?: number | null; // the index of the group (Sudoku.groups) the clue was made by, if any
};

// A group of clues: a constraint applied to an area by a placement pattern (catalog/patterns.ts), which made one
// clue on every place of the pattern. The clues are ordinary clues (Clue.group says which group made them); the
// group only remembers how, so an editor can make them again when the area or the pattern changes.
export type ClueGroup = {
    constraint: string; // a constraint's name (storage/registry.ts)
    pattern: string; // a pattern's name (catalog/patterns.ts)
    area: number[]; // cell ids
};

// per-clue values for Sudoku.addClues: arrays parallel to the regions; a given array overrides the shared option
// (null means the option is not given per clue)
export type PerClueOptions = { [K in keyof ClueOptions]?: Required<ClueOptions>[K][] | null };

// options of Puzzles.basic; a missing or null option gets its default
export type BasicOptions = {
    size: number;
    binarySize?: number | number[] | null; // a number n means the digits 1-n, an array lists the digits; default: size
    variants?: VariantName[] | VariantName | null; // default: no variants
    regionType: NormalRegionType;
    subHeight?: number | null;
    subWidth?: number | null;
    noGivens?: boolean | null; // default: false
    outsideCluesAreForced?: boolean | null; // default: true
    diagonalOutsideClues?: boolean | null; // default: false
    solutionTries?: number | null; // default: 200
    givens?: {min: number | null, max: number | null} | number | null; // maxGivens by default, you need to use {..} to give min givens
    levels?: Levels | null; // strategy levels of the sudoku (see engine/levels.ts)
    require?: Levels[] | null; // levels the task must need (see Sudoku.require)
};

export type NormalRegionType = "none" | "region" | "irregular" | "scattered";

// the constraints that ConstraintCommon, PairCommon and QuadCommon solve
export type BruteforceConstraint = { getHint(binaries: number[]): HintValue, assessHintLimit(binaries: number[], hintValue: HintValue): boolean };
export type SolveHintConstraint = { getHint(binaries: number[]): HintValue };
export type SolveAllConstraint = { solveBinaries(binaries: number[], fullBinary: number, hintValue: HintValue, parameters: any[]): void };

export type SolveAllQuadConstraint = { solveBinaries(binaries: number[], hintValue: HintValue, parameters: any[]): void };
export type SolveAllPairConstraint = { solveBinaries(binaries: number[], hintValue: HintValue, parameters: any[]): void };

