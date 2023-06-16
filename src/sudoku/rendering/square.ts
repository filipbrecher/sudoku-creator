class Square {
    private frame: Frame;
    private td: HTMLElement;
    private masterDiv: HTMLDivElement;

    public readonly y: number;
    public readonly x: number;

    public readonly height: number;
    public readonly width: number;

    private border: {width: number, style: string, color: string}[] = [];

    constructor(frame: Frame, td: HTMLElement, masterDiv: HTMLDivElement, y: number, x: number) {
        this.frame = frame;
        this.td = td;
        this.masterDiv = masterDiv;

        this.y = y;
        this.x = x;

        this.height = frame.cellHeight;
        this.width = frame.cellWidth;

        for (let i = 0; i < 4; i++) {
            this.border.push({
                width: Style.default.border.width,
                style: Style.default.border.style,
                color: Style.default.border.color
            });
            this.setBorderWidth(i, this.border[i].width);
            this.setBorder(i, this.border[i].width, this.border[i].style, this.border[i].color, false);
        }
    }

    private setBorderWidth(dir: number, width: number): void {
        this.td.style.setProperty(`border-${Style.DIRS_4[dir]}-width`, GraphicUtils.getPxSize(width));
    }

    public setBorder(
        dir: number,
        width: number | typeof Style.PREVIOUS,
        style: string | typeof Style.PREVIOUS,
        color: string | typeof Style.PREVIOUS,
        doBothSides: boolean = true): void {
        // TODO - sets border of this cell
        if (width !== Style.PREVIOUS && this.border[dir].width < width) {
            this.setBorderWidth(dir, width);
            this.border[dir].width = width;
        }
        if (style !== Style.PREVIOUS) {
            this.td.style.setProperty(`border-${Style.DIRS_4[dir]}-style`, style);
            this.border[dir].style = style;
        }
        if (color !== Style.PREVIOUS) {
            this.td.style.setProperty(`border-${Style.DIRS_4[dir]}-color`, color);
            this.border[dir].color = color;
        }

        if (doBothSides) {
            let newY = this.y + Style.XY_DIRS[dir].y;
            let newX = this.x + Style.XY_DIRS[dir].x;
            if (ArrayUtils.isInArray2d(this.frame.sudokuHeight, this.frame.sudokuWidth, newY, newX)) {
                this.frame.squares[newY][newX].setBorder(dir, width, style, color, false);
            }
        }
    }

    public setBackgroundColor(color: string): void {
        this.td.style.setProperty("background-color", color);
        // TODO
    }

    public addContent(div: HTMLDivElement): void {
        this.masterDiv.appendChild(div);
    }
}