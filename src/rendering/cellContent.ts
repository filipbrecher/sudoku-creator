import { GraphicUtils } from "../utils/graphicUtils.js";
import { Layer, Point, Primitive, Rotation } from "./scene.js";
import { ShapeOutlines } from "./shapeOutlines.js";
import { CellDrawing, Square } from "./square.js";
import { Style } from "./style.js";

// Options of the CellContent methods; a missing or null option gets its default (see Style.default).
export type TextOptions = {
    color?: string | null;
    fontWeight?: string | null;
    rotation?: number | null;
    textShadow?: boolean | null;
    shadowColor?: string | null;
    textMultiplier?: number | null;
    scaleText?: boolean | null;
};
export type CellTextOptions = TextOptions & {centerMultiText?: boolean | null};
export type OutskirtTextOptions = TextOptions & {bgColor?: string | null, sizeMultiplier?: number | null};

export type ShapeOptions = {
    borderColor?: string | null;
    borderWidth?: number | null;
    rotation?: number | null;
    shapeMultiplier?: number | null;
};
export type CellShapeOptions = ShapeOptions & {opacity?: number | null};
export type OutskirtShapeOptions = ShapeOptions & {sizeMultiplier?: number | null};

export type LineGeometry = {
    lengthDown: number; // in cell heights
    lengthRight: number; // in cell widths
    moveDown: number; // in cell heights; by default the line starts at the center of the cell
    moveRight: number; // in cell widths
};
export type LineOptions = {
    type?: string | null;
    width?: number | null;
    color?: string | null;
    style?: string | null;
    opacity?: number | null;
};

export type OutskirtRegionOptions = {
    borderWidth?: number | null;
    borderStyle?: string | null;
    borderColor?: string | null;
};

// A box in px, from the top-left corner of the cell.
type Box = {left: number, top: number, height: number, width: number};

// What the displays draw into a Square: text, shapes, lines and cage lines, in the cell or at its edges and corners.
// The square only gives the size: what is drawn is placed relative to the square it is added to (Square.addContent).
// "Outskirt" things sit inside the cell at a side or corner (dir: Style.TOP ... Style.BOTTOM_LEFT or Style.CENTER),
// "border" things are centered on that side or corner.
export class CellContent {

    // TEXT

    // the width of a line that the page drew as a CSS border: whole px, at least 1 (as the browser draws borders)
    private static borderWidth(width: number): number {
        return width <= 0 ? 0 : width < 1 ? 1 : Math.floor(width);
    }

    private static rotation(degrees: number, box: Box): Rotation | undefined {
        return degrees === 0 ? undefined : {degrees, center: [box.left + box.width / 2, box.top + box.height / 2]};
    }

    // one text centered in the box; the box is first scaled by textMultiplier around its center
    private static singleText(box: Box, text: number | string, options: TextOptions = {}): Primitive[] {
        let {color = null, fontWeight = null, rotation = null, textShadow = null, shadowColor = null, textMultiplier = null, scaleText = null} = options;
        text = text.toString();
        color ??= Style.default.text.color;
        fontWeight ??= Style.default.text.fontWeight;
        textMultiplier ??= 1;
        scaleText ??= true;
        let height = box.height * textMultiplier;
        let width = box.width * textMultiplier;
        let size = GraphicUtils.getTextInWrapperSize(height, width, text, scaleText);
        let halo = textShadow ? {color: shadowColor ?? Style.default.text.shadowColor, width: Style.default.text.shadowWidth * Math.min(height, width)} : undefined;
        return [{kind: "text", center: [box.left + box.width / 2, box.top + box.height / 2], text, size, color,
            bold: fontWeight === Style.text.fontWeight.bold, halo, rotation: CellContent.rotation(rotation ?? 0, box)}];
    }

