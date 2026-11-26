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
            let {sudoku, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, areForced} = ctx;
            let outsideRegs: number[][];
            let solve: ClueSolve;
            solve = digitsRepeat ? Outside.solveDigitsRepeat : Outside.solve;
            outsideRegs = [];
            for (let i = 0; i < regions.length; i++) {
                outsideRegs.push(regions[i].slice(0, 3));
            }
            regions = outsideRegs;
            sudoku.addClues(regions, {
                solve,
                ruleFlags,
                display: Display.line.displayIncreaseMarginRule,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            });

            outsideRegs = [];
            for (let i = 0; i < diagonalRegions.length; i++) {
                outsideRegs.push(diagonalRegions[i].slice(0, 3));
            }
            diagonalRegions = outsideRegs;
            sudoku.addClues(diagonalRegions, {
                solve: Outside.solveDigitsRepeat,
                ruleFlags,
                display: Display.line.displayIncreaseMarginRule,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            });
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, OutsideVariant>;
