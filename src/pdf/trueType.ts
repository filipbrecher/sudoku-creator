// A TrueType font (a .ttf file): what a page needs to measure and place text with it (the glyph of a letter, its
// width, the font's heights), and a copy of the font with only some of its glyphs (a subset), to put into a PDF.
//
// A subset keeps every glyph number (so the PDF can use them as they are) but empties the outlines of the glyphs it
// doesn't need, and leaves out the tables a PDF doesn't use (layout, names, kerning, ...).

export class TrueTypeFont {
    public readonly unitsPerEm: number;
    public readonly ascent: number; // in units, above the baseline
    public readonly descent: number; // in units, below the baseline (negative)
    public readonly capHeight: number; // in units
    public readonly bbox: [number, number, number, number]; // xMin, yMin, xMax, yMax in units
    public readonly bold: boolean;
    public readonly postScriptName: string;
    public readonly glyphCount: number;
    private readonly tables = new Map<string, {offset: number, length: number}>();
    private readonly view: DataView;
    private readonly advances: number[] = [];
    private readonly glyphs = new Map<number, number>(); // code point -> glyph
    private readonly longLoca: boolean;

    private constructor(private readonly bytes: Uint8Array) {
        this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const count = this.u16(4);
        for (let i = 0; i < count; i++) {
            const entry = 12 + 16 * i;
            const tag = String.fromCharCode(bytes[entry], bytes[entry + 1], bytes[entry + 2], bytes[entry + 3]);
            this.tables.set(tag, {offset: this.u32(entry + 8), length: this.u32(entry + 12)});
        }
        const head = this.table("head");
        this.unitsPerEm = this.u16(head + 18);
        this.bbox = [this.i16(head + 36), this.i16(head + 38), this.i16(head + 40), this.i16(head + 42)];
        this.longLoca = this.i16(head + 50) === 1;
        const hhea = this.table("hhea");
        this.ascent = this.i16(hhea + 4);
        this.descent = this.i16(hhea + 6);
        this.glyphCount = this.u16(this.table("maxp") + 4);
        const metrics = this.u16(hhea + 34);
        const hmtx = this.table("hmtx");
        for (let glyph = 0; glyph < this.glyphCount; glyph++) {
            this.advances.push(this.u16(hmtx + 4 * Math.min(glyph, metrics - 1)));
        }
        const os2 = this.tables.has("OS/2") ? this.table("OS/2") : null;
        this.capHeight = os2 !== null && this.u16(os2) >= 2 ? this.i16(os2 + 88) : Math.round(this.ascent * 0.7);
        this.bold = os2 !== null && this.u16(os2 + 4) >= 600;
        this.postScriptName = this.readName(6) ?? "Font";
        this.readCmap();
    }

    public static parse(bytes: Uint8Array): TrueTypeFont {
        return new TrueTypeFont(bytes);
    }

    // the glyph of a letter (0: the font doesn't have it)
    public glyph(codePoint: number): number {
        return this.glyphs.get(codePoint) ?? 0;
    }

    public has(codePoint: number): boolean {
        return this.glyphs.has(codePoint);
    }

    // how far a glyph moves the pen, in units
    public advance(glyph: number): number {
        return this.advances[glyph] ?? 0;
    }

