import { FirstSeen } from "../../constraints/line/firstSeen.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";
import { SudokuError } from "../../errors.js";

function firstSeenVariant(rule: "firstSeenEven" | "secondSeenEven" | "firstSeenOdd" | "secondSeenOdd" | "firstSeenEvenOrFirstOdd" | "secondSeenEvenOrSecondOdd" | "firstSeenEvenFirstOdd" | "firstSeenEvenSecondOdd" | "secondSeenEvenFirstOdd" | "secondSeenEvenSecondOdd" | "secondSeenSameParity" | "firstSeenOtherParity" | "secondSeenOtherParity", constraint: typeof FirstSeen.firstSeenEven | typeof FirstSeen.secondSeenEven | typeof FirstSeen.firstSeenOdd | typeof FirstSeen.secondSeenOdd | typeof FirstSeen.firstSeenEvenOrFirstOdd | typeof FirstSeen.secondSeenEvenOrSecondOdd | typeof FirstSeen.firstSeenEvenFirstOdd | typeof FirstSeen.firstSeenEvenSecondOdd | typeof FirstSeen.secondSeenEvenFirstOdd | typeof FirstSeen.secondSeenEvenSecondOdd | typeof FirstSeen.secondSeenSameParity | typeof FirstSeen.firstSeenOtherParity | typeof FirstSeen.secondSeenOtherParity): OutsideVariant["add"] {
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, hasHintPos, areForced} = ctx;
        let solve: ClueSolve;
        if (hasHintPos) {
            throw new SudokuError("InvalidArgument", "firstSeenVariant", `${rule} can't have a hintPos`);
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
        add: firstSeenVariant("firstSeenEven", FirstSeen.firstSeenEven),
    },

    secondSeenEven: {
        placement: "outside",
        names: {en: "second seen even", cz: "druhé sudé"},
        add: firstSeenVariant("secondSeenEven", FirstSeen.secondSeenEven),
    },

    firstSeenOdd: {
        placement: "outside",
        names: {en: "first seen odd", cz: "první liché"},
        add: firstSeenVariant("firstSeenOdd", FirstSeen.firstSeenOdd),
    },

    secondSeenOdd: {
        placement: "outside",
        names: {en: "second seen odd", cz: "druhé liché"},
        add: firstSeenVariant("secondSeenOdd", FirstSeen.secondSeenOdd),
    },

    firstSeenEvenOrFirstOdd: {
        placement: "outside",
        names: {en: "first seen even or odd", cz: "první liché nebo sudé"},
        add: firstSeenVariant("firstSeenEvenOrFirstOdd", FirstSeen.firstSeenEvenOrFirstOdd),
    },

    secondSeenEvenOrSecondOdd: {
        placement: "outside",
        names: {en: "second seen even or odd", cz: "druhé liché nebo sudé"},
        add: firstSeenVariant("secondSeenEvenOrSecondOdd", FirstSeen.secondSeenEvenOrSecondOdd),
    },

    firstSeenEvenFirstOdd: {
        placement: "outside",
        names: {en: "first seen even and first seen odd", cz: "první sudé a první liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("firstSeenEvenFirstOdd", FirstSeen.firstSeenEvenFirstOdd),
    },

    firstSeenEvenSecondOdd: {
        placement: "outside",
        names: {en: "first seen even and second seen odd", cz: "první sudé a druhé liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("firstSeenEvenSecondOdd", FirstSeen.firstSeenEvenSecondOdd),
    },

    secondSeenEvenFirstOdd: {
        placement: "outside",
        names: {en: "second seen even and first seen odd", cz: "druhé sudé a první liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenEvenFirstOdd", FirstSeen.secondSeenEvenFirstOdd),
    },

    secondSeenEvenSecondOdd: {
        placement: "outside",
        names: {en: "second seen even and second seen odd", cz: "druhé sudé a druhé liché"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenEvenSecondOdd", FirstSeen.secondSeenEvenSecondOdd),
    },

    secondSeenSameParity: {
        placement: "outside",
        names: {en: "second seen same parity", cz: "druhé stejné parity"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenSameParity", FirstSeen.secondSeenSameParity),
    },

    firstSeenOtherParity: {
        placement: "outside",
        names: {en: "first seen other parity", cz: "první opačné parity"},
        canHaveNoGivens: true,
        add: firstSeenVariant("firstSeenOtherParity", FirstSeen.firstSeenOtherParity),
    },

    secondSeenOtherParity: {
        placement: "outside",
        names: {en: "second seen other parity", cz: "druhé opačné parity"},
        canHaveNoGivens: true,
        add: firstSeenVariant("secondSeenOtherParity", FirstSeen.secondSeenOtherParity),
    },
} satisfies Record<string, OutsideVariant>;
