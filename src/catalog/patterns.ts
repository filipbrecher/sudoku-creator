import { Directions } from "../regions/directions.js";
import { Pairs } from "../regions/pairs.js";
import { Shapes } from "../regions/shapes.js";

// The placement patterns of a group of clues: a constraint applied to an area puts one clue on every place of the
// pattern there (e.g. anti-knight: a clue on every two cells a knight's move apart). An editor can use regions() to
// make a group's clues; it needs no other part of the engine.
//   shape: what one clue of the pattern is (pair: two cells, quad: a 2x2 square, outside: a line from the edge)
export type PatternShape = "pair" | "quad" | "outside";
export type Pattern = {
    label: string;
    shape: PatternShape;
    regions(area: number[], width: number): number[][]; // area: cell ids, row by row on a grid this wide
};

function moves(piece: string, label: string): Pattern {
    return {label, shape: "pair", regions: (area, width) => Pairs.getPairsForVariantForArea(sorted(area), width, Pairs.PAIR_VARIANTS[piece])};
}

function lines(direction: number, label: string): Pattern {
    return {label, shape: "outside", regions: (area, width) => Shapes.getGridlinesForArea(sorted(area), width, direction)};
}

function sorted(area: number[]): number[] {
    return area.slice().sort((a, b) => a - b);
}

export const Patterns = {
    neighbors: {label: "orthogonal neighbors", shape: "pair",
        regions: (area, width) => Pairs.getNeighborPairsForArea(sorted(area), width, Directions.RIGHT | Directions.DOWN)},
    diagonalNeighbors: {label: "diagonal neighbors", shape: "pair",
        regions: (area, width) => Pairs.getNeighborPairsForArea(sorted(area), width, Directions.DOWN_RIGHT | Directions.DOWN_LEFT)},
    "moves.ferz": moves("ferz", "a ferz's move apart (diagonal neighbors)"),
    "moves.king": moves("king", "a king's move apart"),
    "moves.knight": moves("knight", "a knight's move apart"),
    "moves.camel": moves("camel", "a camel's move apart"),
    "moves.gnu": moves("gnu", "a gnu's move apart (knight or camel)"),
    "moves.elephant": moves("elephant", "an elephant's move apart"),
    "moves.kangaroo": moves("kangaroo", "a kangaroo's move apart (knight or elephant)"),
    "moves.giraffe": moves("giraffe", "a giraffe's move apart"),
    "moves.zebra": moves("zebra", "a zebra's move apart"),
    "moves.bison": moves("bison", "a bison's move apart (camel or zebra)"),
    "moves.antelope": moves("antelope", "an antelope's move apart"),
    "moves.wizard": moves("wizard", "a wizard's move apart (ferz or camel)"),
    quads: {label: "2x2 squares", shape: "quad", regions: (area, width) => Shapes.getQuadsForArea(sorted(area), width)},
    "lines.fromLeft": lines(Directions.RIGHT, "rows, from the left"),
    "lines.fromRight": lines(Directions.LEFT, "rows, from the right"),
    "lines.fromTop": lines(Directions.DOWN, "columns, from the top"),
    "lines.fromBottom": lines(Directions.UP, "columns, from the bottom"),
    "lines.fromAllSides": lines(Directions.ALL_DIRS_4, "rows and columns, from every side"),
} satisfies Record<string, Pattern>;

export type PatternName = keyof typeof Patterns;
