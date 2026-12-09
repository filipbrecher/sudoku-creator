// A drawing of one state as plain data, with no DOM: what the backends (svg.ts) turn into a picture.
//
// A scene is built for one cell size, in px from its top-left corner. Sizes that scale with the cell (text, shapes,
// lines through cells) are worked out from the cell size, and fixed sizes (grid lines, cage lines) stay as they are,
// so a scene for another export size is built again rather than scaled (a smaller cell keeps its grid lines).
// Every item belongs to an owner (the grid, a cell, a clue or a custom display), so a picture can be mapped back to
// what drew it.

export type Point = [number, number]; // [x, y]

export type LineDash = "solid" | "dashed" | "dotted";

export type Paint = {
    fill?: string | null; // null or missing: no fill
    stroke?: string | null; // null or missing: no line
    width?: number; // of the line
    dash?: LineDash;
    cap?: "round" | "butt" | "square";
    join?: "round" | "miter" | "bevel"; // where a path's segments meet (missing: miter)
    opacity?: number;
};

export type Rotation = {degrees: number, center: Point}; // clockwise

export type Primitive =
    // a polygon if closed; its fill uses the nonzero rule, so a path that goes around twice in opposite directions has a hole
    | {kind: "path", points: Point[], closed: boolean, paint: Paint, rotation?: Rotation}
    | {kind: "rect", x: number, y: number, width: number, height: number, rx?: number, ry?: number, paint: Paint, rotation?: Rotation}
    | {kind: "ellipse", center: Point, rx: number, ry: number, paint: Paint, rotation?: Rotation}
    // one line of text, centered on center; size is the font size, halo a line around the letters (drawn under them)
    | {kind: "text", center: Point, text: string, size: number, bold: boolean, color: string,
       halo?: {color: string, width: number}, opacity?: number, rotation?: Rotation}
    // primitives drawn together, then laid on the picture with one opacity: where they overlap, it isn't darker (a
    // thermometer's bulb and line, an arrow's circle, line and tip); two groups that overlap are darker there
    | {kind: "group", items: Primitive[], opacity: number, rotation?: undefined};

export type Owner =
    | {kind: "grid"} // the background and the lines between cells
    | {kind: "cell", id: number} // a cell's number(s)
    | {kind: "clue", index: number}
    | {kind: "display", index: number}; // a custom display (Sudoku.customDisplays)

export type SceneItem = {primitive: Primitive, owner: Owner, layer: number};

// The layers, bottom to top; within a layer the items keep the order of their cells (row by row), then the order
// they were added in.
export const Layer = {
    background: 0,
    border: 1, // the lines between cells
    shape: 5, // shapes in a cell
    line: 10, // lines through cells, cages
    outskirtShape: 15, // shapes at a cell's edge or corner
    text: 20,
    multiText: 25, // more numbers in one cell
} as const;

// The picture is the box from (left, top), with the size height x width; left and top are below 0 when something
// sticks out of the cells (the outer lines).
export type Scene = {
    left: number;
    top: number;
    height: number;
    width: number;
    items: SceneItem[];
};

// the primitive moved by (dx, dy)
export function moved(primitive: Primitive, dx: number, dy: number): Primitive {
    const move = ([x, y]: Point): Point => [x + dx, y + dy];
    const rotation = primitive.rotation === undefined ? undefined : {degrees: primitive.rotation.degrees, center: move(primitive.rotation.center)};
    switch (primitive.kind) {
        case "path": return {...primitive, points: primitive.points.map(move), rotation};
        case "rect": return {...primitive, x: primitive.x + dx, y: primitive.y + dy, rotation};
        case "ellipse": return {...primitive, center: move(primitive.center), rotation};
        case "text": return {...primitive, center: move(primitive.center), rotation};
        case "group": return {...primitive, items: primitive.items.map(item => moved(item, dx, dy))};
    }
}
