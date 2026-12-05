import { Frame } from "./frame.js";
import { Layer, Primitive } from "./scene.js";
import { Style } from "./style.js";

// What one CellContent call draws: primitives on one layer, in px from the top-left corner of a cell.
export type CellDrawing = {layer: number, primitives: Primitive[]};

// One drawn cell: where it is in the frame, its numbers, and the methods the displays draw into it with.
export class Square {
    public readonly frame: Frame;

    public readonly y: number;
    public readonly x: number;
    public readonly binary: number | null; // binary
    public readonly fullBinary: number | null;

    // the cell's top-left corner and size in the scene, in px
    public readonly left: number;
    public readonly top: number;
    public readonly height: number;
    public readonly width: number;

    public readonly doRender: boolean; // false outside the render scope: nothing is drawn

    constructor(frame: Frame, y: number, x: number, binary: number | null, fullBinary: number | null, left: number, top: number, doRender: boolean) {
        this.frame = frame;
        this.y = y;
        this.x = x;
        this.binary = binary;
        this.fullBinary = fullBinary;
        this.left = left;
        this.top = top;
        this.height = frame.cellHeight;
        this.width = frame.cellWidth;
        this.doRender = doRender;
    }

    // Sets the line on one side of the cell (dir: Style.TOP, RIGHT, BOTTOM or LEFT); the width only ever grows, the
    // style and color replace the previous ones unless they are Style.PREVIOUS. The neighbour's side is the same line.
    public setBorder(
        dir: number,
        width: number | typeof Style.PREVIOUS,
        style: string | typeof Style.PREVIOUS,
        color: string | typeof Style.PREVIOUS,
    ): void {
        if (this.doRender) {
            this.frame.setEdge(this.y, this.x, dir, width, style, color);
        }
    }

    public setBackgroundColor(color: string): void {
        if (this.doRender) {
            this.frame.add(this, {layer: Layer.background, primitives: [
                {kind: "rect", x: 0, y: 0, width: this.width, height: this.height, paint: {fill: color}},
            ]});
        }
    }

    // content: placed in this cell (its positions are from the cell's top-left corner)
    public addContent(content: CellDrawing): void {
        if (this.doRender) {
            this.frame.add(this, content);
        }
    }
}
