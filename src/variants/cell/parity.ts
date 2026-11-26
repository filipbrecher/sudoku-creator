import { Parity } from "../../constraints/cell/parity.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function parityVariant(rule: "evenOrOdd" | "evenAndOdd" | "even" | "odd", constraint: typeof Parity.evenOrOdd | typeof Parity.evenAndOdd | typeof Parity.even | typeof Parity.odd): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, noGivens, ruleFlags, removePriority} = ctx;
        let regions: number[][] = [];
        let solve: ClueSolve;
        let isForced: boolean;
        if (rule === "evenOrOdd") {
            solve = Parity.evenOdd.solve;
        } else if (rule === "evenAndOdd") {
            solve = Parity.evenOdd.solve;
        } else if (rule === "even") {
            solve = Parity.even.solve;
        } else {
            solve = Parity.odd.solve;
        }
        for (let i = 0; i < area.length; i++) {
            sudoku.addClue([area[i]], {
                solve,
                ruleFlags,
                display: constraint.display,
                isDefault: false,
                isForced: rule === "evenOrOdd",
                hasHint: true,
                removePriority,
            });
        }
        regions = [area];
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const ParityVariants = {
    evenOrOdd: {
        placement: "inside",
        names: {en: "all even", cz: "sudoliché"},
        add: parityVariant("evenOrOdd", Parity.evenOrOdd),
    },

    evenAndOdd: {
        placement: "inside",
        names: {en: "even and odd", cz: "sudé a liché"},
        add: parityVariant("evenAndOdd", Parity.evenAndOdd),
    },

    even: {
        placement: "inside",
        names: {en: "even", cz: "sudé"},
        add: parityVariant("even", Parity.even),
    },

    odd: {
        placement: "inside",
        names: {en: "odd", cz: "liché"},
        add: parityVariant("odd", Parity.odd),
    },
} satisfies Record<string, InsideVariant>;
