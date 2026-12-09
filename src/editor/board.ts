import type { DrawnGrid } from "../engine/engine.js";
import type { Scene } from "../rendering/scene.js";

// The board: the puzzle as the engine draws it (an SVG), and an overlay on top that the editor draws itself
// (selection, marks of the current tool). Pointer input becomes cell selections.
//
// Selecting: a click or drag selects cells (a plain click starts a new selection; a click on the only selected cell
// unselects it). With Shift, a click or drag adds cells, or removes them if the first cell was already selected. The
// order the cells were selected in is kept.

export type OverlayMark =
    | {kind: "text", cell: number, text: string, corner: "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "center", color: string}
    | {kind: "hatch", cell: number}
    // the cells of a clue, the first one marked (and their order); drawing: of a drawing (no rule), in another color
    | {kind: "clue", cells: number[], ordered: boolean, drawing?: boolean}
    | {kind: "area", cell: number} // a cell of a group's area
    | {kind: "value", cell: number, value: number} // a number the engine found (a solution's)
    | {kind: "candidates", cell: number, numbers: number[], max: number} // numbers the cell can still be, as pencil marks
    | {kind: "tint", cell: number} // a cell the engine points out (e.g. where solutions differ)
    | {kind: "label", cell: number, text: string, drawing?: boolean}; // a name written just above a cell (of the selected clue)

export class Board {
    private readonly drawing: HTMLDivElement;
    private readonly overlay: SVGSVGElement;
    private scene: Scene | null = null;
    private grid: DrawnGrid | null = null;
    private width = 0; // of the grid, in cells
    private selection: number[] = [];
    private drag: {adding: boolean, seen: Set<number>, unselect: boolean, shift: boolean} | null = null;

    // isSelectable: can this cell be selected (with the current tool)? onSelect: the new selection; onRightClick: a
    // right click at this point of the page, on this cell (or null), with Shift held or not
    constructor(
        container: HTMLElement,
        private readonly isSelectable: (id: number) => boolean,
        private readonly onSelect: (selection: number[]) => void,
        private readonly onRightClick: (x: number, y: number, cell: number | null, shift: boolean) => void = () => {},
    ) {
        container.classList.add("board");
        this.drawing = document.createElement("div");
        this.drawing.className = "board-drawing";
        this.overlay = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        this.overlay.classList.add("board-overlay");
        container.append(this.drawing, this.overlay);
        this.overlay.addEventListener("pointerdown", event => this.pointerDown(event));
        this.overlay.addEventListener("pointermove", event => this.pointerMove(event));
        this.overlay.addEventListener("pointerup", event => this.pointerUp(event));
        this.overlay.addEventListener("pointercancel", () => this.drag = null);
        // a right click is handled when the button goes down: Firefox sends no contextmenu event for Shift+right-click
        // (and always shows its menu then). With Shift or Ctrl held it goes backwards. A context menu without a right
        // button press (e.g. Ctrl+click on a Mac) is handled as a plain right click.
        let pressed = false;
        this.overlay.addEventListener("pointerdown", event => {
            pressed = event.button === 2;
            if (pressed) {
                this.onRightClick(event.clientX, event.clientY, this.cellAt(event), event.shiftKey || event.ctrlKey);
            }
        });
        this.overlay.addEventListener("contextmenu", event => {
            event.preventDefault();
            if ( !pressed) {
                this.onRightClick(event.clientX, event.clientY, this.cellAt(event), event.shiftKey);
            }
            pressed = false;
        });
    }

    // the owners (see Svg.owner) of the engine's drawing at a point of the page, topmost first
    public ownersAt(x: number, y: number): string[] {
        const owners: string[] = [];
        for (const element of document.elementsFromPoint(x, y)) {
            // (the element itself, or the group it is in)
            const owner = element.closest("[data-owner]")?.getAttribute("data-owner") ?? null;
            if (owner !== null && this.drawing.contains(element) && owners.indexOf(owner) === -1) {
                owners.push(owner);
            }
        }
        return owners;
    }

    // shows a drawing of the engine (svg: its text, with owners)
    public show(svg: string, scene: Scene, grid: DrawnGrid, gridWidth: number): void {
        this.scene = scene;
        this.grid = grid;
        this.width = gridWidth;
        this.drawing.innerHTML = svg;
        const viewBox = `${scene.left} ${scene.top} ${scene.width} ${scene.height}`;
        this.overlay.setAttribute("viewBox", viewBox);
        this.overlay.setAttribute("width", String(scene.width));
        this.overlay.setAttribute("height", String(scene.height));
    }

    public get cellSize(): number | null {
        return this.grid?.cellSize ?? null;
    }

    // the cells of the drawn area (the render scope), whether they exist or not
    public cellsInView(): number[] {
        if (this.grid === null) {
            return [];
        }
        const {from, to} = this.grid;
        const cells: number[] = [];
        for (let y = from.y; y <= to.y; y++) {
            for (let x = from.x; x <= to.x; x++) {
                cells.push(y * this.width + x);
            }
        }
        return cells;
    }

    // draws the selection and the marks
    public drawOverlay(selection: number[], marks: OverlayMark[]): void {
        this.selection = selection;
        if (this.grid === null) {
            return;
        }
        const size = this.grid.cellSize;
        let svg = "";
        for (const mark of marks) {
            if (mark.kind === "clue") {
                svg += this.clueMark(mark.cells, mark.ordered, mark.drawing === true);
                continue;
            }
            const [left, top] = this.corner(mark.cell);
            if (mark.kind === "area") {
                svg += `<rect x="${left}" y="${top}" width="${size}" height="${size}" class="mark-area"/>`;
                continue;
            }
            if (mark.kind === "hatch") {
                svg += `<rect x="${left + 2}" y="${top + 2}" width="${size - 4}" height="${size - 4}" class="mark-hatch"/>`;
                continue;
            }
            if (mark.kind === "label") {
                const fontSize = Math.max(11, Math.min(16, size * 0.3));
                svg += `<text x="${left + 1}" y="${top - fontSize * 0.35}" font-size="${fontSize}" class="mark-label${mark.drawing ? " drawing" : ""}">${escapeText(mark.text)}</text>`;
                continue;
            }
            if (mark.kind === "tint") {
                svg += `<rect x="${left}" y="${top}" width="${size}" height="${size}" class="mark-tint"/>`;
                continue;
            }
            if (mark.kind === "value") {
                const fontSize = size * (mark.value >= 10 ? 0.42 : 0.55);
                svg += `<text x="${left + size / 2}" y="${top + size / 2 + fontSize * 0.36}" font-size="${fontSize}" text-anchor="middle" class="mark-engine">${mark.value}</text>`;
                continue;
            }
            if (mark.kind === "candidates") {
                // number n has its own place in a small grid (1 top left), as pencil marks are written
                const columns = Math.max(3, Math.ceil(Math.sqrt(mark.max)));
                const rows = Math.max(3, Math.ceil(mark.max / columns));
                const step = (size - 6) / columns;
                const rowStep = (size - 6) / rows;
                const fontSize = Math.min(step, rowStep) * (mark.max >= 10 ? 0.62 : 0.78);
                for (const number of mark.numbers) {
                    const x = left + 3 + ((number - 1) % columns + 0.5) * step;
                    const y = top + 3 + (Math.floor((number - 1) / columns) + 0.5) * rowStep + fontSize * 0.36;
                    svg += `<text x="${x}" y="${y}" font-size="${fontSize}" text-anchor="middle" class="mark-engine">${number}</text>`;
                }
                continue;
            }
            const pad = size * 0.08;
            const fontSize = mark.corner === "center" ? size * 0.3 : size * 0.22;
            const x = mark.corner === "topLeft" || mark.corner === "bottomLeft" ? left + pad : mark.corner === "center" ? left + size / 2 : left + size - pad;
            const y = mark.corner === "topLeft" || mark.corner === "topRight" ? top + pad + fontSize * 0.8 : mark.corner === "center" ? top + size / 2 + fontSize * 0.35 : top + size - pad;
            const anchor = mark.corner === "topLeft" || mark.corner === "bottomLeft" ? "start" : mark.corner === "center" ? "middle" : "end";
            svg += `<text x="${x}" y="${y}" font-size="${fontSize}" text-anchor="${anchor}" fill="${mark.color}" class="mark-text">${escapeText(mark.text)}</text>`;
        }
        selection.forEach((cell, i) => {
            const [left, top] = this.corner(cell);
            const last = i === selection.length - 1;
            svg += `<rect x="${left + 1}" y="${top + 1}" width="${size - 2}" height="${size - 2}" class="selected${last ? " cursor" : ""}${i === 0 ? " first" : ""}"/>`;
            if (selection.length > 1) {
                svg += `<text x="${left + size - 3}" y="${top + size - 4}" font-size="${size * 0.2}" text-anchor="end" class="order">${i + 1}</text>`;
            }
        });
        this.overlay.innerHTML = svg;
    }

    // a clue's cells: outlined, the first one stronger, with a line through them in order (ordered clues)
    private clueMark(cells: number[], ordered: boolean, drawing: boolean): string {
        const size = this.grid!.cellSize;
        const tone = drawing ? " drawing" : "";
        let svg = "";
        cells.forEach((cell, i) => {
            const [left, top] = this.corner(cell);
            svg += `<rect x="${left + 3}" y="${top + 3}" width="${size - 6}" height="${size - 6}" class="mark-clue${i === 0 ? " first" : ""}${tone}"/>`;
        });
        if (ordered && cells.length > 1) {
            const points = cells.map(cell => {
                const [left, top] = this.corner(cell);
                return `${left + size / 2},${top + size / 2}`;
            });
            svg += `<polyline points="${points.join(" ")}" class="mark-clue-line${tone}"/>`;
            const [left, top] = this.corner(cells[0]);
            svg += `<circle cx="${left + size / 2}" cy="${top + size / 2}" r="${size * 0.09}" class="mark-clue-start${tone}"/>`;
        }
        return svg;
    }

    // the top-left corner of a cell in the scene
    private corner(cell: number): [number, number] {
        const grid = this.grid!;
        const y = Math.floor(cell / this.width);
        const x = cell % this.width;
        return [grid.left + (x - grid.from.x) * grid.cellSize, grid.top + (y - grid.from.y) * grid.cellSize];
    }

    // the cell under the pointer, or null
    private cellAt(event: MouseEvent): number | null {
        if (this.grid === null || this.scene === null) {
            return null;
        }
        const box = this.overlay.getBoundingClientRect();
        const sx = this.scene.left + (event.clientX - box.left) * this.scene.width / box.width;
        const sy = this.scene.top + (event.clientY - box.top) * this.scene.height / box.height;
        const x = Math.floor((sx - this.grid.left) / this.grid.cellSize) + this.grid.from.x;
        const y = Math.floor((sy - this.grid.top) / this.grid.cellSize) + this.grid.from.y;
        if (x < this.grid.from.x || x > this.grid.to.x || y < this.grid.from.y || y > this.grid.to.y) {
            return null;
        }
        const id = y * this.width + x;
        return this.isSelectable(id) ? id : null;
    }

    private pointerDown(event: PointerEvent): void {
        // a box of the panels (a clue's hint, say) gives the keys back to the board: its change is kept
        const focused = document.activeElement;
        if (focused instanceof HTMLInputElement || focused instanceof HTMLSelectElement || focused instanceof HTMLTextAreaElement) {
            focused.blur();
        }
        if (event.button !== 0) {
            return;
        }
        const cell = this.cellAt(event);
        if (cell === null) {
            if ( !event.shiftKey) {
                this.onSelect([]);
            }
            return;
        }
        event.preventDefault();
        this.overlay.setPointerCapture(event.pointerId);
        let selection: number[];
        let adding: boolean;
        if (event.shiftKey) {
            adding = this.selection.indexOf(cell) === -1;
            selection = adding ? [...this.selection, cell] : this.selection.filter(id => id !== cell);
        } else {
            adding = true;
            selection = [cell];
        }
        // the only selected cell clicked again: unselected when the button goes up without dragging
        const unselect = !event.shiftKey && this.selection.length === 1 && this.selection[0] === cell;
        this.drag = {adding, seen: new Set([cell]), unselect, shift: event.shiftKey};
        this.onSelect(selection);
    }

    private pointerUp(_event: PointerEvent): void {
        const drag = this.drag;
        this.drag = null;
        if (drag === null || drag.seen.size !== 1 || drag.shift) {
            return;
        }
        if (drag.unselect) {
            this.onSelect([]);
        }
    }

    private pointerMove(event: PointerEvent): void {
        if (this.drag === null) {
            return;
        }
        const cell = this.cellAt(event);
        if (cell === null || this.drag.seen.has(cell)) {
            return;
        }
        this.drag.seen.add(cell);
        const has = this.selection.indexOf(cell) !== -1;
        if (this.drag.adding && !has) {
            this.onSelect([...this.selection, cell]);
        } else if ( !this.drag.adding && has) {
            this.onSelect(this.selection.filter(id => id !== cell));
        }
    }
}

function escapeText(text: string): string {
    return text.replace(/[&<>]/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[char]!));
}
