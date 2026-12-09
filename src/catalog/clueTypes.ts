import { HintFormat } from "../constraints/hintFormat.js";
import { Constraint, ConstraintNames, DisplayNames } from "../storage/registry.js";
import { DisplayShape, DisplayShapes } from "./displays.js";
import { PatternName, Patterns, PatternShape } from "./patterns.js";

// The clue types an editor offers: one per constraint (by its name in storage/registry.ts), with the displays that
// fit it (the first is the default; every type also offers "none", which draws nothing) and the shape of cells it
// takes:
//   cell: one cell, pair: two cells, quad: a 2x2 square, line: a chain of cells (in order), outside: a line from the
//   edge of the grid (in order, from the edge), region: any cells
export type ClueShape = "cell" | "pair" | "quad" | "line" | "outside" | "region";

// noRepeats: a clue placed alone gets a "normal" clue on the same cells too, so its numbers can't repeat
type ClueTypeData = {label: string, shape: ClueShape, displays: (keyof typeof DisplayNames)[], noRepeats?: boolean};

const ClueTypeData = {
    "estimate.lowerEstimate": {label: "Lower estimate", shape: "cell", displays: ["estimate"]},
    "estimate.upperEstimate": {label: "Upper estimate", shape: "cell", displays: ["estimate"]},
    "estimateVariation.lowerEstimateVariation": {label: "Lower estimate variation", shape: "cell", displays: ["estimateVariation"]},
    "estimateVariation.upperEstimateVariation": {label: "Upper estimate variation", shape: "cell", displays: ["estimateVariation"]},
    "parity.evenOdd": {label: "Even or odd", shape: "cell", displays: ["parity.evenOrOdd", "parity.evenAndOdd"]},
    "parity.even": {label: "Even", shape: "cell", displays: ["parity.even"]},
    "parity.odd": {label: "Odd", shape: "cell", displays: ["parity.odd"]},
    "arithmeticSequence": {label: "Arithmetic sequence", shape: "line", displays: ["line.sequence"]},
    "childSudoku": {label: "Child sudoku", shape: "outside", displays: ["line.increaseMargin"]},
    "countDifferentOnes": {label: "Count different ones", shape: "line", displays: ["japaneseArrow.bigArrow", "countDifferentOnes"]},
    "countTheParityOnes.countTheEvenOnes": {label: "Count the even ones", shape: "line", displays: ["countTheParityOnes"]},
    "countTheParityOnes.countTheOddOnes": {label: "Count the odd ones", shape: "line", displays: ["countTheParityOnes"]},
    "detection": {label: "Detection", shape: "line", displays: ["detection"]},
    "evenOddSum": {label: "Even odd sum", shape: "outside", displays: ["outsideSum"]},
    "evenPlusOddSum": {label: "Even plus odd sum", shape: "outside", displays: ["outsideSum"]},
    "firstPairOfSameParitySum": {label: "First pair of same parity sum", shape: "outside", displays: ["outsideSum"]},
    "firstSeen.firstSeenEven": {label: "First seen even", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.secondSeenEven": {label: "Second seen even", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.firstSeenOdd": {label: "First seen odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.secondSeenOdd": {label: "Second seen odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.firstSeenEvenOrFirstOdd": {label: "First seen even or first odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.secondSeenEvenOrSecondOdd": {label: "Second seen even or second odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.firstSeenEvenFirstOdd": {label: "First seen even first odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.firstSeenEvenSecondOdd": {label: "First seen even second odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.secondSeenEvenFirstOdd": {label: "Second seen even first odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.secondSeenEvenSecondOdd": {label: "Second seen even second odd", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.secondSeenSameParity": {label: "Second seen same parity", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.firstSeenOtherParity": {label: "First seen other parity", shape: "outside", displays: ["firstSeen"]},
    "firstSeen.secondSeenOtherParity": {label: "Second seen other parity", shape: "outside", displays: ["firstSeen"]},
    "geometricSequence": {label: "Geometric sequence", shape: "line", displays: ["line.sequence"]},
    "japaneseArrow": {label: "Japanese arrow", shape: "line", displays: ["japaneseArrow.smallArrow", "japaneseArrow.bigArrow"]},
    "meanArrow": {label: "Mean arrow", shape: "line", displays: ["meanArrow"]},
    "mokunarabe.sanmoku": {label: "Sanmoku", shape: "line", displays: ["none"]},
    "mokunarabe.yonmoku": {label: "Yonmoku", shape: "line", displays: ["none"]},
    "mokunarabe.gomoku": {label: "Gomoku", shape: "line", displays: ["none"]},
    "neighbors.neighbors": {label: "Neighbors", shape: "outside", displays: ["line.increaseMargin"]},
    "neighbors.neighbors2": {label: "Neighbors (2)", shape: "outside", displays: ["line.increaseMargin"]},
    "neighbors.neighbors3": {label: "Neighbors (3)", shape: "outside", displays: ["line.increaseMargin"]},
    "neighbors.neighbors4": {label: "Neighbors (4)", shape: "outside", displays: ["line.increaseMargin"]},
    "neighbors.neighbors5": {label: "Neighbors (5)", shape: "outside", displays: ["line.increaseMargin"]},
    "nextToSmallestBiggest.nextToSmallest": {label: "Next to smallest", shape: "outside", displays: ["nextToSmallestBiggest"]},
    "nextToSmallestBiggest.nextToBiggest": {label: "Next to biggest", shape: "outside", displays: ["nextToSmallestBiggest"]},
    "offset": {label: "Offset", shape: "region", displays: ["offset"]},
    "outside": {label: "Outside", shape: "outside", displays: ["outside", "line.increaseMargin", "custom.nonstandard.inAndOut.hintsWithArrow"]},
    "outsideSum": {label: "Outside sum", shape: "outside", displays: ["outsideSum"]},
    "palindrome": {label: "Palindrome", shape: "line", displays: ["palindrome", "palindrome.numbered"]},
    "pointToSmallestBiggest.pointToSmallest": {label: "Point to smallest", shape: "line", displays: ["pointToSmallestBiggest"]},
    "pointToSmallestBiggest.pointToBiggest": {label: "Point to biggest", shape: "line", displays: ["pointToSmallestBiggest"]},
    "rossini": {label: "Rossini", shape: "outside", displays: ["rossini"]},
    "sandwich": {label: "Sandwich", shape: "outside", displays: ["sandwich"]},
    "skyscraper": {label: "Skyscraper", shape: "outside", displays: ["skyscraper", "skyscraper.forRecursion"]},
    "skyscraperArrow": {label: "Skyscraper arrow", shape: "line", displays: ["skyscraperArrow"]},
    "skyscraperFirstHidden": {label: "Skyscraper first hidden", shape: "outside", displays: ["skyscraperFirstHidden"]},
    "skyscraperVisible": {label: "Skyscraper visible", shape: "outside", displays: ["skyscraperVisible"]},
    "sumArrow": {label: "Sum arrow", shape: "line", displays: ["sumArrow"]},
    "thermometer": {label: "Thermometer", shape: "line", displays: ["thermometer"]},
    "thermometerUnoriented": {label: "Thermometer unoriented", shape: "line", displays: ["thermometerUnoriented"]},
    "upAndDown": {label: "Up and down", shape: "line", displays: ["upAndDown"]},
    "xLoopLengths": {label: "X loop lengths", shape: "outside", displays: ["xLoopLengths"]},
    "xPositionValue": {label: "X position value", shape: "outside", displays: ["xPositionValue"]},
    "xSkyscraperVisible": {label: "X skyscraper visible", shape: "outside", displays: ["xSkyscraperVisible"]},
    "xSum": {label: "X sum", shape: "outside", displays: ["outsideSum"]},
    "anti": {label: "Anti (different numbers)", shape: "pair", displays: ["none"]},
    "antiAnti": {label: "Anti-anti", shape: "region", displays: ["none"]},
    "antikropki": {label: "Antikropki", shape: "pair", displays: ["antikropki", "antikropki.inOneCellGap"]},
    "consecutive": {label: "Consecutive", shape: "pair", displays: ["consecutive", "consecutive.inOneCellGap", "none"]},
    "difference": {label: "Difference", shape: "pair", displays: ["difference", "pyramid.pair", "difference.inOneCellGap"]},
    "disparity": {label: "Disparity", shape: "pair", displays: ["none"]},
    "doubleKropki": {label: "Double kropki", shape: "pair", displays: ["doubleKropki", "doubleKropki.inOneCellGap"]},
    "fadedKropki": {label: "Faded kropki", shape: "pair", displays: ["fadedKropki", "fadedKropki.inOneCellGap"]},
    "greaterThanConsecutive": {label: "Greater than consecutive", shape: "pair", displays: ["greaterThanConsecutive", "greaterThanConsecutive.inOneCellGap"]},
    "greaterThanOrEqual": {label: "Greater than or equal", shape: "pair", displays: ["greaterThanOrEqual", "greaterThanOrEqual.inOneCellGap", "none"]},
    "kropki": {label: "Kropki", shape: "pair", displays: ["kropki", "kropki.inOneCellGap"]},
    "kropkiSquared": {label: "Kropki squared", shape: "pair", displays: ["kropkiSquared", "kropkiSquared.inOneCellGap"]},
    "makodoku": {label: "Makodoku", shape: "pair", displays: ["makodoku", "makodoku.inOneCellGap"]},
    "nonconsecutive": {label: "Nonconsecutive", shape: "pair", displays: ["none"]},
    "plusMinusLine.plusLine": {label: "Plus line", shape: "region", displays: ["plusMinusLine.plus"]},
    "plusMinusLine.minusLine": {label: "Minus line", shape: "region", displays: ["plusMinusLine.minus"]},
    "product": {label: "Product", shape: "pair", displays: ["product", "product.inOneCellGap"]},
    "quotient": {label: "Quotient", shape: "pair", displays: ["quotient", "quotient.inOneCellGap"]},
    "romanIntersection": {label: "Roman intersection", shape: "pair", displays: ["romanIntersection", "romanIntersection.inOneCellGap"]},
    "romanSum.XV": {label: "XV", shape: "pair", displays: ["romanSum.XV", "romanSum.XV.inOneCellGap"]},
    "romanSum.XVIXV": {label: "X, VI and XV", shape: "pair", displays: ["romanSum.XVIXV", "romanSum.XVIXV.inOneCellGap"]},
    "squarePrime.square": {label: "Square", shape: "pair", displays: ["squarePrime", "squarePrime.inOneCellGap"]},
    "squarePrime.prime": {label: "Prime", shape: "pair", displays: ["squarePrime", "squarePrime.inOneCellGap"]},
    "squarePrime.squarePrime": {label: "Square or prime", shape: "pair", displays: ["squarePrime", "squarePrime.inOneCellGap"]},
    "sum": {label: "Sum", shape: "pair", displays: ["sum", "sum.inOneCellGap"]},
    "sumOrDifference": {label: "Sum or difference", shape: "pair", displays: ["sumOrDifference", "pyramid.pair", "sumOrDifference.inOneCellGap"]},
    "sumThenDifference": {label: "Sum then difference", shape: "pair", displays: ["sumThenDifference", "pyramid.pair", "sumThenDifference.inOneCellGap"]},
    "twoThreeKropki": {label: "2+3* kropki", shape: "pair", displays: ["twoThreeKropki", "twoThreeKropki.inOneCellGap"]},
    "clockface": {label: "Clockface", shape: "quad", displays: ["clockface"]},
    "fullOrHalf": {label: "Full or half", shape: "quad", displays: ["fullOrHalf"]},
    "groupSum": {label: "Group sum", shape: "quad", displays: ["groupSum"]},
    "productInASquare": {label: "Product in a square", shape: "quad", displays: ["productInASquare"]},
    "quadSum": {label: "Quad sum", shape: "quad", displays: ["quadSum"]},
    "quadro": {label: "Quadro", shape: "quad", displays: ["none"]},
    "quadruple": {label: "Quadruple", shape: "quad", displays: ["quadruple"]},
    "clone": {label: "Clone", shape: "region", displays: ["clone", "none"]},
    "countNeighbors": {label: "Count neighbors", shape: "region", displays: ["countNeighbors.circle", "countNeighbors.cross"]},
    "killer": {label: "Killer", shape: "region", displays: ["killer", "line.littleKiller"], noRepeats: true},
    "mines": {label: "Mines", shape: "region", displays: ["mines"]},
    "normal": {label: "Normal (different numbers)", shape: "region", displays: ["normal", "normal.greyBackground", "region.extraRegion", "normal.dashedBorder", "line.diagonal", "none"]},
    "renban": {label: "Renban", shape: "region", displays: ["renban.greyBackground", "renban"]},
    "starProduct": {label: "Star product", shape: "region", displays: ["starProduct.hint", "starProduct.stars"]},
} satisfies Record<keyof typeof ConstraintNames, ClueTypeData>;

// more clue types of a constraint: the same clue, placed in another way
const MoreClueTypes = {
    "killerRepeat": {constraint: "killer", label: "Killer (numbers may repeat)", shape: "region", displays: ["killer", "line.littleKiller"]},
} satisfies Record<string, ClueTypeData & {constraint: keyof typeof ConstraintNames}>;

// a clue type as the catalog gives it to a page (plain data)
export type ClueType = {
    name: string; // the type's own name: the constraint's name, or (another type of the same constraint) a longer one
    constraint: string; // the constraint's name: its solve is this name, its general solve this name + ".digitsRepeat"
    label: string;
    shape: ClueShape;
    ordered: boolean; // the order of its cells matters
    displays: {name: string, shape: DisplayShape}[];
    hint: HintFormat;
    hasGeneralSolve: boolean; // it has a solveDigitsRepeat (numbers may repeat in its cells)
    forbidsRepeats: boolean; // its rule can forbid repeats in its cells (see Constraint.forbidsRepeats)
    patterns: string[]; // the placement patterns of a group of these clues (see patterns.ts)
    noRepeats: boolean; // placed alone, it comes with a "normal" clue on the same cells (its numbers can't repeat)
};

const PATTERN_SHAPES: Partial<Record<ClueShape, PatternShape>> = {pair: "pair", quad: "quad", outside: "outside"};

export function clueTypes(): ClueType[] {
    const types: ClueType[] = [];
    const add = (name: string, constraintName: keyof typeof ConstraintNames, data: ClueTypeData) => {
        const constraint: Constraint = ConstraintNames[constraintName];
        const patternShape = PATTERN_SHAPES[data.shape];
        types.push({
            name,
            constraint: constraintName,
            label: data.label,
            shape: data.shape,
            ordered: data.shape === "line" || data.shape === "outside" || data.shape === "quad",
            displays: [...data.displays, ...(data.displays.indexOf("none") === -1 ? <"none"[]>["none"] : [])]
                .map(display => ({name: display, shape: DisplayShapes[display]})),
            hint: constraint.hint,
            hasGeneralSolve: constraint.solveDigitsRepeat !== undefined,
            forbidsRepeats: constraint.forbidsRepeats !== undefined,
            patterns: patternShape === undefined ? [] : (<PatternName[]>Object.keys(Patterns)).filter(pattern => Patterns[pattern].shape === patternShape),
            noRepeats: data.noRepeats === true,
        });
    };
    for (const name in ClueTypeData) {
        add(name, <keyof typeof ConstraintNames>name, ClueTypeData[<keyof typeof ClueTypeData>name]);
    }
    for (const name in MoreClueTypes) {
        const data = MoreClueTypes[<keyof typeof MoreClueTypes>name];
        add(name, data.constraint, data);
    }
    return types;
}
