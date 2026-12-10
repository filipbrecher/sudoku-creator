import { CanvasScene } from "../rendering/canvas.js";
import { Layer, Scene, SceneItem } from "../rendering/scene.js";
import type { DrawnGrid } from "../engine/engine.js";
import { Svg } from "../rendering/svg.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import { EngineClient } from "./engineClient.js";
import type { ShownState } from "./solveBar.js";

// Export image: a puzzle's task, solution, or solution with the task's clues as a PNG or SVG file. The scene is drawn
// at a cell size in px (lines and cages keep their width in px, as on the board, so a smaller cell has relatively
// thicker lines); a PNG is that scene at 1x to 4x its size. The PNG's numbers use the fonts of the PDF (Liberation
// Mono, in fonts/); an SVG names the fonts and leaves them to the program that shows it.
// The dialog previews the file it would save (made again shortly after a setting changes): the wheel zooms it around
// the pointer, dragging moves it, Fit and 100% (one picture pixel on one screen pixel) reset the view. Export saves
// the previewed file when the settings haven't changed since.

const STATE_FILE: Record<ShownState, string> = {task: "task", solution: "solution", solutionWithTaskClues: "solution-with-clues"};
const FONT = `"Puzzle Mono", ${Svg.FONT_FAMILY}`;
const PREVIEW_DELAY = 250; // ms after the last change
const MIN_ZOOM = 0.05;
const MAX_ZOOM = 32;

type Settings = {state: ShownState, format: "png" | "svg", cellSize: number, margin: number, scale: number, transparent: boolean};
type Picture = {key: string, blob: Blob, url: string, width: number, height: number, fileName: string};

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

export class ImageExport {
    private file: PuzzleFile | null = null;
    private name = "puzzle";
    private picture: Picture | null = null; // the previewed file
    private making = 0; // the number of the latest preview asked for
    private timer: number | null = null;
    private view = {zoom: 1, x: 0, y: 0};
    private drag: {x: number, y: number, pointer: number} | null = null;

    constructor(private readonly engine: EngineClient, private readonly setStatus: (text: string, error?: boolean) => void) {
        for (const id of ["imageState", "imageFormat", "imageScale", "imageTransparent"]) {
            $(id).addEventListener("change", () => this.changed(0));
        }
        for (const id of ["imageCell", "imageMargin"]) {
            $(id).addEventListener("input", () => this.changed(PREVIEW_DELAY));
        }
        $<HTMLFormElement>("imageForm").onsubmit = event => {
            if ((<SubmitEvent>event).submitter?.id === "imageSave") {
                event.preventDefault();
                void this.export();
            }
        };
        $("imageDialog").addEventListener("close", () => this.forget());
        $("imageFit").onclick = () => this.fit();
        $("imageActual").onclick = () => this.zoomTo(1 / devicePixelRatio, null);
        const view = $("imageView");
        view.addEventListener("wheel", event => {
            event.preventDefault();
            const rect = view.getBoundingClientRect();
            this.zoomTo(this.view.zoom * Math.pow(1.0015, -event.deltaY), [event.clientX - rect.left, event.clientY - rect.top]);
        }, {passive: false});
        view.addEventListener("pointerdown", event => {
            if (event.button !== 0 && event.button !== 1) {
                return;
            }
            event.preventDefault();
            view.setPointerCapture(event.pointerId);
            view.classList.add("dragging");
            this.drag = {x: event.clientX, y: event.clientY, pointer: event.pointerId};
        });
        view.addEventListener("pointermove", event => {
            if (this.drag === null || event.pointerId !== this.drag.pointer) {
                return;
            }
            this.view.x += event.clientX - this.drag.x;
            this.view.y += event.clientY - this.drag.y;
            this.drag.x = event.clientX;
            this.drag.y = event.clientY;
            this.place();
        });
        const stop = () => {
            this.drag = null;
            view.classList.remove("dragging");
        };
        view.addEventListener("pointerup", stop);
        view.addEventListener("pointercancel", stop);
    }

