import type { DisplayNames } from "../storage/registry.js";

// What shape of cells each display (a name from storage/registry.ts) needs to draw a clue in the right place, so an
// editor can warn about a clue it can't draw well. A clue is never forbidden: the warning is all.
//   edge: two orthogonal neighbors (drawn on the edge between them)
//   gap: two cells in a row or column with one cell between them (drawn in that cell)
//   corner: a 2x2 square, in the order top left, top right, bottom right, bottom left (drawn on its middle corner)
//   line: a chain of cells, each a neighbor of the next, also diagonally
//   outside: a straight line from the edge of the cells inwards (the hint is drawn outside, before its first cell)
//   region: any cells
//   any: draws what it is told (custom displays), or nothing
export type DisplayShape = "edge" | "gap" | "corner" | "line" | "outside" | "region" | "any";

export const DisplayShapes = {
    "estimate": "region",
    "estimateVariation": "region",
    "parity.even": "region",
    "parity.odd": "region",
    "parity.evenOrOdd": "region",
    "parity.evenAndOdd": "region",
    "countDifferentOnes": "line",
    "countTheParityOnes": "line",
    "detection": "line",
    "firstSeen": "outside",
    "japaneseArrow.bigArrow": "line",
    "japaneseArrow.smallArrow": "line",
    "meanArrow": "line",
    "nextToSmallestBiggest": "outside",
    "offset": "region",
    "outside": "outside",
    "outsideSum": "outside",
    "palindrome": "line",
    "palindrome.numbered": "line",
    "pointToSmallestBiggest": "line",
    "rossini": "outside",
    "sandwich": "outside",
    "skyscraper": "outside",
    "skyscraper.forRecursion": "region",
    "skyscraperArrow": "line",
    "skyscraperFirstHidden": "outside",
    "skyscraperVisible": "outside",
    "sumArrow": "line",
    "thermometer": "line",
    "thermometerUnoriented": "line",
    "upAndDown": "line",
    "xLoopLengths": "outside",
    "xPositionValue": "outside",
    "xSkyscraperVisible": "outside",
    "antikropki": "edge",
    "antikropki.inOneCellGap": "gap",
    "consecutive": "edge",
    "consecutive.inOneCellGap": "gap",
    "difference": "edge",
    "difference.inOneCellGap": "gap",
    "doubleKropki": "edge",
    "doubleKropki.inOneCellGap": "gap",
    "fadedKropki": "edge",
    "fadedKropki.inOneCellGap": "gap",
    "greaterThanConsecutive": "edge",
    "greaterThanConsecutive.inOneCellGap": "gap",
    "greaterThanOrEqual": "edge",
    "greaterThanOrEqual.inOneCellGap": "gap",
    "kropki": "edge",
    "kropki.inOneCellGap": "gap",
    "kropkiSquared": "edge",
    "kropkiSquared.inOneCellGap": "gap",
    "makodoku": "edge",
    "makodoku.inOneCellGap": "gap",
    "plusMinusLine.minus": "region",
    "plusMinusLine.plus": "region",
    "product": "edge",
    "product.inOneCellGap": "gap",
    "quotient": "edge",
    "quotient.inOneCellGap": "gap",
    "romanIntersection": "edge",
    "romanIntersection.inOneCellGap": "gap",
    "romanSum.XV": "edge",
    "romanSum.XV.inOneCellGap": "gap",
    "romanSum.XVIXV": "edge",
    "romanSum.XVIXV.inOneCellGap": "gap",
    "squarePrime": "edge",
    "squarePrime.inOneCellGap": "gap",
    "sum": "edge",
    "sum.inOneCellGap": "gap",
    "sumOrDifference": "edge",
    "sumOrDifference.inOneCellGap": "gap",
    "sumThenDifference": "edge",
    "sumThenDifference.inOneCellGap": "gap",
    "twoThreeKropki": "edge",
    "twoThreeKropki.inOneCellGap": "gap",
    "clockface": "corner",
    "fullOrHalf": "corner",
    "groupSum": "corner",
    "productInASquare": "corner",
    "quadSum": "corner",
    "quadruple": "corner",
    "clone": "region",
    "countNeighbors.circle": "region",
    "countNeighbors.cross": "region",
    "killer": "region",
    "mines": "region",
    "normal": "region",
    "normal.dashedBorder": "region",
    "normal.greyBackground": "region",
    "renban": "region",
    "renban.greyBackground": "region",
    "starProduct.hint": "region",
    "starProduct.stars": "region",
    "none": "any",
    "custom.fourConnected.stretched.octagonSquareOutline": "any",
    "custom.fourConnected.stretched.squareOutline": "any",
    "custom.nonstandard.inAndOut.hintsWithArrow": "any",
    "custom.nonstandard.parquet.topLeftDiagonal": "any",
    "custom.nonstandard.parquet.bottomLeftDiagonal": "any",
    "custom.nonstandard.parquet.rightBorderNormal": "any",
    "custom.nonstandard.parquet.lightningStrike": "any",
    "custom.nonstandard.halvedSquares.diagonals": "any",
    "custom.nonstandard.splitSquares.horizontalLine": "any",
    "custom.nonstandard.splitSquares.verticalLine": "any",
    "custom.nonstandard.lowerUpperEstimate.limitHints": "any",
    "custom.figural.beer.rightBorder": "any",
    "custom.outskirtRegion": "any",
    "custom.mashup.sudokuSize": "any",
    "custom.mashup.clump.topRightStars": "any",
    "custom.testing.shape": "any",
    "custom.testing.line": "any",
    "border.normalBorders": "region",
    "border.area": "region",
    "border.areaDotted": "region",
    "border.spiral": "region",
    "clue.hintValuesForDirectionalRegion": "outside",
    "clue.arrow": "line",
    "region.extraRegion": "region",
    "line.smallArrowInFirstCell": "line",
    "line.increaseMargin": "outside",
    "line.littleKiller": "outside",
    "line.straightDashed": "line",
    "line.diagonal": "line",
    "line.sequence": "line",
    "orthogonal.lineNormal": "line",
    "orthogonal.number": "edge",
    "orthogonal.numberInOneCellGap": "gap",
    "pair.withHintPos": "region",
    "pyramid.pair": "region",
} satisfies Record<keyof typeof DisplayNames, DisplayShape>;

