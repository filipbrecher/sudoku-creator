import { Owner, Paint, Primitive, Rotation, Scene } from "./scene.js";

// Turns a scene into an SVG document (a string, so it also works without a DOM, e.g. in a worker or in Node).
export class Svg {
    public static readonly FONT_FAMILY = `"Courier New", "Liberation Mono", "Source Code Pro", "Fira Code", "DejaVu Sans Mono", Inconsolata, "Droid Sans Mono", serif`;

    // where the baseline is below the center of a text, in font sizes: the text is centered like a line box of
    // Courier New (or Liberation Mono, which has the same metrics), as the page centered the old text divs
    public static readonly TEXT_BASELINE = 0.266;

    // withOwners: every element gets a data-owner attribute ("grid", "cell:12", "clue:3", "display:0"), so a page can
    // tell what was clicked
    public static toSvg(scene: Scene, withOwners: boolean = false): string {
        const items = scene.items.map((item, i) => ({item, i}))
            .sort((a, b) => a.item.layer - b.item.layer || a.i - b.i);
        let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Svg.num(scene.width)}" height="${Svg.num(scene.height)}" `
            + `viewBox="${Svg.num(scene.left)} ${Svg.num(scene.top)} ${Svg.num(scene.width)} ${Svg.num(scene.height)}" font-family='${Svg.FONT_FAMILY}'>`;
        for (const {item} of items) {
            const element = Svg.primitive(item.primitive);
            svg += withOwners ? element.replace(/^<(\w+)/, `<$1 data-owner="${Svg.owner(item.owner)}"`) : element;
        }
        return svg + "</svg>";
    }

    private static primitive(p: Primitive): string {
        switch (p.kind) {
            case "path": {
                const points = p.points.map(([x, y]) => `${Svg.num(x)},${Svg.num(y)}`).join(" ");
                return `<${p.closed ? "polygon" : "polyline"} points="${points}"${Svg.paint(p.paint)}${Svg.rotation(p.rotation)}/>`;
            }
            case "rect": {
                const corners = (p.rx ? ` rx="${Svg.num(p.rx)}"` : "") + (p.ry ? ` ry="${Svg.num(p.ry)}"` : "");
                return `<rect x="${Svg.num(p.x)}" y="${Svg.num(p.y)}" width="${Svg.num(p.width)}" height="${Svg.num(p.height)}"${corners}`
                    + `${Svg.paint(p.paint)}${Svg.rotation(p.rotation)}/>`;
            }
            case "ellipse":
                return `<ellipse cx="${Svg.num(p.center[0])}" cy="${Svg.num(p.center[1])}" rx="${Svg.num(p.rx)}" ry="${Svg.num(p.ry)}"`
                    + `${Svg.paint(p.paint)}${Svg.rotation(p.rotation)}/>`;
            case "group":
                return `<g${p.opacity !== 1 ? ` opacity="${p.opacity}"` : ""}>${p.items.map(item => Svg.primitive(item)).join("")}</g>`;
            case "text": {
                let attributes = ` x="${Svg.num(p.center[0])}" y="${Svg.num(p.center[1] + p.size * Svg.TEXT_BASELINE)}"`
                    + ` font-size="${Svg.num(p.size)}" text-anchor="middle" fill="${p.color}"`;
                if (p.bold) {
                    attributes += ` font-weight="bold"`;
                }
                if (p.halo) {
                    attributes += ` stroke="${p.halo.color}" stroke-width="${Svg.num(2 * p.halo.width)}" stroke-linejoin="round" paint-order="stroke"`;
                }
                if (p.opacity !== undefined && p.opacity !== 1) {
                    attributes += ` opacity="${p.opacity}"`;
                }
                return `<text${attributes}${Svg.rotation(p.rotation)}>${Svg.escape(p.text)}</text>`;
            }
        }
    }

    public static owner(owner: Owner): string {
        return owner.kind === "grid" ? "grid" : owner.kind === "cell" ? `cell:${owner.id}` : `${owner.kind}:${owner.index}`;
    }

    private static paint(paint: Paint): string {
        let attributes = ` fill="${paint.fill ?? "none"}"`;
        if (paint.stroke) {
            const width = paint.width ?? 1;
            attributes += ` stroke="${paint.stroke}" stroke-width="${Svg.num(width)}"`;
            if (paint.cap) {
                attributes += ` stroke-linecap="${paint.cap}"`;
            }
            if (paint.join) {
                attributes += ` stroke-linejoin="${paint.join}"`;
            }
            if (paint.dash === "dashed") {
                attributes += ` stroke-dasharray="${Svg.num(3 * width)} ${Svg.num(3 * width)}"`;
            } else if (paint.dash === "dotted") {
                attributes += ` stroke-dasharray="${Svg.num(width)} ${Svg.num(width)}"`;
            }
        }
        if (paint.opacity !== undefined && paint.opacity !== 1) {
            attributes += ` opacity="${paint.opacity}"`;
        }
        return attributes;
    }

    private static rotation(rotation: Rotation | undefined): string {
        if (rotation === undefined || rotation.degrees % 360 === 0) {
            return "";
        }
        return ` transform="rotate(${Svg.num(rotation.degrees)} ${Svg.num(rotation.center[0])} ${Svg.num(rotation.center[1])})"`;
    }

    private static num(value: number): string {
        return String(Math.round(value * 1000) / 1000);
    }

    private static escape(text: string): string {
        return text.replace(/[&<>"]/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"}[char]!));
    }
}
