import { HintFormat, hintValue } from "../constraints/hintFormat.js";
import { Clue } from "../model/clue.js";
import { Frame, DrawnItem } from "./frame.js";
import { Point, Primitive } from "./scene.js";
import { Style } from "./style.js";

// Draws a clue whose hint isn't known yet (the editor: a clue the rules don't give a hint, a hand-made task's empty
// hint) as it will look, with a placeholder (a box with a question mark) where its hint goes: something will be
// there (a number, a dot, a letter, ...) if the clue stays in the task.
//
// The displays know nothing of this. The clue is drawn with a few sample hints, each on a frame of its own; what is
// drawn the same for every sample (a cage, a line) doesn't depend on the hint, and what differs (the sum, the dot)
// is the hint. The clue is then drawn on the frame with the first sample, and what is the hint becomes the
// placeholder: one in each cell it is drawn in. When only one sample draws anything (the other values draw nothing,
// such as kropki's "no dot"), all of that drawing is the hint.
export const UnknownHints = {

    // draws the clue (whose hint isn't known) with a placeholder for its hint
    draw(frame: Frame, clue: Clue, format: HintFormat): void {
        const drawings: {values: (number | string)[], keys: Set<string>}[] = [];
        for (const value of UnknownHints.samples(format)) {
            const sample = new Frame(frame.state, frame.cellHeight, frame.cellWidth, frame.margin);
            sample.owner = frame.owner;
            let drawn: DrawnItem[];
            try {
                drawn = sample.capture(() => clue.displayWith(sample, <number[] | string[]>[value]));
            } catch {
                continue; // (a display that can't draw this value)
            }
            if (drawn.length > 0) {
                drawings.push({values: [value], keys: new Set(drawn.map(UnknownHints.key))});
            }
        }
        if (drawings.length === 0) {
            return; // nothing to draw, whatever the hint
        }
        const drawn = frame.capture(() => clue.displayWith(frame, <number[] | string[]>drawings[0].values));
        const others = drawings.slice(1);
        const hint = others.length === 0 ? drawn : drawn.filter(item => others.some(other => !other.keys.has(UnknownHints.key(item))));
        const byCell = new Map<number, DrawnItem[]>();
        for (const item of hint) {
            byCell.set(item.cell, [...(byCell.get(item.cell) ?? []), item]);
        }
        byCell.forEach((items, cell) => {
            items.forEach(item => frame.remove(item));
            frame.addAt(cell, UnknownHints.placeholder(frame, items), Math.max(...items.map(({item}) => item.layer)));
        });
    },

    // a few hint values of a format, different from each other (so their drawings differ where the hint is drawn)
    samples(format: HintFormat): (number | string)[] {
        const values: (number | string | null)[] = [];
        switch (format.kind) {
            case "none":
                return [];
            case "number":
                values.push(...[12, 7, 3, 1, 2, 0].filter(value => value >= (format.min ?? -Infinity)));
                break;
            case "choice":
                values.push(...format.values.map(choice => choice.value));
                break;
            case "numbers":
            case "numbersText": {
                // (as many numbers as the format allows: the fewest, then more)
                const least = Math.max(1, format.count.min);
                const most = format.count.max ?? least + 3;
                for (let j = 0; j < 4; j++) {
                    const count = Math.min(most, least + j);
                    values.push(hintValue(format, Array.from({length: count}, (_, i) => (j * 3 + i) % 9 + 1)));
                }
                break;
            }
        }
        return values.filter((value, i): value is number | string => value !== null && values.indexOf(value) === i).slice(0, 4);
    },

    // the placeholder for these drawn items of one cell: a box with a question mark, where they were (the size of
    // their text, or of their shapes, within limits), in their color
    placeholder(frame: Frame, items: DrawnItem[]): Primitive {
        const primitives = items.map(({item}) => item.primitive);
        const points = ([] as Point[]).concat(...primitives.map(UnknownHints.points));
        const xs = points.map(([x]) => x);
        const ys = points.map(([, y]) => y);
        const center: Point = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
        const cell = Math.min(frame.cellHeight, frame.cellWidth);
        const text = primitives.find(primitive => primitive.kind === "text");
        let size = text !== undefined && text.kind === "text" ? text.size * 1.2 : Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        size = Math.min(Math.max(size, cell * 0.22), cell * 0.6);
        const color = text !== undefined && text.kind === "text" ? text.color : Style.color.black;
        return {kind: "group", opacity: 1, items: [
            {kind: "rect", x: center[0] - size / 2, y: center[1] - size / 2, width: size, height: size, rx: size * 0.15, ry: size * 0.15,
                paint: {fill: Style.color.white, stroke: color, width: Math.max(1, size * 0.07)}},
            {kind: "text", center, text: "?", size: size * 0.75, bold: true, color},
        ]};
    },

    // the points a primitive covers (its corners, a text's center), for its box
    points(primitive: Primitive): Point[] {
        switch (primitive.kind) {
            case "path": return primitive.points;
            case "rect": return [[primitive.x, primitive.y], [primitive.x + primitive.width, primitive.y + primitive.height]];
            case "ellipse": return [[primitive.center[0] - primitive.rx, primitive.center[1] - primitive.ry], [primitive.center[0] + primitive.rx, primitive.center[1] + primitive.ry]];
            case "text": return [primitive.center];
            case "group": return ([] as Point[]).concat(...primitive.items.map(UnknownHints.points));
        }
    },

    key(item: DrawnItem): string {
        return `${item.cell}:${item.item.layer}:${JSON.stringify(item.item.primitive)}`;
    },
};
