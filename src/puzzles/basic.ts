import { Builder } from "../engine/builder.js";
import { SudokuError } from "../errors.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { BasicOptions } from "../model/types.js";
import { Directions } from "../regions/directions.js";
import { Shapes } from "../regions/shapes.js";
import { GraphicUtils } from "../utils/graphicUtils.js";
import { VariantName, Variants } from "../variants/index.js";
import { Variant } from "../variants/variant.js";

// Puzzles.basic: a size x size sudoku with the chosen normal regions and any variants (see BasicOptions).
export function basic(options: BasicOptions): Sudoku {
    let {size, variants = null, regionType, subHeight = null, subWidth = null, noGivens = null, outsideCluesAreForced = null,
        diagonalOutsideClues = null, solutionTries = null, givens = null, levels = null, require = null} = options;
    const binarySize = options.binarySize ?? size;
    if (noGivens === null) {
        noGivens = false;
    }
    if (outsideCluesAreForced === null) {
        outsideCluesAreForced = true;
    }
    if (diagonalOutsideClues === null) {
        diagonalOutsideClues = false;
    }
    if (solutionTries === null) {
        solutionTries = 200;
    }
    let additionalSize = 0;
    if (variants !== null) {
        if ( !Array.isArray(variants)) {
            variants = [variants];
        }
        for (let i = 0; i < variants.length; i++) {
            let variant: any = variants[i];
            if (Variants.isOutside(variant)) {
                additionalSize = 2;
                break;
            }
        }
    }
    let sudoku = new Sudoku(size + additionalSize, size + additionalSize);
    sudoku.name = "";
    let from = (additionalSize / 2) * (sudoku.width + 1);
    let area = Shapes.getRectangle(from, sudoku.width, size, size);
    let fullBinary: number;
    let digitsRepeat: boolean;
    if (typeof  binarySize === "number") {
        if (binarySize > 31) {
            throw new SudokuError("InvalidArgument", "basic", "Can't create basic sudoku of binarySize bigger than 31.");
        } else if (binarySize < 1) {
            throw new SudokuError("InvalidArgument", "basic", "Can't create basic sudoku of binarySize smaller than 1.");
        }
        fullBinary = (1 << binarySize) - 1;
        digitsRepeat = binarySize < size;
        if (size !== binarySize) {
            sudoku.name += `(1-${binarySize}) `;
        }
    } else {
        fullBinary = 0;
        if (binarySize.length < 1) {
            throw new SudokuError("InvalidArgument", "basic", "Can't create basic sudoku with no binarySize.");
        }
        for (let i = 0; i < binarySize.length; i++) {
            if (binarySize[i] > 31) {
                throw new SudokuError("InvalidArgument", "basic", "Can't create basic sudoku of binarySize bigger than 31.");
            } else if (binarySize[i] < 1) {
                throw new SudokuError("InvalidArgument", "basic", "Can't create basic sudoku of binarySize smaller than 1.");
            }
            fullBinary |= 1 << (binarySize[i] - 1);
        }
        sudoku.name += `(${GraphicUtils.getNumberListSortedShort(binarySize)})`;
        digitsRepeat = binarySize.length < size;
    }
    let normalRegions = SudokuUtils.addNormalRegions(sudoku, from, fullBinary, size, size, regionType, subHeight, subWidth, size);

    let noVariantCanHaveNoGivens = true; // none of the variants can have no givens
    if (variants !== null) {
        for (let i = 0; i < variants.length; i++) {
            let nextVariant: VariantName = variants[i];
            let variant: Variant = Variants.all[nextVariant];
            let thisNoGivens = noGivens ? Variants.canHaveNoGivens(nextVariant) : false;
            if (thisNoGivens) {
                noVariantCanHaveNoGivens = false;
            }
            let added: boolean;
            if (variant.placement === "inside") {
                [sudoku, added] = Variants.tryAdd(sudoku, nextVariant, {area, height: size, width: size, normalRegions, digitsRepeat, noGivens: thisNoGivens});
            } else {
                let dirs = diagonalOutsideClues ? Directions.ALL_DIRS_8 : Directions.ALL_DIRS_4;
                if (variant.directions !== undefined) {
                    dirs &= variant.directions;
                }
                [sudoku, added] = Variants.tryAdd(sudoku, nextVariant, {area, height: size, width: size, normalRegions, digitsRepeat, hasHintPos: false, directions: dirs, noGivens: thisNoGivens, areForced: outsideCluesAreForced});
                if (noGivens && variant.keepsGivens !== true) {
                    sudoku.updateBoardPreset("task", area, 0);
                }
            }
            if ( !added) { // the requested variant can't be in this sudoku, so the puzzle fails
                sudoku.hasSolution = false;
                sudoku.hasTask = false;
                return sudoku;
            }
            if ( !sudoku.hasSolution && Variants.requiresSolution(nextVariant)) {
                return sudoku;
            }
            if ( !sudoku.hasTask && Variants.requiresTask(nextVariant)) {
                return sudoku;
            }
            if (i !== 0) {
                sudoku.name += ", ";
            }
            sudoku.name += Variants.translate(variants[i], "cz");
        }
    }
    if (noGivens && noVariantCanHaveNoGivens) {
        sudoku.updateBoardPreset("task", area, 0);
    }

    if (sudoku.name === "") {
        sudoku.name = null;
    }

    if (require !== null) {
        sudoku.updateRequire(require);
    }
    if (levels !== null) {
        sudoku.updateLevels(levels);
    }
    sudoku.updateBuilderTries(solutionTries, 2, 2 * solutionTries);
    const minGivens = (givens === null || typeof givens === "number") ? givens : givens.min;
    const maxGivens = (givens === null || typeof givens === "number") ? givens : givens.max;
    sudoku.updateGivens("binaries", minGivens, maxGivens);
    Builder.build(sudoku);
    if (variants !== null) {
        sudoku.setRenderMargin(SudokuUtils.getRenderMarginsForVariants(sudoku, variants));
    }
    return sudoku;
}
