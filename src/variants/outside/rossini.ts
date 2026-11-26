import { Rossini } from "../../constraints/line/rossini.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export const RossiniVariants = {
    rossini: {
        placement: "outside",
        names: {en: "rossini", cz: "rossini"},
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, height, width, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos} = ctx;
            let outsideRegs: number[][];
            let solve: ClueSolve;
            if (height < 3 || width < 3) {
                regions = [];
                return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
            }
            solve = digitsRepeat ? Rossini.solveDigitsRepeat : Rossini.solve;
            outsideRegs = [];
            for (let i = 0; i < regions.length; i++) {
                outsideRegs.push(regions[i].slice(0, 3));
            }
            regions = outsideRegs;
            sudoku.addClues(regions, {
                solve,
                ruleFlags,
                display: Rossini.display,
                isDefault: hasHintPos,
                isForced: true,
                hasHint: true,
                removePriority,
            }, {hintPos});
            outsideRegs = [];
            for (let i = 0; i < diagonalRegions.length; i++) {
                outsideRegs.push(diagonalRegions[i].slice(0, 3));
            }
            diagonalRegions = outsideRegs;
            sudoku.addClues(diagonalRegions, {
                solve: Rossini.solveDigitsRepeat,
                ruleFlags,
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
