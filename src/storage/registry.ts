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
import { Quadro } from "../constraints/quad/quadro.js";
import { Quadruple } from "../constraints/quad/quadruple.js";
import { QuadSum } from "../constraints/quad/quadSum.js";
import { Clone } from "../constraints/region/clone.js";
import { CountNeighbors } from "../constraints/region/countNeighbors.js";
import { Killer } from "../constraints/region/killer.js";
import { Mines } from "../constraints/region/mines.js";
import { Normal } from "../constraints/region/normal.js";
import { Renban } from "../constraints/region/renban.js";
import { StarProduct } from "../constraints/region/starProduct.js";
import { Display } from "../rendering/display.js";
import { Sudoku } from "../model/sudoku.js";
import { BinaryDisplay, ClueDisplay, ClueSolve } from "../model/types.js";
import { Puzzles } from "../puzzles/index.js";
import { pyramidPairDisplay } from "../variants/region/pyramid.js";

// The stable names of the functions that a puzzle file refers to. The names are only written here: a function can
// be renamed or moved in the code without changing its name, so saved puzzles still load. Add a name for a new
// function; never change or reuse a name that may be in a saved puzzle.

// the solve functions of the clues
export const SolveNames = {
    "estimate.lowerEstimate": Estimate.lowerEstimate.solve,
    "estimate.upperEstimate": Estimate.upperEstimate.solve,
    "estimateVariation.lowerEstimateVariation": EstimateVariation.lowerEstimateVariation.solve,
    "estimateVariation.upperEstimateVariation": EstimateVariation.upperEstimateVariation.solve,
    "parity.evenOdd": Parity.evenOdd.solve,
    "parity.even": Parity.even.solve,
    "parity.odd": Parity.odd.solve,
    "arithmeticSequence": ArithmeticSequence.solve,
    "arithmeticSequence.digitsRepeat": ArithmeticSequence.solveDigitsRepeat,
    "childSudoku": ChildSudoku.solve,
    "childSudoku.digitsRepeat": ChildSudoku.solveDigitsRepeat,
    "countDifferentOnes": CountDifferentOnes.solve,
    "countDifferentOnes.digitsRepeat": CountDifferentOnes.solveDigitsRepeat,
    "countTheParityOnes.countTheEvenOnes": CountTheParityOnes.countTheEvenOnes.solve,
    "countTheParityOnes.countTheOddOnes": CountTheParityOnes.countTheOddOnes.solve,
    "detection": Detection.solve,
    "detection.digitsRepeat": Detection.solveDigitsRepeat,
    "evenOddSum": EvenOddSum.solve,
    "evenOddSum.digitsRepeat": EvenOddSum.solveDigitsRepeat,
    "evenPlusOddSum": EvenPlusOddSum.solve,
    "evenPlusOddSum.digitsRepeat": EvenPlusOddSum.solveDigitsRepeat,
    "firstPairOfSameParitySum": FirstPairOfSameParitySum.solve,
    "firstPairOfSameParitySum.digitsRepeat": FirstPairOfSameParitySum.solveDigitsRepeat,
    "firstSeen.firstSeenEven": FirstSeen.firstSeenEven.solve,
    "firstSeen.firstSeenEven.digitsRepeat": FirstSeen.firstSeenEven.solveDigitsRepeat,
    "firstSeen.secondSeenEven": FirstSeen.secondSeenEven.solve,
    "firstSeen.secondSeenEven.digitsRepeat": FirstSeen.secondSeenEven.solveDigitsRepeat,
    "firstSeen.firstSeenOdd": FirstSeen.firstSeenOdd.solve,
    "firstSeen.firstSeenOdd.digitsRepeat": FirstSeen.firstSeenOdd.solveDigitsRepeat,
    "firstSeen.secondSeenOdd": FirstSeen.secondSeenOdd.solve,
    "firstSeen.secondSeenOdd.digitsRepeat": FirstSeen.secondSeenOdd.solveDigitsRepeat,
    "firstSeen.firstSeenEvenOrFirstOdd": FirstSeen.firstSeenEvenOrFirstOdd.solve,
    "firstSeen.firstSeenEvenOrFirstOdd.digitsRepeat": FirstSeen.firstSeenEvenOrFirstOdd.solveDigitsRepeat,
    "firstSeen.secondSeenEvenOrSecondOdd": FirstSeen.secondSeenEvenOrSecondOdd.solve,
    "firstSeen.secondSeenEvenOrSecondOdd.digitsRepeat": FirstSeen.secondSeenEvenOrSecondOdd.solveDigitsRepeat,
    "firstSeen.firstSeenEvenFirstOdd": FirstSeen.firstSeenEvenFirstOdd.solve,
    "firstSeen.firstSeenEvenFirstOdd.digitsRepeat": FirstSeen.firstSeenEvenFirstOdd.solveDigitsRepeat,
    "firstSeen.firstSeenEvenSecondOdd": FirstSeen.firstSeenEvenSecondOdd.solve,
    "firstSeen.firstSeenEvenSecondOdd.digitsRepeat": FirstSeen.firstSeenEvenSecondOdd.solveDigitsRepeat,
    "firstSeen.secondSeenEvenFirstOdd": FirstSeen.secondSeenEvenFirstOdd.solve,
    "firstSeen.secondSeenEvenFirstOdd.digitsRepeat": FirstSeen.secondSeenEvenFirstOdd.solveDigitsRepeat,
    "firstSeen.secondSeenEvenSecondOdd": FirstSeen.secondSeenEvenSecondOdd.solve,
    "firstSeen.secondSeenEvenSecondOdd.digitsRepeat": FirstSeen.secondSeenEvenSecondOdd.solveDigitsRepeat,
    "firstSeen.secondSeenSameParity": FirstSeen.secondSeenSameParity.solve,
    "firstSeen.secondSeenSameParity.digitsRepeat": FirstSeen.secondSeenSameParity.solveDigitsRepeat,
    "firstSeen.firstSeenOtherParity": FirstSeen.firstSeenOtherParity.solve,
    "firstSeen.firstSeenOtherParity.digitsRepeat": FirstSeen.firstSeenOtherParity.solveDigitsRepeat,
    "firstSeen.secondSeenOtherParity": FirstSeen.secondSeenOtherParity.solve,
    "firstSeen.secondSeenOtherParity.digitsRepeat": FirstSeen.secondSeenOtherParity.solveDigitsRepeat,
    "geometricSequence": GeometricSequence.solve,
    "geometricSequence.digitsRepeat": GeometricSequence.solveDigitsRepeat,
    "japaneseArrow": JapaneseArrow.solve,
    "japaneseArrow.digitsRepeat": JapaneseArrow.solveDigitsRepeat,
    "meanArrow": MeanArrow.solve,
    "meanArrow.digitsRepeat": MeanArrow.solveDigitsRepeat,
    "mokunarabe.sanmoku": Mokunarabe.sanmoku.solve,
    "mokunarabe.yonmoku": Mokunarabe.yonmoku.solve,
    "mokunarabe.gomoku": Mokunarabe.gomoku.solve,
    "neighbors.neighbors": Neighbors.neighbors.solve,
    "neighbors.neighbors.digitsRepeat": Neighbors.neighbors.solveDigitsRepeat,
    "neighbors.neighbors2": Neighbors.neighbors2.solve,
    "neighbors.neighbors2.digitsRepeat": Neighbors.neighbors2.solveDigitsRepeat,
    "neighbors.neighbors3": Neighbors.neighbors3.solve,
    "neighbors.neighbors3.digitsRepeat": Neighbors.neighbors3.solveDigitsRepeat,
    "neighbors.neighbors4": Neighbors.neighbors4.solve,
    "neighbors.neighbors4.digitsRepeat": Neighbors.neighbors4.solveDigitsRepeat,
    "neighbors.neighbors5": Neighbors.neighbors5.solve,
    "neighbors.neighbors5.digitsRepeat": Neighbors.neighbors5.solveDigitsRepeat,
    "nextToSmallestBiggest.nextToSmallest": NextToSmallestBiggest.nextToSmallest.solve,
    "nextToSmallestBiggest.nextToSmallest.digitsRepeat": NextToSmallestBiggest.nextToSmallest.solveDigitsRepeat,
    "nextToSmallestBiggest.nextToBiggest": NextToSmallestBiggest.nextToBiggest.solve,
    "nextToSmallestBiggest.nextToBiggest.digitsRepeat": NextToSmallestBiggest.nextToBiggest.solveDigitsRepeat,
    "offset": Offset.solve,
    "outside": Outside.solve,
    "outside.digitsRepeat": Outside.solveDigitsRepeat,
    "outsideSum": OutsideSum.solve,
    "outsideSum.digitsRepeat": OutsideSum.solveDigitsRepeat,
    "palindrome": Palindrome.solve,
    "pointToSmallestBiggest.pointToSmallest": PointToSmallestBiggest.pointToSmallest.solve,
    "pointToSmallestBiggest.pointToSmallest.digitsRepeat": PointToSmallestBiggest.pointToSmallest.solveDigitsRepeat,
    "pointToSmallestBiggest.pointToBiggest": PointToSmallestBiggest.pointToBiggest.solve,
    "pointToSmallestBiggest.pointToBiggest.digitsRepeat": PointToSmallestBiggest.pointToBiggest.solveDigitsRepeat,
    "rossini": Rossini.solve,
    "rossini.digitsRepeat": Rossini.solveDigitsRepeat,
    "sandwich": Sandwich.solve,
    "sandwich.digitsRepeat": Sandwich.solveDigitsRepeat,
    "skyscraper": Skyscraper.solve,
    "skyscraper.digitsRepeat": Skyscraper.solveDigitsRepeat,
    "skyscraperArrow": SkyscraperArrow.solve,
    "skyscraperArrow.digitsRepeat": SkyscraperArrow.solveDigitsRepeat,
    "skyscraperFirstHidden": SkyscraperFirstHidden.solve,
    "skyscraperFirstHidden.digitsRepeat": SkyscraperFirstHidden.solveDigitsRepeat,
    "skyscraperVisible": SkyscraperVisible.solve,
    "skyscraperVisible.digitsRepeat": SkyscraperVisible.solveDigitsRepeat,
    "sumArrow": SumArrow.solve,
    "sumArrow.digitsRepeat": SumArrow.solveDigitsRepeat,
    "thermometer": Thermometer.solve,
    "thermometerUnoriented": ThermometerUnoriented.solve,
    "upAndDown": UpAndDown.solve,
    "xLoopLengths": XLoopLengths.solve,
    "xPositionValue": XPositionValue.solve,
    "xPositionValue.digitsRepeat": XPositionValue.solveDigitsRepeat,
    "xSkyscraperVisible": XSkyscraperVisible.solve,
    "xSkyscraperVisible.digitsRepeat": XSkyscraperVisible.solveDigitsRepeat,
    "xSum": XSum.solve,
    "xSum.digitsRepeat": XSum.solveDigitsRepeat,
    "anti": Anti.solve,
    "antiAnti": AntiAnti.solve,
    "antikropki": Antikropki.solve,
    "antikropki.digitsRepeat": Antikropki.solveDigitsRepeat,
    "consecutive": Consecutive.solve,
    "consecutive.digitsRepeat": Consecutive.solveDigitsRepeat,
    "difference": Difference.solve,
    "difference.digitsRepeat": Difference.solveDigitsRepeat,
    "disparity": Disparity.solve,
    "doubleKropki": DoubleKropki.solve,
    "doubleKropki.digitsRepeat": DoubleKropki.solveDigitsRepeat,
    "fadedKropki": FadedKropki.solve,
    "fadedKropki.digitsRepeat": FadedKropki.solveDigitsRepeat,
    "greaterThanConsecutive": GreaterThanConsecutive.solve,
    "greaterThanConsecutive.digitsRepeat": GreaterThanConsecutive.solveDigitsRepeat,
    "greaterThanOrEqual": GreaterThanOrEqual.solve,
    "kropki": Kropki.solve,
    "kropki.digitsRepeat": Kropki.solveDigitsRepeat,
    "kropkiSquared": KropkiSquared.solve,
    "kropkiSquared.digitsRepeat": KropkiSquared.solveDigitsRepeat,
    "makodoku": Makodoku.solve,
    "makodoku.digitsRepeat": Makodoku.solveDigitsRepeat,
    "nonconsecutive": Nonconsecutive.solve,
    "nonconsecutive.digitsRepeat": Nonconsecutive.solveDigitsRepeat,
    "plusMinusLine.plusLine": PlusMinusLine.plusLine.solve,
    "plusMinusLine.plusLine.digitsRepeat": PlusMinusLine.plusLine.solveDigitsRepeat,
    "plusMinusLine.minusLine": PlusMinusLine.minusLine.solve,
    "plusMinusLine.minusLine.digitsRepeat": PlusMinusLine.minusLine.solveDigitsRepeat,
    "product": Product.solve,
    "product.digitsRepeat": Product.solveDigitsRepeat,
    "quotient": Quotient.solve,
    "quotient.digitsRepeat": Quotient.solveDigitsRepeat,
    "romanIntersection": RomanIntersection.solve,
    "romanIntersection.digitsRepeat": RomanIntersection.solveDigitsRepeat,
    "romanSum.XV": RomanSum.XV.solve,
    "romanSum.XV.digitsRepeat": RomanSum.XV.solveDigitsRepeat,
    "romanSum.XVIXV": RomanSum.XVIXV.solve,
    "romanSum.XVIXV.digitsRepeat": RomanSum.XVIXV.solveDigitsRepeat,
    "squarePrime.square": SquarePrime.square.solve,
    "squarePrime.square.digitsRepeat": SquarePrime.square.solveDigitsRepeat,
    "squarePrime.prime": SquarePrime.prime.solve,
    "squarePrime.prime.digitsRepeat": SquarePrime.prime.solveDigitsRepeat,
    "squarePrime.squarePrime": SquarePrime.squarePrime.solve,
    "squarePrime.squarePrime.digitsRepeat": SquarePrime.squarePrime.solveDigitsRepeat,
    "sum": Sum.solve,
    "sum.digitsRepeat": Sum.solveDigitsRepeat,
    "sumOrDifference": SumOrDifference.solve,
    "sumOrDifference.digitsRepeat": SumOrDifference.solveDigitsRepeat,
    "sumThenDifference": SumThenDifference.solve,
    "sumThenDifference.digitsRepeat": SumThenDifference.solveDigitsRepeat,
    "twoThreeKropki": TwoThreeKropki.solve,
    "twoThreeKropki.digitsRepeat": TwoThreeKropki.solveDigitsRepeat,
    "clockface": Clockface.solve,
    "clockface.digitsRepeat": Clockface.solveDigitsRepeat,
    "fullOrHalf": FullOrHalf.solve,
    "groupSum": GroupSum.solve,
    "groupSum.digitsRepeat": GroupSum.solveDigitsRepeat,
    "productInASquare": ProductInASquare.solve,
    "productInASquare.digitsRepeat": ProductInASquare.solveDigitsRepeat,
    "quadSum": QuadSum.solve,
    "quadSum.digitsRepeat": QuadSum.solveDigitsRepeat,
    "quadro": Quadro.solve,
    "quadruple": Quadruple.solve,
    "clone": Clone.solve,
    "countNeighbors": CountNeighbors.solve,
    "countNeighbors.digitsRepeat": CountNeighbors.solveDigitsRepeat,
    "killer": Killer.solve,
    "killer.digitsRepeat": Killer.solveDigitsRepeat,
    "mines": Mines.solve,
    "mines.digitsRepeat": Mines.solveDigitsRepeat,
    "normal": Normal.solve,
    "renban": Renban.solve,
    "starProduct": StarProduct.solve,
    "starProduct.digitsRepeat": StarProduct.solveDigitsRepeat,
} satisfies Record<string, ClueSolve>;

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

