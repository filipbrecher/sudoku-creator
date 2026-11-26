import { Antikropki } from "../../constraints/pair/antikropki.js";
import { DoubleKropki } from "../../constraints/pair/doubleKropki.js";
import { FadedKropki } from "../../constraints/pair/fadedKropki.js";
import { Kropki } from "../../constraints/pair/kropki.js";
import { KropkiSquared } from "../../constraints/pair/kropkiSquared.js";
import { TwoThreeKropki } from "../../constraints/pair/twoThreeKropki.js";
import { InsideVariant } from "../variant.js";
import { onEveryNeighborPair } from "./neighborPairs.js";

export const KropkiVariants = {
    kropki: {
        placement: "inside",
        names: {en: "kropki", cz: "kropki"},
        canHaveNoGivens: true,
        add: onEveryNeighborPair(Kropki),
    },

    antikropki: {
        placement: "inside",
        names: {en: "antikropki", cz: "antikropki"},
        add: onEveryNeighborPair(Antikropki),
    },

    fadedKropki: {
        placement: "inside",
        names: {en: "faded kropki", cz: "vybledlé kropki"},
        add: onEveryNeighborPair(FadedKropki),
    },

    twoThreeKropki: {
        placement: "inside",
        names: {en: "2+3* kropki", cz: "2+3* kropki"},
        add: onEveryNeighborPair(TwoThreeKropki),
    },

    doubleKropki: {
        placement: "inside",
        names: {en: "double kropki", cz: "dvojnásobné kropki"},
        add: onEveryNeighborPair(DoubleKropki),
    },

    kropkiSquared: {
        placement: "inside",
        names: {en: "kropki squared", cz: "kropki na druhou"},
        canHaveNoGivens: true,
        add: onEveryNeighborPair(KropkiSquared),
    },
} satisfies Record<string, InsideVariant>;
