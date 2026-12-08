import { Estimate } from "../constraints/cell/estimate.js";
import { EstimateVariation } from "../constraints/cell/estimateVariation.js";
import { Parity } from "../constraints/cell/parity.js";
import { ArithmeticSequence } from "../constraints/line/arithmeticSequence.js";
import { ChildSudoku } from "../constraints/line/childSudoku.js";
import { CountDifferentOnes } from "../constraints/line/countDifferentOnes.js";
import { CountTheParityOnes } from "../constraints/line/countTheParityOnes.js";
import { Detection } from "../constraints/line/detection.js";
import { EvenOddSum } from "../constraints/line/evenOddSum.js";
import { EvenPlusOddSum } from "../constraints/line/evenPlusOddSum.js";
import { FirstPairOfSameParitySum } from "../constraints/line/firstPairOfSameParitySum.js";
import { FirstSeen } from "../constraints/line/firstSeen.js";
import { GeometricSequence } from "../constraints/line/geometricSequence.js";
import { JapaneseArrow } from "../constraints/line/japaneseArrow.js";
import { MeanArrow } from "../constraints/line/meanArrow.js";
import { Mokunarabe } from "../constraints/line/mokunarabe.js";
import { Neighbors } from "../constraints/line/neighbors.js";
import { NextToSmallestBiggest } from "../constraints/line/nextToSmallestBiggest.js";
import { Offset } from "../constraints/line/offset.js";
import { Outside } from "../constraints/line/outside.js";
import { OutsideSum } from "../constraints/line/outsideSum.js";
import { Palindrome } from "../constraints/line/palindrome.js";
import { PointToSmallestBiggest } from "../constraints/line/pointToSmallestBiggest.js";
import { Rossini } from "../constraints/line/rossini.js";
import { Sandwich } from "../constraints/line/sandwich.js";
import { Skyscraper } from "../constraints/line/skyscraper.js";
import { SkyscraperArrow } from "../constraints/line/skyscraperArrow.js";
import { SkyscraperFirstHidden } from "../constraints/line/skyscraperFirstHidden.js";
import { SkyscraperVisible } from "../constraints/line/skyscraperVisible.js";
import { SumArrow } from "../constraints/line/sumArrow.js";
import { Thermometer } from "../constraints/line/thermometer.js";
import { ThermometerUnoriented } from "../constraints/line/thermometerUnoriented.js";
import { UpAndDown } from "../constraints/line/upAndDown.js";
import { XLoopLengths } from "../constraints/line/xLoopLengths.js";
import { XPositionValue } from "../constraints/line/xPositionValue.js";
import { XSkyscraperVisible } from "../constraints/line/xSkyscraperVisible.js";
import { XSum } from "../constraints/line/xSum.js";
import { Anti } from "../constraints/pair/anti.js";
import { AntiAnti } from "../constraints/pair/antiAnti.js";
import { Antikropki } from "../constraints/pair/antikropki.js";
import { Consecutive } from "../constraints/pair/consecutive.js";
import { Difference } from "../constraints/pair/difference.js";
import { Disparity } from "../constraints/pair/disparity.js";
import { DoubleKropki } from "../constraints/pair/doubleKropki.js";
import { FadedKropki } from "../constraints/pair/fadedKropki.js";
import { GreaterThanConsecutive } from "../constraints/pair/greaterThanConsecutive.js";
import { GreaterThanOrEqual } from "../constraints/pair/greaterThanOrEqual.js";
import { Kropki } from "../constraints/pair/kropki.js";
import { KropkiSquared } from "../constraints/pair/kropkiSquared.js";
import { Makodoku } from "../constraints/pair/makodoku.js";
import { Nonconsecutive } from "../constraints/pair/nonconsecutive.js";
import { PlusMinusLine } from "../constraints/pair/plusMinusLine.js";
import { Product } from "../constraints/pair/product.js";
import { Quotient } from "../constraints/pair/quotient.js";
import { RomanIntersection } from "../constraints/pair/romanIntersection.js";
import { RomanSum } from "../constraints/pair/romanSum.js";
import { SquarePrime } from "../constraints/pair/squarePrime.js";
import { Sum } from "../constraints/pair/sum.js";
import { SumOrDifference } from "../constraints/pair/sumOrDifference.js";
import { SumThenDifference } from "../constraints/pair/sumThenDifference.js";
import { TwoThreeKropki } from "../constraints/pair/twoThreeKropki.js";
import { Clockface } from "../constraints/quad/clockface.js";
import { FullOrHalf } from "../constraints/quad/fullOrHalf.js";
import { GroupSum } from "../constraints/quad/groupSum.js";
import { ProductInASquare } from "../constraints/quad/productInASquare.js";
import { QuadSum } from "../constraints/quad/quadSum.js";
import { Quadro } from "../constraints/quad/quadro.js";
import { Quadruple } from "../constraints/quad/quadruple.js";
import { Clone } from "../constraints/region/clone.js";
import { CountNeighbors } from "../constraints/region/countNeighbors.js";
import { Killer } from "../constraints/region/killer.js";
import { Mines } from "../constraints/region/mines.js";
import { Normal } from "../constraints/region/normal.js";
import { Renban } from "../constraints/region/renban.js";
import { StarProduct } from "../constraints/region/starProduct.js";
import { HintFormat } from "../constraints/hintFormat.js";
import { BinaryDisplay, ClueDisplay, ClueSolve } from "../model/types.js";
import { Display } from "../rendering/display.js";
import { pyramidPairDisplay } from "../variants/region/pyramid.js";

