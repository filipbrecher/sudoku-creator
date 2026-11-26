import { Frame } from "../rendering/frame.js";
import { Square } from "../rendering/square.js";



// Creator.get.fourConnected
export type FourConnectSudokuType = {regionType: "none" | "wide" | "tall" | "irregular" | "scattered", rules: BasicRuleType[], y: number, x: number};
export type FourConnectDataType = {
    regionTypes: string[], regionTypeWeights: number[],
    ruleCounts: number[], ruleCountWeights: number[], similarRuleTolerance: number,
    rules: BasicRuleType[], ruleWeights: number[], noRulesName: string, incompatibleRules: BasicRuleType[][],
    glues: string[], glueTranslations: string[], glueWeights: number[], checkForConnectionGlues: string[], glue: string,
    removePriorities: {sudokuBinary: number, insideRule: number, outsideRule: number, glueBinary: number},
    sizeIncrease: number[],
    areas: number[][],
    glueOrthogonals: [number, number][],
    normalRegions: [number[][], number[][], number[][], number[][]];
};


// Clue[clueType][rule].solve
// The binaries a clue's solve gets are the cells of its region. What the region is depends on the folder of the constraint
// (src/constraints/...):
//   cell - one cell
//   pair - always a pair of two cells
//   quad - always four squares in the order from top left in the clockwise direction
//   line - a line of cells which is considered to be in order (but the order may not matter for some rules), has length bigger than 1
//   region - cells can be in any order and form an area of interconnected cells
export type ClueSolve =
// => number[] are values of possible hints. If it returns null, then nothing changed
    ((flags: number, binaries: number[], maxBinary: number, hintValues: number[] | null, solveType: number) => HintValues) |
    ((flags: number, binaries: number[], maxBinary: number, hintValues: string[] | null, solveType: number) => HintValues) |
    ((flags: number, binaries: number[], maxBinary: number) => void);

// Clue[clueType][rule].display and custom sudoku renders
export type ClueDisplay = (frame: Frame, region: [number, number][], hintValues: (number[] & string[]) | null, hintPos: [number, number] | null, parameters: any[] | null) => void;
// for renderer
export type BinaryDisplay = (square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null) => void;

// Hint
export type NullFreeHintValues = number[] | string[];
export type HintValues = number[] | string[] | null;
export type HintValue = number | string;


// Rule
// options of a Clue (Sudoku.addClue, Sudoku.addClues); a missing or null option gets its default
export type ClueOptions = {
    solve: ClueSolve;
    ruleFlags?: number | null; // default: Rule.flags.NO_FLAG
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

// options of Creator.get.basic; a missing or null option gets its default
export type BasicOptions = {
    size: number;
    binarySize?: number | number[] | null; // a number n means the digits 1-n, an array lists the digits; default: size
    rules?: BasicRuleType[] | BasicRuleType | null; // default: no rules
    regionType: NormalRegionType;
    subHeight?: number | null;
    subWidth?: number | null;
    noGivens?: boolean | null; // default: false
    outsideCluesAreForced?: boolean | null; // default: true
    diagonalOutsideClues?: boolean | null; // default: false
    solutionTries?: number | null; // default: 200
    givens?: {min: number | null, max: number | null} | number | null; // maxGivens by default, you need to use {..} to give min givens
    ruleFlags?: number | null;
    solverFlags?: number | null;
    builderFlags?: number | null;
};

export type BasicRuleType = InsideRuleType | OutsideRuleType;

export type InsideRuleType = "evenOrOdd" | "evenAndOdd" | "even" | "odd" | "lowerEstimate" | "upperEstimate" |
    "antiferz" | "antiking" | "antiknight" | "anticamel" | "antignu" | "antielephant" | "antikangaroo" |
    "antigiraffe" | "antizebra" | "antibison" | "antiantelope" | "antiwizard" | "antiAntiknight" |
    "disparity" | "nonconsecutive" | "consecutive" | "greaterThanConsecutive" | "greaterThanOrEqual" |
    "kropki" | "antikropki" | "fadedKropki" | "twoThreeKropki" | "doubleKropki" | "kropkiSquared" | "romanIntersection" |
    "XV" | "XVIXV" | "sum" | "difference" | "sumOrDifference" | "sumThenDifference" | "plusMinusLine" | "product" | "quotient" |
    "square" | "prime" | "squarePrime" | "makodoku" |
    "quadruple" | "quadro" | "fullOrHalf" | "groupSum" | "quadSum" | "clockface" | "productInASquare" |
    "diagonal" | "palindrome" | "arithmeticSequence" | "geometricSequence" | "consecutiveLine" | "thermometer" | "thermometerUnoriented" | "upAndDown" |
    "skyscraperArrow" | "sumArrow" | "meanArrow" | "countTheEvenOnes" | "countTheOddOnes" | "countDifferentOnes" |
    "japaneseArrowDiagonal" | "japaneseArrowAllDirs" | "detection" | "pointToSmallest" | "pointToBiggest" | "countNeighbors" | "mines" |
    "fortress" | "differencePyramid" | "sumOrDifferencePyramid" | "sumThenDifferencePyramid" | "offset" |
    "extraRegion" | "clone" | "killer" | "killerRepeat" | "renban";

export type OutsideRuleType = "skyscraper" | "skyscraperVisible" | "skyscraperFirstHidden" | "xSkyscraperVisible" |
    "outsideSum" | "outsideSumOfTwo" | "outsideSumOfThree" | "xSum" | "evenOddSum" | "evenPlusOddSum" | "firstPairOfSameParitySum" |
    "sandwich" | "littleKiller" | "starProduct" |
    "rossini" | "xPositionValue" | "xLoopLengths" | "nextToSmallest" | "nextToBiggest" | "outside" |
    "firstSeenEven" | "secondSeenEven" | "firstSeenOdd" | "secondSeenOdd" | "firstSeenEvenOrFirstOdd" | "secondSeenEvenOrSecondOdd" |
    "firstSeenEvenFirstOdd" | "firstSeenEvenSecondOdd" | "secondSeenEvenFirstOdd" | "secondSeenEvenSecondOdd" |
    "secondSeenSameParity" | "firstSeenOtherParity" | "secondSeenOtherParity" |
    "childSudoku" | "neighbors" | "neighbors2" | "neighbors3" | "neighbors4" | "neighbors5";

export type NormalRegionType = "none" | "region" | "irregular" | "scattered";

// Rule.common
export type CommonBruteforceRule = { getHint(binaries: number[]): HintValue, assessHintLimit(binaries: number[], hintValue: HintValue): boolean };
export type CommonSolveHintRule = { getHint(binaries: number[]): HintValue };
export type CommonSolveAllRule = { solveBinaries(binaries: number[], fullBinary: number, hintValue: HintValue, parameters: any[]): void };

export type CommonSolveAllQuadRule = { solveBinaries(binaries: number[], hintValue: HintValue, parameters: any[]): void };
export type CommonSolveAllPairRule = { solveBinaries(binaries: number[], hintValue: HintValue, parameters: any[]): void };

