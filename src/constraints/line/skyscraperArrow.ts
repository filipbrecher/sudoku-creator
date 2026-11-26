import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Skyscraper } from "./skyscraper.js";

export const SkyscraperArrow = {
    solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Skyscraper.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Skyscraper.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayArrow(frame, region, hintValues, hintPos);
    },
};
