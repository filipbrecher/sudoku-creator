import { Display } from "../rendering/display.js";
import { Solve } from "../rules/solve.js";
import { Estimate } from "./cell/estimate.js";
import { EstimateVariation } from "./cell/estimateVariation.js";
import { Parity } from "./cell/parity.js";
import { ArithmeticSequence } from "./line/arithmeticSequence.js";
import { ChildSudoku } from "./line/childSudoku.js";
import { CountDifferentOnes } from "./line/countDifferentOnes.js";
import { CountTheParityOnes } from "./line/countTheParityOnes.js";
import { Detection } from "./line/detection.js";
import { EvenOddSum } from "./line/evenOddSum.js";
import { EvenPlusOddSum } from "./line/evenPlusOddSum.js";
import { FirstPairOfSameParitySum } from "./line/firstPairOfSameParitySum.js";
import { FirstSeen } from "./line/firstSeen.js";
import { GeometricSequence } from "./line/geometricSequence.js";
import { JapaneseArrow } from "./line/japaneseArrow.js";
import { MeanArrow } from "./line/meanArrow.js";
import { Mokunarabe } from "./line/mokunarabe.js";
import { Neighbors } from "./line/neighbors.js";
import { NextToSmallestBiggest } from "./line/nextToSmallestBiggest.js";
import { Offset } from "./line/offset.js";
import { Outside } from "./line/outside.js";
import { OutsideSum } from "./line/outsideSum.js";
import { Palindrome } from "./line/palindrome.js";
import { PointToSmallestBiggest } from "./line/pointToSmallestBiggest.js";
import { Rossini } from "./line/rossini.js";
import { Sandwich } from "./line/sandwich.js";
import { Skyscraper } from "./line/skyscraper.js";
import { SkyscraperArrow } from "./line/skyscraperArrow.js";
import { SkyscraperFirstHidden } from "./line/skyscraperFirstHidden.js";
import { SkyscraperVisible } from "./line/skyscraperVisible.js";
import { SumArrow } from "./line/sumArrow.js";
import { Thermometer } from "./line/thermometer.js";
import { ThermometerUnoriented } from "./line/thermometerUnoriented.js";
import { UpAndDown } from "./line/upAndDown.js";
import { XLoopLengths } from "./line/xLoopLengths.js";
import { XPositionValue } from "./line/xPositionValue.js";
import { XSkyscraperVisible } from "./line/xSkyscraperVisible.js";
import { XSum } from "./line/xSum.js";
import { Anti } from "./pair/anti.js";
import { AntiAnti } from "./pair/antiAnti.js";
import { Antikropki } from "./pair/antikropki.js";
import { Consecutive } from "./pair/consecutive.js";
import { Difference } from "./pair/difference.js";
import { Disparity } from "./pair/disparity.js";
import { DoubleKropki } from "./pair/doubleKropki.js";
import { FadedKropki } from "./pair/fadedKropki.js";
import { GreaterThanConsecutive } from "./pair/greaterThanConsecutive.js";
import { GreaterThanOrEqual } from "./pair/greaterThanOrEqual.js";
import { Kropki } from "./pair/kropki.js";
import { KropkiSquared } from "./pair/kropkiSquared.js";
import { Makodoku } from "./pair/makodoku.js";
import { Nonconsecutive } from "./pair/nonconsecutive.js";
import { PlusMinusLine } from "./pair/plusMinusLine.js";
import { Product } from "./pair/product.js";
import { Quotient } from "./pair/quotient.js";
import { RomanIntersection } from "./pair/romanIntersection.js";
import { RomanSum } from "./pair/romanSum.js";
import { SquarePrime } from "./pair/squarePrime.js";
import { Sum } from "./pair/sum.js";
import { SumOrDifference } from "./pair/sumOrDifference.js";
import { SumThenDifference } from "./pair/sumThenDifference.js";
import { TwoThreeKropki } from "./pair/twoThreeKropki.js";
import { Clockface } from "./quad/clockface.js";
import { FullOrHalf } from "./quad/fullOrHalf.js";
import { GroupSum } from "./quad/groupSum.js";
import { ProductInASquare } from "./quad/productInASquare.js";
import { QuadSum } from "./quad/quadSum.js";
import { Quadro } from "./quad/quadro.js";
import { Quadruple } from "./quad/quadruple.js";
import { Clone } from "./region/clone.js";
import { CountNeighbors } from "./region/countNeighbors.js";
import { Killer } from "./region/killer.js";
import { Mines } from "./region/mines.js";
import { Normal } from "./region/normal.js";
import { Renban } from "./region/renban.js";
import { StarProduct } from "./region/starProduct.js";

