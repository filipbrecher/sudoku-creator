import { EvenOddSum } from "../../constraints/line/evenOddSum.js";
import { FirstSeen } from "../../constraints/line/firstSeen.js";
import { Outside } from "../../constraints/line/outside.js";
import { OutsideSum } from "../../constraints/line/outsideSum.js";
import { Skyscraper } from "../../constraints/line/skyscraper.js";
import { SkyscraperVisible } from "../../constraints/line/skyscraperVisible.js";
import { XPositionValue } from "../../constraints/line/xPositionValue.js";
import { XSum } from "../../constraints/line/xSum.js";
import { Antikropki } from "../../constraints/pair/antikropki.js";
import { Consecutive } from "../../constraints/pair/consecutive.js";
import { Difference } from "../../constraints/pair/difference.js";
import { Disparity } from "../../constraints/pair/disparity.js";
import { DoubleKropki } from "../../constraints/pair/doubleKropki.js";
import { FadedKropki } from "../../constraints/pair/fadedKropki.js";
import { GreaterThanConsecutive } from "../../constraints/pair/greaterThanConsecutive.js";
import { GreaterThanOrEqual } from "../../constraints/pair/greaterThanOrEqual.js";
import { Kropki } from "../../constraints/pair/kropki.js";
import { KropkiSquared } from "../../constraints/pair/kropkiSquared.js";
import { Makodoku } from "../../constraints/pair/makodoku.js";
import { Nonconsecutive } from "../../constraints/pair/nonconsecutive.js";
import { Product } from "../../constraints/pair/product.js";
import { Quotient } from "../../constraints/pair/quotient.js";
import { RomanIntersection } from "../../constraints/pair/romanIntersection.js";
import { RomanSum } from "../../constraints/pair/romanSum.js";
import { SquarePrime } from "../../constraints/pair/squarePrime.js";
import { Sum } from "../../constraints/pair/sum.js";
import { SumOrDifference } from "../../constraints/pair/sumOrDifference.js";
import { SumThenDifference } from "../../constraints/pair/sumThenDifference.js";
import { TwoThreeKropki } from "../../constraints/pair/twoThreeKropki.js";
import { Killer } from "../../constraints/region/killer.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { ClueSolve, FourConnectDataType, FourConnectSudokuType, NormalRegionType } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { VariantName, Variants } from "../../variants/index.js";

