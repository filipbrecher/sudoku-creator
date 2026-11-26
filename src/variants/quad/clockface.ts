import { Clockface } from "../../constraints/quad/clockface.js";
import { InsideVariant } from "../variant.js";
import { onEveryQuad } from "./quadSum.js";

export const ClockfaceVariants = {
    clockface: {
        placement: "inside",
        names: {en: "clockfaces ○↻ ●↺", cz: "ciferníky ○↻ ●↺"},
        add: onEveryQuad(Clockface),
    },
} satisfies Record<string, InsideVariant>;
