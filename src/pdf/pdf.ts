import type { Paint, Point, Primitive, Rotation, Scene } from "../rendering/scene.js";
import { Svg } from "../rendering/svg.js";
import { parseColor, Rgba } from "./colors.js";
import { concat, TrueTypeFont } from "./trueType.js";

// Writes PDF files: pages with text, scenes (drawn as vectors, like svg.ts) and pictures, without any library.
//
// Text uses TrueType fonts put into the file as subsets (only the glyphs the file uses), so any letter the fonts have
// can be written; a letter the font lacks comes from the fallback font. Units are points (1/72 inch), from the
// top-left corner of the page.

export type FontFamily = "sans" | "mono";

// the fonts text can use: titles in sans, puzzles in mono (as Svg.FONT_FAMILY), the fallback for missing letters
export class FontSet {
    constructor(
        public readonly sans: {regular: TrueTypeFont, bold: TrueTypeFont},
        public readonly mono: {regular: TrueTypeFont, bold: TrueTypeFont},
        public readonly fallback: TrueTypeFont,
    ) {}

    // the fonts of the project (fonts/), read by bytes(name of the file)
    public static async load(bytes: (file: string) => Promise<Uint8Array>): Promise<FontSet> {
        const font = async (file: string) => TrueTypeFont.parse(await bytes(file));
        const [sans, sansBold, mono, monoBold, fallback] = await Promise.all([font("LiberationSans-Regular.ttf"), font("LiberationSans-Bold.ttf"),
            font("LiberationMono-Regular.ttf"), font("LiberationMono-Bold.ttf"), font("DejaVuSansMono.ttf")]);
        return new FontSet({regular: sans, bold: sansBold}, {regular: mono, bold: monoBold}, fallback);
    }

    // the text in pieces of one font each
    public runs(text: string, family: FontFamily, bold: boolean): {font: TrueTypeFont, glyphs: number[], chars: string[]}[] {
        const main = this[family][bold ? "bold" : "regular"];
        const runs: {font: TrueTypeFont, glyphs: number[], chars: string[]}[] = [];
        for (const char of Array.from(text)) {
            const code = char.codePointAt(0)!;
            const font = main.has(code) || !this.fallback.has(code) ? main : this.fallback;
            const last = runs[runs.length - 1];
            if (last !== undefined && last.font === font) {
                last.glyphs.push(font.glyph(code));
                last.chars.push(char);
            } else {
                runs.push({font, glyphs: [font.glyph(code)], chars: [char]});
            }
        }
        return runs;
    }

    // the width of a text at this font size
    public width(text: string, family: FontFamily, bold: boolean, size: number): number {
        let width = 0;
        for (const run of this.runs(text, family, bold)) {
            for (const glyph of run.glyphs) {
                width += run.font.advance(glyph) / run.font.unitsPerEm * size;
            }
        }
        return width;
    }

    // how far the capitals and the descenders reach, in font sizes
    public heights(family: FontFamily, bold: boolean): {cap: number, descent: number} {
        const font = this[family][bold ? "bold" : "regular"];
        return {cap: font.capHeight / font.unitsPerEm, descent: -font.descent / font.unitsPerEm};
    }
}

// a picture: a JPEG as it is, or pixels (grey or RGB, with an alpha channel or not)
export type PdfImage =
    | {kind: "jpeg", bytes: Uint8Array, width: number, height: number, components: 1 | 3}
    | {kind: "pixels", width: number, height: number, gray: boolean, color: Uint8Array, alpha: Uint8Array | null};

type Obj = {dict: string, bytes?: Uint8Array};
type FontUse = {name: string, ref: number, glyphs: Map<number, string>}; // glyph -> its text

export class PdfDocument {
    private readonly objects: (Obj | null)[] = [];
    private readonly pagesRef: number;
    private readonly pages: {ref: number, page: PdfPage}[] = [];
    private readonly fontUses = new Map<TrueTypeFont, FontUse>();
    private readonly images = new Map<PdfImage, {name: string, ref: number}>();
    private readonly states = new Map<string, {name: string, ref: number}>();
    private readonly pending: Promise<void>[] = [];

    constructor(public readonly fonts: FontSet) {
        this.pagesRef = this.ref();
    }

    public addPage(width: number, height: number): PdfPage {
        const page = new PdfPage(this, width, height);
        this.pages.push({ref: this.ref(), page});
        return page;
    }

