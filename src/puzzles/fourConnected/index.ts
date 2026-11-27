import { Builder } from "../../engine/builder.js";
import { SudokuError } from "../../errors.js";
import { Log } from "../../log.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { NormalRegionType } from "../../model/types.js";
import { Directions } from "../../regions/directions.js";
import { Shapes } from "../../regions/shapes.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { VariantName, Variants } from "../../variants/index.js";
import { Glue, Glues } from "./glues.js";
import { FourConnectedData, FourConnectedSudoku } from "./types.js";

// Puzzles.fourConnected: four 6x6 sudokus with random region types and variants, connected by a random glue
// (see glues.ts).
export const FourConnectedPuzzles = {
    functions : {
        getData(): FourConnectedData {
            let regions: {type: string, weight: number}[] = [
                {type: "none", weight: 2}, {type: "wide", weight: 15}, {type: "tall", weight: 10},
                {type: "irregular", weight: 3}, {type: "scattered", weight: 2},
            ];
            let variantCounts: {count: number, weight: number}[] = [ // variant counts in each sudoku separately
                {count: 0, weight: 3}, {count: 1, weight: 14}, {count: 2, weight: 1},
            ];
            let variants: [VariantName, number][] = [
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

            let data: FourConnectedData = {
                regionTypes: [],
                regionTypeWeights: [],
                variantCounts: [],
                variantCountWeights: [],
                similarVariantTolerance: 0.3, // 1 means we don't care if variants repeat, 0 means that there must be no same variants, 0.3 by default
                variants: [],
                variantWeights: [],
                noVariantsName: "normální",
                incompatibleVariants: [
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
                    ["skyscraper", "skyscraperVisible", "skyscraperFirstHidden", "xSkyscraperVisible", "skyscraperArrow"], // similar variants
                    ["evenOrOdd", "evenAndOdd", "even", "odd"], // similar variants
                    ["consecutive", "consecutiveLine"], // similar variants
                    ["greaterThanOrEqual", "thermometer", "thermometerUnoriented", "upAndDown"], // similar variants
                    ["killer", "killerRepeat", "sumArrow", "littleKiller"], // similar variants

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
                removePriorities: {sudokuBinary: 1, insideVariant: 2, outsideVariant: 2, glueBinary: 1},
                sizeIncrease: [],
                areas: [],
                glueOrthogonals: [],
                normalRegions: [[], [], [], []],
            }

            for (let i = 0; i < regions.length; i++) {
                data.regionTypes.push(regions[i].type);
                data.regionTypeWeights.push(regions[i].weight);
            }
            for (let i = 0; i < variantCounts.length; i++) {
                data.variantCounts.push(variantCounts[i].count);
                data.variantCountWeights.push(variantCounts[i].weight);
            }
            for (let i = 0; i < variants.length; i++) {
                data.variants.push(variants[i][0]);
                data.variantWeights.push(variants[i][1]);
            }
            for (let i = 0; i < glues.length; i++) {
                data.glues.push(glues[i][0]);
                data.glueTranslations.push(glues[i][1]);
                data.glueWeights.push(glues[i][2]);
            }
            return data!;
        },

        getSudokus(data: FourConnectedData): FourConnectedSudoku[] {
            let sudokus: FourConnectedSudoku[] = []; // first is top-left, then top-right, bottom-right, bottom-left,
            for (let i = 0; i < 4; i++) {
                sudokus.push({
                    regionType: ArrayUtils.getRandomElementWithWeights(data.regionTypes, data.regionTypeWeights),
                    variants: [],
                    y: 0,
                    x: 0,
                });
            }
            FourConnectedPuzzles.functions.setVariantsAndSizeIncrease(sudokus, data);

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

        setVariantsAndSizeIncrease(sudokus: FourConnectedSudoku[], data: FourConnectedData): void {
            let tooSame = true;
            let variantsToAdd: VariantName[][] = [[], [], [], []];
            while (tooSame) {
                data.sizeIncrease = [0, 0, 0, 0];
                for (let i = 0; i < sudokus.length; i++) {
                    let variantCount = ArrayUtils.getRandomElementWithWeights(data.variantCounts, data.variantCountWeights);
                    let areVariantsCompatible: boolean[] = ArrayUtils.createArray1d(data.variants.length, true);
                    variantsToAdd[i] = [];
                    while (variantCount > 0) {
                        let possibleVariants: string[] = [];
                        let possibleWeights: number[] = [];
                        for (let j = 0; j < data.variants.length; j++) {
                            if (areVariantsCompatible[j]) {
                                possibleVariants.push(data.variants[j]);
                                possibleWeights.push(data.variantWeights[j]);
                            }
                        }
                        if (possibleVariants.length === 0) {
                            break;
                        }
                        let nextVariant = ArrayUtils.getRandomElementWithWeights(possibleVariants, possibleWeights);
                        areVariantsCompatible[data.variants.indexOf(nextVariant)] = false;
                        for (let j = 0; j < data.variants.length; j++) {
                            if (areVariantsCompatible[j]) {
                                for (let k = 0; k < data.incompatibleVariants.length; k++) {
                                    if (data.incompatibleVariants[k].indexOf(nextVariant) !== -1 && data.incompatibleVariants[k].indexOf(data.variants[j]) !== -1) {
                                        areVariantsCompatible[j] = false;
                                        break;
                                    }
                                }
                            }
                        }

                        variantsToAdd[i].push(nextVariant);
                        if (Variants.isOutside(nextVariant)) {
                            data.sizeIncrease[i] = 1;
                            data.sizeIncrease[(i + 3) % 4] = 1;
                        }
                        variantCount--;
                    }
                }

                let used = [];
                let repeatedCount = 0;
                for (let i = 0; i < sudokus.length; i++) {
                    for (let j = 0; j < variantsToAdd[i].length; j++) {
                        if (used.indexOf(variantsToAdd[i][j]) === -1) {
                            used.push(variantsToAdd[i][j]);
                        } else {
                            repeatedCount++;
                        }
                    }
                }
                if (Math.random() < data.similarVariantTolerance**repeatedCount) {
                    tooSame = false;
                }
            }
            for (let i = 0; i < sudokus.length; i++) {
                sudokus[i].variants = variantsToAdd[i];
            }
        },

        setSudokuName(sudoku: Sudoku, sudokus: FourConnectedSudoku[], data: FourConnectedData): void {
            let sudokuName = "";
            let arrows = ["↖ ", "↗ ", "↘ ", "↙ "];
            for (let i = 0; i < sudokus.length; i++) {
                sudokuName += arrows[i];
                let variants = sudokus[i].variants;
                if (variants.length === 0) {
                    sudokuName += data.noVariantsName;
                }
                for (let j = 0; j < variants.length; j++) {
                    if (j !== 0) {
                        sudokuName += " + ";
                    }
                    sudokuName += Variants.translate(variants[j], "cz");
                }
                sudokuName += " ・ ";
            }
            sudokuName += `spojené ${data.glueTranslations[data.glues.indexOf(data.glue)]}`;
            sudoku.name = sudokuName;
            Log.debug("FourConnectedPuzzles.functions.setSudokuName", `name: ${sudoku.name}, dimensions: ${sudoku.height}x${sudoku.width}`);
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

        tryBuildEachSudoku(sudoku: Sudoku, sudokus: FourConnectedSudoku[], data: FourConnectedData): [Sudoku, boolean] {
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

                for (let j = 0; j < oneSudoku.variants.length; j++) {
                    let nextVariant: any = oneSudoku.variants[j];
                    let noGivens = Variants.canHaveNoGivens(nextVariant);
                    let added: boolean;
                    if (Variants.isOutside(nextVariant)) {
                        let outsideDirs = [Directions.UP, Directions.RIGHT, Directions.DOWN, Directions.LEFT];
                        let dirs = outsideDirs[i] | outsideDirs[(i + 3) % 4];
                        [sudoku, added] = Variants.tryAdd(sudoku, nextVariant, {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: dirs, noGivens, areForced: false, removePriority: data.removePriorities.outsideVariant});
                    } else {
                        if (!Variants.isInside(nextVariant)) {
                            throw new SudokuError("InvalidArgument", "FourConnectedPuzzles.functions.tryBuildEachSudoku", "Invalid variant name: " + nextVariant);
                        }
                        [sudoku, added] = Variants.tryAdd(sudoku, nextVariant, {area, height: 6, width: 6, normalRegions, digitsRepeat: false, noGivens, removePriority: data.removePriorities.insideVariant});
                    }
                    if ( !added) { // the random variant can't be in this sudoku, so this try fails and another one is made
                        return [sudoku, false];
                    }
                    if ( !sudoku.hasSolution && Variants.requiresSolution(nextVariant)) {
                        return [sudoku, false];
                    }
                    if ( !sudoku.hasTask && Variants.requiresTask(nextVariant)) {
                        return [sudoku, false];
                    }
                }
            }
            return [sudoku, true];
        },

        checkForGlueConnection(sudoku: Sudoku, data: FourConnectedData): boolean {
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

        tryBuildGlue(sudoku: Sudoku, sudokus: FourConnectedSudoku[], data: FourConnectedData): Sudoku {
            let glueOrthogonals = data.glueOrthogonals
            let isConnected = false;
            let triesLeft = 20;
            let copy = sudoku.deepcopy();
            while ( !isConnected && triesLeft > 0) {
                sudoku = copy.deepcopy();
                const glue: Glue | undefined = (<{[name: string]: Glue}>Glues)[data.glue];
                if (glue === undefined) {
                    throw new SudokuError("InvalidArgument", "FourConnectedPuzzles.functions.tryBuildGlue", "Invalid glue type: " + data.glue);
                }
                glue({sudoku, sudokus, data});

                let glueArea: number[] = [];
                for (let i = 0; i < glueOrthogonals.length; i++) {
                    glueArea.push((glueOrthogonals[i][0] + glueOrthogonals[i][1]) / 2);
                }
                sudoku.updateRemovePriority(glueArea, data.removePriorities.glueBinary);

                Log.debug("FourConnectedPuzzles.functions.tryBuildGlue", "build");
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

    // glue: the glue between the sudokus (one of FourConnectedPuzzles.functions.getData().glues), random if null
    random6666(glue: string | null = null): Sudoku | null {
        let data = FourConnectedPuzzles.functions.getData();

        if (glue !== null && data.glues.indexOf(glue) === -1) {
            throw new SudokuError("InvalidArgument", "FourConnectedPuzzles.random6666", "Invalid glue type: " + glue);
        }
        data.glue = glue ?? ArrayUtils.getRandomElementWithWeights(data.glues, data.glueWeights);

        let sudokus = FourConnectedPuzzles.functions.getSudokus(data);

        let sudoku = new Sudoku(13 + data.sizeIncrease[0] + data.sizeIncrease[2], 13 + data.sizeIncrease[1] + data.sizeIncrease[3]);
        FourConnectedPuzzles.functions.setSudokuName(sudoku, sudokus, data);

        data.areas = [
            Shapes.getRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6),
            Shapes.getRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6),
            Shapes.getRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6),
            Shapes.getRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6)
        ];

        data.glueOrthogonals = FourConnectedPuzzles.functions.getGlueOrthogonals(sudoku, data.sizeIncrease);

        let successful: boolean;
        Log.debug("FourConnectedPuzzles.random6666", "each sudoku");
        [sudoku, successful] = FourConnectedPuzzles.functions.tryBuildEachSudoku(sudoku, sudokus, data);
        if ( !successful) { return null; }

        sudoku.updateLevels({solver: "child"});
        sudoku.updateLevels({normal: "singles"});
        sudoku.updateBuilderTries(500, 10, 5000);

        Log.debug("FourConnectedPuzzles.random6666", "glue");
        sudoku = FourConnectedPuzzles.functions.tryBuildGlue(sudoku, sudokus, data);

        if (sudoku.hasTask) {
            let variants: VariantName[] = [];
            for (let i = 0; i < sudokus.length; i++) {
                variants = variants.concat(sudokus[i].variants);
            }
            sudoku.renderMargin = SudokuUtils.getRenderMarginsForVariants(sudoku, variants);
            return sudoku;
        }
        return null;
    },
};
