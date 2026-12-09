import { CanvasScene } from "../rendering/canvas.js";
import { Layer, Scene } from "../rendering/scene.js";
import { Svg } from "../rendering/svg.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import { EngineClient } from "./engineClient.js";
import type { ShownState } from "./solveBar.js";

// Export image: a puzzle's task, solution, or solution with the task's clues as a PNG or SVG file. The scene is drawn
// at a cell size in px (lines and cages keep their width in px, as on the board, so a smaller cell has relatively
// thicker lines); a PNG is that scene at 1x to 4x its size. The PNG's numbers use the fonts of the PDF (Liberation
// Mono, in fonts/); an SVG names the fonts and leaves them to the program that shows it.

const STATE_FILE: Record<ShownState, string> = {task: "task", solution: "solution", solutionWithTaskClues: "solution-with-clues"};
const FONT = `"Puzzle Mono", ${Svg.FONT_FAMILY}`;

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

export class ImageExport {
    private file: PuzzleFile | null = null;
    private name = "puzzle";

    constructor(private readonly engine: EngineClient, private readonly setStatus: (text: string, error?: boolean) => void) {
        $("imageFormat").onchange = () => this.formatChanged();
        $<HTMLFormElement>("imageForm").onsubmit = event => {
            if ((<SubmitEvent>event).submitter?.id === "imageSave") {
                event.preventDefault();
                void this.export();
            }
        };
    }

    // opens the dialog for a puzzle file (task: what to draw first, if the file has it)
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
        this.formatChanged();
        $<HTMLDialogElement>("imageDialog").showModal();
    }

    private formatChanged(): void {
        $("imageScaleField").hidden = $<HTMLSelectElement>("imageFormat").value !== "png";
    }

    private async export(): Promise<void> {
        const file = this.file!;
        const state = <ShownState>$<HTMLSelectElement>("imageState").value;
        const format = $<HTMLSelectElement>("imageFormat").value;
        const cellSize = clamp(numberOf("imageCell", 50), 8, 400);
        const margin = clamp(numberOf("imageMargin", 0), 0, 1000);
        const scale = clamp(numberOf("imageScale", 2), 1, 4);
        const transparent = $<HTMLInputElement>("imageTransparent").checked;
        $<HTMLDialogElement>("imageDialog").close();
        try {
            const drawn = await this.engine.ask({type: "draw", file, state, cellSize});
            const scene = framed(drawn.scene, margin, transparent);
            const fileName = `${this.name}-${STATE_FILE[state]}.${format}`;
            let blob: Blob;
            if (format === "svg") {
                blob = new Blob([Svg.toSvg(scene)], {type: "image/svg+xml"});
            } else {
                blob = await png(scene, scale);
            }
            download(blob, fileName);
            this.setStatus(`Exported ${fileName}.`);
        } catch (error) {
            this.setStatus(`Couldn't export the image: ${error instanceof Error ? error.message : error}`, true);
        }
    }
}

// the scene with a margin around it, on a white background unless transparent
function framed(scene: Scene, margin: number, transparent: boolean): Scene {
    const left = scene.left - margin;
    const top = scene.top - margin;
    const width = scene.width + 2 * margin;
    const height = scene.height + 2 * margin;
    const items = transparent ? scene.items : [{
        primitive: {kind: "rect" as const, x: left, y: top, width, height, paint: {fill: "#ffffff"}},
        owner: {kind: "grid" as const},
        layer: Layer.background - 1,
    }, ...scene.items];
    return {left, top, width, height, items};
}

async function png(scene: Scene, scale: number): Promise<Blob> {
    await Promise.all([document.fonts.load(`16px "Puzzle Mono"`), document.fonts.load(`bold 16px "Puzzle Mono"`)]);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(scene.width * scale);
    canvas.height = Math.ceil(scene.height * scale);
    CanvasScene.draw(canvas.getContext("2d")!, scene, scale, FONT);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob === null ? reject(new Error("The picture is too big.")) : resolve(blob), "image/png"));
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
