import { Levels } from "../engine/levels.js";
import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { Sudoku } from "../model/sudoku.js";
import { Directions } from "../regions/directions.js";
import { HintPositions } from "../regions/hintPositions.js";
import { Shapes } from "../regions/shapes.js";
import { EstimateVariants } from "./cell/estimate.js";
import { ParityVariants } from "./cell/parity.js";
import { ArrowVariants } from "./line/arrow.js";
import { CountVariants } from "./line/count.js";
import { DetectionVariants } from "./line/detection.js";
import { DiagonalVariants } from "./line/diagonal.js";
import { JapaneseArrowVariants } from "./line/japaneseArrow.js";
import { OffsetVariants } from "./line/offset.js";
import { PalindromeVariants } from "./line/palindrome.js";
import { PointToVariants } from "./line/pointTo.js";
import { SequenceVariants } from "./line/sequence.js";
import { ThermometerVariants } from "./line/thermometer.js";
import { ChildSudokuVariants } from "./outside/childSudoku.js";
import { FirstSeenVariants } from "./outside/firstSeen.js";
import { NeighborsVariants } from "./outside/neighbors.js";
import { NextToVariants } from "./outside/nextTo.js";
import { OutsideVariants } from "./outside/outside.js";
import { OutsideSumVariants } from "./outside/outsideSum.js";
import { RossiniVariants } from "./outside/rossini.js";
import { SandwichVariants } from "./outside/sandwich.js";
import { SkyscraperVariants } from "./outside/skyscraper.js";
import { XLoopLengthsVariants } from "./outside/xLoopLengths.js";
import { XPositionValueVariants } from "./outside/xPositionValue.js";
import { AntiVariants } from "./pair/anti.js";
import { ConsecutiveVariants } from "./pair/consecutive.js";
import { DisparityVariants } from "./pair/disparity.js";
import { GreaterThanOrEqualVariants } from "./pair/greaterThanOrEqual.js";
import { KropkiVariants } from "./pair/kropki.js";
import { MakodokuVariants } from "./pair/makodoku.js";
import { ProductQuotientVariants } from "./pair/productQuotient.js";
import { RomanVariants } from "./pair/roman.js";
import { SquarePrimeVariants } from "./pair/squarePrime.js";
import { SumDifferenceVariants } from "./pair/sumDifference.js";
import { ClockfaceVariants } from "./quad/clockface.js";
import { FullOrHalfVariants } from "./quad/fullOrHalf.js";
import { GroupSumVariants } from "./quad/groupSum.js";
import { ProductInASquareVariants } from "./quad/productInASquare.js";
import { QuadSumVariants } from "./quad/quadSum.js";
import { QuadroVariants } from "./quad/quadro.js";
import { QuadrupleVariants } from "./quad/quadruple.js";
import { CloneVariants } from "./region/clone.js";
import { CountNeighborsVariants } from "./region/countNeighbors.js";
import { ExtraRegionVariants } from "./region/extraRegion.js";
import { FortressVariants } from "./region/fortress.js";
import { KillerVariants } from "./region/killer.js";
import { MinesVariants } from "./region/mines.js";
import { PyramidVariants } from "./region/pyramid.js";
import { RenbanVariants } from "./region/renban.js";
import { StarProductVariants } from "./region/starProduct.js";
import { Variant } from "./variant.js";

// All variants by name. Each file of src/variants exports a record of variants; adding a variant means adding it
// to such a record (and the record here, for a new file).
export class Variants {
    // the order of the inside and of the outside variants is the order of Variants.names
    public static all = {
        ...ParityVariants,
        ...EstimateVariants,
        ...AntiVariants,
        ...DisparityVariants,
        ...ConsecutiveVariants,
        ...GreaterThanOrEqualVariants,
        ...KropkiVariants,
        ...RomanVariants,
        ...SumDifferenceVariants,
        ...ProductQuotientVariants,
        ...SquarePrimeVariants,
        ...MakodokuVariants,
        ...QuadrupleVariants,
        ...QuadroVariants,
        ...FullOrHalfVariants,
        ...GroupSumVariants,
        ...QuadSumVariants,
        ...ClockfaceVariants,
        ...ProductInASquareVariants,
        ...DiagonalVariants,
        ...PalindromeVariants,
        ...SequenceVariants,
        ...ThermometerVariants,
        ...ArrowVariants,
        ...CountVariants,
        ...JapaneseArrowVariants,
        ...DetectionVariants,
        ...PointToVariants,
        ...CountNeighborsVariants,
        ...MinesVariants,
        ...FortressVariants,
        ...PyramidVariants,
        ...OffsetVariants,
        ...ExtraRegionVariants,
        ...CloneVariants,
        ...SkyscraperVariants,
        ...OutsideSumVariants,
        ...SandwichVariants,
        ...KillerVariants,
        ...RenbanVariants,
        ...StarProductVariants,
        ...RossiniVariants,
        ...XPositionValueVariants,
        ...XLoopLengthsVariants,
        ...NextToVariants,
        ...OutsideVariants,
        ...FirstSeenVariants,
        ...ChildSudokuVariants,
        ...NeighborsVariants,
    };

