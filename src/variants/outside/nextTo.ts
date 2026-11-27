import { OutsideVariant } from "../variant.js";
import { sandwichVariant } from "./sandwich.js";

export const NextToVariants = {
    nextToSmallest: {
        placement: "outside",
        names: {en: "next to smallest", cz: "vedle nejmenšího"},
        canHaveNoGivens: true,
        add: sandwichVariant("nextToSmallest"),
    },

    nextToBiggest: {
        placement: "outside",
        names: {en: "next to biggest", cz: "vedle největšího"},
        canHaveNoGivens: true,
        add: sandwichVariant("nextToBiggest"),
    },
} satisfies Record<string, OutsideVariant>;
