class CustomDisplay {
    private _display: RegionHintDisplay;

    private region: number[]; // cellIds

    constructor(
        display: RegionHintDisplay,
        region: number[]
    ) {
        this._display = display;
        this.region = region;
    }

    public display(frame: Frame): void {
        let region = ArrayUtils.createArrayXYFrom1d(this.region, frame.sudokuWidth);
        this._display(frame, region, null, null);
    }

    public deepcopy(): CustomDisplay {
        return new CustomDisplay(this._display, this.region);
    }
}