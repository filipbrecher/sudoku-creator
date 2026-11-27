import { BinaryDisplay } from "../model/types.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Square } from "./square.js";

// A display that replaces how the numbers of some cells are drawn (e.g. symbols instead of numbers).
export class CustomBinaryDisplay {
    public readonly displayFunction: BinaryDisplay;
    public readonly region: number[]; // cellIds
    public readonly parameters: any[] | null; // any must not be null

    constructor(
        display: BinaryDisplay,
        region: number[],
        parameters: any[] | null,
    ) {
        this.displayFunction = display;
        this.region = region;
        this.parameters = parameters;
    }

    public getXYRegion(masterWidth: number): [number, number][] {
        return ArrayUtils.createArrayXYFrom1d(this.region, masterWidth);
    }

    public display(square: Square, isNotSameInTask: boolean, notRenderOne: boolean): void {
        this.displayFunction(square, isNotSameInTask, notRenderOne, this.parameters);
    }

    public deepcopy(): CustomBinaryDisplay {
        return new CustomBinaryDisplay(this.displayFunction, this.region, this.parameters); // shouldn't be a problem not deep-copying parameters
    }
}