// Temporary: finds a constraint by its former Solve/Display name, for the code that picks it by a variant's name
// (SudokuUtils.addBasicInsideRule/addBasicOutsideRule and a few puzzles in Creator). Removed when the variants reference
// the constraints directly.
export const SolveByName = {
    single: {
        evenOdd: Parity.evenOdd,
        even: Parity.even,
        odd: Parity.odd,
        lowerEstimate: Estimate.lowerEstimate,
        upperEstimate: Estimate.upperEstimate,
        lowerEstimateVariation: EstimateVariation.lowerEstimateVariation,
        upperEstimateVariation: EstimateVariation.upperEstimateVariation,
    },
    pair: {
        anti: Anti,
        disparity: Disparity,
        nonconsecutive: Nonconsecutive,
        consecutive: Consecutive,
        greaterThanConsecutive: GreaterThanConsecutive,
        greaterThanOrEqual: GreaterThanOrEqual,
        kropki: Kropki,
        antikropki: Antikropki,
        fadedKropki: FadedKropki,
        twoThreeKropki: TwoThreeKropki,
        doubleKropki: DoubleKropki,
        kropkiSquared: KropkiSquared,
        romanIntersection: RomanIntersection,
        XV: RomanSum.XV,
        XVIXV: RomanSum.XVIXV,
        sum: Sum,
        difference: Difference,
        sumOrDifference: SumOrDifference,
        sumThenDifference: SumThenDifference,
        plusLine: PlusMinusLine.plusLine,
        minusLine: PlusMinusLine.minusLine,
        product: Product,
        quotient: Quotient,
        square: SquarePrime.square,
        prime: SquarePrime.prime,
        squarePrime: SquarePrime.squarePrime,
        makodoku: Makodoku,
    },
    quad: {
        ...Solve.quad,
        quadruple: Quadruple,
        quadro: Quadro,
        fullOrHalf: FullOrHalf,
        groupSum: GroupSum,
        quadSum: QuadSum,
        clockface: Clockface,
        productInASquare: ProductInASquare,
    },
    line: {
        ...Solve.line,
        antianti: AntiAnti,
        skyscraper: Skyscraper,
        skyscraperArrow: SkyscraperArrow,
        skyscraperVisible: SkyscraperVisible,
        skyscraperFirstHidden: SkyscraperFirstHidden,
        xSkyscraperVisible: XSkyscraperVisible,
        outsideSum: OutsideSum,
        xSum: XSum,
        evenOddSum: EvenOddSum,
        evenPlusOddSum: EvenPlusOddSum,
        firstPairOfSameParitySum: FirstPairOfSameParitySum,
        sandwich: Sandwich,
        rossini: Rossini,
        xPositionValue: XPositionValue,
        xLoopLengths: XLoopLengths,
        nextToSmallest: NextToSmallestBiggest.nextToSmallest,
        nextToBiggest: NextToSmallestBiggest.nextToBiggest,
        outside: Outside,
        firstSeenEven: FirstSeen.firstSeenEven,
        secondSeenEven: FirstSeen.secondSeenEven,
        firstSeenOdd: FirstSeen.firstSeenOdd,
        secondSeenOdd: FirstSeen.secondSeenOdd,
        firstSeenEvenOrFirstOdd: FirstSeen.firstSeenEvenOrFirstOdd,
        secondSeenEvenOrSecondOdd: FirstSeen.secondSeenEvenOrSecondOdd,
        firstSeenEvenFirstOdd: FirstSeen.firstSeenEvenFirstOdd,
        firstSeenEvenSecondOdd: FirstSeen.firstSeenEvenSecondOdd,
        secondSeenEvenFirstOdd: FirstSeen.secondSeenEvenFirstOdd,
        secondSeenEvenSecondOdd: FirstSeen.secondSeenEvenSecondOdd,
        secondSeenSameParity: FirstSeen.secondSeenSameParity,
        firstSeenOtherParity: FirstSeen.firstSeenOtherParity,
        secondSeenOtherParity: FirstSeen.secondSeenOtherParity,
        childSudoku: ChildSudoku,
        neighbors: Neighbors.neighbors,
        neighbors2: Neighbors.neighbors2,
        neighbors3: Neighbors.neighbors3,
        neighbors4: Neighbors.neighbors4,
        neighbors5: Neighbors.neighbors5,
        palindrome: Palindrome,
        arithmeticSequence: ArithmeticSequence,
        geometricSequence: GeometricSequence,
        thermometer: Thermometer,
        thermometerUnoriented: ThermometerUnoriented,
        upAndDown: UpAndDown,
        sumArrow: SumArrow,
        meanArrow: MeanArrow,
        countTheEvenOnes: CountTheParityOnes.countTheEvenOnes,
        countTheOddOnes: CountTheParityOnes.countTheOddOnes,
        countDifferentOnes: CountDifferentOnes,
        sanmoku: Mokunarabe.sanmoku,
        yonmoku: Mokunarabe.yonmoku,
        gomoku: Mokunarabe.gomoku,
        japaneseArrow: JapaneseArrow,
        detection: Detection,
        pointToSmallest: PointToSmallestBiggest.pointToSmallest,
        pointToBiggest: PointToSmallestBiggest.pointToBiggest,
        offset: Offset,
    },
    region: {
        ...Solve.region,
        normal: Normal,
        clone: Clone,
        killer: Killer,
        starProduct: StarProduct,
        renban: Renban,
        countNeighbors: CountNeighbors,
        mines: Mines,
    },
};

