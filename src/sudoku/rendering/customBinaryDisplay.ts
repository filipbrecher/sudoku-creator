import { BinaryDisplay } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { Square } from "./square.js";

export class CustomBinaryDisplay {
    private _display: BinaryDisplay;
    private region: number[]; // cellIds
    private parameters: any[] | null; // any must not be null

    constructor(
        display: BinaryDisplay,
        region: number[],
        parameters: any[] | null,
    ) {
        this._display = display;
        this.region = region;
        this.parameters = parameters;
    }

    public getXYRegion(masterWidth: number): [number, number][] {
        return ArrayUtils.createArrayXYFrom1d(this.region, masterWidth);
    }

    public display(square: Square, isNotSameInTask: boolean, notRenderOne: boolean): void {
        this._display(square, isNotSameInTask, notRenderOne, this.parameters);
    }

    public deepcopy(): CustomBinaryDisplay {
        return new CustomBinaryDisplay(this._display, this.region, this.parameters); // shouldn't be a problem not deep-copying parameters
    }
}
