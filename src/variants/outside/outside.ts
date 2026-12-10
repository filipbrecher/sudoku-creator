import { Outside } from "../../constraints/line/outside.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export const OutsideVariants = {
    outside: {
        placement: "outside",
        names: {en: "outside", cz: "outside"},
        canHaveNoGivens: true,
        increasesMargin: true,
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, areForced} = ctx;
            let outsideRegions: number[][];
            let solve: ClueSolve;
            solve = digitsRepeat ? Outside.solveDigitsRepeat : Outside.solve;
            outsideRegions = [];
            for (let i = 0; i < regions.length; i++) {
                outsideRegions.push(regions[i].slice(0, 3));
            }
            regions = outsideRegions;
            sudoku.addClues(regions, {
                solve,
                levels,
                display: Display.line.displayIncreaseMargin,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            });

            outsideRegions = [];
            for (let i = 0; i < diagonalRegions.length; i++) {
                outsideRegions.push(diagonalRegions[i].slice(0, 3));
            }
            diagonalRegions = outsideRegions;
            sudoku.addClues(diagonalRegions, {
                solve: Outside.solveDigitsRepeat,
                levels,
                display: Display.line.displayIncreaseMargin,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            });
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, OutsideVariant>;