// The stable names of the functions that a puzzle file refers to. The names are only written here: a function can
// be renamed or moved in the code without changing its name, so saved puzzles still load. Add a name for a new
// function; never change or reuse a name that may be in a saved puzzle.

// the constraints, by the name of their solve: a constraint's solve is called by its name, and its solveDigitsRepeat
// (if it has one) by its name + ".digitsRepeat"
export const ConstraintNames = {
    "estimate.lowerEstimate": Estimate.lowerEstimate,
    "estimate.upperEstimate": Estimate.upperEstimate,
    "estimateVariation.lowerEstimateVariation": EstimateVariation.lowerEstimateVariation,
    "estimateVariation.upperEstimateVariation": EstimateVariation.upperEstimateVariation,
    "parity.evenOdd": Parity.evenOdd,
    "parity.even": Parity.even,
    "parity.odd": Parity.odd,
    "arithmeticSequence": ArithmeticSequence,
    "childSudoku": ChildSudoku,
    "countDifferentOnes": CountDifferentOnes,
    "countTheParityOnes.countTheEvenOnes": CountTheParityOnes.countTheEvenOnes,
    "countTheParityOnes.countTheOddOnes": CountTheParityOnes.countTheOddOnes,
    "detection": Detection,
    "evenOddSum": EvenOddSum,
    "evenPlusOddSum": EvenPlusOddSum,
    "firstPairOfSameParitySum": FirstPairOfSameParitySum,
    "firstSeen.firstSeenEven": FirstSeen.firstSeenEven,
    "firstSeen.secondSeenEven": FirstSeen.secondSeenEven,
    "firstSeen.firstSeenOdd": FirstSeen.firstSeenOdd,
    "firstSeen.secondSeenOdd": FirstSeen.secondSeenOdd,
    "firstSeen.firstSeenEvenOrFirstOdd": FirstSeen.firstSeenEvenOrFirstOdd,
    "firstSeen.secondSeenEvenOrSecondOdd": FirstSeen.secondSeenEvenOrSecondOdd,
    "firstSeen.firstSeenEvenFirstOdd": FirstSeen.firstSeenEvenFirstOdd,
    "firstSeen.firstSeenEvenSecondOdd": FirstSeen.firstSeenEvenSecondOdd,
    "firstSeen.secondSeenEvenFirstOdd": FirstSeen.secondSeenEvenFirstOdd,
    "firstSeen.secondSeenEvenSecondOdd": FirstSeen.secondSeenEvenSecondOdd,
    "firstSeen.secondSeenSameParity": FirstSeen.secondSeenSameParity,
    "firstSeen.firstSeenOtherParity": FirstSeen.firstSeenOtherParity,
    "firstSeen.secondSeenOtherParity": FirstSeen.secondSeenOtherParity,
    "geometricSequence": GeometricSequence,
    "japaneseArrow": JapaneseArrow,
    "meanArrow": MeanArrow,
    "mokunarabe.sanmoku": Mokunarabe.sanmoku,
    "mokunarabe.yonmoku": Mokunarabe.yonmoku,
    "mokunarabe.gomoku": Mokunarabe.gomoku,
    "neighbors.neighbors": Neighbors.neighbors,
    "neighbors.neighbors2": Neighbors.neighbors2,
    "neighbors.neighbors3": Neighbors.neighbors3,
    "neighbors.neighbors4": Neighbors.neighbors4,
    "neighbors.neighbors5": Neighbors.neighbors5,
    "nextToSmallestBiggest.nextToSmallest": NextToSmallestBiggest.nextToSmallest,
    "nextToSmallestBiggest.nextToBiggest": NextToSmallestBiggest.nextToBiggest,
    "offset": Offset,
    "outside": Outside,
    "outsideSum": OutsideSum,
    "palindrome": Palindrome,
    "pointToSmallestBiggest.pointToSmallest": PointToSmallestBiggest.pointToSmallest,
    "pointToSmallestBiggest.pointToBiggest": PointToSmallestBiggest.pointToBiggest,
    "rossini": Rossini,
    "sandwich": Sandwich,
    "skyscraper": Skyscraper,
    "skyscraperArrow": SkyscraperArrow,
    "skyscraperFirstHidden": SkyscraperFirstHidden,
    "skyscraperVisible": SkyscraperVisible,
    "sumArrow": SumArrow,
    "thermometer": Thermometer,
    "thermometerUnoriented": ThermometerUnoriented,
    "upAndDown": UpAndDown,
    "xLoopLengths": XLoopLengths,
    "xPositionValue": XPositionValue,
    "xSkyscraperVisible": XSkyscraperVisible,
    "xSum": XSum,
    "anti": Anti,
    "antiAnti": AntiAnti,
    "antikropki": Antikropki,
    "consecutive": Consecutive,
    "difference": Difference,
    "disparity": Disparity,
    "doubleKropki": DoubleKropki,
    "fadedKropki": FadedKropki,
    "greaterThanConsecutive": GreaterThanConsecutive,
    "greaterThanOrEqual": GreaterThanOrEqual,
    "kropki": Kropki,
    "kropkiSquared": KropkiSquared,
    "makodoku": Makodoku,
    "nonconsecutive": Nonconsecutive,
    "plusMinusLine.plusLine": PlusMinusLine.plusLine,
    "plusMinusLine.minusLine": PlusMinusLine.minusLine,
    "product": Product,
    "quotient": Quotient,
    "romanIntersection": RomanIntersection,
    "romanSum.XV": RomanSum.XV,
    "romanSum.XVIXV": RomanSum.XVIXV,
    "squarePrime.square": SquarePrime.square,
    "squarePrime.prime": SquarePrime.prime,
    "squarePrime.squarePrime": SquarePrime.squarePrime,
    "sum": Sum,
    "sumOrDifference": SumOrDifference,
    "sumThenDifference": SumThenDifference,
    "twoThreeKropki": TwoThreeKropki,
    "clockface": Clockface,
    "fullOrHalf": FullOrHalf,
    "groupSum": GroupSum,
    "productInASquare": ProductInASquare,
    "quadSum": QuadSum,
    "quadro": Quadro,
    "quadruple": Quadruple,
    "clone": Clone,
    "countNeighbors": CountNeighbors,
    "killer": Killer,
    "mines": Mines,
    "normal": Normal,
    "renban": Renban,
    "starProduct": StarProduct,
} satisfies Record<string, Constraint>;

