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
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { ClueDisplay, ClueSolve } from "../../model/types.js";
import { Directions } from "../../regions/directions.js";
import { HintPositions } from "../../regions/hintPositions.js";
import { LittleKillerRegions } from "../../regions/littleKiller.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";
import { FourConnectedData, FourConnectedSudoku } from "./types.js";

// The glues of the four connected sudokus (FourConnectedPuzzles.functions.tryBuildGlue): what each glue adds between them.
type GlueContext = {sudoku: Sudoku, sudokus: FourConnectedSudoku[], data: FourConnectedData};
// The glues of the four connected sudokus: what is added between and around the four sudokus to connect them,
// one entry per glue name.
export type Glue = (ctx: GlueContext) => void;

// clues with a hint between the sudokus, on the pairs of cells across the one-cell gap
function onGlueOrthogonals(solve: ClueSolve, display: ClueDisplay, isForced: boolean): Glue {
    return ({sudoku, data}) => {
        sudoku.addClues(data.glueOrthogonals, {
            solve,
            display,
            isDefault: false,
            isForced,
            hasHint: true,
        });
    };
}

// clues without a hint (nothing to display) on the pairs of cells across the one-cell gap
function onGlueOrthogonalsWithoutHint(solve: ClueSolve): Glue {
    return ({sudoku, data}) => {
        sudoku.addClues(data.glueOrthogonals, {
            solve,
            isDefault: true,
            isForced: true,
        });
    };
}

