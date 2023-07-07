
// Sudoku.updateBoardPreset
type SudokuBoardPreset = "fullBinary" | "solution" | "task";

// Sudoku.updateGivens
type SudokuGivensType = "binaries" | "cluesWithHints" | "cluesWithoutHints";

// Main
type BasicRuleType = InsideRuleType | OutsideRuleType;

type InsideRuleType = "antiferz" | "antiking" | "antiknight" | "anticamel" | "antignu" |
    "antielephant" | "antikangaroo" | "antigiraffe" | "antizebra" | "antibison" | "antiantelope" | "antiwizard" |
    "evenOdd" | "diagonal" | "palindrome" | "sequence" | "renban" | "killer" | "sumArrow" | "nonconsecutive" | "consecutive" |
    "thermometer" | "greaterThanOrEqual" | "fortress" | "kropki" | "kropkiSquared" |
    "XV" | "sum" | "difference" | "product" | "quotient" | "makodoku5" | "makodoku6" | "makodoku9" |
    "quadro";

type OutsideRuleType = "skyscraper" | "xSkyscraperVisible";

type FourConnectSudokuType = {regionType: "none" | "wide" | "tall" | "irregular", rules: string[], y: number, x: number};
type FourConnectDataType = {
    glues: string[], glueWeights: number[], glue: string, glueableNames: string[], checkForConnectionGlues: string[],
    regionType: string[], regionTypeWeights: number[],
    ruleCounts: number[], ruleCountChance: number[], similarRuleTolerance: number,
    rules: string[], ruleWeights: number[], rulesNames: string[], noRulesName: string,
    incompatibleRules: string[][], increaseSizeRules: string[],
    haveNoTaskBinariesInClues: string[],
    sizeIncrease: number[],
    areas: number[][],
    glueOrthogonals: [number, number][],
};

// Clue.rule.solve
type ClueRuleSolve =
    // => number[] are values of possible hints. If it returns null, then nothing changed
    ((flags: number, binaries: number[], maxBinary: number, hint: number[] | null, solveType: number) => number[] | null) |
    ((flags: number, binaries: number[], maxBinary: number) => void);

// Clue.rule.render and custom sudoku renders
type RegionHintDisplay = (frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null) => void;

// Rule
type GetHintFunction = (binaries: number[]) => number;
type AssessHintLimitFunction = (binaries: number[], hintValue: number) => boolean;
type PairSolveBinaries = (binaries: number[], hintValue: number, digitsRepeat: boolean) => void;
// type PairRule = {
//     getHint(binaries: number[], determinate: boolean): number,
//     solveHint(binaries: number[], hintValues: number[]): number[],
//     solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void,
// };