    // the file
    public async toBytes(title: string): Promise<Uint8Array> {
        await Promise.all(this.pending);
        for (const [font, use] of this.fontUses) {
            await this.writeFont(font, use);
        }
        for (const {ref, page} of this.pages) {
            const content = await deflate(new TextEncoder().encode(page.operators.join("\n")));
            const contentRef = this.add(`/Length ${content.bytes.length}${content.filter}`, content.bytes);
            const names = (map: Map<string, number>) => [...map].map(([name, object]) => `/${name} ${object} 0 R`).join(" ");
            const resources = `/Resources << /Font << ${names(page.fontRefs)} >> /XObject << ${names(page.imageRefs)} >> /ExtGState << ${names(page.stateRefs)} >> >>`;
            this.set(ref, `/Type /Page /Parent ${this.pagesRef} 0 R /MediaBox [0 0 ${num(page.width)} ${num(page.height)}] `
                + `${resources} /Contents ${contentRef} 0 R`);
            // the groups: forms drawn as a whole (a transparency group), with the page's resources
            for (const group of page.groups) {
                const bytes = await deflate(new TextEncoder().encode(group.operators));
                this.set(group.ref, `/Type /XObject /Subtype /Form /BBox [${group.box.map(num).join(" ")}] /Group << /S /Transparency >> `
                    + `${resources} /Length ${bytes.bytes.length}${bytes.filter}`, bytes.bytes);
            }
        }
        this.set(this.pagesRef, `/Type /Pages /Kids [${this.pages.map(page => `${page.ref} 0 R`).join(" ")}] /Count ${this.pages.length}`);
        const catalog = this.add(`/Type /Catalog /Pages ${this.pagesRef} 0 R`);
        const info = this.add(`/Title ${utf16Hex(title)} /Producer (Sudoku Creator)`);
        return this.file(catalog, info);
    }

    // OBJECTS

    public ref(): number {
        this.objects.push(null);
        return this.objects.length;
    }

    private set(ref: number, dict: string, bytes?: Uint8Array): void {
        this.objects[ref - 1] = {dict, bytes};
    }

    private add(dict: string, bytes?: Uint8Array): number {
        const ref = this.ref();
        this.set(ref, dict, bytes);
        return ref;
    }

    // a font's name and object, remembering the glyphs used
    public useFont(font: TrueTypeFont, glyphs: number[], chars: string[]): {name: string, ref: number} {
        let use = this.fontUses.get(font);
        if (use === undefined) {
            use = {name: `F${this.fontUses.size + 1}`, ref: this.ref(), glyphs: new Map()};
            this.fontUses.set(font, use);
        }
        glyphs.forEach((glyph, i) => use!.glyphs.has(glyph) || use!.glyphs.set(glyph, chars[i]));
        return use;
    }

    public useImage(image: PdfImage): {name: string, ref: number} {
        let use = this.images.get(image);
        if (use === undefined) {
            use = {name: `I${this.images.size + 1}`, ref: this.ref()};
            this.images.set(image, use);
            const ref = use.ref;
            this.pending.push(this.writeImage(image, ref));
        }
        return use;
    }

    // a graphics state with these opacities (fill, line)
    public useOpacity(fill: number, stroke: number): {name: string, ref: number} {
        const key = `${num(fill)} ${num(stroke)}`;
        let use = this.states.get(key);
        if (use === undefined) {
            use = {name: `G${this.states.size + 1}`, ref: this.add(`/Type /ExtGState /ca ${num(fill)} /CA ${num(stroke)}`)};
            this.states.set(key, use);
        }
        return use;
    }

    private async writeImage(image: PdfImage, ref: number): Promise<void> {
        if (image.kind === "jpeg") {
            this.set(ref, `/Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /${image.components === 1 ? "DeviceGray" : "DeviceRGB"} `
                + `/BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length}`, image.bytes);
            return;
        }
        let mask = "";
        if (image.alpha !== null) {
            const alpha = await deflate(image.alpha);
            const maskRef = this.add(`/Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceGray /BitsPerComponent 8 `
                + `/Length ${alpha.bytes.length}${alpha.filter}`, alpha.bytes);
            mask = ` /SMask ${maskRef} 0 R`;
        }
        const color = await deflate(image.color);
        this.set(ref, `/Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /${image.gray ? "DeviceGray" : "DeviceRGB"} `
            + `/BitsPerComponent 8 /Length ${color.bytes.length}${color.filter}${mask}`, color.bytes);
    }