    // more texts in a grid, in 85% of the box: the grid is as many columns wide as high (2x2 for 3 or 4 texts),
    // with centerMultiText the rows that aren't needed are left out
    private static multiText(box: Box, texts: (number | string)[], options: CellTextOptions = {}): Primitive[] {
        const {color = null, fontWeight = null, textShadow = null, shadowColor = null} = options;
        let {rotation = null, textMultiplier = null, scaleText = null, centerMultiText = null} = options;
        textMultiplier ??= 1.2;
        scaleText ??= true;
        const sizeMultiplier = 0.85;
        let gridSize = Math.ceil(Math.sqrt(texts.length));
        let gridRows = centerMultiText ? Math.ceil(texts.length / gridSize) : gridSize;
        let gridCellHeight = box.height / gridSize * sizeMultiplier;
        let gridCellWidth = box.width / gridSize * sizeMultiplier;
        let rowHeight = box.height * sizeMultiplier / gridRows;
        let top = box.top + box.height * (1 - sizeMultiplier) / 2;
        let left = box.left + box.width * (1 - sizeMultiplier) / 2;
        let halo = textShadow ? {color: shadowColor ?? Style.default.text.shadowColor, width: Style.default.text.shadowWidth * Math.min(box.height, box.width)} : undefined;
        let primitives: Primitive[] = [];
        for (let i = 0; i < texts.length; i++) {
            let text = texts[i].toString();
            let column = i % gridSize;
            let row = Math.floor(i / gridSize);
            let size = GraphicUtils.getTextInWrapperSize(gridCellHeight, gridCellWidth, text, scaleText) * textMultiplier;
            primitives.push({kind: "text", center: [left + (column + 0.5) * gridCellWidth, top + (row + 0.5) * rowHeight], text, size,
                color: color ?? Style.default.text.color, bold: (fontWeight ?? Style.default.text.fontWeight) === Style.text.fontWeight.bold,
                halo, rotation: CellContent.rotation(rotation ?? 0, box)});
        }
        return primitives;
    }

    private static text(box: Box, text: (number | string)[] | (number | string), options: CellTextOptions = {}): Primitive[] {
        return Array.isArray(text) ? CellContent.multiText(box, text, options) : CellContent.singleText(box, text, options);
    }

    // a text with a rounded background (bgColor) in a small box
    private static boxedText(box: Box, text: (number | string)[] | (number | string), options: OutskirtTextOptions): Primitive[] {
        const {color = null, fontWeight = null, rotation = null, textShadow = null, shadowColor = null, textMultiplier = null, scaleText = null} = options;
        let bgColor = options.bgColor ?? Style.default.text.bgColor;
        let primitives: Primitive[] = [];
        if (bgColor !== Style.color.transparent) {
            primitives.push({kind: "rect", x: box.left, y: box.top, width: box.width, height: box.height,
                rx: box.width * 0.3, ry: box.height * 0.3, paint: {fill: bgColor}});
        }
        primitives.push(...CellContent.text(box, text, {color, fontWeight, rotation, textShadow, shadowColor, textMultiplier, scaleText}));
        return primitives;
    }

    public static getText(square: Square, text: (number | string)[] | (number | string), options: CellTextOptions = {}): CellDrawing {
        return {layer: Array.isArray(text) ? Layer.multiText : Layer.text, primitives: CellContent.text(CellContent.cellBox(square), text, options)};
    }

    public static getOutskirtText(square: Square, dir: number, text: (number | string)[] | (number | string), options: OutskirtTextOptions = {}): CellDrawing {
        let box = CellContent.outskirtBox(square, dir, options.sizeMultiplier ?? 0.3);
        return {layer: Layer.text, primitives: CellContent.boxedText(box, text, {...options, textMultiplier: options.textMultiplier ?? 1.4})};
    }

    public static getBorderText(square: Square, dir: number, text: (number | string)[] | (number | string), options: OutskirtTextOptions = {}): CellDrawing {
        let box = CellContent.borderBox(square, dir, options.sizeMultiplier ?? 0.4);
        return {layer: Layer.text, primitives: CellContent.boxedText(box, text, {...options, textMultiplier: options.textMultiplier ?? 1.4})};
    }