// what the registry needs of a constraint
export type Constraint = {
    solve: ClueSolve;
    solveDigitsRepeat?: ClueSolve;
    hint: HintFormat; // how its hint is written
    // can't its clue's cells hold the same number twice, by its rule? maxBinary: the numbers its cells can hold;
    // hintValues: the hint's possible values (null if the clue has no hint or it isn't known yet)
    forbidsRepeats?(cellCount: number, maxBinary: number, hintValues: (number | string)[] | null): boolean;
};

type ConstraintName = keyof typeof ConstraintNames;
type RepeatingName = {[K in ConstraintName]: (typeof ConstraintNames)[K] extends {solveDigitsRepeat: ClueSolve} ? K : never}[ConstraintName];
export type SolveName = ConstraintName | `${RepeatingName}.digitsRepeat`;

// the solve functions of the clues
export const SolveNames = solveNames();

function solveNames(): Record<SolveName, ClueSolve> {
    const names: Record<string, ClueSolve> = {};
    for (const name in ConstraintNames) {
        const constraint: Constraint = ConstraintNames[<ConstraintName>name];
        names[name] = constraint.solve;
        if (constraint.solveDigitsRepeat !== undefined) {
            names[name + ".digitsRepeat"] = constraint.solveDigitsRepeat;
        }
    }
    return <Record<SolveName, ClueSolve>>names;
}

