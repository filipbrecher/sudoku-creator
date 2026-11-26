import { RomanIntersection } from "../../constraints/pair/romanIntersection.js";
import { RomanSum } from "../../constraints/pair/romanSum.js";
import { InsideVariant } from "../variant.js";
import { onEveryNeighborPair, onNeighborPairsOptional } from "./neighborPairs.js";

export const RomanVariants = {
    romanIntersection: {
        placement: "inside",
        names: {en: "roman intersections", cz: "římské průniky"},
        add: onNeighborPairsOptional(RomanIntersection),
    },

    XV: {
        placement: "inside",
        names: {en: "XV", cz: "XV"},
        add: onEveryNeighborPair(RomanSum.XV),
    },

    XVIXV: {
        placement: "inside",
        names: {en: "X+VI+XV", cz: "X+VI+XV"},
        add: onEveryNeighborPair(RomanSum.XVIXV),
    },
} satisfies Record<string, InsideVariant>;
