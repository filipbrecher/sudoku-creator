import { State } from "../model/state.js";
import { Layer, LineDash, moved, Owner, Primitive, Scene, SceneItem } from "./scene.js";
import { CellDrawing, Square } from "./square.js";
import { Style } from "./style.js";

type Edge = {width: number, style: string, color: string};

// an item drawn in a cell (cell: its id)
export type DrawnItem = {cell: number, item: SceneItem};

// The drawing of one State: a grid of Squares the displays draw into, collected into a Scene.
// Cell (y, x) of the render scope is at (x * cellWidth, y * cellHeight) after the render margin; the lines between
// cells are centered on the cells' edges.
export class Frame {
    public readonly state: State;

    public readonly sudokuHeight: number;
    public readonly sudokuWidth: number;

    public readonly cellHeight: number;
    public readonly cellWidth: number;

    public readonly squares: Square[][];
    public readonly margin: number[]; // [top, right, bottom, left], in cells


    // who the next drawn items belong to (set by the Renderer before each display)
    public owner: Owner = {kind: "grid"};

    private readonly height: number; // of the drawn area (render scope and margin), in px
    private readonly width: number;
    private readonly scope: {from: {y: number, x: number}, to: {y: number, x: number}};
    private readonly items: SceneItem[][]; // by cell id
    // the lines on the cells' top (horizontal[y][x]: above cell (y, x), y up to sudokuHeight) and left edges
    private readonly horizontal: (Edge | null)[][];
    private readonly vertical: (Edge | null)[][];
    private captured: DrawnItem[] | null = null; // what is drawn while capturing (see capture)

    // margin: [top, right, bottom, left], in cells
    constructor(state: State, cellHeight: number, cellWidth: number, margin: number[]) {
        this.state = state;
        this.sudokuHeight = state.sudoku.height;
        this.sudokuWidth = state.sudoku.width;
        this.cellHeight = cellHeight;
        this.cellWidth = cellWidth;
        this.margin = margin;

        let renderScope = state.sudoku.renderScope;
        this.scope = renderScope !== null ? renderScope : {from: {y: 0, x: 0}, to: {y: this.sudokuHeight - 1, x: this.sudokuWidth - 1}};
        let scopeHeight = this.scope.to.y - this.scope.from.y + 1;
        let scopeWidth = this.scope.to.x - this.scope.from.x + 1;
        this.height = (scopeHeight + margin[0] + margin[2]) * cellHeight;
        this.width = (scopeWidth + margin[1] + margin[3]) * cellWidth;
        let top = margin[0] * cellHeight;
        let left = margin[3] * cellWidth;

        this.items = [];
        this.squares = [];
        for (let y = 0; y < this.sudokuHeight; y++) {
            let squareRow = [];
            for (let x = 0; x < this.sudokuWidth; x++) {
                let id = y * this.sudokuWidth + x;
                let doRender = y >= this.scope.from.y && y <= this.scope.to.y && x >= this.scope.from.x && x <= this.scope.to.x;
                squareRow.push(new Square(this, y, x, state.board[id], state.fullBinaries[id],
                    left + (x - this.scope.from.x) * cellWidth, top + (y - this.scope.from.y) * cellHeight, doRender));
                this.items.push([]);
            }
            this.squares.push(squareRow);
        }
        this.horizontal = [];
        for (let y = 0; y <= this.sudokuHeight; y++) {
            this.horizontal.push(new Array(this.sudokuWidth).fill(null));
        }
        this.vertical = [];
        for (let y = 0; y < this.sudokuHeight; y++) {
            this.vertical.push(new Array(this.sudokuWidth + 1).fill(null));
        }
    }

    public add(square: Square, content: CellDrawing): void {
        const cell = square.y * this.sudokuWidth + square.x;
        for (const primitive of content.primitives) {
            const item: SceneItem = {primitive: moved(primitive, square.left, square.top), owner: this.owner, layer: content.layer};
            this.items[cell].push(item);
            this.captured?.push({cell, item});
        }
    }

    // draws, and returns the items it drew in the cells (with absolute positions; not the lines between cells)
    public capture(draw: () => void): DrawnItem[] {
        const before = this.captured;
        this.captured = [];
        try {
            draw();
            return this.captured;
        } finally {
            this.captured = before;
        }
    }

