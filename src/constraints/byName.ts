import { Display } from "../rendering/display.js";
import { Solve } from "../rules/solve.js";
import { Estimate } from "./cell/estimate.js";
import { EstimateVariation } from "./cell/estimateVariation.js";
import { Parity } from "./cell/parity.js";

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
    pair: Solve.pair,
    quad: Solve.quad,
    line: Solve.line,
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
    orthogonal: Display.orthogonal,
    quad: Display.quad,
    line: Display.line,
    region: Display.region,
};