    // REGION

    // a cage line around cells (in cells from this square: [down, right]), a fixed distance inside their outline: one
    // closed path per loop of the outline (also around holes), so that its dashes go on around the corners. Cells
    // that only touch at a corner get loops of their own there.
    public static getRegionOutline(square: Square, cells: [number, number][], options: OutskirtRegionOptions = {}): CellDrawing {
        let bWidth = options.borderWidth ?? Style.default.outskirtRegion.bWidth;
        let bStyle = options.borderStyle ?? Style.default.outskirtRegion.bStyle;
        let bColor = options.borderColor ?? Style.default.outskirtRegion.bColor;
        if (bWidth <= 0 || cells.length === 0) {
            return {layer: Layer.line, primitives: []};
        }
        let borderDistance = square.height < 15 || square.width < 15 ? 0 : 2;
        let distance = borderDistance + bWidth * 1.5; // from the cells' edges to the line's middle
        let dash = bStyle === Style.border.style.dashed ? "dashed" as const : bStyle === Style.border.style.dotted ? "dotted" as const : "solid" as const;
        let primitives: Primitive[] = CellContent.outlineLoops(cells).map(loop => {
            let points: Point[] = loop.map(({corner: [down, right], normal: [nx, ny]}) =>
                [right * square.width + nx * distance, down * square.height + ny * distance]);
            return {kind: "path", points, closed: true, paint: {stroke: bColor, width: bWidth, dash}};
        });
        return {layer: Layer.line, primitives};
    }

    // the loops of the outline of cells ([down, right]; a cell spans its corner to corner + [1, 1]), going round with
    // the cells on the right; at each turn, the corner and the direction to move it in to get inside (the sum of the
    // two sides' normals)
    private static outlineLoops(cells: [number, number][]): {corner: [number, number], normal: [number, number]}[][] {
        const key = (down: number, right: number) => `${down},${right}`;
        const inside = new Set(cells.map(([down, right]) => key(down, right)));
        // the sides with no cell of the region beyond them, as steps [from, to] in corners ([down, right])
        type Step = {from: [number, number], to: [number, number]};
        const steps: Step[] = [];
        for (const [d, r] of cells) {
            if ( !inside.has(key(d - 1, r))) steps.push({from: [d, r], to: [d, r + 1]}); // top, going right
            if ( !inside.has(key(d, r + 1))) steps.push({from: [d, r + 1], to: [d + 1, r + 1]}); // right, going down
            if ( !inside.has(key(d + 1, r))) steps.push({from: [d + 1, r + 1], to: [d + 1, r]}); // bottom, going left
            if ( !inside.has(key(d, r - 1))) steps.push({from: [d + 1, r], to: [d, r]}); // left, going up
        }
        const from = new Map<string, Step[]>();
        for (const step of steps) {
            const k = key(...step.from);
            from.set(k, [...(from.get(k) ?? []), step]);
        }
        const direction = (step: Step): [number, number] => [step.to[0] - step.from[0], step.to[1] - step.from[1]];
        const used = new Set<Step>();
        const loops: {corner: [number, number], normal: [number, number]}[][] = [];
        for (const first of steps) {
            if (used.has(first)) {
                continue;
            }
            const loop: Step[] = [];
            let step = first;
            while ( !used.has(step)) {
                used.add(step);
                loop.push(step);
                const [dd, dr] = direction(step);
                const next = (from.get(key(...step.to)) ?? []).filter(candidate => !used.has(candidate) || candidate === first);
                // where two loops touch at a corner, turn right (keep the cells on the right together)
                const right: [number, number] = [dr, -dd];
                step = next.find(candidate => direction(candidate)[0] === right[0] && direction(candidate)[1] === right[1]) ?? next[0] ?? first;
            }
            // the corners where the outline turns, each with the sum of its two sides' inward normals
            const corners: {corner: [number, number], normal: [number, number]}[] = [];
            for (let i = 0; i < loop.length; i++) {
                const before = direction(loop[(i + loop.length - 1) % loop.length]);
                const after = direction(loop[i]);
                if (before[0] === after[0] && before[1] === after[1]) {
                    continue;
                }
                // the cells are on the right: going right ([0, 1]) they are below, so the inward normal of [dd, dr] is
                // [dr, -dd] in [down, right]; as [x, y]: [-dd, dr]
                corners.push({corner: loop[i].from, normal: [-before[0] - after[0], before[1] + after[1]]});
            }
            loops.push(corners);
        }
        return loops;
    }