    // a copy with only the outlines of these glyphs (and the glyphs they are made of; glyph 0 is always kept)
    public subset(keep: Iterable<number>): Uint8Array {
        const wanted = new Set<number>([0]);
        const todo = [...keep, 0];
        while (todo.length > 0) {
            const glyph = todo.pop()!;
            if (glyph < 0 || glyph >= this.glyphCount) {
                continue;
            }
            wanted.add(glyph);
            for (const part of this.components(glyph)) {
                if ( !wanted.has(part)) {
                    todo.push(part);
                }
            }
        }
        // glyf and loca: the kept outlines, every other glyph empty (long offsets)
        const glyfParts: Uint8Array[] = [];
        const loca = new DataView(new ArrayBuffer(4 * (this.glyphCount + 1)));
        let offset = 0;
        for (let glyph = 0; glyph < this.glyphCount; glyph++) {
            loca.setUint32(4 * glyph, offset);
            if (wanted.has(glyph)) {
                const [start, end] = this.glyphRange(glyph);
                const data = this.bytes.subarray(start, end);
                const padded = new Uint8Array((data.length + 3) & ~3);
                padded.set(data);
                glyfParts.push(padded);
                offset += padded.length;
            }
        }
        loca.setUint32(4 * this.glyphCount, offset);
        const glyf = concat(glyfParts);
        const head = this.copy("head");
        const headView = new DataView(head.buffer);
        headView.setInt16(50, 1); // long loca
        headView.setUint32(8, 0); // checkSumAdjustment, set below
        const tables: [string, Uint8Array][] = [["head", head], ["hhea", this.copy("hhea")], ["maxp", this.copy("maxp")],
            ["hmtx", this.copy("hmtx")], ["loca", new Uint8Array(loca.buffer)], ["glyf", glyf]];
        for (const tag of ["cvt ", "fpgm", "prep"]) {
            if (this.tables.has(tag)) {
                tables.push([tag, this.copy(tag)]);
            }
        }
        tables.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
        const font = writeFont(tables);
        // the whole font sums to 0xB1B0AFBA
        const headAt = new DataView(font.buffer).getUint32(12 + 16 * tables.findIndex(([tag]) => tag === "head") + 8);
        new DataView(font.buffer).setUint32(headAt + 8, (0xB1B0AFBA - checksum(font)) >>> 0);
        return font;
    }

    // READING

    private table(tag: string): number {
        const table = this.tables.get(tag);
        if (table === undefined) {
            throw new Error(`The font has no ${tag} table.`);
        }
        return table.offset;
    }

    private copy(tag: string): Uint8Array {
        const table = this.tables.get(tag)!;
        return this.bytes.slice(table.offset, table.offset + table.length);
    }

    private u16(at: number): number {
        return this.view.getUint16(at);
    }

    private i16(at: number): number {
        return this.view.getInt16(at);
    }

    private u32(at: number): number {
        return this.view.getUint32(at);
    }

    private glyphRange(glyph: number): [number, number] {
        const loca = this.table("loca");
        const glyf = this.table("glyf");
        const at = (i: number) => this.longLoca ? this.u32(loca + 4 * i) : 2 * this.u16(loca + 2 * i);
        return [glyf + at(glyph), glyf + at(glyph + 1)];
    }

    // the glyphs a composite glyph is made of
    private components(glyph: number): number[] {
        const [start, end] = this.glyphRange(glyph);
        if (end - start < 10 || this.i16(start) >= 0) {
            return [];
        }
        const parts: number[] = [];
        let at = start + 10;
        for (;;) {
            const flags = this.u16(at);
            parts.push(this.u16(at + 2));
            at += 4 + (flags & 0x0001 ? 4 : 2) + (flags & 0x0008 ? 2 : flags & 0x0040 ? 4 : flags & 0x0080 ? 8 : 0);
            if ( !(flags & 0x0020) || at >= end) {
                return parts;
            }
        }
    }

