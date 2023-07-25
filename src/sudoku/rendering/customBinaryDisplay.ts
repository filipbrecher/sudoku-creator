class CustomBinaryDisplay {
    private _display: BinaryDisplay;
    private region: number[]; // cellIds

    constructor(
        display: BinaryDisplay,
        region: number[]
    ) {
        this._display = display;
        this.region = region;
    }

    public getXYRegion(masterWidth: number): [number, number][] {
        return ArrayUtils.createArrayXYFrom1d(this.region, masterWidth);
    }

    public display(square: Square, isNotSameInTask: boolean, notRenderOne: boolean): void {
        this._display(square, isNotSameInTask, notRenderOne);
    }

    public deepcopy(): CustomBinaryDisplay {
        return new CustomBinaryDisplay(this._display, this.region);
    }
}