    // LINE

    // a line from the cell's center (moved by moveDown, moveRight) along (lengthDown, lengthRight); "rounded" lines
    // are twice as wide as "angular" ones and end in a half circle within their length
    public static getLine(square: Square, geometry: LineGeometry, options: LineOptions = {}): CellDrawing {
        const {lengthDown, lengthRight, moveDown, moveRight} = geometry;
        let type = options.type ?? Style.default.line.type;
        let width = options.width ?? Style.default.line.width;
        let color = options.color ?? Style.default.line.color;
        let style = options.style ?? Style.default.line.style;
        let opacity = options.opacity ?? Style.default.line.opacity;

        let actualWidth = width * Math.min(square.height, square.width);
        if (type === Style.line.type.rounded) {
            actualWidth = CellContent.borderWidth(actualWidth); // a rounded line was drawn as a border around an empty box
        }
        let vectorX = lengthRight * square.width;
        let vectorY = lengthDown * square.height;
        let startX = square.width / 2 + moveRight * square.width + moveRight % 1;
        let startY = square.height / 2 + moveDown * square.height + moveDown % 1;
        let length = Math.sqrt(vectorX ** 2 + vectorY ** 2);
        let dash = style === Style.line.style.dashed ? "dashed" as const : style === Style.line.style.dotted ? "dotted" as const : "solid" as const;
        let points: Point[];
        let paint;
        if (type === Style.line.type.rounded) {
            // the half circles at the ends are within the length
            let shorten = length === 0 ? 0 : Math.min(actualWidth, length / 2) / length;
            points = [[startX + vectorX * shorten, startY + vectorY * shorten], [startX + vectorX * (1 - shorten), startY + vectorY * (1 - shorten)]];
            paint = {stroke: color, width: 2 * actualWidth, cap: "round" as const, dash, opacity};
        } else {
            points = [[startX, startY], [startX + vectorX, startY + vectorY]];
            paint = {stroke: color, width: actualWidth, cap: "butt" as const, opacity};
        }
        return {layer: Layer.line, primitives: [{kind: "path", points, closed: false, paint}]};
    }

    // a line through points given in cells from the square's center ([down, right]: [0, 0] is its center, [1, 0] the
    // center of the cell below), as one path: its segments meet without gaps and, with an opacity, without darker
    // joints. Its ends are round, and "rounded" lines are twice as wide as "angular" ones (as in getLine).
    public static getPolyline(square: Square, points: [number, number][], options: LineOptions = {}): CellDrawing {
        return {layer: Layer.line, primitives: [CellContent.polyline(square, points, options)]};
    }

    private static polyline(square: Square, points: [number, number][], options: LineOptions = {}): Primitive {
        let type = options.type ?? Style.default.line.type;
        let width = options.width ?? Style.default.line.width;
        let color = options.color ?? Style.default.line.color;
        let style = options.style ?? Style.default.line.style;
        let opacity = options.opacity ?? Style.default.line.opacity;
        let actualWidth = width * Math.min(square.height, square.width);
        if (type === Style.line.type.rounded) {
            actualWidth = 2 * CellContent.borderWidth(actualWidth);
        }
        let dash = style === Style.line.style.dashed ? "dashed" as const : style === Style.line.style.dotted ? "dotted" as const : "solid" as const;
        let pixels: Point[] = points.map(([down, right]) => [square.width * (0.5 + right), square.height * (0.5 + down)]);
        let round = type === Style.line.type.rounded;
        return {kind: "path", points: pixels, closed: false,
            paint: {stroke: color, width: actualWidth, cap: round ? "round" : "butt", join: round ? "round" : "miter", dash: round ? dash : "solid", opacity}};
    }

