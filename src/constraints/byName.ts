import { Display } from "../rendering/display.js";
import { Solve } from "../rules/solve.js";
import { Estimate } from "./cell/estimate.js";
import { EstimateVariation } from "./cell/estimateVariation.js";
import { Parity } from "./cell/parity.js";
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
    },
    region: Solve.region,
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
    line: Display.line,
    region: Display.region,
};
