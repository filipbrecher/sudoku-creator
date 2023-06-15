class Cell {
    private frame: Frame;
    private td: HTMLElement;

    public readonly y: number;
    public readonly x: number;

    constructor(frame: Frame, td: HTMLElement, y: number, x: number) {
        this.frame = frame;
        this.td = td;

        this.y = y;
        this.x = x;
    }


}