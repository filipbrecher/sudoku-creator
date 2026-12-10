import { Parity } from "../../constraints/cell/parity.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

const constraints = {
    evenOrOdd: Parity.evenOrOdd,
    evenAndOdd: Parity.evenAndOdd,
    even: Parity.even,
    odd: Parity.odd,
};

function parityVariant(name: keyof typeof constraints): InsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, noGivens, levels, removePriority} = ctx;
        let regions: number[][] = [];
        let solve: ClueSolve;
        if (name === "evenOrOdd") {
            solve = Parity.evenOdd.solve;
        } else if (name === "evenAndOdd") {
            solve = Parity.evenOdd.solve;
        } else if (name === "even") {
            solve = Parity.even.solve;
        } else {
            solve = Parity.odd.solve;
        }
        for (let i = 0; i < area.length; i++) {
            sudoku.addClue([area[i]], {
                solve,
                levels,
                display: constraint.display,
                isDefault: false,
                isForced: name === "evenOrOdd",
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
        add: parityVariant("evenOrOdd"),
    },

    evenAndOdd: {
        placement: "inside",
        names: {en: "even and odd", cz: "sudé a liché"},
        add: parityVariant("evenAndOdd"),
    },

    even: {
        placement: "inside",
        names: {en: "even", cz: "sudé"},
        add: parityVariant("even"),
    },

    odd: {
        placement: "inside",
        names: {en: "odd", cz: "liché"},
        add: parityVariant("odd"),
    },
} satisfies Record<string, InsideVariant>;