export const DisplayByName = {
    single: {
        even: Parity.even,
        odd: Parity.odd,
        evenOrOdd: Parity.evenOrOdd,
        evenAndOdd: Parity.evenAndOdd,
        lowerUpperEstimate: Estimate,
        lowerUpperEstimateVariation: EstimateVariation,
    },
    orthogonal: {
        consecutive: Consecutive,
        greaterThanConsecutive: GreaterThanConsecutive,
        greaterThanOrEqual: GreaterThanOrEqual,
        kropki: Kropki,
        antikropki: Antikropki,
        fadedKropki: FadedKropki,
        twoThreeKropki: TwoThreeKropki,
        doubleKropki: DoubleKropki,
        kropkiSquared: KropkiSquared,
        romanIntersection: RomanIntersection,
        XV: RomanSum.XV,
        XVIXV: RomanSum.XVIXV,
        sum: Sum,
        difference: Difference,
        sumOrDifference: SumOrDifference,
        sumThenDifference: SumThenDifference,
        plusMinusLine: PlusMinusLine,
        product: Product,
        quotient: Quotient,
        squarePrime: SquarePrime,
        makodoku: Makodoku,
    },
    quad: {
        ...Display.quad,
        quadruple: Quadruple,
        fullOrHalf: FullOrHalf,
        groupSum: GroupSum,
        quadSum: QuadSum,
        clockface: Clockface,
        productInASquare: ProductInASquare,
    },
    line: {
        ...Display.line,
        skyscraper: Skyscraper,
        skyscraperArrow: SkyscraperArrow,
        skyscraperVisible: SkyscraperVisible,
        skyscraperFirstHidden: SkyscraperFirstHidden,
        xSkyscraperVisible: XSkyscraperVisible,
        outsideSum: OutsideSum,
        sandwich: Sandwich,
        rossini: Rossini,
        xPositionValue: XPositionValue,
        xLoopLengths: XLoopLengths,
        nextToSmallestBiggest: NextToSmallestBiggest,
        outside: Outside,
        firstSeenVariant: FirstSeen,
        palindrome: Palindrome,
        thermometer: Thermometer,
        thermometerUnoriented: ThermometerUnoriented,
        upAndDown: UpAndDown,
        sumArrow: SumArrow,
        meanArrow: MeanArrow,
        countTheParityOnes: CountTheParityOnes,
        countDifferentOnes: CountDifferentOnes,
        japaneseArrow: JapaneseArrow,
        detection: Detection,
        pointToSmallestBiggest: PointToSmallestBiggest,
        offset: Offset,
    },
    region: {
        ...Display.region,
        normal: Normal,
        clone: Clone,
        killer: Killer,
        starProduct: StarProduct,
        renban: Renban,
        countNeighbors: CountNeighbors,
        mines: Mines,
    },
};