    private static allNames = <VariantName[]>Object.keys(Variants.all);
    public static insideNames = <InsideVariantName[]>Variants.allNames.filter(name => Variants.all[name].placement === "inside");
    public static outsideNames = <OutsideVariantName[]>Variants.allNames.filter(name => Variants.all[name].placement === "outside");
    public static names: VariantName[] = (<VariantName[]>Variants.insideNames).concat(Variants.outsideNames);

    private static get(name: string): Variant | undefined {
        return (<{[name: string]: Variant}>Variants.all)[name];
    }

    public static isInside(name: string): boolean {
        return Variants.get(name)?.placement === "inside";
    }

    public static isOutside(name: string): boolean {
        return Variants.get(name)?.placement === "outside";
    }

    public static canHaveNoGivens(name: string): boolean {
        return Variants.get(name)?.canHaveNoGivens === true;
    }

    public static requiresSolution(name: string): boolean {
        return Variants.get(name)?.requiresSolution === true;
    }

    public static requiresTask(name: string): boolean {
        return Variants.get(name)?.requiresTask === true;
    }

    public static increasesMargin(name: string): boolean {
        const variant = Variants.get(name);
        return variant?.placement === "outside" && variant.increasesMargin === true;
    }

    public static translate(name: VariantName, language: "en" | "cz"): string {
        return Variants.all[name].names[language];
    }

    // adds the variant like add, but when the variant isn't supported here (an Unsupported error), it logs a warning
    // and returns the unchanged sudoku and false, so that the puzzle can decide what to do without the variant
    public static tryAdd(sudoku: Sudoku, name: VariantName, options: AddVariantOptions): [Sudoku, boolean] {
        const copy = sudoku.deepcopy();
        try {
            return [Variants.add(sudoku, name, options), true];
        } catch (error) {
            if (error instanceof SudokuError && error.kind === "Unsupported") {
                Log.warning("Variants.tryAdd", `${name} can't be added here: ${error.message}`, error);
                return [copy, false];
            }
            throw error;
        }
    }

    // adds the variant to the sudoku in the area
    public static add(sudoku: Sudoku, name: VariantName, options: AddVariantOptions): Sudoku {
        const variant = Variants.get(name);
        if (variant === undefined) {
            throw new SudokuError("InvalidArgument", "Variants.add", "Invalid variant name: " + name);
        }
        const {area, height, width, normalRegions, digitsRepeat} = options;
        const noGivens = options.noGivens ?? false;
        const levels = options.levels ?? null;
        const removePriority = options.removePriority ?? 2;
        if (variant.placement === "inside") {
            return variant.add({sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, levels, removePriority});
        }

        const hasHintPos = options.hasHintPos ?? false;
        const directions = options.directions ?? Directions.ALL_DIRS_4;
        let areForced = options.areForced ?? true;
        const orthogonals = directions & Directions.ALL_DIRS_4;
        const diagonals = directions & Directions.ALL_DIRS_DIAGONAL;

        const regions = Shapes.getGridlinesForArea(area, sudoku.width, Directions.getOppositeDirs(orthogonals));
        const diagonalRegions = Shapes.getDiagonalsByDirections(area[0], sudoku.width, height, width, Directions.getOppositeDirs(diagonals));

        let hintPos: number[] | null = null;
        if (hasHintPos) {
            hintPos = HintPositions.getHintPosForDirectionalRegions(regions);
        }
        let diagonalHintPos: number[] | null = null;
        if (hasHintPos) {
            diagonalHintPos = HintPositions.getHintPosForDirectionalRegions(diagonalRegions);
        }
        areForced = hasHintPos ? true : areForced;
        return variant.add({
            sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, levels, removePriority,
            regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos, directions, areForced, orthogonals,
        });
    }
}

export type VariantName = keyof typeof Variants.all;
export type InsideVariantName = { [K in VariantName]: (typeof Variants.all)[K] extends {placement: "inside"} ? K : never }[VariantName];
export type OutsideVariantName = { [K in VariantName]: (typeof Variants.all)[K] extends {placement: "outside"} ? K : never }[VariantName];

// a missing or null option gets its default
export type AddVariantOptions = {
    area: number[];
    height: number;
    width: number;
    normalRegions: number[][];
    digitsRepeat: boolean; // do digits repeat in the normal regions?
    noGivens?: boolean | null; // default: false
    levels?: Levels | null; // strategy levels of the clues
    removePriority?: number | null; // default: 2
    // only for outside variants:
    hasHintPos?: boolean | null; // default: false
    directions?: number | null; // default: Directions.ALL_DIRS_4
    areForced?: boolean | null; // default: true
};