// clues outside the sudokus, on the lines from their outer corners
function onOutsideLines(glue: "skyscraper" | "skyscraperVisible" | "outsideSumOfTwo" | "outsideSumOfThree" | "xSum" | "evenOddSum" | "xPositionValue" | "outside" | "firstSeenEven" | "firstSeenOdd" | "firstSeenEvenOrFirstOdd" | "secondSeenEvenOrSecondOdd" | "secondSeenSameParity" | "firstSeenOtherParity" | "secondSeenOtherParity"): Glue {
    return ({sudoku, sudokus, data}) => {
        let solve: ClueSolve;
        let regions = [
            Shapes.getGridlinesForArea(data.areas[0], sudoku.width, Directions.UP | Directions.LEFT),
            Shapes.getGridlinesForArea(data.areas[1], sudoku.width, Directions.UP | Directions.RIGHT),
            Shapes.getGridlinesForArea(data.areas[2], sudoku.width, Directions.DOWN | Directions.RIGHT),
            Shapes.getGridlinesForArea(data.areas[3], sudoku.width, Directions.DOWN | Directions.LEFT)
        ];

        let hints = [
            HintPositions.getHintPosForDirectionalRegions(regions[0]),
            HintPositions.getHintPosForDirectionalRegions(regions[1]),
            HintPositions.getHintPosForDirectionalRegions(regions[2]),
            HintPositions.getHintPosForDirectionalRegions(regions[3]),
        ];

        let allRegions = regions[0].concat(regions[1], regions[2], regions[3]);
        let allHints = hints[0].concat(hints[1], hints[2], hints[3]);
        switch (glue) {
            case "skyscraper":
                sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                for (let i = 0; i < 4; i++) {
                    if (sudokus[i].variants.indexOf("nonconsecutive") !== -1) {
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
                if (glue === "firstSeenEven") {
                    sudoku.updateBoardPreset("fullBinary", allHints, 0b101010);
                } else if (glue === "firstSeenOdd") {
                    sudoku.updateBoardPreset("fullBinary", allHints, 0b10101);
                } else {
                    sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                }
                solve = FirstSeen[glue].solve;
                break;
            case "outsideSumOfTwo":
            case "outsideSumOfThree": {
                sudoku.updateBoardPreset("fullBinary", allHints, (1 << 15) - 1 - 0b11);
                let regionLength = glue === "outsideSumOfTwo" ? 2 : 3;
                let outsideSumRegions: number[][] = [];
                for (let i = 0; i < allRegions.length; i++) {
                    outsideSumRegions.push(allRegions[i].slice(0, regionLength));
                }
                allRegions = outsideSumRegions;
                solve = OutsideSum.solve;
                break;
            }
            case "outside": {
                sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                let outsideRegions: number[][] = [];
                for (let i = 0; i < allRegions.length; i++) {
                    outsideRegions.push(allRegions[i].slice(0, 3));
                }
                allRegions = outsideRegions;
                solve = Outside.solve;
                break;
            }
            default: throw new SudokuError("Internal", "onOutsideLines", "Impossible to reach");
        }
        sudoku.addClues(allRegions, {
            solve,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: allHints})
        sudoku.addCustomDisplay(Normal.displayGreyBackground, allHints);
    };
}

export const Glues = {
    stretched({sudoku, sudokus, data}: GlueContext): void {
        let area: number[];
        area = Shapes.getRectangleStretched([sudokus[0].y + 1, sudokus[0].x + 1], sudoku.width, 6, 6, 2, 2);
        sudoku.updateBoardPreset("fullBinary", area, 63);
        sudoku.updateRemovePriority(area, data.removePriorities.glueBinary);
        let onlyRegions = Shapes.getRegionsForRectangle(area, 2, 3);
        let stretchedRegions = Shapes.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addClues(stretchedRegions, {
            solve: Normal.solve,
            isDefault: true,
            isForced: true,
        })
        sudoku.addCustomDisplays(Display.custom.fourConnected.stretched.displayOctagonSquareOutline, [onlyRegions[0], onlyRegions[3], onlyRegions[4]]);
        sudoku.addCustomDisplays(Display.custom.fourConnected.stretched.displaySquareOutline, [onlyRegions[1], onlyRegions[2], onlyRegions[5]]);
    },

    stretchedDiagonal({sudoku, sudokus}: GlueContext): void {
        let area: number[];
        let rowStarts = Shapes.getStraightLineByDirection([sudokus[0].y + 6, sudokus[0].x + 1], sudoku.width, 6, Directions.DOWN_RIGHT);
        let columnStarts = Shapes.getStraightLineByDirection([sudokus[0].y + 6, sudokus[0].x + 1], sudoku.width, 6, Directions.UP_RIGHT);
        let rows: number[][] = [];
        for (let i = 0; i < rowStarts.length; i++) {
            let start = rowStarts[i];
            rows.push(Shapes.getStraightLineByDirection(start, sudoku.width, 6, Directions.UP_RIGHT));
        }
        let columns: number[][] = [];
        for (let i = 0; i < columnStarts.length; i++) {
            let start = columnStarts[i];
            columns.push(Shapes.getStraightLineByDirection(start, sudoku.width, 6, Directions.DOWN_RIGHT));
        }
        area = [];
        for (let i = 0; i < rows.length; i++) {
            for (let j = 0; j < rows.length; j++) {
                area.push(rows[i][j]);
            }
        }
        let diagonalRegions = Shapes.getRegionsForRectangle(area, 2, 3);
        sudoku.addClues(rows.concat(columns, diagonalRegions), {
            solve: Normal.solve,
            isDefault: true,
            isForced: true,
        })
        sudoku.updateBoardPreset("fullBinary", area, 63);
        sudoku.addCustomDisplays(Display.custom.fourConnected.stretched.displayOctagonSquareOutline, [diagonalRegions[0], diagonalRegions[3], diagonalRegions[4]]);
        sudoku.addCustomDisplays(Display.custom.fourConnected.stretched.displaySquareOutline, [diagonalRegions[1], diagonalRegions[2], diagonalRegions[5]]);
    },

    skyscraper: onOutsideLines("skyscraper"),
    skyscraperVisible: onOutsideLines("skyscraperVisible"),
    outsideSumOfTwo: onOutsideLines("outsideSumOfTwo"),
    outsideSumOfThree: onOutsideLines("outsideSumOfThree"),
    xSum: onOutsideLines("xSum"),
    evenOddSum: onOutsideLines("evenOddSum"),
    xPositionValue: onOutsideLines("xPositionValue"),
    outside: onOutsideLines("outside"),
    firstSeenEven: onOutsideLines("firstSeenEven"),
    firstSeenOdd: onOutsideLines("firstSeenOdd"),
    firstSeenEvenOrFirstOdd: onOutsideLines("firstSeenEvenOrFirstOdd"),
    secondSeenEvenOrSecondOdd: onOutsideLines("secondSeenEvenOrSecondOdd"),
    secondSeenSameParity: onOutsideLines("secondSeenSameParity"),
    firstSeenOtherParity: onOutsideLines("firstSeenOtherParity"),
    secondSeenOtherParity: onOutsideLines("secondSeenOtherParity"),

    littleKiller({sudoku, sudokus, data}: GlueContext): void {
        let allLittleKillerLines = [
            LittleKillerRegions.getLittleKillerLinesForRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6, Directions.RIGHT | Directions.DOWN, 2, 4),
            LittleKillerRegions.getLittleKillerLinesForRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6, Directions.DOWN | Directions.LEFT, 2, 4, false),
            LittleKillerRegions.getLittleKillerLinesForRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6, Directions.LEFT | Directions.UP, 2, 4),
            LittleKillerRegions.getLittleKillerLinesForRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6, Directions.UP | Directions.RIGHT, 2, 4, false),
        ];

        let oneSideHintSums = [(1 << 12) - 1 - 0b1, (1 << 18) - 1 - 0b11, (1 << 24) - 1 - 0b111];
        let binary = oneSideHintSums.concat(oneSideHintSums);
        for (let i = 0; i < 4; i++) {
            let littleKillerLines = allLittleKillerLines[i];
            let littleKillerHints: number[] = [];
            for (let j = 0; j < littleKillerLines.length; j++) {
                littleKillerHints.push(littleKillerLines[j].shift()!)
            }
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                data.normalRegions[i],
                false,
                true,
                Killer.solve,
                Killer.solveDigitsRepeat,
                littleKillerLines,
                {
                    display: Display.line.littleKiller.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                },
                {hintPos: littleKillerHints}
            );
            sudoku.updateBoardPreset("fullBinary", littleKillerHints, binary);
            sudoku.addCustomDisplay(Normal.displayGreyBackground, littleKillerHints);
        }
    },

    disparity: onGlueOrthogonalsWithoutHint(Disparity.solve),
    nonconsecutive: onGlueOrthogonalsWithoutHint(Nonconsecutive.solveDigitsRepeat),
    consecutive: onGlueOrthogonals(Consecutive.solveDigitsRepeat, Consecutive.displayInOneCellGap, true),
    greaterThanConsecutive: onGlueOrthogonals(GreaterThanConsecutive.solveDigitsRepeat, GreaterThanConsecutive.displayInOneCellGap, true),
    greaterThanOrEqual: onGlueOrthogonals(GreaterThanOrEqual.solve, GreaterThanOrEqual.displayInOneCellGap, false),
    kropki: onGlueOrthogonals(Kropki.solveDigitsRepeat, Kropki.displayInOneCellGap, true),
    antikropki: onGlueOrthogonals(Antikropki.solveDigitsRepeat, Antikropki.displayInOneCellGap, true),
    fadedKropki: onGlueOrthogonals(FadedKropki.solveDigitsRepeat, FadedKropki.displayInOneCellGap, true),
    twoThreeKropki: onGlueOrthogonals(TwoThreeKropki.solveDigitsRepeat, TwoThreeKropki.displayInOneCellGap, true),
    doubleKropki: onGlueOrthogonals(DoubleKropki.solveDigitsRepeat, DoubleKropki.displayInOneCellGap, true),
    kropkiSquared: onGlueOrthogonals(KropkiSquared.solveDigitsRepeat, KropkiSquared.displayInOneCellGap, true),
    XV: onGlueOrthogonals(RomanSum.XV.solveDigitsRepeat, RomanSum.XV.displayInOneCellGap, true),
    XVIXV: onGlueOrthogonals(RomanSum.XVIXV.solveDigitsRepeat, RomanSum.XVIXV.displayInOneCellGap, true),
    romanIntersection: onGlueOrthogonals(RomanIntersection.solveDigitsRepeat, RomanIntersection.displayInOneCellGap, false),
    sum: onGlueOrthogonals(Sum.solveDigitsRepeat, Sum.displayInOneCellGap, false),
    difference: onGlueOrthogonals(Difference.solveDigitsRepeat, Difference.displayInOneCellGap, false),
    sumOrDifference: onGlueOrthogonals(SumOrDifference.solveDigitsRepeat, SumOrDifference.displayInOneCellGap, false),
    sumThenDifference: onGlueOrthogonals(SumThenDifference.solveDigitsRepeat, SumThenDifference.displayInOneCellGap, false),
    product: onGlueOrthogonals(Product.solveDigitsRepeat, Product.displayInOneCellGap, false),
    quotient: onGlueOrthogonals(Quotient.solveDigitsRepeat, Quotient.displayInOneCellGap, false),
    square: onGlueOrthogonals(SquarePrime.square.solveDigitsRepeat, SquarePrime.displayInOneCellGap, true),
    prime: onGlueOrthogonals(SquarePrime.prime.solveDigitsRepeat, SquarePrime.displayInOneCellGap, true),
    squarePrime: onGlueOrthogonals(SquarePrime.squarePrime.solveDigitsRepeat, SquarePrime.displayInOneCellGap, true),
    makodoku: onGlueOrthogonals(Makodoku.solveDigitsRepeat, Makodoku.displayInOneCellGap, true),
} satisfies Record<string, Glue>;
