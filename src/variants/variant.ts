import { Levels } from "../engine/levels.js";
import { Sudoku } from "../model/sudoku.js";

// What a variant's add() gets: where to put the variant and how.
export type VariantContext = {
    sudoku: Sudoku;
    area: number[]; // the cells of the grid the variant applies to
    height: number;
    width: number;
    normalRegions: number[][]; // the rows, columns and boxes (or other regions) of the grid
    digitsRepeat: boolean; // do digits repeat in the normal regions?
    noGivens: boolean; // the cells of the added clues can't be givens
    levels: Levels | null; // strategy levels of the clues (see engine/levels.ts)
    removePriority: number;
};

// Outside variants also get the lines from the edges of the grid, one per direction (see Variants.add).
export type OutsideContext = VariantContext & {
    regions: number[][]; // the rows and columns, starting at the edge where the clue is
    diagonalRegions: number[][];
    hintPos: number[] | null; // the cells outside the grid where the clues are written, if hasHintPos
    diagonalHintPos: number[] | null;
    hasHintPos: boolean;
    directions: number; // RegionUtils directions of the clues
    areForced: boolean;
    orthogonals: number; // the orthogonal part of directions
};

type VariantCommon = {
    names: {en: string, cz: string};
    canHaveNoGivens?: boolean; // the variant can be used with no givens (Creator.get.basic noGivens)
    requiresSolution?: boolean; // if adding the variant didn't find a solution, Creator.get.basic stops
    requiresTask?: boolean; // if adding the variant didn't find a task, Creator.get.basic stops
};

export type InsideVariant = VariantCommon & {
    placement: "inside";
    add(ctx: VariantContext): Sudoku;
};

export type OutsideVariant = VariantCommon & {
    placement: "outside";
    increasesMargin?: boolean; // its clues are drawn further from the grid (Display.line.displayIncreaseMarginRule)
    directions?: number; // Creator.get.basic only uses these directions (RegionUtils directions)
    keepsGivens?: boolean; // with noGivens, Creator.get.basic doesn't empty the grid
    add(ctx: OutsideContext): Sudoku;
};

export type Variant = InsideVariant | OutsideVariant;

// the end of every add(): with noGivens, the cells of the given regions can't be givens
export function emptyClueRegions(sudoku: Sudoku, noGivens: boolean, ...regionLists: number[][][]): Sudoku {
    if (noGivens) {
        for (const regions of regionLists) {
            for (let i = 0; i < regions.length; i++) {
                sudoku.updateBoardPreset("task", regions[i], 0);
            }
        }
    }
    return sudoku;
}
