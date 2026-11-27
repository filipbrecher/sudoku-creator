import { Skyscraper } from "../../constraints/line/skyscraper.js";
import { SkyscraperFirstHidden } from "../../constraints/line/skyscraperFirstHidden.js";
import { SkyscraperVisible } from "../../constraints/line/skyscraperVisible.js";
import { XSkyscraperVisible } from "../../constraints/line/xSkyscraperVisible.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueDisplay, ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

const constraints = {
    skyscraper: Skyscraper,
    skyscraperVisible: SkyscraperVisible,
    skyscraperFirstHidden: SkyscraperFirstHidden,
    xSkyscraperVisible: XSkyscraperVisible,
};

function skyscraperVariant(name: keyof typeof constraints): OutsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos, areForced} = ctx;
        let solve: ClueSolve;
        let display: ClueDisplay | null;
        let skyscraperIsDefault = name !== "xSkyscraperVisible" && hasHintPos;
        hintPos = name === "xSkyscraperVisible" ? null : hintPos;
        diagonalHintPos = name === "xSkyscraperVisible" ? null : diagonalHintPos;

        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        display = constraint.display;
        sudoku.addClues(regions, {
            solve,
            levels,
            display,
            isDefault: skyscraperIsDefault,
            isForced: areForced,
            hasHint: true,
            removePriority,
        }, {hintPos});
        sudoku.addClues(diagonalRegions, {
            solve: constraint.solveDigitsRepeat,
            levels,
            display,
            isDefault: skyscraperIsDefault,
            isForced: areForced,
            hasHint: true,
            removePriority,
        }, {hintPos: diagonalHintPos});
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

export const SkyscraperVariants = {
    skyscraper: {
        placement: "outside",
        names: {en: "skyscraper", cz: "mrakodrapy"},
        add: skyscraperVariant("skyscraper"),
    },

    skyscraperVisible: {
        placement: "outside",
        names: {en: "visible skyscraper", cz: "viditelné mrakodrapy"},
        add: skyscraperVariant("skyscraperVisible"),
    },

    skyscraperFirstHidden: {
        placement: "outside",
        names: {en: "first hidden skyscraper", cz: "první skryté mrakodrapy"},
        canHaveNoGivens: true,
        add: skyscraperVariant("skyscraperFirstHidden"),
    },

    xSkyscraperVisible: {
        placement: "outside",
        names: {en: "X visible skyscraper", cz: "X viditelné mrakodrapy"},
        add: skyscraperVariant("xSkyscraperVisible"),
    },
} satisfies Record<string, OutsideVariant>;
