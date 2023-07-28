
// Sudoku.updateBoardPreset
type SudokuBoardPreset = "fullBinary" | "solution" | "task";

// Sudoku.updateGivens
type SudokuGivensType = "binaries" | "cluesWithHints" | "cluesWithoutHints";

// Main
type BasicRuleType = InsideRuleType | OutsideRuleType;

type InsideRuleType = "evenOrOdd" | "evenAndOdd" | "even" | "odd" |
    "antiferz" | "antiking" | "antiknight" | "anticamel" | "antignu" | "antielephant" | "antikangaroo" |
    "antigiraffe" | "antizebra" | "antibison" | "antiantelope" | "antiwizard" |
    "nonconsecutive" | "consecutive" | "greaterThanConsecutive" | "greaterThanOrEqual" |
    "kropki" | "fadedKropki" | "twoThreeKropki" | "doubleKropki" | "kropkiSquared" | "romanIntersection" |
    "XV" | "XVIXV" | "sum" | "difference" | "sumOrDifference" | "sumThenDifference" | "plusMinusLine" | "product" | "quotient" |
    "square" | "prime" | "squarePrime" | "makodoku5" | "makodoku6" | "makodoku9" |
    "quadruple" | "quadro" | "fullOrHalf" | "groupSum" | "clockface" |
    "diagonal" | "palindrome" | "arithmeticSequence" | "geometricSequence" | "consecutiveLine" | "thermometer" | "thermometerUnoriented" | "upAndDown" |
    "skyscraperArrow" | "sumArrow" | "countTheEvenOnes" | "countTheOddOnes" | "countDifferentOnes" |
    "japaneseArrowDiagonal" | "japaneseArrowAllDirs" | "detection" | "countNeighbors" |
    "fortress" | "differencePyramid" | "sumOrDifferencePyramid" | "sumThenDifferencePyramid" |
    "extraRegion" | "clone" | "killer" | "killerRepeat" | "renban" | "offset";

type OutsideRuleType = "skyscraper" | "skyscraperVisible" | "skyscraperFirstHidden" | "xSkyscraperVisible" |
    "outsideSum" | "outsideSumOfTwo" | "outsideSumOfThree" | "xSum" | "evenOddSum" | "littleKiller" | "starProduct" |
    "rossini" | "xPositionValue" | "nextToSmallest" | "nextToBiggest" | "outside" |
    "firstSeenEven" | "secondSeenEven" | "firstSeenOdd" | "secondSeenOdd" | "firstSeenEvenOrFirstOdd" | "secondSeenEvenOrSecondOdd" |
    "firstSeenEvenFirstOdd" | "firstSeenEvenSecondOdd" | "secondSeenEvenFirstOdd" | "secondSeenEvenSecondOdd" |
    "secondSeenSameParity" | "firstSeenOtherParity" | "secondSeenOtherParity";

type NormalRegionType = "none" | "region" | "irregular" | "scattered";

type FourConnectSudokuType = {regionType: "none" | "wide" | "tall" | "irregular" | "scattered", rules: string[], y: number, x: number};
type FourConnectDataType = {
    regionTypes: string[], regionTypeWeights: number[],
    ruleCounts: number[], ruleCountWeights: number[], similarRuleTolerance: number,
    rules: BasicRuleType[], ruleWeights: number[], noRulesName: string, incompatibleRules: BasicRuleType[][],
    glues: string[], glueTranslations: string[], glueWeights: number[], checkForConnectionGlues: string[], glue: string,
    sizeIncrease: number[],
    areas: number[][],
    glueOrthogonals: [number, number][],
    normalRegions: [number[][], number[][], number[][], number[][]];
};

// Clue[clueType][rule].solve
type ClueSolve =
    // => number[] are values of possible hints. If it returns null, then nothing changed
    ((flags: number, binaries: number[], maxBinary: number, hint: number[] | null, solveType: number) => number[] | null) |
    ((flags: number, binaries: number[], maxBinary: number) => void);

// Clue[clueType][rule].display and custom sudoku renders
type ClueDisplay = (frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null) => void;
// for renderer
type BinaryDisplay = (square: Square, isNotSameInTask: boolean, notRenderOne: boolean) => void;


// Rule
type GetHintFunction = (binaries: number[]) => number;
type AssessHintLimitFunction = (binaries: number[], hintValue: number) => boolean;
type PairSolveBinaries = (binaries: number[], hintValue: number, digitsRepeat: boolean) => void;
// type PairRule = {
//     getHint(binaries: number[], determinate: boolean): number,
//     solveHint(binaries: number[], hintValues: number[]): number[],
//     solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void,
// };

type QuadSolveBinaries = (binaries: number[], hintValue: number) => void;