    // takes back an item drawn in a cell (see capture)
    public remove({cell, item}: DrawnItem): void {
        const at = this.items[cell].indexOf(item);
        if (at !== -1) {
            this.items[cell].splice(at, 1);
        }
    }

    // draws a primitive with absolute positions in a cell's items (it belongs to the current owner)
    public addAt(cell: number, primitive: Primitive, layer: number): void {
        this.items[cell].push({primitive, owner: this.owner, layer});
    }

    public setEdge(y: number, x: number, dir: number, width: number | null, style: string | null, color: string | null): void {
        let edges: (Edge | null)[][];
        switch (dir) {
            case Style.TOP: edges = this.horizontal; break;
            case Style.BOTTOM: edges = this.horizontal; y += 1; break;
            case Style.LEFT: edges = this.vertical; break;
            case Style.RIGHT: edges = this.vertical; x += 1; break;
            default: return;
        }
        let edge = edges[y][x] ?? {width: Style.default.border.width, style: Style.default.border.style, color: Style.default.border.color};
        if (width !== null && edge.width < width) {
            edge.width = width;
        }
        if (style !== null) {
            edge.style = style;
        }
        if (color !== null) {
            edge.color = color;
        }
        edges[y][x] = edge;
    }

    public toScene(): Scene {
        let items: SceneItem[] = [];
        const grid: Owner = {kind: "grid"};
        const first = this.squares[this.scope.from.y][this.scope.from.x];
        const scopeHeight = (this.scope.to.y - this.scope.from.y + 1) * this.cellHeight;
        const scopeWidth = (this.scope.to.x - this.scope.from.x + 1) * this.cellWidth;
        items.push({owner: grid, layer: Layer.background, primitive:
            {kind: "rect", x: first.left, y: first.top, width: scopeWidth, height: scopeHeight, paint: {fill: Style.color.white}}});

        let widest = 0;
        for (const line of this.edgeLines()) {
            items.push({owner: grid, layer: Layer.border, primitive: line});
            widest = Math.max(widest, line.kind === "path" ? line.paint.width ?? 0 : 0);
        }
        for (const cellItems of this.items) {
            items.push(...cellItems);
        }
        // the outer lines stick out by half their width
        return {left: -widest / 2, top: -widest / 2, height: this.height + widest, width: this.width + widest, items};
    }

    // the lines between cells, joined into one line where neighbouring edges look the same
    private edgeLines(): Primitive[] {
        let lines: Primitive[] = [];
        const {from, to} = this.scope;
        const run = (edges: (Edge | null)[], fixed: number, start: number, end: number, horizontal: boolean) => {
            let i = start;
            while (i <= end) {
                let edge = edges[i];
                if (edge === null || edge.width === 0) {
                    i++;
                    continue;
                }
                let j = i;
                while (j + 1 <= end && Frame.sameEdge(edges[j + 1], edge)) {
                    j++;
                }
                let a = first(i, horizontal);
                let b = first(j + 1, horizontal);
                let points: [number, number][] = horizontal ? [[a, fixed], [b, fixed]] : [[fixed, a], [fixed, b]];
                lines.push({kind: "path", points, closed: false, paint: {stroke: edge.color, width: edge.width, dash: Frame.dash(edge.style), cap: "square"}});
                i = j + 1;
            }
        };
        const left = this.squares[from.y][from.x].left;
        const top = this.squares[from.y][from.x].top;
        const first = (i: number, horizontal: boolean) => horizontal ? left + (i - from.x) * this.cellWidth : top + (i - from.y) * this.cellHeight;
        for (let y = from.y; y <= to.y + 1; y++) {
            run(this.horizontal[y], top + (y - from.y) * this.cellHeight, from.x, to.x, true);
        }
        for (let x = from.x; x <= to.x + 1; x++) {
            let column = this.vertical.map(row => row[x]);
            run(column, left + (x - from.x) * this.cellWidth, from.y, to.y, false);
        }
        return lines;
    }

    private static sameEdge(a: Edge | null, b: Edge): boolean {
        return a !== null && a.width === b.width && a.style === b.style && a.color === b.color;
    }

    private static dash(style: string): LineDash {
        return style === Style.border.style.dashed ? "dashed" : style === Style.border.style.dotted ? "dotted" : "solid";
    }
}