    // an arrow: a circle in this square's cell, and a line from the circle's edge through the cells of path (in cells
    // from the square's center, path[0] being the circle's cell) to a tip in the last one, drawn as one (getGroup)
    public static getArrow(square: Square, path: [number, number][], options: {circleMultiplier: number, width: number, opacity: number, color?: string}): CellDrawing {
        const color = options.color ?? Style.color.black;
        const circle = CellContent.getShape(square, Style.shape.circle, Style.color.transparent, {borderColor: color, shapeMultiplier: options.circleMultiplier});
        if (path.length < 2) {
            return CellContent.getGroup([circle], options.opacity);
        }
        const line = CellContent.polyline(square, path, {width: options.width, color});
        const lineWidth = line.kind === "path" ? line.paint.width ?? 0 : 0;
        const size = Math.min(square.height, square.width);
        const borderWidth = CellContent.borderWidth(Style.default.shape.bWidth * size);
        const toPx = ([down, right]: [number, number]): Point => [right * square.width, down * square.height];
        const toCells = ([x, y]: Point): [number, number] => [y / square.height, x / square.width];
        const unit = ([x, y]: Point): Point => {
            const length = Math.hypot(x, y);
            return length === 0 ? [0, 0] : [x / length, y / length];
        };
        // the line starts where its round end just reaches the inner edge of the circle's border
        const [ux, uy] = unit(toPx(path[1]));
        const start = (options.circleMultiplier * size - borderWidth) / 2 + Math.max(0, (lineWidth - borderWidth) / 2);
        const shaft: [number, number][] = [toCells([ux * start, uy * start]), ...path.slice(1)];
        // the tip: two wings of 0.4 cells, 45° from the line back to the cell before
        const tip = toPx(path[path.length - 1]);
        const before = toPx(path[path.length - 2]);
        const [bx, by] = unit([before[0] - tip[0], before[1] - tip[1]]);
        const wing = (degrees: number): [number, number] => {
            const angle = degrees * Math.PI / 180;
            const length = 0.4 * size;
            return toCells([tip[0] + (bx * Math.cos(angle) - by * Math.sin(angle)) * length, tip[1] + (bx * Math.sin(angle) + by * Math.cos(angle)) * length]);
        };
        const head: [number, number][] = [wing(45), path[path.length - 1], wing(-45)];
        return CellContent.getGroup([
            circle,
            {layer: Layer.line, primitives: [CellContent.polyline(square, shaft, {width: options.width, color}), CellContent.polyline(square, head, {width: options.width, color})]},
        ], options.opacity);
    }

    // drawings of one square laid on the picture as one, with one opacity (where they overlap, it isn't darker; see the
    // "group" primitive)
    public static getGroup(drawings: CellDrawing[], opacity: number, layer: number = Layer.line): CellDrawing {
        return {layer, primitives: [{kind: "group", items: ([] as Primitive[]).concat(...drawings.map(drawing => drawing.primitives)), opacity}]};
    }

    // SHAPE

