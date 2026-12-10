import { FirstSeen } from "../../constraints/line/firstSeen.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";
import { SudokuError } from "../../errors.js";

const constraints = {
    firstSeenEven: FirstSeen.firstSeenEven,
    secondSeenEven: FirstSeen.secondSeenEven,
    firstSeenOdd: FirstSeen.firstSeenOdd,
    secondSeenOdd: FirstSeen.secondSeenOdd,
    firstSeenEvenOrFirstOdd: FirstSeen.firstSeenEvenOrFirstOdd,
    secondSeenEvenOrSecondOdd: FirstSeen.secondSeenEvenOrSecondOdd,
    firstSeenEvenFirstOdd: FirstSeen.firstSeenEvenFirstOdd,
    firstSeenEvenSecondOdd: FirstSeen.firstSeenEvenSecondOdd,
    secondSeenEvenFirstOdd: FirstSeen.secondSeenEvenFirstOdd,
    secondSeenEvenSecondOdd: FirstSeen.secondSeenEvenSecondOdd,
    secondSeenSameParity: FirstSeen.secondSeenSameParity,
    firstSeenOtherParity: FirstSeen.firstSeenOtherParity,
    secondSeenOtherParity: FirstSeen.secondSeenOtherParity,
};

function firstSeenVariant(name: keyof typeof constraints): OutsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, hasHintPos, areForced} = ctx;
        let solve: ClueSolve;
        if (hasHintPos) {
            throw new SudokuError("InvalidArgument", "firstSeenVariant", `${name} can't have a hintPos`);
        }
        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        sudoku.addClues(regions, {
            solve,
            levels,
            display: FirstSeen.display,
            isDefault: false,
            isForced: areForced,
            hasHint: true,
            removePriority,
        });
        // DOESN'T WORK WITH DIAGONAL REGIONS
        diagonalRegions = [];
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

export const FirstSeenVariants = {
    firstSeenEven: {
        placement: "outside",
        names: {en: "first seen even", cz: "první sudé"},
        add: firstSeenVariant("firstSeenEven"),
    },

    secondSeenEven: {
        placement: "outside",
        names: {en: "second seen even", cz: "druhé sudé"},
        add: firstSeenVariant("secondSeenEven"),
    },

    firstSeenOdd: {
        placement: "outside",
        names: {en: "first seen odd", cz: "první liché"},
        add: firstSeenVariant("firstSeenOdd"),
    },

    secondSeenOdd: {
        placement: "outside",
        names: {en: "second seen odd", cz: "druhé liché"},
        add: firstSeenVariant("secondSeenOdd"),
    },

    firstSeenEvenOrFirstOdd: {
        placement: "outside",
        names: {en: "first seen even or odd", cz: "první liché nebo sudé"},
        add: firstSeenVariant("firstSeenEvenOrFirstOdd"),
    },

    secondSeenEvenOrSecondOdd: {
        placement: "outside",
        names: {en: "second seen even or odd", cz: "druhé liché nebo sudé"},
        add: firstSeenVariant("secondSeenEvenOrSecondOdd"),
    },

    firstSeenEvenFirstOdd: {
        placement: "outside",
        names: {en: "first seen even and first seen odd", cz: "první sudé a první liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("firstSeenEvenFirstOdd"),
    },

    firstSeenEvenSecondOdd: {
        placement: "outside",
        names: {en: "first seen even and second seen odd", cz: "první sudé a druhé liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("firstSeenEvenSecondOdd"),
    },

    secondSeenEvenFirstOdd: {
        placement: "outside",
        names: {en: "second seen even and first seen odd", cz: "druhé sudé a první liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenEvenFirstOdd"),
    },

    secondSeenEvenSecondOdd: {
        placement: "outside",
        names: {en: "second seen even and second seen odd", cz: "druhé sudé a druhé liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenEvenSecondOdd"),
    },

    secondSeenSameParity: {
        placement: "outside",
        names: {en: "second seen same parity", cz: "druhé stejné parity"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenSameParity"),
    },

    firstSeenOtherParity: {
        placement: "outside",
        names: {en: "first seen other parity", cz: "první opačné parity"},
        canHaveNoGivens: true,
        add: firstSeenVariant("firstSeenOtherParity"),
    },

    secondSeenOtherParity: {
        placement: "outside",
        names: {en: "second seen other parity", cz: "druhé opačné parity"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenOtherParity"),
    },
} satisfies Record<string, OutsideVariant>;