    // a Type 0 font with the subset of a TrueType font; its codes are the glyph numbers
    private async writeFont(font: TrueTypeFont, use: FontUse): Promise<void> {
        const glyphs = [...use.glyphs.keys()].sort((a, b) => a - b);
        const subset = font.subset(glyphs);
        const tag = subsetTag(font.postScriptName + glyphs.join(","));
        const name = `${tag}+${font.postScriptName}`;
        const scale = 1000 / font.unitsPerEm;
        const file = await deflate(subset);
        const fileRef = this.add(`/Length ${file.bytes.length} /Length1 ${subset.length}${file.filter}`, file.bytes);
        const fixed = glyphs.every(glyph => font.advance(glyph) === font.advance(glyphs[0]));
        const descriptor = this.add(`/Type /FontDescriptor /FontName /${name} /Flags ${fixed ? 33 : 32} `
            + `/FontBBox [${font.bbox.map(value => Math.round(value * scale)).join(" ")}] /ItalicAngle 0 `
            + `/Ascent ${Math.round(font.ascent * scale)} /Descent ${Math.round(font.descent * scale)} /CapHeight ${Math.round(font.capHeight * scale)} `
            + `/StemV ${font.bold ? 140 : 80} /FontFile2 ${fileRef} 0 R`);
        const widths = glyphs.map(glyph => `${glyph} [${Math.round(font.advance(glyph) * scale)}]`).join(" ");
        const cidFont = this.add(`/Type /Font /Subtype /CIDFontType2 /BaseFont /${name} `
            + `/CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${descriptor} 0 R `
            + `/DW 1000 /W [${widths}] /CIDToGIDMap /Identity`);
        const toUnicode = await deflate(new TextEncoder().encode(unicodeMap(use.glyphs)));
        const toUnicodeRef = this.add(`/Length ${toUnicode.bytes.length}${toUnicode.filter}`, toUnicode.bytes);
        this.set(use.ref, `/Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H `
            + `/DescendantFonts [${cidFont} 0 R] /ToUnicode ${toUnicodeRef} 0 R`);
    }

