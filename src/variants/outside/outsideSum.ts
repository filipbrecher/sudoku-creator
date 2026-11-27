import { EvenOddSum } from "../../constraints/line/evenOddSum.js";
import { EvenPlusOddSum } from "../../constraints/line/evenPlusOddSum.js";
import { FirstPairOfSameParitySum } from "../../constraints/line/firstPairOfSameParitySum.js";
import { OutsideSum } from "../../constraints/line/outsideSum.js";
import { XSum } from "../../constraints/line/xSum.js";
import { Normal } from "../../constraints/region/normal.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, checkRegions, emptyClueRegions } from "../variant.js";

function outsideSumOfSomeVariant(name: "outsideSumOfTwo" | "outsideSumOfThree"): OutsideVariant["add"] {
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos, areForced} = ctx;
        let outsideRegs: number[][];
        let solve: ClueSolve;
        let regionLength = name === "outsideSumOfTwo" ? 2 : 3;
        solve = digitsRepeat ? OutsideSum.solveDigitsRepeat : OutsideSum.solve;
        outsideRegs = [];
        for (let i = 0; i < regions.length; i++) {
            if (regions[i].length >= regionLength) {
                outsideRegs.push(regions[i].slice(0, regionLength));
            }
        }
        regions = outsideRegs;
        sudoku.addClues(regions, {
            solve,
            levels,
            display: OutsideSum.display,
            isDefault: hasHintPos,
            isForced: areForced,
            hasHint: true,
            removePriority,
        }, {hintPos});
        outsideRegs = [];
        for (let i = 0; i < diagonalRegions.length; i++) {
            outsideRegs.push(diagonalRegions[i].slice(0, regionLength));
        }
        diagonalRegions = outsideRegs;
        sudoku.addClues(diagonalRegions, {
            solve: OutsideSum.solveDigitsRepeat,
            levels,
            display: OutsideSum.display,
            isDefault: hasHintPos,
            isForced: areForced,
            hasHint: true,
            removePriority,
        }, {hintPos: diagonalHintPos});
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

const constraints = {
    xSum: XSum,
    evenOddSum: EvenOddSum,
    evenPlusOddSum: EvenPlusOddSum,
    firstPairOfSameParitySum: FirstPairOfSameParitySum,
};

function outsideParitySumVariant(name: keyof typeof constraints): OutsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, areForced} = ctx;
        checkRegions(name, constraint, sudoku, regions, diagonalRegions);
        let solve: ClueSolve;
        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        sudoku.addClues(regions, {
            solve,
            levels,
            display: OutsideSum.display,
            isDefault: false,
            isForced: areForced,
            hasHint: true,
            removePriority,
        });
        sudoku.addClues(diagonalRegions, {
            solve: constraint.solveDigitsRepeat,
            levels,
            display: OutsideSum.display,
            isDefault: false,
            isForced: areForced,
            hasHint: true,
            removePriority,
        });
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

export const OutsideSumVariants = {
    outsideSum: {
        placement: "outside",
        names: {en: "outside sum", cz: "vnější součty"},
        canHaveNoGivens: true,
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, areForced} = ctx;
            let outsideRegs: number[][];
            // can be funky if variants with Normal.display repeat digits but digitsRepeat is false and vice versa
            let outlinedRegions = [];
            for (let i = 0; i < sudoku.clues.length; i++) {
                if (sudoku.clues[i]._display === Normal.display) {
                    outlinedRegions.push(sudoku.clues[i].region);
                }
            }
            outsideRegs = [];
            regions = regions.concat(diagonalRegions);
            for (let i = 0; i < regions.length; i++) {
                let region = regions[i];
                let isInRegs = [];
                for (let j = 0; j < outlinedRegions.length; j++) {
                    if (outlinedRegions[j].indexOf(region[0]) !== -1) {
                        isInRegs.push(j);
                    }
                }
                let outsideReg: number[] = [region[0]];
                for (let j = 1; j < region.length; j++) {
                    let id = region[j];
                    let changedRegions = false;
                    for (let k = 0; k < outlinedRegions.length; k++) {
                        let shouldBeOut = isInRegs.indexOf(k) === -1;
                        let isOut = outlinedRegions[k].indexOf(id) === -1;
                        if (
                            (shouldBeOut && !isOut) ||
                            ( !shouldBeOut && isOut)
                        ) {
                            changedRegions = true;
                            break;
                        }
                    }
                    if (changedRegions) {
                        break;
                    } else {
                        outsideReg.push(id);
                    }
                }
                if (outsideReg.length > 1) {
                    outsideRegs.push(outsideReg);
                }
            }
            regions = outsideRegs;
            let diagonalRegsCount = diagonalRegions.length;
            diagonalRegions = [];
            for (let i = 0; i < diagonalRegsCount; i++) {
                diagonalRegions.push(regions.pop()!);
            }
            sudoku.addClues(regions, {
                solve: digitsRepeat ? OutsideSum.solveDigitsRepeat : OutsideSum.solve,
                levels,
                display: OutsideSum.display,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            });
            sudoku.addClues(diagonalRegions, {
                solve: OutsideSum.solveDigitsRepeat,
                levels,
                display: OutsideSum.display,
                isDefault: false,
                isForced: areForced,
                hasHint: true,
                removePriority,
            });
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },

    outsideSumOfTwo: {
        placement: "outside",
        names: {en: "outside sum of two", cz: "vnější dvojsoučty"},
        canHaveNoGivens: true,
        add: outsideSumOfSomeVariant("outsideSumOfTwo"),
    },

    outsideSumOfThree: {
        placement: "outside",
        names: {en: "outside sum of three", cz: "vnější trojsoučty"},
        canHaveNoGivens: true,
        add: outsideSumOfSomeVariant("outsideSumOfThree"),
    },

    xSum: {
        placement: "outside",
        names: {en: "X sum", cz: "X sumy"},
        canHaveNoGivens: true,
        add: outsideParitySumVariant("xSum"),
    },

    evenOddSum: {
        placement: "outside",
        names: {en: "outside sum of evens/odds", cz: "vnější sudé/liché součty"},
        canHaveNoGivens: true,
        add: outsideParitySumVariant("evenOddSum"),
    },

    evenPlusOddSum: {
        placement: "outside",
        names: {en: "outside sum of evens+odds", cz: "vnější sudé+liché součty"},
        canHaveNoGivens: true,
        add: outsideParitySumVariant("evenPlusOddSum"),
    },

    firstPairOfSameParitySum: {
        placement: "outside",
        names: {en: "sum of the first pair of the same parity", cz: "součet první stejnoparitní dvojice"},
        add: outsideParitySumVariant("firstPairOfSameParitySum"),
    },
} satisfies Record<string, OutsideVariant>;
