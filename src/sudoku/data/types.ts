

// Creator.get.fourConnected
type FourConnectSudokuType = {regionType: "none" | "wide" | "tall" | "irregular" | "scattered", rules: BasicRuleType[], y: number, x: number};
type FourConnectDataType = {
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
type ClueSolve =
// => number[] are values of possible hints. If it returns null, then nothing changed
    ((flags: number, binaries: number[], maxBinary: number, hintValues: number[] | null, solveType: number) => HintValues) |
    ((flags: number, binaries: number[], maxBinary: number, hintValues: string[] | null, solveType: number) => HintValues) |
    ((flags: number, binaries: number[], maxBinary: number) => void);

// Clue[clueType][rule].display and custom sudoku renders
type ClueDisplay = (frame: Frame, region: [number, number][], hintValues: (number[] & string[]) | null, hintPos: [number, number] | null, parameters: any[] | null) => void;
// for renderer
type BinaryDisplay = (square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null) => void;

// Hint
type NullFreeHintValues = number[] | string[];
type HintValues = number[] | string[] | null;
type HintValue = number | string;


// Rule
type BasicRuleType = InsideRuleType | OutsideRuleType;

type InsideRuleType = "evenOrOdd" | "evenAndOdd" | "even" | "odd" | "lowerEstimate" | "upperEstimate" |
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

type OutsideRuleType = "skyscraper" | "skyscraperVisible" | "skyscraperFirstHidden" | "xSkyscraperVisible" |
    "outsideSum" | "outsideSumOfTwo" | "outsideSumOfThree" | "xSum" | "evenOddSum" | "evenPlusOddSum" | "firstPairOfSameParitySum" |
    "sandwich" | "littleKiller" | "starProduct" |
    "rossini" | "xPositionValue" | "xLoopLengths" | "nextToSmallest" | "nextToBiggest" | "outside" |
    "firstSeenEven" | "secondSeenEven" | "firstSeenOdd" | "secondSeenOdd" | "firstSeenEvenOrFirstOdd" | "secondSeenEvenOrSecondOdd" |
    "firstSeenEvenFirstOdd" | "firstSeenEvenSecondOdd" | "secondSeenEvenFirstOdd" | "secondSeenEvenSecondOdd" |
    "secondSeenSameParity" | "firstSeenOtherParity" | "secondSeenOtherParity" |
    "childSudoku" | "neighbors" | "neighbors2" | "neighbors3" | "neighbors4" | "neighbors5";

type NormalRegionType = "none" | "region" | "irregular" | "scattered";

// Rule.common
type CommonBruteforceRule = { getHint(binaries: number[]): HintValue, assessHintLimit(binaries: number[], hintValue: HintValue): boolean };
type CommonSolveHintRule = { getHint(binaries: number[]): HintValue };
type CommonSolveAllRule = { solveBinaries(binaries: number[], fullBinary: number, hintValue: HintValue, parameters: any[]): void };

type CommonSolveAllQuadRule = { solveBinaries(binaries: number[], hintValue: HintValue, parameters: any[]): void };
type CommonSolveAllPairRule = { solveBinaries(binaries: number[], hintValue: HintValue, parameters: any[]): void };

