import type { PdfImage } from "../pdf/pdf.js";

// The pictures of Pages mode: an image file read for the list, and what the PDF gets of it.

// a picture (an image file); jpeg: its bytes, if they can go into the PDF as they are; raster: how many PDF pixels a
// picture's pixel becomes (more for vector images)
export type ImageSource = {id: number, kind: "image", name: string, url: string, element: HTMLImageElement, width: number, height: number,
    jpeg: {bytes: Uint8Array, components: 1 | 3} | null, raster: number};

// an image file as a picture (its id from nextId, once it is read); fails if it isn't an image
export function readImage(file: File, nextId: () => number): Promise<ImageSource> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const element = new Image();
        element.onload = async () => {
            const width = element.naturalWidth;
            const height = element.naturalHeight;
            if (width === 0 || height === 0) {
                URL.revokeObjectURL(url);
                reject(new Error("empty"));
                return;
            }
            // a JPEG goes into the PDF as it is, unless it has to be rotated or is CMYK
            let jpeg: ImageSource["jpeg"] = null;
            if (file.type === "image/jpeg") {
                const bytes = new Uint8Array(await file.arrayBuffer());
                const info = jpegInfo(bytes);
                if (info !== null && info.orientation === 1 && (info.components === 1 || info.components === 3) && info.width === width && info.height === height) {
                    jpeg = {bytes, components: <1 | 3>info.components};
                }
            }
            // vector images become pixels in the PDF, at a good size
            const raster = file.type === "image/svg+xml" ? Math.max(1, 2400 / Math.max(width, height)) : 1;
            resolve({id: nextId(), kind: "image", name: file.name || "pasted image", url, element, width, height, jpeg, raster});
        };
        element.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("not an image"));
        };
        element.src = url;
    });
}

// a picture for the PDF: a JPEG as it is, otherwise its pixels (grey if it has no colors, with an alpha channel if
// it isn't opaque)
export function imageData(source: ImageSource): PdfImage {
    if (source.jpeg !== null) {
        return {kind: "jpeg", bytes: source.jpeg.bytes, width: source.width, height: source.height, components: source.jpeg.components};
    }
    const width = Math.round(source.width * source.raster);
    const height = Math.round(source.height * source.raster);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.drawImage(source.element, 0, 0, width, height);
    const data = context.getImageData(0, 0, width, height).data;
    const count = width * height;
    let gray = true;
    let alpha = false;
    for (let i = 0; i < 4 * count; i += 4) {
        if (data[i + 3] !== 255) {
            alpha = true;
        }
        if (gray && data[i + 3] !== 0 && (data[i] !== data[i + 1] || data[i] !== data[i + 2])) {
            gray = false;
        }
    }
    const color = new Uint8Array(gray ? count : 3 * count);
    for (let i = 0, j = 0; i < count; i++) {
        if (gray) {
            color[i] = data[4 * i];
        } else {
            color[j++] = data[4 * i];
            color[j++] = data[4 * i + 1];
            color[j++] = data[4 * i + 2];
        }
    }
    let mask: Uint8Array | null = null;
    if (alpha) {
        mask = new Uint8Array(count);
        for (let i = 0; i < count; i++) {
            mask[i] = data[4 * i + 3];
        }
    }
    return {kind: "pixels", width, height, gray, color, alpha: mask};
}

// a JPEG's size, color components and EXIF orientation (null: not a JPEG it can read)
function jpegInfo(bytes: Uint8Array): {width: number, height: number, components: number, orientation: number} | null {
    if (bytes[0] !== 0xFF || bytes[1] !== 0xD8) {
        return null;
    }
    let at = 2;
    let orientation = 1;
    while (at + 9 < bytes.length) {
        if (bytes[at] !== 0xFF) {
            return null;
        }
        const marker = bytes[at + 1];
        if (marker === 0xFF) {
            at++;
            continue;
        }
        if (marker === 0x01 || (marker >= 0xD0 && marker <= 0xD8)) {
            at += 2;
            continue;
        }
        const length = (bytes[at + 2] << 8) | bytes[at + 3];
        if (marker === 0xE1 && bytes[at + 4] === 0x45 && bytes[at + 5] === 0x78 && bytes[at + 6] === 0x69 && bytes[at + 7] === 0x66) {
            const tiff = at + 10;
            const little = bytes[tiff] === 0x49;
            const u16 = (o: number) => little ? bytes[o] | (bytes[o + 1] << 8) : (bytes[o] << 8) | bytes[o + 1];
            const u32 = (o: number) => little ? (u16(o) | (u16(o + 2) << 16)) >>> 0 : ((u16(o) << 16) | u16(o + 2)) >>> 0;
            const ifd = tiff + u32(tiff + 4);
            if (ifd + 2 < bytes.length) {
                const entries = u16(ifd);
                for (let i = 0; i < entries && ifd + 14 + i * 12 < bytes.length; i++) {
                    const entry = ifd + 2 + i * 12;
                    if (u16(entry) === 0x0112) {
                        orientation = u16(entry + 8);
                    }
                }
            }
        }
        if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC) {
            return {height: (bytes[at + 5] << 8) | bytes[at + 6], width: (bytes[at + 7] << 8) | bytes[at + 8], components: bytes[at + 9], orientation};
        }
        if (marker === 0xDA) {
            return null;
        }
        at += 2 + length;
    }
    return null;
}