// the generators that recipes run (see recipe.ts)
export const GeneratorNames = {
    "testing._44region22": Puzzles.testing._44region22,
    "testing._66Irreg": Puzzles.testing._66Irreg,
    "testing.idBackground": Puzzles.testing.idBackground,
    "testing.onlyOutline": Puzzles.testing.onlyOutline,
    "basic": Puzzles.basic,
    "normal._99region33removePrioritiesTest": Puzzles.normal._99region33removePrioritiesTest,
    "normal._99region33BruteforceTest": Puzzles.normal._99region33BruteforceTest,
    "normal.withSetGivens": Puzzles.normal.withSetGivens,
    "normal.irregularBySolutionCount": Puzzles.normal.irregularBySolutionCount,
    "normal.testing": Puzzles.normal.testing,
    "normal.nonstandardLines": Puzzles.normal.nonstandardLines,
    "samurai.custom": Puzzles.samurai.custom,
    "samurai._99699": Puzzles.samurai._99699,
    "samurai.stretched9999": Puzzles.samurai.stretched9999,
    "samurai.skyscraperMiddleRecursion9999region33": Puzzles.samurai.skyscraperMiddleRecursion9999region33,
    "samurai._66666region23_32": Puzzles.samurai._66666region23_32,
    "samurai._6666Circle": Puzzles.samurai._6666Circle,
    "samurai._66444Circle": Puzzles.samurai._66444Circle,
    "samurai.stretched6666": Puzzles.samurai.stretched6666,
    "samurai.surplusDeficit": Puzzles.samurai.surplusDeficit,
    "mashup.ultimate16_9_6_4": Puzzles.mashup.ultimate16_9_6_4,
    "mashup.clones6_s": Puzzles.mashup.clones6_s,
    "mashup.killer6_s": Puzzles.mashup.killer6_s,
    "mashup.differentBinary6_4": Puzzles.mashup.differentBinary6_4,
    "mashup.sizes99to11": Puzzles.mashup.sizes99to11,
    "mashup.sizes99to11n2": Puzzles.mashup.sizes99to11n2,
    "mashup.clump19x19": Puzzles.mashup.clump19x19,
    "mashup.clump25x19": Puzzles.mashup.clump25x19,
    "mashup.fiveConnectedSimon": Puzzles.mashup.fiveConnectedSimon,
    "mashup.threeSideBySide6x6": Puzzles.mashup.threeSideBySide6x6,
    "fourConnected.random6666": Puzzles.fourConnected.random6666,
    "nonstandard.duodoku": Puzzles.nonstandard.duodoku,
    "nonstandard.multidimensional": Puzzles.nonstandard.multidimensional,
    "nonstandard.shifted": Puzzles.nonstandard.shifted,
    "nonstandard.inAndOut": Puzzles.nonstandard.inAndOut,
    "nonstandard.parquet": Puzzles.nonstandard.parquet,
    "nonstandard.parquetOther66": Puzzles.nonstandard.parquetOther66,
    "nonstandard.halvedSquares": Puzzles.nonstandard.halvedSquares,
    "nonstandard.splitSquares": Puzzles.nonstandard.splitSquares,
    "nonstandard.splitSquaresEverywhere": Puzzles.nonstandard.splitSquaresEverywhere,
    "nonstandard.lowerUpperEstimate": Puzzles.nonstandard.lowerUpperEstimate,
    "nonstandard.disjointGroups": Puzzles.nonstandard.disjointGroups,
    "nonstandard.nonconsecutiveSpiral": Puzzles.nonstandard.nonconsecutiveSpiral,
    "nonstandard.doubleSkyscraper": Puzzles.nonstandard.doubleSkyscraper,
    "nonstandard.suguru": Puzzles.nonstandard.suguru,
    "nonstandard.mokunarabe": Puzzles.nonstandard.mokunarabe,
    "nonstandard.japaneseArrows": Puzzles.nonstandard.japaneseArrows,
    "figural.beer10x10": Puzzles.figural.beer10x10,
    "figural.mario16x12": Puzzles.figural.mario16x12,
    "figural.knight16x16": Puzzles.figural.knight16x16,
    "figural.fish12x12": Puzzles.figural.fish12x12,
    "skyscraper.nonconsecutiveHints66region23": Puzzles.skyscraper.nonconsecutiveHints66region23,
    "skyscraper.recursionTopLeft66region23": Puzzles.skyscraper.recursionTopLeft66region23,
    "skyscraper.recursion99region33": Puzzles.skyscraper.recursion99region33,
    "skyscraper.recursion66region23": Puzzles.skyscraper.recursion66region23,
    "skyscraper.recursion44region22": Puzzles.skyscraper.recursion44region22,
    "skyscraper.renbanRegionsInHintsRecursion66region23": Puzzles.skyscraper.renbanRegionsInHintsRecursion66region23,
    "xSkyscraperVisible.noClues77IrregularRegionDiagonalBruteforce": Puzzles.xSkyscraperVisible.noClues77IrregularRegionDiagonalBruteforce,
    "xSkyscraperVisible.topLeft66region23": Puzzles.xSkyscraperVisible.topLeft66region23,
    "xSkyscraperVisible.noClues66IrregularRegion": Puzzles.xSkyscraperVisible.noClues66IrregularRegion,
    "xSkyscraperVisible.noClues66region23Diagonal": Puzzles.xSkyscraperVisible.noClues66region23Diagonal,
    "xSkyscraperVisible.noClues55": Puzzles.xSkyscraperVisible.noClues55,
    "xSkyscraperVisible.noClues55Diagonal": Puzzles.xSkyscraperVisible.noClues55Diagonal,
    "xSkyscraperVisible.noClues44region22": Puzzles.xSkyscraperVisible.noClues44region22,
    "xSkyscraperVisible.noClues44": Puzzles.xSkyscraperVisible.noClues44,
    "xSkyscraperVisible.quadrupleSkyscraperRecursionQuadruple66region23": Puzzles.xSkyscraperVisible.quadrupleSkyscraperRecursionQuadruple66region23,
    "nonconsecutive.byLines99region33": Puzzles.nonconsecutive.byLines99region33,
    "nonconsecutive.rows99region33": Puzzles.nonconsecutive.rows99region33,
    "nonconsecutive.regions66region23": Puzzles.nonconsecutive.regions66region23,
    "nonconsecutive.diagonally99": Puzzles.nonconsecutive.diagonally99,
    "nonconsecutive.diagonally66": Puzzles.nonconsecutive.diagonally66,
    "nonconsecutive.diagonallyDownRight99region33": Puzzles.nonconsecutive.diagonallyDownRight99region33,
    "nonconsecutive.diagonallyDownRight66region23": Puzzles.nonconsecutive.diagonallyDownRight66region23,
    "nonconsecutive.knight66region23": Puzzles.nonconsecutive.knight66region23,
    "nonconsecutive.camel99": Puzzles.nonconsecutive.camel99,
    "consecutive.line66region23": Puzzles.consecutive.line66region23,
    "consecutive.line99region33": Puzzles.consecutive.line99region33,
    "palindrome.longestTry66region23": Puzzles.palindrome.longestTry66region23,
    "palindrome.longLong66region23": Puzzles.palindrome.longLong66region23,
    "palindrome.long66region23": Puzzles.palindrome.long66region23,
    "palindrome.long99region33": Puzzles.palindrome.long99region33,
    "killer.noClues99IrregularRegion": Puzzles.killer.noClues99IrregularRegion,
    "killer.noClues99region33": Puzzles.killer.noClues99region33,
    "killer.customDonut99region33": Puzzles.killer.customDonut99region33,
    "killer.customHoles99region33": Puzzles.killer.customHoles99region33,
    "renban.custom66region23": Puzzles.renban.custom66region23,
} satisfies Record<string, (...args: any[]) => Sudoku | null>;
