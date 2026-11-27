import { Levels, ResolvedLevels } from "../engine/levels.js";
import { Frame } from "../rendering/frame.js";
import { Square } from "../rendering/square.js";
import { VariantName } from "../variants/index.js";



// Puzzles.fourConnected
export type FourConnectSudokuType = {regionType: "none" | "wide" | "tall" | "irregular" | "scattered", variants: VariantName[], y: number, x: number};
export type FourConnectDataType = {
    regionTypes: string[], regionTypeWeights: number[],
    variantCounts: number[], variantCountWeights: number[], similarVariantTolerance: number,
    variants: VariantName[], variantWeights: number[], noVariantsName: string, incompatibleVariants: VariantName[][],
    glues: string[], glueTranslations: string[], glueWeights: number[], checkForConnectionGlues: string[], glue: string,
    removePriorities: {sudokuBinary: number, insideVariant: number, outsideVariant: number, glueBinary: number},
    sizeIncrease: number[],
    areas: number[][],
    glueOrthogonals: [number, number][],
    normalRegions: [number[][], number[][], number[][], number[][]];
};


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
    isDefault: boolean; // if the solution depends on it, then it needs to be applied to the State for creating solution
    isForced: boolean; // task must include this clue
    hasHint?: boolean; // default: false
    hintPos?: number | null; // whether we save hintValues in Hint or on the board
    defaultHintValues?: HintValues; // this MUST BE SET if isDefault === true && hasHint && hintPos === null
    removePriority?: number | null; // 2 by default, -1 means it will be removed last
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