    // a shape (Style.shape) filling the box scaled by shapeMultiplier around its center; a square and a circle
    // have a border (borderWidth: a part of the box's smaller side), the other shapes don't
    private static shape(box: Box, shape: string, color: string, options: CellShapeOptions = {}): Primitive[] {
        let borderColor = options.borderColor ?? color;
        let bWidth = options.borderWidth ?? Style.default.shape.bWidth;
        let opacity = options.opacity ?? Style.default.shape.opacity;
        let rotation = options.rotation ?? Style.default.shape.rotation;
        let multiplier = options.shapeMultiplier ?? Style.default.shape.multiplier;

        let height = box.height * multiplier;
        let width = box.width * multiplier;
        let top = box.top + (box.height - height) / 2;
        let left = box.left + (box.width - width) / 2;
        let borderWidth = CellContent.borderWidth(bWidth * Math.min(box.height, box.width));
        let turn = CellContent.rotation(rotation, box);
        if (shape === Style.shape.square || shape === Style.shape.circle) {
            // the border is inside the shape's box
            let inner = {left: left + borderWidth / 2, top: top + borderWidth / 2, height: Math.max(0, height - borderWidth), width: Math.max(0, width - borderWidth)};
            let paint = {fill: color, stroke: borderWidth > 0 ? borderColor : null, width: borderWidth, opacity};
            if (shape === Style.shape.square) {
                return [{kind: "rect", x: inner.left, y: inner.top, width: inner.width, height: inner.height, paint, rotation: turn}];
            }
            return [{kind: "ellipse", center: [left + width / 2, top + height / 2], rx: inner.width / 2, ry: inner.height / 2, paint, rotation: turn}];
        }
        let outline = ShapeOutlines[shape];
        let points: Point[] = outline.map(([x, y]) => [left + x * width, top + y * height]);
        return [{kind: "path", points, closed: true, paint: {fill: color, opacity}, rotation: turn}];
    }

    public static getShape(square: Square, shape: string, color: string, options: CellShapeOptions = {}): CellDrawing {
        return {layer: Layer.shape, primitives: CellContent.shape(CellContent.cellBox(square), shape, color, options)};
    }

    public static getOutskirtShape(square: Square, dir: number, shape: string, color: string, options: OutskirtShapeOptions = {}): CellDrawing {
        let box = CellContent.outskirtBox(square, dir, options.sizeMultiplier ?? 0.3);
        return {layer: Layer.outskirtShape, primitives: CellContent.shape(box, shape, color, {...options, opacity: 1})};
    }

    public static getBorderShape(square: Square, dir: number, shape: string, color: string, options: OutskirtShapeOptions = {}): CellDrawing {
        let box = CellContent.borderBox(square, dir, options.sizeMultiplier ?? 0.3);
        return {layer: Layer.outskirtShape, primitives: CellContent.shape(box, shape, color, {...options, opacity: 1})};
    }

    // BOXES

    private static cellBox(square: Square): Box {
        return {left: 0, top: 0, height: square.height, width: square.width};
    }

    // a box of the given size at a side or corner of the cell (dir), inside it
    private static alignedBox(square: Square, dir: number, height: number, width: number): Box {
        const align = (place: string, outer: number, inner: number) => place === "start" ? 0 : place === "end" ? outer - inner : (outer - inner) / 2;
        return {
            left: align(Style.cellContent.outskirt.horizontal[dir], square.width, width),
            top: align(Style.cellContent.outskirt.vertical[dir], square.height, height),
            height,
            width,
        };
    }

    // a box of a part of the cell's size at a side or corner of the cell, inside it
    private static outskirtBox(square: Square, dir: number, sizeMultiplier: number): Box {
        return CellContent.alignedBox(square, dir, square.height * sizeMultiplier, square.width * sizeMultiplier);
    }

    // a box of a part of the cell's size centered on a side or corner of the cell (1 px further out)
    private static borderBox(square: Square, dir: number, sizeMultiplier: number): Box {
        let box = CellContent.outskirtBox(square, dir, sizeMultiplier);
        box.left += (box.width + 2) / 2 * Style.cellContent.outskirt.rightSignMultiplier[dir];
        box.top += (box.height + 2) / 2 * Style.cellContent.outskirt.downSignMultiplier[dir];
        return box;
    }
}
