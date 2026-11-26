import { Product } from "../../constraints/pair/product.js";
import { Quotient } from "../../constraints/pair/quotient.js";
import { InsideVariant } from "../variant.js";
import { onNeighborPairsOptional } from "./neighborPairs.js";

export const ProductQuotientVariants = {
    product: {
        placement: "inside",
        names: {en: "products", cz: "součiny"},
        canHaveNoGivens: true,
        add: onNeighborPairsOptional(Product),
    },

    quotient: {
        placement: "inside",
        names: {en: "quotients", cz: "podíly"},
        canHaveNoGivens: true,
        add: onNeighborPairsOptional(Quotient),
    },
} satisfies Record<string, InsideVariant>;
