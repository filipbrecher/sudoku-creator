import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { HintFormats } from "../hintFormat.js";
import { Killer } from "../region/killer.js";

// the hint is the sum of the cells of the region next to it (Killer's logic); the outside sum variants choose the region
export const OutsideSum = {
    hint: HintFormats.count,
    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Killer.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Killer.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
    },
};