// the displays of the clues and the custom displays
export const DisplayNames = {
    "estimate": Estimate.display,
    "estimateVariation": EstimateVariation.display,
    "parity.even": Parity.even.display,
    "parity.odd": Parity.odd.display,
    "parity.evenOrOdd": Parity.evenOrOdd.display,
    "parity.evenAndOdd": Parity.evenAndOdd.display,
    "countDifferentOnes": CountDifferentOnes.display,
    "countTheParityOnes": CountTheParityOnes.display,
    "detection": Detection.display,
    "firstSeen": FirstSeen.display,
    "japaneseArrow.bigArrow": JapaneseArrow.displayBigArrow,
    "japaneseArrow.smallArrow": JapaneseArrow.displaySmallArrow,
    "meanArrow": MeanArrow.display,
    "nextToSmallestBiggest": NextToSmallestBiggest.display,
    "offset": Offset.display,
    "outside": Outside.display,
    "outsideSum": OutsideSum.display,
    "palindrome": Palindrome.display,
    "palindrome.numbered": Palindrome.displayNumbered,
    "pointToSmallestBiggest": PointToSmallestBiggest.display,
    "rossini": Rossini.display,
    "sandwich": Sandwich.display,
    "skyscraper": Skyscraper.display,
    "skyscraper.forRecursion": Skyscraper.displayForRecursion,
    "skyscraperArrow": SkyscraperArrow.display,
    "skyscraperFirstHidden": SkyscraperFirstHidden.display,
    "skyscraperVisible": SkyscraperVisible.display,
    "sumArrow": SumArrow.display,
    "thermometer": Thermometer.display,
    "thermometerUnoriented": ThermometerUnoriented.display,
    "upAndDown": UpAndDown.display,
    "xLoopLengths": XLoopLengths.display,
    "xPositionValue": XPositionValue.display,
    "xSkyscraperVisible": XSkyscraperVisible.display,
    "antikropki": Antikropki.display,
    "antikropki.inOneCellGap": Antikropki.displayInOneCellGap,
    "consecutive": Consecutive.display,
    "consecutive.inOneCellGap": Consecutive.displayInOneCellGap,
    "difference": Difference.display,
    "difference.inOneCellGap": Difference.displayInOneCellGap,
    "doubleKropki": DoubleKropki.display,
    "doubleKropki.inOneCellGap": DoubleKropki.displayInOneCellGap,
    "fadedKropki": FadedKropki.display,
    "fadedKropki.inOneCellGap": FadedKropki.displayInOneCellGap,
    "greaterThanConsecutive": GreaterThanConsecutive.display,
    "greaterThanConsecutive.inOneCellGap": GreaterThanConsecutive.displayInOneCellGap,
    "greaterThanOrEqual": GreaterThanOrEqual.display,
    "greaterThanOrEqual.inOneCellGap": GreaterThanOrEqual.displayInOneCellGap,
    "kropki": Kropki.display,
    "kropki.inOneCellGap": Kropki.displayInOneCellGap,
    "kropkiSquared": KropkiSquared.display,
    "kropkiSquared.inOneCellGap": KropkiSquared.displayInOneCellGap,
    "makodoku": Makodoku.display,
    "makodoku.inOneCellGap": Makodoku.displayInOneCellGap,
    "plusMinusLine.minus": PlusMinusLine.displayMinus,
    "plusMinusLine.plus": PlusMinusLine.displayPlus,
    "product": Product.display,
    "product.inOneCellGap": Product.displayInOneCellGap,
    "quotient": Quotient.display,
    "quotient.inOneCellGap": Quotient.displayInOneCellGap,
    "romanIntersection": RomanIntersection.display,
    "romanIntersection.inOneCellGap": RomanIntersection.displayInOneCellGap,
    "romanSum.XV": RomanSum.XV.display,
    "romanSum.XV.inOneCellGap": RomanSum.XV.displayInOneCellGap,
    "romanSum.XVIXV": RomanSum.XVIXV.display,
    "romanSum.XVIXV.inOneCellGap": RomanSum.XVIXV.displayInOneCellGap,
    "squarePrime": SquarePrime.display,
    "squarePrime.inOneCellGap": SquarePrime.displayInOneCellGap,
    "sum": Sum.display,
    "sum.inOneCellGap": Sum.displayInOneCellGap,
    "sumOrDifference": SumOrDifference.display,
    "sumOrDifference.inOneCellGap": SumOrDifference.displayInOneCellGap,
    "sumThenDifference": SumThenDifference.display,
    "sumThenDifference.inOneCellGap": SumThenDifference.displayInOneCellGap,
    "twoThreeKropki": TwoThreeKropki.display,
    "twoThreeKropki.inOneCellGap": TwoThreeKropki.displayInOneCellGap,
    "clockface": Clockface.display,
    "fullOrHalf": FullOrHalf.display,
    "groupSum": GroupSum.display,
    "productInASquare": ProductInASquare.display,
    "quadSum": QuadSum.display,
    "quadruple": Quadruple.display,
    "clone": Clone.display,
    "countNeighbors.circle": CountNeighbors.displayCircle,
    "countNeighbors.cross": CountNeighbors.displayCross,
    "killer": Killer.display,
    "mines": Mines.display,
    "normal": Normal.display,
    "normal.dashedBorder": Normal.displayDashedBorder,
    "normal.greyBackground": Normal.displayGreyBackground,
    "renban": Renban.display,
    "renban.greyBackground": Renban.displayGreyBackground,
    "starProduct.hint": StarProduct.displayHint,
    "starProduct.stars": StarProduct.displayStars,
    "none": Display.none,
    "custom.fourConnected.stretched.octagonSquareOutline": Display.custom.fourConnected.stretched.displayOctagonSquareOutline,
    "custom.fourConnected.stretched.squareOutline": Display.custom.fourConnected.stretched.displaySquareOutline,
    "custom.nonstandard.inAndOut.hintsWithArrow": Display.custom.nonstandard.inAndOut.displayHintsWithArrow,
    "custom.nonstandard.parquet.topLeftDiagonal": Display.custom.nonstandard.parquet.displayTopLeftDiagonal,
    "custom.nonstandard.parquet.bottomLeftDiagonal": Display.custom.nonstandard.parquet.displayBottomLeftDiagonal,
    "custom.nonstandard.parquet.rightBorderNormal": Display.custom.nonstandard.parquet.displayRightBorderNormal,
    "custom.nonstandard.parquet.lightningStrike": Display.custom.nonstandard.parquet.displayLightningStrike,
    "custom.nonstandard.halvedSquares.diagonals": Display.custom.nonstandard.halvedSquares.displayDiagonals,
    "custom.nonstandard.splitSquares.horizontalLine": Display.custom.nonstandard.splitSquares.displayHorizontalLine,
    "custom.nonstandard.splitSquares.verticalLine": Display.custom.nonstandard.splitSquares.displayVerticalLine,
    "custom.nonstandard.lowerUpperEstimate.limitHints": Display.custom.nonstandard.lowerUpperEstimate.displayLimitHints,
    "custom.figural.beer.rightBorder": Display.custom.figural.beer.displayRightBorder,
    "custom.outskirtRegion": Display.custom.displayOutskirtRegion,
    "custom.mashup.sudokuSize": Display.custom.mashup.displaySudokuSize,
    "custom.mashup.clump.topRightStars": Display.custom.mashup.clump.displayTopRightStars,
    "custom.testing.shape": Display.custom.testing.displayShape,
    "custom.testing.line": Display.custom.testing.displayLine,
    "border.normalBorders": Display.border.displayNormalBorders,
    "border.area": Display.border.displayArea,
    "border.areaDotted": Display.border.displayAreaDotted,
    "border.spiral": Display.border.displaySpiral,
    "clue.hintValuesForDirectionalRegion": Display.clue.displayHintValuesForDirectionalRegion,
    "clue.arrow": Display.clue.displayArrow,
    "region.extraRegion": Display.region.extraRegion.display,
    "line.smallArrowInFirstCell": Display.line.displaySmallArrowInFirstCell,
    "line.increaseMargin": Display.line.displayIncreaseMargin,
    "line.littleKiller": Display.line.littleKiller.display,
    "line.straightDashed": Display.line.straightDashed.display,
    "line.diagonal": Display.line.diagonal.display,
    "line.sequence": Display.line.sequence.display,
    "orthogonal.lineNormal": Display.orthogonal.displayLineNormal,
    "orthogonal.number": Display.orthogonal.displayNumber,
    "orthogonal.numberInOneCellGap": Display.orthogonal.displayNumberInOneCellGap,
    "pair.withHintPos": Display.pair.displayWithHintPos,
    "pyramid.pair": pyramidPairDisplay,
} satisfies Record<string, ClueDisplay>;

// the displays of the numbers in the cells (custom binary displays)
export const NumberDisplayNames = {
    "default": Display.binary.default.display,
    "default.mapped": Display.binary.default.displayMapped,
    "testing.idText": Display.binary.testing.displayIdText,
    "parquet.byDir": Display.binary.parquet.displayByDir,
    "halvedSquares.byDirAndAbovePos": Display.binary.halvedSquares.displayByDirAndAbovePos,
    "splitSquares.byDirAndAbovePos": Display.binary.splitSquares.displayByDirAndAbovePos,
    "mokunarabe": Display.binary.mokunarabe.display,
} satisfies Record<string, BinaryDisplay>;