    private file(catalog: number, info: number): Uint8Array {
        const encoder = new TextEncoder();
        const parts: Uint8Array[] = [];
        const offsets: number[] = [];
        let length = 0;
        const put = (part: string | Uint8Array) => {
            const bytes = typeof part === "string" ? encoder.encode(part) : part;
            parts.push(bytes);
            length += bytes.length;
        };
        put("%PDF-1.7\n");
        put(new Uint8Array([37, 226, 227, 207, 211, 10]));
        this.objects.forEach((object, i) => {
            offsets.push(length);
            if (object === null) {
                put(`${i + 1} 0 obj\nnull\nendobj\n`);
            } else if (object.bytes !== undefined) {
                put(`${i + 1} 0 obj\n<< ${object.dict} >>\nstream\n`);
                put(object.bytes);
                put("\nendstream\nendobj\n");
            } else {
                put(`${i + 1} 0 obj\n<< ${object.dict} >>\nendobj\n`);
            }
        });
        const xref = length;
        put(`xref\n0 ${this.objects.length + 1}\n0000000000 65535 f \n` + offsets.map(offset => `${"0".repeat(10 - String(offset).length)}${offset} 00000 n \n`).join(""));
        put(`trailer\n<< /Size ${this.objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
        return concat(parts);
    }
}

// one page: what is drawn on it, in points from its top-left corner
export class PdfPage {
    public readonly operators: string[] = [];
    public readonly fontRefs = new Map<string, number>();
    public readonly imageRefs = new Map<string, number>();
    public readonly stateRefs = new Map<string, number>();
    public readonly groups: {ref: number, operators: string, box: [number, number, number, number]}[] = [];

    constructor(private readonly document: PdfDocument, public readonly width: number, public readonly height: number) {}

    // a line of text: x is where it starts (or its middle), baseline is its baseline
    public text(text: string, x: number, baseline: number, size: number, options: {family: FontFamily, bold?: boolean, color?: string, middle?: boolean}): void {
        const bold = options.bold ?? false;
        const start = options.middle ? x - this.document.fonts.width(text, options.family, bold, size) / 2 : x;
        const color = parseColor(options.color ?? "black") ?? {r: 0, g: 0, b: 0, a: 1};
        this.operators.push(`q ${rgb(color)} rg`);
        this.operators.push(`BT 1 0 0 1 ${num(start)} ${num(this.height - baseline)} Tm${this.textRuns(text, options.family, bold, size)} ET Q`);
    }

    public rect(x: number, y: number, width: number, height: number, color: string): void {
        const fill = parseColor(color);
        if (fill !== null) {
            this.operators.push(`q ${rgb(fill)} rg ${num(x)} ${num(this.height - y - height)} ${num(width)} ${num(height)} re f Q`);
        }
    }

    public image(image: PdfImage, x: number, y: number, width: number, height: number): void {
        const use = this.document.useImage(image);
        this.imageRefs.set(use.name, use.ref);
        this.operators.push(`q ${num(width)} 0 0 ${num(height)} ${num(x)} ${num(this.height - y - height)} cm /${use.name} Do Q`);
    }

    // a scene with its top-left corner at (x, y), each of its px scale points
    public scene(scene: Scene, x: number, y: number, scale: number): void {
        // scene coordinates (y down) to the page's (y up)
        const e = x - scene.left * scale;
        const f = this.height - y + scene.top * scale;
        this.operators.push(`q ${num(scale)} 0 0 ${num(-scale)} ${num(e)} ${num(f)} cm 4 M`);
        const items = scene.items.map((item, i) => ({item, i})).sort((a, b) => a.item.layer - b.item.layer || a.i - b.i);
        for (const {item} of items) {
            this.primitive(item.primitive);
        }
        this.operators.push("Q");
    }

    private primitive(p: Primitive): void {
        if (p.kind === "text") {
            this.sceneText(p);
            return;
        }
        if (p.kind === "group") {
            this.group(p);
            return;
        }
        const path = p.kind === "path" ? polyline(p.points, p.closed)
            : p.kind === "rect" ? roundedRect(p.x, p.y, p.width, p.height, p.rx ?? p.ry ?? 0, p.ry ?? p.rx ?? 0)
            : ellipse(p.center, p.rx, p.ry);
        const paint = this.paint(p.paint);
        if (paint === null) {
            return;
        }
        this.operators.push(`q${rotation(p.rotation)}${paint.setup} ${path} ${paint.operator} Q`);
    }

    // a group: its primitives in a form (a transparency group), drawn with the group's opacity, so that they are laid on
    // the page as one (where they overlap, it isn't darker)
    private group(p: Extract<Primitive, {kind: "group"}>): void {
        const start = this.operators.length;
        for (const item of p.items) {
            this.primitive(item);
        }
        const operators = this.operators.splice(start).join("\n");
        const ref = this.document.ref();
        const name = `X${ref}`;
        this.groups.push({ref, operators, box: boundingBox(p.items)});
        this.imageRefs.set(name, ref);
        this.operators.push(`q${this.opacity(p.opacity, p.opacity)} /${name} Do Q`);
    }

    // a scene's text: centered on its center, the baseline as Svg puts it
    private sceneText(p: Extract<Primitive, {kind: "text"}>): void {
        const color = parseColor(p.color);
        if (color === null) {
            return;
        }
        const width = this.document.fonts.width(p.text, "mono", p.bold, p.size);
        const x = p.center[0] - width / 2;
        const y = p.center[1] + p.size * Svg.TEXT_BASELINE;
        const opacity = (p.opacity ?? 1) * color.a;
        let operators = `q${rotation(p.rotation)}${this.opacity(opacity, opacity)}`;
        const runs = this.textRuns(p.text, "mono", p.bold, p.size);
        if (p.halo) {
            const halo = parseColor(p.halo.color);
            if (halo !== null) {
                operators += ` ${rgb(halo)} RG ${num(2 * p.halo.width)} w 1 j 1 J BT 1 Tr 1 0 0 -1 ${num(x)} ${num(y)} Tm${runs} ET`;
            }
        }
        operators += ` ${rgb(color)} rg BT 0 Tr 1 0 0 -1 ${num(x)} ${num(y)} Tm${runs} ET Q`;
        this.operators.push(operators);
    }

    // the text as Tj operators, switching fonts as needed
    private textRuns(text: string, family: FontFamily, bold: boolean, size: number): string {
        let operators = "";
        for (const run of this.document.fonts.runs(text, family, bold)) {
            const use = this.document.useFont(run.font, run.glyphs, run.chars);
            this.fontRefs.set(use.name, use.ref);
            const hex = run.glyphs.map(hex4).join("");
            operators += ` /${use.name} ${num(size)} Tf <${hex}> Tj`;
        }
        return operators;
    }

    // the operators that set up a paint and the one that paints, or null if nothing is painted
    private paint(paint: Paint): {setup: string, operator: string} | null {
        const fill = parseColor(paint.fill);
        const stroke = paint.stroke ? parseColor(paint.stroke) : null;
        const width = paint.width ?? 1;
        if (fill === null && (stroke === null || width <= 0)) {
            return null;
        }
        const opacity = paint.opacity ?? 1;
        let setup = this.opacity(opacity * (fill?.a ?? 1), opacity * (stroke?.a ?? 1));
        if (fill !== null) {
            setup += ` ${rgb(fill)} rg`;
        }
        if (stroke !== null) {
            setup += ` ${rgb(stroke)} RG ${num(width)} w ${paint.cap === "round" ? 1 : paint.cap === "square" ? 2 : 0} J`;
            setup += ` ${paint.join === "round" ? 1 : paint.join === "bevel" ? 2 : 0} j`;
            setup += paint.dash === "dashed" ? ` [${num(3 * width)} ${num(3 * width)}] 0 d` : paint.dash === "dotted" ? ` [${num(width)} ${num(width)}] 0 d` : "";
        }
        return {setup, operator: fill !== null && stroke !== null ? "B" : fill !== null ? "f" : "S"};
    }

    private opacity(fill: number, stroke: number): string {
        if (fill >= 1 && stroke >= 1) {
            return "";
        }
        const use = this.document.useOpacity(Math.max(0, fill), Math.max(0, stroke));
        this.stateRefs.set(use.name, use.ref);
        return ` /${use.name} gs`;
    }
}

// PATHS (in the scene's coordinates)

// a box around the primitives, with room for their lines ([left, top, right, bottom], in the scene's coordinates)
function boundingBox(items: Primitive[]): [number, number, number, number] {
    let box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    const add = (x: number, y: number, room: number) => {
        box = [Math.min(box[0], x - room), Math.min(box[1], y - room), Math.max(box[2], x + room), Math.max(box[3], y + room)];
    };
    for (const p of items) {
        // a rotated primitive: room for any turn around its center
        const turn = (x: number, y: number) => p.rotation === undefined ? 0 : Math.hypot(x - p.rotation.center[0], y - p.rotation.center[1]);
        switch (p.kind) {
            case "path": {
                const room = (p.paint.width ?? 1) * 2;
                p.points.forEach(([x, y]) => add(x, y, room + turn(x, y)));
                break;
            }
            case "rect": {
                const room = (p.paint.width ?? 1) * 2;
                add(p.x, p.y, room + turn(p.x, p.y));
                add(p.x + p.width, p.y + p.height, room + turn(p.x + p.width, p.y + p.height));
                break;
            }
            case "ellipse":
                add(p.center[0], p.center[1], Math.max(p.rx, p.ry) + (p.paint.width ?? 1) * 2);
                break;
            case "text":
                add(p.center[0], p.center[1], p.size * Math.max(1, p.text.length) + (p.halo?.width ?? 0));
                break;
            case "group": {
                const inner = boundingBox(p.items);
                add(inner[0], inner[1], 0);
                add(inner[2], inner[3], 0);
                break;
            }
        }
    }
    return box[0] === Infinity ? [0, 0, 0, 0] : box;
}

function polyline(points: Point[], closed: boolean): string {
    if (points.length === 0) {
        return "";
    }
    return points.map(([x, y], i) => `${num(x)} ${num(y)} ${i === 0 ? "m" : "l"}`).join(" ") + (closed ? " h" : "");
}

const KAPPA = 0.5522847498;

function ellipse([cx, cy]: Point, rx: number, ry: number): string {
    const kx = rx * KAPPA;
    const ky = ry * KAPPA;
    return `${num(cx + rx)} ${num(cy)} m `
        + `${num(cx + rx)} ${num(cy + ky)} ${num(cx + kx)} ${num(cy + ry)} ${num(cx)} ${num(cy + ry)} c `
        + `${num(cx - kx)} ${num(cy + ry)} ${num(cx - rx)} ${num(cy + ky)} ${num(cx - rx)} ${num(cy)} c `
        + `${num(cx - rx)} ${num(cy - ky)} ${num(cx - kx)} ${num(cy - ry)} ${num(cx)} ${num(cy - ry)} c `
        + `${num(cx + kx)} ${num(cy - ry)} ${num(cx + rx)} ${num(cy - ky)} ${num(cx + rx)} ${num(cy)} c h`;
}

function roundedRect(x: number, y: number, width: number, height: number, rx: number, ry: number): string {
    rx = Math.min(Math.abs(rx), width / 2);
    ry = Math.min(Math.abs(ry), height / 2);
    if (rx <= 0 || ry <= 0) {
        return `${num(x)} ${num(y)} ${num(width)} ${num(height)} re`;
    }
    const kx = rx * KAPPA;
    const ky = ry * KAPPA;
    const right = x + width;
    const bottom = y + height;
    return `${num(x + rx)} ${num(y)} m ${num(right - rx)} ${num(y)} l `
        + `${num(right - rx + kx)} ${num(y)} ${num(right)} ${num(y + ry - ky)} ${num(right)} ${num(y + ry)} c `
        + `${num(right)} ${num(bottom - ry)} l `
        + `${num(right)} ${num(bottom - ry + ky)} ${num(right - rx + kx)} ${num(bottom)} ${num(right - rx)} ${num(bottom)} c `
        + `${num(x + rx)} ${num(bottom)} l `
        + `${num(x + rx - kx)} ${num(bottom)} ${num(x)} ${num(bottom - ry + ky)} ${num(x)} ${num(bottom - ry)} c `
        + `${num(x)} ${num(y + ry)} l `
        + `${num(x)} ${num(y + ry - ky)} ${num(x + rx - kx)} ${num(y)} ${num(x + rx)} ${num(y)} c h`;
}

// a rotation clockwise (on the screen, where y goes down) around its center
function rotation(rotation: Rotation | undefined): string {
    if (rotation === undefined || rotation.degrees % 360 === 0) {
        return "";
    }
    const angle = rotation.degrees * Math.PI / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const [cx, cy] = rotation.center;
    // translate(c) rotate translate(-c), as one matrix
    return ` ${num(cos)} ${num(sin)} ${num(-sin)} ${num(cos)} ${num(cx - cos * cx + sin * cy)} ${num(cy - sin * cx - cos * cy)} cm`;
}

// HELPERS

// a number from 0 to 65535 as four hex digits
function hex4(value: number): string {
    const hex = value.toString(16);
    return "0000".slice(hex.length) + hex;
}

function rgb(color: Rgba): string {
    return `${num(color.r)} ${num(color.g)} ${num(color.b)}`;
}

function num(value: number): string {
    const rounded = Math.round(value * 1000) / 1000;
    return Object.is(rounded, -0) ? "0" : String(rounded);
}

// the text as a PDF text string in UTF-16
function utf16Hex(text: string): string {
    let hex = "<FEFF";
    for (let i = 0; i < text.length; i++) {
        hex += hex4(text.charCodeAt(i));
    }
    return hex + ">";
}

// a ToUnicode CMap: which text each glyph stands for (so text can be copied out of the PDF)
function unicodeMap(glyphs: Map<number, string>): string {
    const entries = [...glyphs].sort((a, b) => a[0] - b[0]).filter(([glyph]) => glyph !== 0);
    let map = "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n"
        + "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n"
        + "1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";
    for (let i = 0; i < entries.length; i += 100) {
        const chunk = entries.slice(i, i + 100);
        map += `${chunk.length} beginbfchar\n`;
        for (const [glyph, text] of chunk) {
            let utf16 = "";
            for (let j = 0; j < text.length; j++) {
                utf16 += hex4(text.charCodeAt(j));
            }
            map += `<${hex4(glyph)}> <${utf16}>\n`;
        }
        map += "endbfchar\n";
    }
    return map + "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n";
}

// six capital letters for a subset's name, from what it holds
function subsetTag(text: string): string {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
        hash = Math.imul(hash ^ text.charCodeAt(i), 16777619) >>> 0;
    }
    let tag = "";
    for (let i = 0; i < 6; i++) {
        tag += String.fromCharCode(65 + hash % 26);
        hash = Math.floor(hash / 26) + i * 7919;
    }
    return tag;
}

// zlib compression where the platform has it (browsers, Node), otherwise none
async function deflate(bytes: Uint8Array): Promise<{bytes: Uint8Array, filter: string}> {
    if (typeof CompressionStream === "undefined") {
        return {bytes, filter: ""};
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));
    return {bytes: new Uint8Array(await new Response(stream).arrayBuffer()), filter: " /Filter /FlateDecode"};
}
