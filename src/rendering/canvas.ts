import { Paint, Primitive, Rotation, Scene } from "./scene.js";
import { Svg } from "./svg.js";

// Draws a scene onto a canvas (for pictures such as the editor's PNG export), like Svg.toSvg: the items by layer,
// then in the order they were added. The canvas is drawn at its own scale: draw(context, scene, 2) makes a picture
// twice the scene's size in px. fontFamily is the CSS font family of the texts (it must be loaded before drawing).
export class CanvasScene {

    public static draw(context: CanvasRenderingContext2D, scene: Scene, scale: number = 1, fontFamily: string = Svg.FONT_FAMILY): void {
        const items = scene.items.map((item, i) => ({item, i}))
            .sort((a, b) => a.item.layer - b.item.layer || a.i - b.i);
        context.save();
        context.scale(scale, scale);
        context.translate(-scene.left, -scene.top);
        for (const {item} of items) {
            CanvasScene.item(context, item.primitive, fontFamily);
        }
        context.restore();
    }

    private static item(context: CanvasRenderingContext2D, p: Primitive, fontFamily: string): void {
        context.save();
        CanvasScene.rotate(context, p.rotation);
        CanvasScene.primitive(context, p, fontFamily);
        context.restore();
    }

    // a group: its items drawn opaque on a canvas of their own, which is then laid on this one with the group's opacity
    private static group(context: CanvasRenderingContext2D, p: Extract<Primitive, {kind: "group"}>, fontFamily: string): void {
        const target = context.canvas;
        const layer = CanvasScene.layer(target.width, target.height);
        const layerContext = layer.getContext("2d")!;
        layerContext.setTransform(1, 0, 0, 1, 0, 0);
        layerContext.clearRect(0, 0, layer.width, layer.height);
        layerContext.setTransform(context.getTransform());
        for (const item of p.items) {
            CanvasScene.item(layerContext, item, fontFamily);
        }
        context.save();
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalAlpha = p.opacity;
        context.drawImage(layer, 0, 0);
        context.restore();
    }

    private static layers: HTMLCanvasElement | null = null;

    // a canvas to draw a group on (one, used again)
    private static layer(width: number, height: number): HTMLCanvasElement {
        if (CanvasScene.layers === null) {
            CanvasScene.layers = document.createElement("canvas");
        }
        const layer = CanvasScene.layers;
        if (layer.width !== width || layer.height !== height) {
            layer.width = width;
            layer.height = height;
        }
        return layer;
    }

    private static primitive(context: CanvasRenderingContext2D, p: Primitive, fontFamily: string): void {
        switch (p.kind) {
            case "path": {
                context.beginPath();
                p.points.forEach(([x, y], i) => i === 0 ? context.moveTo(x, y) : context.lineTo(x, y));
                if (p.closed) {
                    context.closePath();
                }
                CanvasScene.paint(context, p.paint);
                return;
            }
            case "rect": {
                context.beginPath();
                const rx = Math.min(p.rx ?? p.ry ?? 0, p.width / 2);
                const ry = Math.min(p.ry ?? p.rx ?? 0, p.height / 2);
                if (rx > 0 && ry > 0) {
                    // the corners as quarter ellipses, as SVG draws them
                    const {x, y, width, height} = p;
                    context.moveTo(x + rx, y);
                    context.lineTo(x + width - rx, y);
                    context.ellipse(x + width - rx, y + ry, rx, ry, 0, -Math.PI / 2, 0);
                    context.lineTo(x + width, y + height - ry);
                    context.ellipse(x + width - rx, y + height - ry, rx, ry, 0, 0, Math.PI / 2);
                    context.lineTo(x + rx, y + height);
                    context.ellipse(x + rx, y + height - ry, rx, ry, 0, Math.PI / 2, Math.PI);
                    context.lineTo(x, y + ry);
                    context.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, Math.PI * 3 / 2);
                    context.closePath();
                } else {
                    context.rect(p.x, p.y, p.width, p.height);
                }
                CanvasScene.paint(context, p.paint);
                return;
            }
            case "ellipse":
                context.beginPath();
                context.ellipse(p.center[0], p.center[1], p.rx, p.ry, 0, 0, Math.PI * 2);
                CanvasScene.paint(context, p.paint);
                return;
            case "group":
                CanvasScene.group(context, p, fontFamily);
                return;
            case "text": {
                context.font = `${p.bold ? "bold " : ""}${p.size}px ${fontFamily}`;
                context.textAlign = "center";
                context.textBaseline = "alphabetic";
                if (p.opacity !== undefined) {
                    context.globalAlpha = p.opacity;
                }
                const x = p.center[0];
                const y = p.center[1] + p.size * Svg.TEXT_BASELINE;
                if (p.halo) {
                    context.strokeStyle = p.halo.color;
                    context.lineWidth = 2 * p.halo.width;
                    context.lineJoin = "round";
                    context.strokeText(p.text, x, y);
                }
                context.fillStyle = p.color;
                context.fillText(p.text, x, y);
                return;
            }
        }
    }

    // fills (nonzero, also an open path, as SVG does) and strokes the current path
    private static paint(context: CanvasRenderingContext2D, paint: Paint): void {
        if (paint.opacity !== undefined) {
            context.globalAlpha = paint.opacity;
        }
        if (paint.fill) {
            context.fillStyle = paint.fill;
            context.fill("nonzero");
        }
        if (paint.stroke) {
            const width = paint.width ?? 1;
            context.strokeStyle = paint.stroke;
            context.lineWidth = width;
            context.lineCap = paint.cap ?? "butt";
            context.lineJoin = paint.join ?? "miter";
            context.setLineDash(paint.dash === "dashed" ? [3 * width, 3 * width] : paint.dash === "dotted" ? [width, width] : []);
            context.stroke();
        }
    }

    private static rotate(context: CanvasRenderingContext2D, rotation: Rotation | undefined): void {
        if (rotation === undefined || rotation.degrees % 360 === 0) {
            return;
        }
        const [x, y] = rotation.center;
        context.translate(x, y);
        context.rotate(rotation.degrees * Math.PI / 180);
        context.translate(-x, -y);
    }
}