    // opens the dialog for a puzzle file (state: what to show first, if the file has it)
    public open(file: PuzzleFile, name: string, state: ShownState): void {
        this.file = file;
        this.name = name.replace(/[\\/:*?"<>|]+/g, "-") || "puzzle";
        const has: Record<ShownState, boolean> = {
            task: file.task !== undefined,
            solution: file.solution !== undefined,
            solutionWithTaskClues: file.task !== undefined && file.solution !== undefined,
        };
        const select = $<HTMLSelectElement>("imageState");
        for (const option of select.options) {
            option.disabled = !has[<ShownState>option.value];
        }
        select.value = has[state] ? state : (<ShownState[]>["task", "solution"]).find(value => has[value]) ?? "task";
        this.forget();
        $<HTMLDialogElement>("imageDialog").showModal();
        this.changed(0);
    }

    private settings(): Settings {
        return {
            state: <ShownState>$<HTMLSelectElement>("imageState").value,
            format: $<HTMLSelectElement>("imageFormat").value === "svg" ? "svg" : "png",
            cellSize: clamp(numberOf("imageCell", 50), 8, 400),
            margin: clamp(numberOf("imageMargin", 0), 0, 1000),
            scale: clamp(numberOf("imageScale", 2), 1, 4),
            transparent: $<HTMLInputElement>("imageTransparent").checked,
        };
    }

    // a setting changed: the preview is made again after delay ms
    private changed(delay: number): void {
        $("imageScaleField").hidden = $<HTMLSelectElement>("imageFormat").value !== "png";
        if (this.timer !== null) {
            clearTimeout(this.timer);
        }
        this.timer = window.setTimeout(() => {
            this.timer = null;
            void this.preview();
        }, delay);
    }

    private async preview(): Promise<void> {
        const settings = this.settings();
        const making = ++this.making;
        $("imageInfo").textContent = "Drawing…";
        try {
            const picture = await this.make(settings);
            if (making !== this.making || !$<HTMLDialogElement>("imageDialog").open) {
                URL.revokeObjectURL(picture.url);
                return;
            }
            const sizeChanged = this.picture === null || this.picture.width !== picture.width || this.picture.height !== picture.height;
            this.show(picture);
            if (sizeChanged) {
                this.fit();
            }
        } catch (error) {
            if (making === this.making) {
                $("imageInfo").textContent = `Can't draw it: ${error instanceof Error ? error.message : error}`;
            }
        }
    }

    private show(picture: Picture): void {
        if (this.picture !== null) {
            URL.revokeObjectURL(this.picture.url);
        }
        this.picture = picture;
        const image = $<HTMLImageElement>("imagePicture");
        image.src = picture.url;
        image.style.width = `${picture.width}px`;
        image.style.height = `${picture.height}px`;
        image.hidden = false;
        const kb = picture.blob.size / 1024;
        $("imageInfo").textContent = `${picture.width} × ${picture.height} px, ${kb < 1024 ? `${Math.max(1, Math.round(kb))} KB` : `${(kb / 1024).toFixed(1)} MB`}`;
        this.place();
    }

    // the picture of the settings: the file it would save
    private async make(settings: Settings): Promise<Picture> {
        const drawn = await this.engine.ask({type: "draw", file: this.file!, state: settings.state, cellSize: settings.cellSize});
        const scene = framed(drawn.scene, settings.margin, settings.transparent ? cellRows(this.file!, drawn.grid) : null);
        const fileName = `${this.name}-${STATE_FILE[settings.state]}.${settings.format}`;
        let blob: Blob;
        let width: number;
        let height: number;
        if (settings.format === "svg") {
            blob = new Blob([Svg.toSvg(scene)], {type: "image/svg+xml"});
            width = Math.ceil(scene.width);
            height = Math.ceil(scene.height);
        } else {
            [blob, width, height] = await png(scene, settings.scale);
        }
        return {key: JSON.stringify(settings), blob, url: URL.createObjectURL(blob), width, height, fileName};
    }

    private async export(): Promise<void> {
        const settings = this.settings();
        try {
            const picture = this.picture !== null && this.picture.key === JSON.stringify(settings) ? this.picture : await this.make(settings);
            download(picture.blob, picture.fileName);
            this.setStatus(`Exported ${picture.fileName}.`);
            $<HTMLDialogElement>("imageDialog").close();
        } catch (error) {
            this.setStatus(`Couldn't export the image: ${error instanceof Error ? error.message : error}`, true);
        }
    }

    private forget(): void {
        this.making++;
        if (this.timer !== null) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        if (this.picture !== null) {
            URL.revokeObjectURL(this.picture.url);
            this.picture = null;
        }
        $<HTMLImageElement>("imagePicture").hidden = true;
        $("imageInfo").textContent = "";
        $("imageZoom").textContent = "";
    }

    // VIEW

    // the whole picture in the view (not bigger than 100%)
    private fit(): void {
        if (this.picture === null) {
            return;
        }
        const view = $("imageView");
        const zoom = Math.min((view.clientWidth - 16) / this.picture.width, (view.clientHeight - 16) / this.picture.height, 1 / devicePixelRatio * 4);
        this.view.zoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
        this.view.x = (view.clientWidth - this.picture.width * this.view.zoom) / 2;
        this.view.y = (view.clientHeight - this.picture.height * this.view.zoom) / 2;
        this.place();
    }

    // zooms around a point of the view (its center if null)
    private zoomTo(zoom: number, at: [number, number] | null): void {
        const view = $("imageView");
        const [px, py] = at ?? [view.clientWidth / 2, view.clientHeight / 2];
        zoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
        this.view.x = px - (px - this.view.x) * zoom / this.view.zoom;
        this.view.y = py - (py - this.view.y) * zoom / this.view.zoom;
        this.view.zoom = zoom;
        this.place();
    }

    private place(): void {
        const image = $<HTMLImageElement>("imagePicture");
        const {zoom, x, y} = this.view;
        image.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
        // past 100%, show the PNG's pixels as squares (an SVG stays sharp)
        image.classList.toggle("pixels", this.picture !== null && !this.picture.fileName.endsWith(".svg") && zoom * devicePixelRatio > 1.01);
        $("imageZoom").textContent = this.picture === null ? "" : `${Math.round(zoom * devicePixelRatio * 100)}%`;
    }
}

// the cells of a drawn grid as white rectangles, one for each run of cells in a row (a bit bigger, so that no seam
// shows between them; the grid's lines cover that)
function cellRows(file: PuzzleFile, grid: DrawnGrid): {x: number, y: number, width: number, height: number}[] {
    const rows: {x: number, y: number, width: number, height: number}[] = [];
    const {width} = file.definition;
    const size = grid.cellSize;
    for (let y = grid.from.y; y <= grid.to.y; y++) {
        let start: number | null = null;
        for (let x = grid.from.x; x <= grid.to.x + 1; x++) {
            const isCell = x <= grid.to.x && (file.definition.cells[y * width + x] ?? null) !== null;
            if (isCell && start === null) {
                start = x;
            } else if ( !isCell && start !== null) {
                rows.push({x: grid.left + (start - grid.from.x) * size - 0.5, y: grid.top + (y - grid.from.y) * size - 0.5,
                    width: (x - start) * size + 1, height: size + 1});
                start = null;
            }
        }
    }
    return rows;
}

// the scene with a margin around it, on a white background; with cells: transparent but for those (the places
// without cells and the margin have no background: what is drawn there, such as hints, stays)
function framed(scene: Scene, margin: number, cells: {x: number, y: number, width: number, height: number}[] | null): Scene {
    const left = scene.left - margin;
    const top = scene.top - margin;
    const width = scene.width + 2 * margin;
    const height = scene.height + 2 * margin;
    if (cells === null) {
        return {left, top, width, height, items: [{
            primitive: {kind: "rect" as const, x: left, y: top, width, height, paint: {fill: "#ffffff"}},
            owner: {kind: "grid" as const},
            layer: Layer.background - 1,
        }, ...scene.items]};
    }
    // the grid's white rectangle gives way to the cells
    const isGridBackground = (item: SceneItem) => item.owner.kind === "grid" && item.layer === Layer.background && item.primitive.kind === "rect";
    const white: SceneItem[] = cells.map(cell => ({
        primitive: {kind: "rect" as const, ...cell, paint: {fill: "#ffffff"}},
        owner: {kind: "grid" as const},
        layer: Layer.background,
    }));
    return {left, top, width, height, items: [...white, ...scene.items.filter(item => !isGridBackground(item))]};
}

async function png(scene: Scene, scale: number): Promise<[Blob, number, number]> {
    await Promise.all([document.fonts.load(`16px "Puzzle Mono"`), document.fonts.load(`bold 16px "Puzzle Mono"`)]);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(scene.width * scale);
    canvas.height = Math.ceil(scene.height * scale);
    CanvasScene.draw(canvas.getContext("2d")!, scene, scale, FONT);
    const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(blob => blob === null ? reject(new Error("The picture is too big.")) : resolve(blob), "image/png"));
    return [blob, canvas.width, canvas.height];
}

function download(blob: Blob, fileName: string): void {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

function numberOf(id: string, fallback: number): number {
    const value = Number($<HTMLInputElement>(id).value);
    return $<HTMLInputElement>(id).value.trim() === "" || !Number.isFinite(value) ? fallback : value;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}