// the displays that draw their clue from its hint cell (the circle of a sum arrow, the cell a pair points to): without
// a hint cell they draw nothing, and the hint cell isn't one of the clue's cells
export const HINT_CELL_DISPLAYS: readonly string[] = ["sumArrow", "meanArrow", "skyscraperArrow", "countDifferentOnes",
    "countTheParityOnes", "japaneseArrow.bigArrow", "clue.arrow", "pair.withHintPos", "pyramid.pair"];

// the problem of an outside drawing whose first cell has a cell before it (where the hint is drawn)
export const EDGE_PROBLEM = "must start at the edge of the cells (before its first cell, where its hint is drawn, there is a cell)";

// what is wrong with drawing a clue on these cells with a display that needs this shape, or null if nothing is
// (cells: ids, row by row on a grid this wide; isCell: is there a cell at this id?; hasHintPos: the hint is drawn in a
// cell of its own, so an outside clue needn't start at the edge)
export function shapeProblem(shape: DisplayShape, cells: number[], width: number, isCell: (id: number) => boolean, hasHintPos: boolean = false): string | null {
    const y = (id: number) => Math.floor(id / width);
    const x = (id: number) => id % width;
    const step = (a: number, b: number) => [y(b) - y(a), x(b) - x(a)];
    switch (shape) {
        case "edge": {
            if (cells.length !== 2) {
                return "needs two cells";
            }
            const [dy, dx] = step(cells[0], cells[1]);
            return Math.abs(dy) + Math.abs(dx) === 1 ? null : "the two cells must be orthogonal neighbors";
        }
        case "gap": {
            if (cells.length !== 2) {
                return "needs two cells";
            }
            const [dy, dx] = step(cells[0], cells[1]);
            return (Math.abs(dy) === 2 && dx === 0) || (dy === 0 && Math.abs(dx) === 2) ? null : "the two cells must be two apart in a row or column";
        }
        case "corner": {
            const [a, b, c, d] = cells;
            const square = cells.length === 4 && x(a) + 1 < width && b === a + 1 && c === a + width + 1 && d === a + width;
            return square ? null : "needs a 2x2 square (top left, top right, bottom right, bottom left)";
        }
        case "line":
            for (let i = 0; i + 1 < cells.length; i++) {
                const [dy, dx] = step(cells[i], cells[i + 1]);
                if (Math.max(Math.abs(dy), Math.abs(dx)) !== 1) {
                    return `cells ${i + 1} and ${i + 2} aren't neighbors`;
                }
            }
            return null;
        case "outside": {
            if (cells.length === 0) {
                return "needs cells";
            }
            const [dy, dx] = cells.length > 1 ? step(cells[0], cells[1]) : [0, 0];
            if (cells.length > 1 && Math.max(Math.abs(dy), Math.abs(dx)) !== 1) {
                return "must be a straight line of neighbors";
            }
            for (let i = 1; i + 1 < cells.length; i++) {
                const [ny, nx] = step(cells[i], cells[i + 1]);
                if (ny !== dy || nx !== dx) {
                    return "must be a straight line of neighbors";
                }
            }
            if (cells.length > 1 && !hasHintPos) {
                const beforeY = y(cells[0]) - dy;
                const beforeX = x(cells[0]) - dx;
                if (beforeX >= 0 && beforeX < width && beforeY >= 0 && isCell(beforeY * width + beforeX)) {
                    return EDGE_PROBLEM;
                }
            }
            return null;
        }
        case "region":
        case "any":
            return null;
    }
}
