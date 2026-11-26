import { ClueDisplay } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { Frame } from "./frame.js";

export class CustomDisplay {
    private _display: ClueDisplay;
    private region: number[]; // cellIds
    private parameters: any[] | null; // any must not be null

    constructor(
        display: ClueDisplay,
        region: number[],
        parameters: any[] | null,
    ) {
        this._display = display;
        this.region = region;
        this.parameters = parameters;
    }

    public display(frame: Frame): void {
        let region = ArrayUtils.createArrayXYFrom1d(this.region, frame.sudokuWidth);
        this._display(frame, region, null, null, this.parameters);
    }

    public deepcopy(): CustomDisplay {
        return new CustomDisplay(this._display, this.region, this.parameters); // shouldn't be a problem not deep-copying parameters
    }
}