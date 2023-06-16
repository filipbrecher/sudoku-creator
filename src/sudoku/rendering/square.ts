class Square {
    private frame: Frame;
    private td: HTMLElement;
    private masterDiv: HTMLDivElement;

    public readonly y: number;
    public readonly x: number;

    constructor(frame: Frame, td: HTMLElement, masterDiv: HTMLDivElement, y: number, x: number) {
        this.frame = frame;
        this.td = td;
        this.masterDiv = masterDiv;

        this.y = y;
        this.x = x;
    }

    public setBorder(direction: number, width: number, style: string, color: string, doBothSides: boolean = true): void {
        // TODO - sets border of this cell and automatically the same for the according neighboring cell if it isn't outside of range
        //   - according to specified width(none, normal,...), style(dashed,...) and color
        //   - according to priorities (which width is preferred, which color and which style) - the current border styles are
        //     saved here to be able to deal with that stuff


        if (doBothSides) {
            let newY = this.y + Style.XY_DIRS[direction].y;
            let newX = this.x + Style.XY_DIRS[direction].x;
            if (ArrayUtils.isInArray2d(this.frame.sudokuHeight, this.frame.sudokuWidth, newY, newX)) {
                this.frame.squares[newY][newX].setBorder(direction, width, style, color, false);
            }
        }
    }

    public addDiv(div: HTMLDivElement): void {
        // TODO - adds a div to the masterDiv
    }
}