export const FourConnectedPuzzles = {
    functions : {
        getData(): FourConnectDataType {
            let regions: {type: string, weight: number}[] = [
                {type: "none", weight: 2}, {type: "wide", weight: 15}, {type: "tall", weight: 10},
                {type: "irregular", weight: 3}, {type: "scattered", weight: 2},
            ];
            let ruleCounts: {count: number, weight: number}[] = [ // rule counts in each sudoku separately
                {count: 0, weight: 3}, {count: 1, weight: 14}, {count: 2, weight: 1},
            ];
            let rules: [VariantName, number][] = [
                ["skyscraper", 3], ["skyscraperVisible", 3], ["skyscraperFirstHidden", 1], ["xSkyscraperVisible", 3],
                ["outsideSum", 3], ["outsideSumOfTwo", 3], ["outsideSumOfThree", 3], ["xSum", 3],
                ["evenOddSum", 3], ["evenPlusOddSum", 3], ["firstPairOfSameParitySum", 3],
                ["sandwich", 3], ["littleKiller", 3], ["starProduct", 3], ["rossini", 3],
                ["xPositionValue", 3], ["xLoopLengths", 1], ["nextToSmallest", 3], ["nextToBiggest", 3], ["outside", 3],
                ["firstSeenEven", 1], ["secondSeenEven", 1], ["firstSeenOdd", 1], ["secondSeenOdd", 1],
                ["firstSeenEvenOrFirstOdd", 1], ["secondSeenEvenOrSecondOdd", 1],
                ["firstSeenEvenFirstOdd", 1], ["firstSeenEvenSecondOdd", 1], ["secondSeenEvenFirstOdd", 1], ["secondSeenEvenSecondOdd", 1],
                ["secondSeenSameParity", 1], ["firstSeenOtherParity", 1], ["secondSeenOtherParity", 1],
                ["childSudoku", 3], ["neighbors", 1], ["neighbors2", 1], ["neighbors3", 1], ["neighbors4", 1], ["neighbors5", 1],
                ["evenOrOdd", 2], ["evenAndOdd", 2], ["even", 2], ["odd", 2], ["lowerEstimate", 3], ["upperEstimate", 3],
                ["antiking", 3], ["antiknight", 3],
                ["disparity", 2], ["nonconsecutive", 3], ["consecutive", 3], ["greaterThanConsecutive", 3], ["greaterThanOrEqual", 3],
                ["kropki", 3], ["antikropki", 1], ["fadedKropki", 1], ["twoThreeKropki", 1], ["doubleKropki", 1], ["kropkiSquared", 1],
                ["romanIntersection", 3], ["XV", 3], ["XVIXV", 2],
                ["sum", 3], ["difference", 3], ["sumOrDifference", 3], ["sumThenDifference", 3], ["plusMinusLine", 3],
                ["product", 3], ["quotient", 3], ["square", 1], ["prime", 1], ["squarePrime", 1], ["makodoku", 1],
                ["quadruple", 3], ["quadro", 1], ["fullOrHalf", 3], ["groupSum", 2], ["quadSum", 3], ["clockface", 3], ["productInASquare", 3],
                ["diagonal", 3], ["palindrome", 3], ["arithmeticSequence", 3], ["geometricSequence", 3], ["consecutiveLine", 3],
                ["thermometer", 3], ["thermometerUnoriented", 3], ["upAndDown", 3],
                ["skyscraperArrow", 3], ["sumArrow", 3], ["meanArrow", 3], ["countTheEvenOnes", 3], ["countTheOddOnes", 3], ["countDifferentOnes", 3],
                ["japaneseArrowDiagonal", 3], ["japaneseArrowAllDirs", 1], ["detection", 3], ["pointToSmallest", 3], ["pointToBiggest", 3],
                ["countNeighbors", 3], ["mines", 3], ["fortress", 3],
                ["differencePyramid", 3], ["sumOrDifferencePyramid", 3], ["sumThenDifferencePyramid", 3], ["offset", 3],
                ["extraRegion", 4], ["clone", 4], ["killer", 4], ["killerRepeat", 1], ["renban", 3],
            ];
            let glues: [string, string, number][] = [
                ["stretched", "roztáhlým sudoku", 4], ["stretchedDiagonal", "diagonálně roztáhlým sudoku", 4],
                ["skyscraper", "mrakodrapy", 1], ["skyscraperVisible", "viditelnými mrakodrapy", 2],
                ["outsideSumOfTwo", "vnějšími dvojsoučty", 3], ["outsideSumOfThree", "vnějšími trojsoučty", 3],
                ["xSum", "X sumami", 3], ["evenOddSum", "vnějšími sudými/lichými součty", 1],
                ["littleKiller", "zabijáčkem", 3], ["xPositionValue", "hodnotami na pozici X", 3],
                ["outside", "outside", 3], ["firstSeenEven", "prvním sudým", 1], ["firstSeenOdd", "prvním lichým", 1],
                ["firstSeenEvenOrFirstOdd", "prvním lichým nebo sudým", 1], ["secondSeenEvenOrSecondOdd", "druhým lichým nebo sudým", 1],
                ["secondSeenSameParity", "druhým stejné parity", 1], ["firstSeenOtherParity", "prvním opačné parity", 1],
                ["secondSeenOtherParity", "druhým opačné parity", 1],
                ["disparity", "disparitou", 4], ["nonconsecutive", "nesousledně", 4],
                ["consecutive", "sousledně", 4], ["greaterThanConsecutive", "souslednými zobáčky", 4],
                ["greaterThanOrEqual", "ne(rovnostmi)", 4], ["kropki", "kropkami", 4],
                ["antikropki", "antikropkami", 2], ["fadedKropki", "vybledlými kropkami", 2],
                ["twoThreeKropki", "2+3* kropkami", 1], ["doubleKropki", "dvojnásobnými kropkami", 1],
                ["kropkiSquared", "kropkami na druhou", 1], ["romanIntersection", "římskými průniky", 3],
                ["XV", "XV", 3], ["XVIXV", "X+VI+XV", 2], ["sum", "součty", 4], ["difference", "rozdíly", 4],
                ["sumOrDifference", "součty nebo rozdíly", 2], ["sumThenDifference", "součty potom rozdíly", 2],
                ["product", "součiny", 4], ["quotient", "podíly", 4], ["square", "druhými mocninami", 1],
                ["prime", "prvočísly", 1], ["squarePrime", "druhými mocninami a prvočísly", 1], ["makodoku", "makodoku", 1],
            ];

            let data: FourConnectDataType = {
                regionTypes: [],
                regionTypeWeights: [],
                ruleCounts: [],
                ruleCountWeights: [],
                similarRuleTolerance: 0.3, // 1 means we don't care if rules repeat, 0 means that there must be no same rules, 0.3 by default
                rules: [],
                ruleWeights: [],
                noRulesName: "normální",
                incompatibleRules: [
                    [
                        "skyscraper", "skyscraperVisible", "skyscraperFirstHidden", "xSkyscraperVisible",
                        "outsideSum", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "evenOddSum", "evenPlusOddSum", "firstPairOfSameParitySum",
                        "sandwich", "littleKiller", "starProduct", "rossini", "xPositionValue", "xLoopLengths",
                        "nextToSmallest", "nextToBiggest", "outside",
                        "firstSeenEven", "secondSeenEven", "firstSeenOdd", "secondSeenOdd", "firstSeenEvenOrFirstOdd", "secondSeenEvenOrSecondOdd",
                        "firstSeenEvenFirstOdd", "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenSecondOdd",
                        "secondSeenSameParity", "firstSeenOtherParity", "secondSeenOtherParity", "childSudoku",
                        "neighbors", "neighbors2", "neighbors3", "neighbors4", "neighbors5",
                    ], // outside
                    [
                        "nonconsecutive", "consecutive", "greaterThanConsecutive", "greaterThanOrEqual",
                        "kropki", "antikropki", "fadedKropki", "twoThreeKropki", "doubleKropki", "kropkiSquared", "romanIntersection",
                        "XV", "XVIXV", "sum", "difference", "sumOrDifference", "sumThenDifference",
                        "product", "quotient", "square", "prime", "squarePrime", "makodoku",
                        "quadruple", "quadro", "fullOrHalf", "groupSum", "quadSum", "clockface", "productInASquare",
                        "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection", "pointToSmallest", "pointToBiggest"
                    ], // similar rendering - orthogonal and quad + outskirt

                    ["diagonal", "antiking", "antiknight", "disparity"], // sudoku has hardly any solutions when together
                    ["skyscraper", "skyscraperVisible", "skyscraperFirstHidden", "xSkyscraperVisible", "skyscraperArrow"], // similar rules
                    ["evenOrOdd", "evenAndOdd", "even", "odd"], // similar rules
                    ["consecutive", "consecutiveLine"], // similar rules
                    ["greaterThanOrEqual", "thermometer", "thermometerUnoriented", "upAndDown"], // similar rules
                    ["killer", "killerRepeat", "sumArrow", "littleKiller"], // similar rules

                    ["extraRegion", "clone", "killer", "killerRepeat", "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection"], // arrows collide with killer hints and with outskirt region
                    ["plusMinusLine", "starProduct"], // horizontal line is not much visible behind the star
                    ["quadruple", "evenAndOdd"], // can hide the edges, so you wouldn't see if it is a circle or a square
                    ["quadruple", "killer", "killerRepeat"], // quadruple collide with killer hints
                    ["quadruple", "palindrome"], // numbers can collide

                    [
                        "arithmeticSequence", "geometricSequence", "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes", "countDifferentOnes",
                        "consecutiveLine", "countNeighbors", "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection", "pointToSmallest", "pointToBiggest",
                    ], // have similar line width
                    ["palindrome", "thermometer", "thermometerUnoriented", "upAndDown", "countNeighbors", "plusMinusLine"], // have similar line width

                    [
                        "evenOrOdd", "evenAndOdd", "even", "odd", "mines", "fortress",
                        "differencePyramid", "sumOrDifferencePyramid", "sumThenDifferencePyramid", "offset",
                        "renban"
                    ], // have grey background
                ],
                glues: [],
                glueTranslations: [],
                glueWeights: [],
                glue: "",
                checkForConnectionGlues: ["greaterThanOrEqual", "romanIntersection",
                    "sum", "difference", "sumOrDifference", "sumThenDifference", "product", "quotient"], // basically isForced === false && hintPos === null
                removePriorities: {sudokuBinary: 1, insideRule: 2, outsideRule: 2, glueBinary: 1},
                sizeIncrease: [],
                areas: [],
                glueOrthogonals: [],
                normalRegions: [[], [], [], []],
            }

            for (let i = 0; i < regions.length; i++) {
                data.regionTypes.push(regions[i].type);
                data.regionTypeWeights.push(regions[i].weight);
            }
            for (let i = 0; i < ruleCounts.length; i++) {
                data.ruleCounts.push(ruleCounts[i].count);
                data.ruleCountWeights.push(ruleCounts[i].weight);
            }
            for (let i = 0; i < rules.length; i++) {
                data.rules.push(rules[i][0]);
                data.ruleWeights.push(rules[i][1]);
            }
            for (let i = 0; i < glues.length; i++) {
                data.glues.push(glues[i][0]);
                data.glueTranslations.push(glues[i][1]);
                data.glueWeights.push(glues[i][2]);
            }
            return data!;
        },

        getSudokus(data: FourConnectDataType): FourConnectSudokuType[] {
            let sudokus: FourConnectSudokuType[] = []; // first is top-left, then top-right, bottom-right, bottom-left,
            for (let i = 0; i < 4; i++) {
                sudokus.push({
                    regionType: ArrayUtils.getRandomElementWithWeights(data.regionTypes, data.regionTypeWeights),
                    rules: [],
                    y: 0,
                    x: 0,
                });
            }
            FourConnectedPuzzles.functions.setRulesAndSizeIncrease(sudokus, data);

            sudokus[0].y = data.sizeIncrease[0];
            sudokus[0].x = data.sizeIncrease[3];
            sudokus[1].y = data.sizeIncrease[0];
            sudokus[1].x = data.sizeIncrease[3] + 7;
            sudokus[2].y = data.sizeIncrease[0] + 7;
            sudokus[2].x = data.sizeIncrease[3] + 7;
            sudokus[3].y = data.sizeIncrease[0] + 7;
            sudokus[3].x = data.sizeIncrease[3];

            return sudokus;
        },

        setRulesAndSizeIncrease(sudokus: FourConnectSudokuType[], data: FourConnectDataType): void {
            let tooSame = true;
            let rulesToAdd: VariantName[][] = [[], [], [], []];
            while (tooSame) {
                data.sizeIncrease = [0, 0, 0, 0];
                for (let i = 0; i < sudokus.length; i++) {
                    let ruleCount = ArrayUtils.getRandomElementWithWeights(data.ruleCounts, data.ruleCountWeights);
                    let areRulesCompatible: boolean[] = ArrayUtils.createArray1d(data.rules.length, true);
                    rulesToAdd[i] = [];
                    while (ruleCount > 0) {
                        let possibleRules: string[] = [];
                        let possibleWeights: number[] = [];
                        for (let j = 0; j < data.rules.length; j++) {
                            if (areRulesCompatible[j]) {
                                possibleRules.push(data.rules[j]);
                                possibleWeights.push(data.ruleWeights[j]);
                            }
                        }
                        if (possibleRules.length === 0) {
                            break;
                        }
                        let nextRule = ArrayUtils.getRandomElementWithWeights(possibleRules, possibleWeights);
                        areRulesCompatible[data.rules.indexOf(nextRule)] = false;
                        for (let j = 0; j < data.rules.length; j++) {
                            if (areRulesCompatible[j]) {
                                for (let k = 0; k < data.incompatibleRules.length; k++) {
                                    if (data.incompatibleRules[k].indexOf(nextRule) !== -1 && data.incompatibleRules[k].indexOf(data.rules[j]) !== -1) {
                                        areRulesCompatible[j] = false;
                                        break;
                                    }
                                }
                            }
                        }

                        rulesToAdd[i].push(nextRule);
                        if (Variants.isOutside(nextRule)) {
                            data.sizeIncrease[i] = 1;
                            data.sizeIncrease[(i + 3) % 4] = 1;
                        }
                        ruleCount--;
                    }
                }

                let used = [];
                let repeatedCount = 0;
                for (let i = 0; i < sudokus.length; i++) {
                    for (let j = 0; j < rulesToAdd[i].length; j++) {
                        if (used.indexOf(rulesToAdd[i][j]) === -1) {
                            used.push(rulesToAdd[i][j]);
                        } else {
                            repeatedCount++;
                        }
                    }
                }
                if (Math.random() < data.similarRuleTolerance**repeatedCount) {
                    tooSame = false;
                }
            }
            for (let i = 0; i < sudokus.length; i++) {
                sudokus[i].rules = rulesToAdd[i];
            }
        },

        setSudokuName(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): void {
            let sudokuName = "";
            let arrows = ["↖ ", "↗ ", "↘ ", "↙ "];
            for (let i = 0; i < sudokus.length; i++) {
                sudokuName += arrows[i];
                let rules = sudokus[i].rules;
                if (rules.length === 0) {
                    sudokuName += data.noRulesName;
                }
                for (let j = 0; j < rules.length; j++) {
                    if (j !== 0) {
                        sudokuName += " + ";
                    }
                    sudokuName += Variants.translate(rules[j], "cz");
                }
                sudokuName += " ・ ";
            }
            sudokuName += `spojené ${data.glueTranslations[data.glues.indexOf(data.glue)]}`;
            sudoku.name = sudokuName;
            console.log("4 - sudoku.name:", sudoku.name, "dimensions:", sudoku.height, sudoku.width);
        },

        getGlueOrthogonals(sudoku: Sudoku, sizeIncrease: number[]): [number, number][] {
            let glueOrthogonalsXY: [number, number][][] = [
                [[0, 5], [0, 7]], [[1, 5], [1, 7]], [[2, 5], [2, 7]], [[3, 5], [3, 7]], [[4, 5], [4, 7]], [[5, 5], [5, 7]], // top
                [[5, 7], [7, 7]], [[5, 8], [7, 8]], [[5, 9], [7, 9]],[[5, 10], [7, 10]], [[5, 11], [7, 11]], [[5, 12], [7, 12]], // right
                [[7, 5], [7, 7]], [[8, 5], [8, 7]], [[9, 5], [9, 7]], [[10, 5], [10, 7]], [[11, 5], [11, 7]], [[12, 5], [12, 7]], // down
                [[5, 0], [7, 0]], [[5, 1], [7, 1]], [[5, 2], [7, 2]],[[5, 3], [7, 3]], [[5, 4], [7, 4]], [[5, 5], [7, 5]], // left
            ];
            let glueOrthogonals: [number, number][] = [];
            for (let i = 0; i < glueOrthogonalsXY.length; i++) {
                let next: [number, number] = [0, 0];
                next[0] = (glueOrthogonalsXY[i][0][0] + sizeIncrease[0]) * sudoku.width + (glueOrthogonalsXY[i][0][1] + sizeIncrease[3]);
                next[1] = (glueOrthogonalsXY[i][1][0] + sizeIncrease[0]) * sudoku.width + (glueOrthogonalsXY[i][1][1] + sizeIncrease[3]);
                glueOrthogonals.push(next);
            }
            return glueOrthogonals;
        },

        tryBuildEachSudoku(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): [Sudoku, boolean] {
            for (let i = 0; i < sudokus.length; i++) {
                let oneSudoku = sudokus[i];
                let area = data.areas[i];

                let subHeight = oneSudoku.regionType === "wide" ? 2 : 3;
                let subWidth = oneSudoku.regionType === "wide" ? 3 : 2;
                let regionType: NormalRegionType;
                if (oneSudoku.regionType === "wide" || oneSudoku.regionType === "tall") {
                    regionType = "region";
                } else {
                    regionType = oneSudoku.regionType;
                }
                let normalRegions = SudokuUtils.addNormalRegions(sudoku, [oneSudoku.y, oneSudoku.x], 63, 6, 6,
                    regionType, subHeight, subWidth, null, null, data.removePriorities.sudokuBinary);
                data.normalRegions[i] = normalRegions;
                if ((regionType === "irregular" || regionType === "scattered") && !sudoku.hasSolution) {
                    return [sudoku, false];
                }

                for (let j = 0; j < oneSudoku.rules.length; j++) {
                    let nextRule: any = oneSudoku.rules[j];
                    let noGivens = Variants.canHaveNoGivens(nextRule);
                    if (Variants.isOutside(nextRule)) {
                        let outsideDirs = [RegionUtils.UP, RegionUtils.RIGHT, RegionUtils.DOWN, RegionUtils.LEFT];
                        let dirs = outsideDirs[i] | outsideDirs[(i + 3) % 4];
                        sudoku = Variants.add(sudoku, nextRule, {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: dirs, noGivens, areForced: false, removePriority: data.removePriorities.outsideRule});
                    } else {
                        if (!Variants.isInside(nextRule)) {
                            throw "Invalid rule type:" + nextRule;
                        }
                        sudoku = Variants.add(sudoku, nextRule, {area, height: 6, width: 6, normalRegions, digitsRepeat: false, noGivens, removePriority: data.removePriorities.insideRule});
                    }
                    if ( !sudoku.hasSolution && Variants.requiresSolution(nextRule)) {
                        return [sudoku, false];
                    }
                    if ( !sudoku.hasTask && Variants.requiresTask(nextRule)) {
                        return [sudoku, false];
                    }
                }
            }
            return [sudoku, true];
        },

        checkForGlueConnection(sudoku: Sudoku, data: FourConnectDataType): boolean {
            if (data.checkForConnectionGlues.indexOf(data.glue) === -1) {
                return true;
            }
            let isInDirection = [false, false, false, false];
            let cluesArePresent = sudoku.task.cluesArePresent;
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = sudoku.clues[i];
                if (cluesArePresent[i] && clue.region.length === 2) {
                    let index = ArrayUtils.indexOfDoubleArrayNotSorted(data.glueOrthogonals, clue.region);
                    if (index !== -1) {
                        isInDirection[Math.floor(index / 6)] = true;
                    }
                }
            }
            for (let i = 0; i < isInDirection.length; i++) {
                if ( !isInDirection[i]) {
                    return false;
                }
            }
            return true;
        },

        tryBuildGlue(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): Sudoku {
            let glueOrthogonals = data.glueOrthogonals
            let isConnected = false;
            let triesLeft = 20;
            let solve: ClueSolve;
            let copy = sudoku.deepcopy();
            let area: number[];
            while ( !isConnected && triesLeft > 0) {
                sudoku = copy.deepcopy();
                switch (data.glue) {
                    case "stretched":
                        area = RegionUtils.getRectangleStretched([sudokus[0].y + 1, sudokus[0].x + 1], sudoku.width, 6, 6, 2, 2);
                        sudoku.updateBoardPreset("fullBinary", area, 63);
                        sudoku.updateRemovePriority(area, data.removePriorities.glueBinary);
                        let onlyRegions = RegionUtils.getRegionsForRectangle(area, 2, 3);
                        let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
                        sudoku.addClues(stretchedRegions, {
                            solve: Normal.solve,
                            isDefault: true,
                            isForced: true,
                        })
                        sudoku.addCustomDisplays(Display.custom.variations.stretched.displayOctagonSquareOutline, [onlyRegions[0], onlyRegions[3], onlyRegions[4]]);
                        sudoku.addCustomDisplays(Display.custom.variations.stretched.displaySquareOutline, [onlyRegions[1], onlyRegions[2], onlyRegions[5]]);
                        break;
                    case "stretchedDiagonal":
                        let rowStarts = RegionUtils.getStraightLineByDirection([sudokus[0].y + 6, sudokus[0].x + 1], sudoku.width, 6, RegionUtils.DOWN_RIGHT);
                        let columnStarts = RegionUtils.getStraightLineByDirection([sudokus[0].y + 6, sudokus[0].x + 1], sudoku.width, 6, RegionUtils.UP_RIGHT);
                        let rows: number[][] = [];
                        for (let i = 0; i < rowStarts.length; i++) {
                            let start = rowStarts[i];
                            rows.push(RegionUtils.getStraightLineByDirection(start, sudoku.width, 6, RegionUtils.UP_RIGHT));
                        }
                        let columns: number[][] = [];
                        for (let i = 0; i < columnStarts.length; i++) {
                            let start = columnStarts[i];
                            columns.push(RegionUtils.getStraightLineByDirection(start, sudoku.width, 6, RegionUtils.DOWN_RIGHT));
                        }
                        area = [];
                        for (let i = 0; i < rows.length; i++) {
                            for (let j = 0; j < rows.length; j++) {
                                area.push(rows[i][j]);
                            }
                        }
                        let diagonalRegs = RegionUtils.getRegionsForRectangle(area, 2, 3);
                        sudoku.addClues(rows.concat(columns, diagonalRegs), {
                            solve: Normal.solve,
                            isDefault: true,
                            isForced: true,
                        })
                        sudoku.updateBoardPreset("fullBinary", area, 63);
                        sudoku.addCustomDisplays(Display.custom.variations.stretched.displayOctagonSquareOutline, [diagonalRegs[0], diagonalRegs[3], diagonalRegs[4]]);
                        sudoku.addCustomDisplays(Display.custom.variations.stretched.displaySquareOutline, [diagonalRegs[1], diagonalRegs[2], diagonalRegs[5]]);
                        break;
                    case "skyscraper":
                    case "skyscraperVisible":
                    case "outsideSumOfTwo":
                    case "outsideSumOfThree":
                    case "xSum":
                    case "evenOddSum":
                    case "xPositionValue":
                    case "outside":
                    case "firstSeenEven":
                    case "firstSeenOdd":
                    case "firstSeenEvenOrFirstOdd":
                    case "secondSeenEvenOrSecondOdd":
                    case "secondSeenSameParity":
                    case "firstSeenOtherParity":
                    case "secondSeenOtherParity":
                        let regions = [
                            RegionUtils.getGridlinesForArea(data.areas[0], sudoku.width, RegionUtils.UP | RegionUtils.LEFT),
                            RegionUtils.getGridlinesForArea(data.areas[1], sudoku.width, RegionUtils.UP | RegionUtils.RIGHT),
                            RegionUtils.getGridlinesForArea(data.areas[2], sudoku.width, RegionUtils.DOWN | RegionUtils.RIGHT),
                            RegionUtils.getGridlinesForArea(data.areas[3], sudoku.width, RegionUtils.DOWN | RegionUtils.LEFT)
                        ];

                        let hints = [
                            RegionUtils.getHintPosForDirectionalRegions(regions[0]),
                            RegionUtils.getHintPosForDirectionalRegions(regions[1]),
                            RegionUtils.getHintPosForDirectionalRegions(regions[2]),
                            RegionUtils.getHintPosForDirectionalRegions(regions[3]),
                        ];

                        let allRegs = regions[0].concat(regions[1], regions[2], regions[3]);
                        let allHints = hints[0].concat(hints[1], hints[2], hints[3]);
                        switch (data.glue) {
                            case "skyscraper":
                                sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                for (let i = 0; i < 4; i++) {
                                    if (sudokus[i].rules.indexOf("nonconsecutive") !== -1) {
                                        sudoku.updateBoardPreset("fullBinary", hints[i], 0b1111);
                                    }
                                }
                                solve = Skyscraper.solve;
                                break;
                            case "skyscraperVisible":
                                sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                solve = SkyscraperVisible.solve;
                                break;
                            case "xSum":
                                sudoku.updateBoardPreset("fullBinary", allHints, (1 << 21) - 1);
                                solve = XSum.solve;
                                break;
                            case "evenOddSum":
                                sudoku.updateBoardPreset("fullBinary", allHints, (1 << 12) - 1);
                                solve = EvenOddSum.solve;
                                break;
                            case "xPositionValue":
                                sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                solve = XPositionValue.solve;
                                break;
                            case "firstSeenEven":
                            case "firstSeenOdd":
                            case "firstSeenEvenOrFirstOdd":
                            case "secondSeenEvenOrSecondOdd":
                            case "secondSeenSameParity":
                            case "firstSeenOtherParity":
                            case "secondSeenOtherParity":
                                if (data.glue === "firstSeenEven") {
                                    sudoku.updateBoardPreset("fullBinary", allHints, 0b101010);
                                } else if (data.glue === "firstSeenOdd") {
                                    sudoku.updateBoardPreset("fullBinary", allHints, 0b10101);
                                } else {
                                    sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                }
                                solve = FirstSeen[data.glue].solve;
                                break;
                            case "outsideSumOfTwo":
                            case "outsideSumOfThree":
                                sudoku.updateBoardPreset("fullBinary", allHints, (1 << 15) - 1 - 0b11);
                                let regionLength = data.glue === "outsideSumOfTwo" ? 2 : 3;
                                let outsideSumRegs: number[][] = [];
                                for (let i = 0; i < allRegs.length; i++) {
                                    outsideSumRegs.push(allRegs[i].slice(0, regionLength));
                                }
                                allRegs = outsideSumRegs;
                                solve = OutsideSum.solve;
                                break;
                            case "outside":
                                sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                let outsideRegs: number[][] = [];
                                for (let i = 0; i < allRegs.length; i++) {
                                    outsideRegs.push(allRegs[i].slice(0, 3));
                                }
                                allRegs = outsideRegs;
                                solve = Outside.solve;
                                break;
                            default: throw "Impossible to reach";
                        }
                        sudoku.addClues(allRegs, {
                            solve,
                            isDefault: true,
                            isForced: true,
                            hasHint: true,
                        }, {hintPos: allHints})
                        sudoku.addCustomDisplay(Normal.displayGreyBackground, allHints);
                        break;
                    case "littleKiller":
                        let lilKillerRegions = [
                            RegionUtils.getLittleKillerLinesForRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6, RegionUtils.RIGHT | RegionUtils.DOWN, 2, 4),
                            RegionUtils.getLittleKillerLinesForRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6, RegionUtils.DOWN | RegionUtils.LEFT, 2, 4, false),
                            RegionUtils.getLittleKillerLinesForRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6, RegionUtils.LEFT | RegionUtils.UP, 2, 4),
                            RegionUtils.getLittleKillerLinesForRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6, RegionUtils.UP | RegionUtils.RIGHT, 2, 4, false),
                        ];

                        let oneBin = [(1 << 12) - 1 - 0b1, (1 << 18) - 1 - 0b11, (1 << 24) - 1 - 0b111];
                        let binary = oneBin.concat(oneBin);
                        for (let i = 0; i < 4; i++) {
                            let lilKillerRegs = lilKillerRegions[i];
                            let lilKillerHints: number[] = [];
                            for (let j = 0; j < lilKillerRegs.length; j++) {
                                lilKillerHints.push(lilKillerRegs[j].shift()!)
                            }
                            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                                sudoku,
                                data.normalRegions[i],
                                false,
                                true,
                                Killer.solve,
                                Killer.solveDigitsRepeat,
                                lilKillerRegs,
                                {
                                    display: Display.line.littleKiller.display,
                                    isDefault: true,
                                    isForced: true,
                                    hasHint: true,
                                },
                                {hintPos: lilKillerHints}
                            );
                            sudoku.updateBoardPreset("fullBinary", lilKillerHints, binary);
                            sudoku.addCustomDisplay(Normal.displayGreyBackground, lilKillerHints);
                        }
                        break;
                    case "disparity":
                    case "nonconsecutive":
                        solve = data.glue === "disparity" ? Disparity.solve : Nonconsecutive.solveDigitsRepeat;
                        sudoku.addClues(glueOrthogonals, {
                            solve,
                            isDefault: true,
                            isForced: true,
                        });
                        break;
                    case "consecutive":
                        sudoku.addClues(glueOrthogonals, {
                            solve: Consecutive.solveDigitsRepeat,
                            display: Consecutive.displayInOneCellGap,
                            isDefault: false,
                            isForced: true,
                            hasHint: true,
                        });
                        break;
                    case "greaterThanConsecutive":
                        sudoku.addClues(glueOrthogonals, {
                            solve: GreaterThanConsecutive.solveDigitsRepeat,
                            display: GreaterThanConsecutive.displayInOneCellGap,
                            isDefault: false,
                            isForced: true,
                            hasHint: true,
                        });
                        break;
                    case "greaterThanOrEqual":
                        sudoku.addClues(glueOrthogonals, {
                            solve: GreaterThanOrEqual.solve,
                            display: GreaterThanOrEqual.displayInOneCellGap,
                            isDefault: false,
                            isForced: false,
                            hasHint: true,
                        });
                        break;
                    case "kropki":
                    case "antikropki":
                    case "fadedKropki":
                    case "twoThreeKropki":
                    case "doubleKropki":
                    case "kropkiSquared":
                    case "XV":
                    case "XVIXV":
                        const forcedConstraints = {
                            kropki: Kropki, antikropki: Antikropki, fadedKropki: FadedKropki, twoThreeKropki: TwoThreeKropki,
                            doubleKropki: DoubleKropki, kropkiSquared: KropkiSquared, XV: RomanSum.XV, XVIXV: RomanSum.XVIXV,
                        };
                        sudoku.addClues(glueOrthogonals, {
                            solve: forcedConstraints[data.glue].solveDigitsRepeat,
                            display: forcedConstraints[data.glue].displayInOneCellGap,
                            isDefault: false,
                            isForced: true,
                            hasHint: true,
                        });
                        break;
                    case "romanIntersection":
                    case "sum":
                    case "difference":
                    case "sumOrDifference":
                    case "sumThenDifference":
                    case "product":
                    case "quotient":
                        const optionalConstraints = {
                            romanIntersection: RomanIntersection, sum: Sum, difference: Difference, sumOrDifference: SumOrDifference,
                            sumThenDifference: SumThenDifference, product: Product, quotient: Quotient,
                        };
                        sudoku.addClues(glueOrthogonals, {
                            solve: optionalConstraints[data.glue].solveDigitsRepeat,
                            display: optionalConstraints[data.glue].displayInOneCellGap,
                            isDefault: false,
                            isForced: false,
                            hasHint: true,
                        });
                        break;
                    case "square":
                    case "prime":
                    case "squarePrime":
                        sudoku.addClues(glueOrthogonals, {
                            solve: SquarePrime[data.glue].solveDigitsRepeat,
                            display: SquarePrime.displayInOneCellGap,
                            isDefault: false,
                            isForced: true,
                            hasHint: true,
                        });
                        break;
                    case "makodoku":
                        sudoku.addClues(glueOrthogonals, {
                            solve: Makodoku.solveDigitsRepeat,
                            display: Makodoku.displayInOneCellGap,
                            isDefault: false,
                            isForced: true,
                            hasHint: true,
                        });
                        break;
                    default:
                        throw "Invalid glue type: " + data.glue;
                }

                let glueArea: number[] = [];
                for (let i = 0; i < glueOrthogonals.length; i++) {
                    glueArea.push((glueOrthogonals[i][0] + glueOrthogonals[i][0]) / 2);
                }
                sudoku.updateRemovePriority(glueArea, data.removePriorities.glueBinary);

                console.log("4 - TRY BUILD");
                Builder.build(sudoku);
                if (sudoku.hasTask) {
                    isConnected = FourConnectedPuzzles.functions.checkForGlueConnection(sudoku, data);
                    triesLeft--;
                } else {
                    triesLeft = 0;
                }
            }
            if ( !isConnected) {
                sudoku.hasTask = false;
            }
            return sudoku;
        },
    },

    random6666(): Sudoku | null {
        let _this = FourConnectedPuzzles.functions;

        let data = _this.getData();

        data.glue = ArrayUtils.getRandomElementWithWeights(data.glues, data.glueWeights);

        let sudokus = _this.getSudokus(data);

        let sudoku = new Sudoku(13 + data.sizeIncrease[0] + data.sizeIncrease[2], 13 + data.sizeIncrease[1] + data.sizeIncrease[3]);
        _this.setSudokuName(sudoku, sudokus, data);

        data.areas = [
            RegionUtils.getRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6),
            RegionUtils.getRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6),
            RegionUtils.getRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6),
            RegionUtils.getRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6)
        ];

        data.glueOrthogonals = _this.getGlueOrthogonals(sudoku, data.sizeIncrease);

        let successful: boolean;
        console.log("4 - FOR EACH");
        [sudoku, successful] = _this.tryBuildEachSudoku(sudoku, sudokus, data);
        if ( !successful) { return null; }

        sudoku.updateLevels({solver: "child"});
        sudoku.updateLevels({normal: "singles"});
        sudoku.updateBuilderTries(500, 10, 5000);

        console.log("4 - GLUE");
        sudoku = _this.tryBuildGlue(sudoku, sudokus, data);

        if (sudoku.hasTask) {
            let rules: VariantName[] = [];
            for (let i = 0; i < sudokus.length; i++) {
                rules = rules.concat(sudokus[i].rules);
            }
            sudoku.renderMargin = SudokuUtils.getRenderMarginsForRules(sudoku, rules);
            return sudoku;
        }
        return null;
    },
};
