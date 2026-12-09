// How the board is viewed: zoomed and panned in its area of the page, and the side panels' widths.
//
// Zoom: the wheel, or Ctrl + middle button and dragging up (in) or down (out), around the pointer. Pan: the middle
// button and dragging. Zooming draws the board again at the new cell size (so lines keep their thickness); until the
// new drawing comes, the old one is scaled. Fit goes back to the whole board in view.

const MIN_CELL = 8;
const MAX_CELL = 160;
const PANELS_KEY = "sudokuEditorPanels";

export class BoardView {
    public enabled = true; // off: the area is used for something else (the pages), which scrolls as usual
    private zoom = 1; // the cell size is the fitting one times this
    private panX = 0;
    private panY = 0;
    private fitCell = 40; // the cell size that fits the board in its area
    private drawnCell = 40; // the cell size of the drawing shown
    private drag: {kind: "pan" | "zoom", x: number, y: number, zoom: number, anchorX: number, anchorY: number} | null = null;

    // area: where the board is (it's centered there); board: what is moved; redraw: draw the board again
    constructor(private readonly area: HTMLElement, private readonly board: HTMLElement, private readonly redraw: () => void) {
        area.addEventListener("wheel", event => {
            if ( !this.enabled) {
                return;
            }
            event.preventDefault();
            const lines = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? 400 : 1;
            this.zoomTo(this.zoom * Math.exp(-event.deltaY * lines * 0.0015), event.clientX, event.clientY);
        }, {passive: false});
        area.addEventListener("pointerdown", event => {
            if (event.button !== 1 || !this.enabled) {
                return;
            }
            event.preventDefault();
            area.setPointerCapture(event.pointerId);
            const zoom = event.ctrlKey || event.metaKey;
            this.drag = {kind: zoom ? "zoom" : "pan", x: event.clientX, y: event.clientY, zoom: this.zoom, anchorX: event.clientX, anchorY: event.clientY};
            area.classList.add(zoom ? "zooming" : "panning");
        });
        area.addEventListener("pointermove", event => {
            const drag = this.drag;
            if (drag === null) {
                return;
            }
            if (drag.kind === "pan") {
                this.panX += event.clientX - drag.x;
                this.panY += event.clientY - drag.y;
                drag.x = event.clientX;
                drag.y = event.clientY;
                this.apply();
            } else {
                this.zoomTo(drag.zoom * Math.exp(-(event.clientY - drag.y) / 150), drag.anchorX, drag.anchorY);
            }
        });
        const end = () => {
            this.drag = null;
            area.classList.remove("panning", "zooming");
        };
        area.addEventListener("pointerup", end);
        area.addEventListener("pointercancel", end);
        // no autoscroll or paste on a middle click
        area.addEventListener("mousedown", event => event.button === 1 && event.preventDefault());
        area.addEventListener("auxclick", event => event.button === 1 && event.preventDefault());
    }

    // the cell size to draw at, for a board that fits in its area at this cell size
    public cellSize(fitCell: number): number {
        this.fitCell = fitCell;
        return this.target();
    }

    // a drawing at this cell size is shown
    public drawn(cellSize: number): void {
        this.drawnCell = cellSize;
        this.apply();
    }

    public fit(): void {
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
        this.apply();
        this.redraw();
    }

    private target(): number {
        return Math.round(Math.max(MIN_CELL, Math.min(MAX_CELL, this.fitCell * this.zoom)));
    }

    // zooms so that the point (x, y) of the page stays where it is
    private zoomTo(zoom: number, x: number, y: number): void {
        const before = this.fitCell * this.zoom;
        this.zoom = Math.max(MIN_CELL / this.fitCell, Math.min(MAX_CELL / this.fitCell, zoom));
        const scale = this.fitCell * this.zoom / before;
        if (Math.abs(scale - 1) < 1e-6) {
            return;
        }
        // the board is centered in the area (then panned), and scales around its center
        const box = this.area.getBoundingClientRect();
        const qx = x - (box.left + box.width / 2) - this.panX;
        const qy = y - (box.top + box.height / 2) - this.panY;
        this.panX += qx * (1 - scale);
        this.panY += qy * (1 - scale);
        this.apply();
        this.redraw();
    }

    private apply(): void {
        const scale = this.target() / this.drawnCell;
        this.board.style.transform = `translate(${this.panX}px, ${this.panY}px)` + (Math.abs(scale - 1) > 1e-3 ? ` scale(${scale})` : "");
    }
}

// the side panels can be made wider or narrower by dragging their inner edge (the widths are kept)
export function resizablePanels(panels: {panel: HTMLElement, handle: HTMLElement, side: "left" | "right"}[], onResize: () => void): void {
    let saved: Record<string, number> = {};
    try {
        saved = JSON.parse(localStorage.getItem(PANELS_KEY) ?? "{}") ?? {};
    } catch (error) {
        saved = {};
    }
    for (const {panel, handle, side} of panels) {
        if (typeof saved[side] === "number") {
            panel.style.width = `${saved[side]}px`;
        }
        handle.addEventListener("pointerdown", event => {
            if (event.button !== 0) {
                return;
            }
            event.preventDefault();
            handle.setPointerCapture(event.pointerId);
            const startX = event.clientX;
            const startWidth = panel.getBoundingClientRect().width;
            handle.classList.add("active");
            const move = (moved: PointerEvent) => {
                const delta = side === "left" ? moved.clientX - startX : startX - moved.clientX;
                const width = Math.round(Math.max(180, Math.min(window.innerWidth * 0.45, startWidth + delta)));
                panel.style.width = `${width}px`;
                saved[side] = width;
                onResize();
            };
            const up = () => {
                handle.removeEventListener("pointermove", move);
                handle.removeEventListener("pointerup", up);
                handle.classList.remove("active");
                try {
                    localStorage.setItem(PANELS_KEY, JSON.stringify(saved));
                } catch (error) {
                    // not kept
                }
            };
            handle.addEventListener("pointermove", move);
            handle.addEventListener("pointerup", up);
        });
        // a double click goes back to the usual width
        handle.addEventListener("dblclick", () => {
            panel.style.width = "";
            delete saved[side];
            try {
                localStorage.setItem(PANELS_KEY, JSON.stringify(saved));
            } catch (error) {
                // not kept
            }
            onResize();
        });
    }
}
