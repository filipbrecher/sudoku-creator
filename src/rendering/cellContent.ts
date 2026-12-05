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

    // a piece of a cage line: the part of a cage's outline in one cell, at its center or along a side or corner
    // (dir), with lines on the box's sides that are in fullSides (Style.SIDE bits); a fixed distance and width
    public static getOutskirtRegion(square: Square, dir: number, fullSides: number, options: OutskirtRegionOptions = {}): CellDrawing {
        let bWidth = options.borderWidth ?? Style.default.outskirtRegion.bWidth;
        let bStyle = options.borderStyle ?? Style.default.outskirtRegion.bStyle;
        let bColor = options.borderColor ?? Style.default.outskirtRegion.bColor;

        let borderDistance = square.height < 15 || square.width < 15 ? 0 : 2;
        let inset = borderDistance + bWidth;
        let height = inset * 2 + 2;
        let width = inset * 2 + 2;
        if (dir === Style.TOP || dir === Style.CENTER || dir === Style.BOTTOM) {
            width = square.width - inset * 2;
        }
        if (dir === Style.RIGHT || dir === Style.CENTER || dir === Style.LEFT) {
            height = square.height - inset * 2;
        }
        let box = CellContent.alignedBox(square, dir, height, width);
        box.left += (inset + 1) * Style.cellContent.outskirt.rightSignMultiplier[dir];
        box.top += (inset + 1) * Style.cellContent.outskirt.downSignMultiplier[dir];

        let right = box.left + box.width;
        let bottom = box.top + box.height;
        let half = bWidth / 2;
        let sides: [number, Point, Point][] = [
            [Style.SIDE.TOP, [box.left, box.top + half], [right, box.top + half]],
            [Style.SIDE.RIGHT, [right - half, box.top], [right - half, bottom]],
            [Style.SIDE.BOTTOM, [box.left, bottom - half], [right, bottom - half]],
            [Style.SIDE.LEFT, [box.left + half, box.top], [box.left + half, bottom]],
        ];
        let primitives: Primitive[] = [];
        for (const [side, from, to] of sides) {
            if ((fullSides & side) !== 0 && bWidth > 0) {
                primitives.push({kind: "path", points: [from, to], closed: false,
                    paint: {stroke: bColor, width: bWidth, dash: bStyle === Style.border.style.dashed ? "dashed" : bStyle === Style.border.style.dotted ? "dotted" : "solid"}});
            }
        }
        return {layer: Layer.line, primitives};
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
