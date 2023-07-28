class Square {
    public frame: Frame;
    private td: HTMLElement;
    private masterDiv: HTMLDivElement;

    public readonly y: number;
    public readonly x: number;
    public readonly binary: number | null; // binary
    public readonly fullBinary: number | null;

    public readonly height: number;
    public readonly width: number;

    public readonly doRender: boolean;

    private border: {width: number, style: string, color: string}[] = [];

    constructor(frame: Frame, td: HTMLElement, masterDiv: HTMLDivElement, y: number, x: number, binary: number | null, fullBinary: number | null, doRender: boolean) {
        this.frame = frame;
        this.td = td;
        this.masterDiv = masterDiv;

        this.y = y;
        this.x = x;
        this.binary = binary;
        this.fullBinary = fullBinary;

        this.height = frame.cellHeight;
        this.width = frame.cellWidth;

        this.doRender = doRender;

        if ( !this.doRender) {
            masterDiv.classList.add("hide");
            return;
        }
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
        // if (dir === Style.TOP) {
        //     let px = GraphicUtils.getPxSize(width);
        //     this.td.style.setProperty("box-shadow", `inset 1px 0, inset 0 1px`);
        //     // this.td.style.setProperty("box-shadow", `inset 0 1px`);
        //     // px = GraphicUtils.getPxSize(-width);
        //     // this.td.style.setProperty("box-shadow", `inset ${px} ${px}`);
        // }
        this.td.style.setProperty(`border-${Style.DIRS_8_NAMES[dir]}-width`, GraphicUtils.getPxSize(width));
    }

    public setBorder(
        dir: number,
        width: number | typeof Style.PREVIOUS,
        style: string | typeof Style.PREVIOUS,
        color: string | typeof Style.PREVIOUS,
        doBothSides: boolean = true
    ): void {
        if ( !this.doRender) {
            return;
        }
        if (width !== Style.PREVIOUS && this.border[dir].width < width) {
            this.setBorderWidth(dir, width);
            this.border[dir].width = width;
        }
        if (style !== Style.PREVIOUS) {
            this.td.style.setProperty(`border-${Style.DIRS_8_NAMES[dir]}-style`, style);
            this.border[dir].style = style;
        }
        if (color !== Style.PREVIOUS) {
            this.td.style.setProperty(`border-${Style.DIRS_8_NAMES[dir]}-color`, color);
            this.border[dir].color = color;
        }

        if (doBothSides) {
            let newY = this.y + Style.DIRS_8_XY[dir].y;
            let newX = this.x + Style.DIRS_8_XY[dir].x;
            let newDir = dir <= 1 ? dir + 2 : dir - 2;
            if (ArrayUtils.isInArray2d(this.frame.sudokuHeight, this.frame.sudokuWidth, newY, newX)) {
                this.frame.squares[newY][newX].setBorder(newDir, width, style, color, false);
            }
        }
    }

    public setBackgroundColor(color: string): void {
        if (this.doRender) {
            this.td.style.setProperty("background-color", color);
        }
    }

    public addContent(div: HTMLDivElement): void {
        if (this.doRender) {
            this.masterDiv.appendChild(div);
        }
    }
}