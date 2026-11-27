import { Rossini } from "../../constraints/line/rossini.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export const RossiniVariants = {
    rossini: {
        placement: "outside",
        names: {en: "rossini", cz: "rossini"},
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, height, width, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos} = ctx;
            let outsideRegions: number[][];
            let solve: ClueSolve;
            if (height < 3 || width < 3) {
                regions = [];
                return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
            }
            solve = digitsRepeat ? Rossini.solveDigitsRepeat : Rossini.solve;
            outsideRegions = [];
            for (let i = 0; i < regions.length; i++) {
                outsideRegions.push(regions[i].slice(0, 3));
            }
            regions = outsideRegions;
            sudoku.addClues(regions, {
                solve,
                levels,
                display: Rossini.display,
                isDefault: hasHintPos,
                isForced: true,
                hasHint: true,
                removePriority,
            }, {hintPos});
            outsideRegions = [];
            for (let i = 0; i < diagonalRegions.length; i++) {
                outsideRegions.push(diagonalRegions[i].slice(0, 3));
            }
            diagonalRegions = outsideRegions;
            sudoku.addClues(diagonalRegions, {
                solve: Rossini.solveDigitsRepeat,
                levels,
                display: Rossini.display,
                isDefault: hasHintPos,
                isForced: true,
                hasHint: true,
                removePriority,
            }, {hintPos: diagonalHintPos});
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, OutsideVariant>;
