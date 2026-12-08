import { ResolvedLevels } from "../../engine/levels.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { HintFormats } from "../hintFormat.js";

// first half of binaries is the first region, second half is the second region, digits are the same on the same positions
export const Clone = {
    hint: HintFormats.none,
    logic: {
        solve(binaries: number[]): void {
            let half = Math.floor(binaries.length / 2);
            for (let i = 0; i < half; i++) {
                binaries[half + i] &= binaries[i];
                binaries[i] &= binaries[half + i];
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Clone.logic.solve(binaries);
    },

    // the region is actually two regions joined together
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (region.length % 2 === 1) {
            return;
        }
        Display.outskirt.region.displayRegion(frame, region.slice(0, region.length / 2), null, Style.border.style.solid);
        Display.outskirt.region.displayRegion(frame, region.slice(region.length / 2), null, Style.border.style.solid);
    },
};
