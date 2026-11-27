import { ClueDisplay } from "../model/types.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Frame } from "./frame.js";

// A display that draws something over a region of the sudoku (e.g. a grey background), not tied to a clue.
export class CustomDisplay {
    public readonly displayFunction: ClueDisplay;
    public readonly region: number[]; // cellIds
    public readonly parameters: any[] | null; // any must not be null

    constructor(
        display: ClueDisplay,
        region: number[],
        parameters: any[] | null,
    ) {
        this.displayFunction = display;
        this.region = region;
        this.parameters = parameters;
    }

    public display(frame: Frame): void {
        let region = ArrayUtils.createArrayXYFrom1d(this.region, frame.sudokuWidth);
        this.displayFunction(frame, region, null, null, this.parameters);
    }

    public deepcopy(): CustomDisplay {
        return new CustomDisplay(this.displayFunction, this.region, this.parameters); // shouldn't be a problem not deep-copying parameters
    }
}