    // the letters: a Unicode subtable (format 12 for all of Unicode, or 4 for the first 65536)
    private readCmap(): void {
        if ( !this.tables.has("cmap")) {
            return; // a subset has none
        }
        const cmap = this.table("cmap");
        const count = this.u16(cmap + 2);
        let best: {offset: number, format: number} | null = null;
        for (let i = 0; i < count; i++) {
            const platform = this.u16(cmap + 4 + 8 * i);
            const encoding = this.u16(cmap + 6 + 8 * i);
            const offset = cmap + this.u32(cmap + 8 + 8 * i);
            const format = this.u16(offset);
            const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
            if (unicode && (format === 12 || (format === 4 && (best === null || best.format !== 12)))) {
                best = {offset, format};
            }
        }
        if (best === null) {
            return;
        }
        const at = best.offset;
        if (best.format === 12) {
            const groups = this.u32(at + 12);
            for (let i = 0; i < groups; i++) {
                const start = this.u32(at + 16 + 12 * i);
                const end = this.u32(at + 20 + 12 * i);
                const first = this.u32(at + 24 + 12 * i);
                for (let code = start; code <= end && code - start < 0x10000; code++) {
                    this.glyphs.set(code, first + code - start);
                }
            }
            return;
        }
        const segments = this.u16(at + 6) / 2;
        const ends = at + 14;
        const starts = ends + 2 * segments + 2;
        const deltas = starts + 2 * segments;
        const ranges = deltas + 2 * segments;
        for (let i = 0; i < segments; i++) {
            const start = this.u16(starts + 2 * i);
            const end = this.u16(ends + 2 * i);
            const delta = this.i16(deltas + 2 * i);
            const range = this.u16(ranges + 2 * i);
            for (let code = start; code <= end && code !== 0xFFFF; code++) {
                let glyph: number;
                if (range === 0) {
                    glyph = (code + delta) & 0xFFFF;
                } else {
                    const index = ranges + 2 * i + range + 2 * (code - start);
                    glyph = this.u16(index);
                    if (glyph !== 0) {
                        glyph = (glyph + delta) & 0xFFFF;
                    }
                }
                if (glyph !== 0) {
                    this.glyphs.set(code, glyph);
                }
            }
        }
    }

    private readName(id: number): string | null {
        if ( !this.tables.has("name")) {
            return null;
        }
        const name = this.table("name");
        const count = this.u16(name + 2);
        const strings = name + this.u16(name + 4);
        for (let i = 0; i < count; i++) {
            const record = name + 6 + 12 * i;
            if (this.u16(record + 6) !== id) {
                continue;
            }
            const platform = this.u16(record);
            const length = this.u16(record + 8);
            const offset = strings + this.u16(record + 10);
            let text = "";
            if (platform === 3 || platform === 0) {
                for (let j = 0; j + 1 < length; j += 2) {
                    text += String.fromCharCode(this.u16(offset + j));
                }
            } else {
                for (let j = 0; j < length; j++) {
                    text += String.fromCharCode(this.bytes[offset + j]);
                }
            }
            return text.replace(/[^A-Za-z0-9-]/g, "");
        }
        return null;
    }
}

// WRITING

function writeFont(tables: [string, Uint8Array][]): Uint8Array {
    const count = tables.length;
    let power = 1;
    let log = 0;
    while (power * 2 <= count) {
        power *= 2;
        log++;
    }
    const headerSize = 12 + 16 * count;
    let size = headerSize;
    for (const [, data] of tables) {
        size += (data.length + 3) & ~3;
    }
    const font = new Uint8Array(size);
    const view = new DataView(font.buffer);
    view.setUint32(0, 0x00010000);
    view.setUint16(4, count);
    view.setUint16(6, power * 16);
    view.setUint16(8, log);
    view.setUint16(10, count * 16 - power * 16);
    let offset = headerSize;
    tables.forEach(([tag, data], i) => {
        const entry = 12 + 16 * i;
        for (let j = 0; j < 4; j++) {
            font[entry + j] = tag.charCodeAt(j);
        }
        font.set(data, offset);
        const padded = font.subarray(offset, offset + ((data.length + 3) & ~3));
        view.setUint32(entry + 4, checksum(padded));
        view.setUint32(entry + 8, offset);
        view.setUint32(entry + 12, data.length);
        offset += padded.length;
    });
    return font;
}

function checksum(data: Uint8Array): number {
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    let sum = 0;
    for (let i = 0; i + 3 < data.length; i += 4) {
        sum = (sum + view.getUint32(i)) >>> 0;
    }
    const rest = data.length & 3;
    if (rest !== 0) {
        let last = 0;
        for (let i = 0; i < 4; i++) {
            last = (last << 8) | (i < rest ? data[data.length - rest + i] : 0);
        }
        sum = (sum + (last >>> 0)) >>> 0;
    }
    return sum;
}

export function concat(parts: Uint8Array[]): Uint8Array {
    const total = parts.reduce((sum, part) => sum + part.length, 0);
    const result = new Uint8Array(total);
    let at = 0;
    for (const part of parts) {
        result.set(part, at);
        at += part.length;
    }
    return result;
}
