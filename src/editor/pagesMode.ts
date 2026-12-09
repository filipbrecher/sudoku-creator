import { applyDrop, DropTarget, dropTarget, layoutPages, MM_PER_PT, Page, PAGE_HEIGHT, PAGE_WIDTH, PageLayout, PageSettings, Placement,
    removePlacement, TextMetrics } from "../pages/layout.js";
import { FontSet, PdfDocument, PdfImage } from "../pdf/pdf.js";
import type { Scene } from "../rendering/scene.js";
import { Svg } from "../rendering/svg.js";
import type { CollectionFile } from "../storage/collectionFile.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import type { EngineClient } from "./engineClient.js";

// Pages mode of the editor: puzzles (and pictures) laid out on A4 pages and saved as a PDF, as the puzzle-sheets tool
// does it (see pages/layout.ts for the layout).
//
// The list holds the puzzles and pictures that can be put onto the pages: the open puzzle, Generate results, puzzle
// files, collections (their recipes are generated, puzzles without a task are built) and images. A puzzle on a page
// shows its task, its solution, or the solution with the task's clues, drawn from the engine's scene at its size on
// paper (so its lines are as thick at any size); the PDF draws the same scenes as vectors, with the fonts in fonts/.
// Nothing here is kept after the page is left, except what is saved (the PDF, or the list as a collection).

export interface PagesHost {
    readonly openFile: PuzzleFile;
    queueTask(label: string, run: (progress: (label: string) => void) => Promise<void>): void;
    setStatus(text: string, error?: boolean): void;
}

type State = Placement["state"];
type PuzzleSource = {id: number, kind: "puzzle", name: string, file: PuzzleFile, references: Map<State, Scene>};
type ImageSource = {id: number, kind: "image", name: string, url: string, element: HTMLImageElement, width: number, height: number,
    jpeg: {bytes: Uint8Array, components: 1 | 3} | null, raster: number};
type Source = PuzzleSource | ImageSource;

const REFERENCE_CELL = 30; // px: the scene a puzzle's shape and its picture in the list come from
const PX_PER_MM = 96 / 25.4; // a scene's px is a CSS px
const PT_PER_MM = 72 / 25.4;
const STATES: State[] = ["task", "solution", "solutionWithTaskClues"];

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

export class PagesMode {
    private sources: Source[] = [];
    private pages: Page[] = [{rows: []}];
    private selected: Placement | null = null;
    private nextId = 1;
    private fonts: FontSet | null = null;
    private layouts: PageLayout[] = [];
    private pageElements: HTMLElement[] = [];
    private scenes = new Map<string, Scene>(); // puzzle drawings at their size on paper
    private wanted = new Set<string>();
    private drag: {placement: Placement | null, source: number, element?: HTMLElement, x: number, y: number, started: boolean,
        target: DropTarget | null, ghost?: HTMLElement} | null = null;
    private resize: {row: Page["rows"][number], startHeight: number, y: number, scale: number, ideal: number, minHeight: number, moved: boolean} | null = null;
    private lastPoint: {x: number, y: number} | null = null;
    private readonly indicator = document.createElement("div");
    private active = false;
    private renderTimer = 0;

    constructor(private readonly host: PagesHost, private readonly engine: EngineClient) {
        this.indicator.className = "ind";
        $<HTMLInputElement>("pgFiles").addEventListener("change", event => {
            const input = <HTMLInputElement>event.target;
            this.addFiles([...(input.files ?? [])], null);
            input.value = "";
        });
        $("pgAddOpen").onclick = () => this.addPuzzle(JSON.parse(JSON.stringify(this.host.openFile)), null);
        $("pgOnlyUnused").addEventListener("change", () => this.renderTray());
        $("pgReset").onclick = () => this.resetList();
        $("pgAddPage").onclick = () => {
            this.pages.push({rows: []});
            this.render();
        };
        $("pgClearPages").onclick = () => this.clearPages();
        $("pgSolutionPages").onclick = () => this.addSolutionPages();
        for (const id of ["pgMargin", "pgMarginV", "pgGapAcross", "pgGapDown", "pgTpos", "pgTsize", "pgNumText", "pgPtText", "pgPtSize"]) {
            $(id).addEventListener("input", () => this.render());
        }
        $("pgNumOn").addEventListener("change", () => {
            $<HTMLInputElement>("pgNumText").disabled = !$<HTMLInputElement>("pgNumOn").checked;
            this.render();
        });
        $("pgPtOn").addEventListener("change", () => {
            $<HTMLInputElement>("pgPtText").disabled = $<HTMLInputElement>("pgPtSize").disabled = !$<HTMLInputElement>("pgPtOn").checked;
            this.render();
        });
        $("pgZoom").addEventListener("change", () => this.render());
        $("pgSelTitle").addEventListener("input", () => {
            if (this.selected !== null) {
                this.selected.title = $<HTMLInputElement>("pgSelTitle").value;
                this.render();
            }
        });
        $("pgSelTitle").addEventListener("keydown", event => event.key === "Enter" && (<HTMLInputElement>event.target).blur());
        $("pgSelState").addEventListener("change", () => {
            if (this.selected !== null) {
                this.selected.state = <State>$<HTMLSelectElement>("pgSelState").value;
                this.render();
            }
        });
        $("pgRowH").addEventListener("change", () => {
            const found = this.findSelected();
            const value = parseFloat($<HTMLInputElement>("pgRowH").value);
            if (found !== null && Number.isFinite(value)) {
                found.row.row.userHeight = value >= found.row.ideal - 0.05 ? null : Math.max(found.row.minHeight, value);
                this.render();
            }
        });
        $("pgRowAuto").onclick = () => {
            const found = this.findSelected();
            if (found !== null) {
                found.row.row.userHeight = null;
                this.render();
            }
        };
        $("pgSelDel").onclick = () => this.selected && this.removePlacement(this.selected);
        $("pgPdf").onclick = () => this.downloadPdf();
        $("pgSaveCollection").onclick = () => this.saveCollection();

        // dragging (puzzles and images from the list or on the pages) and resizing rows
        document.addEventListener("pointermove", event => this.pointerMove(event));
        document.addEventListener("pointerup", () => this.endDrag(true));
        document.addEventListener("pointercancel", () => this.endDrag(false));
        // a click on an empty part of a page unselects
        $("pgPages").addEventListener("pointerdown", event => {
            if (this.selected !== null && (<Element>event.target).closest(".item, .rh, button") === null) {
                this.select(null);
            }
        });
        // files from the computer: onto a page they are placed there, anywhere else they only go to the list
        const hasFiles = (event: DragEvent) => [...(event.dataTransfer?.types ?? [])].indexOf("Files") !== -1;
        document.addEventListener("dragover", event => {
            if ( !this.active || !hasFiles(event)) {
                return;
            }
            event.preventDefault();
            $("pgDrop").classList.toggle("over", (<Element>event.target).closest?.("#pgDrop") !== null);
            this.showTarget(this.targetFromPoint(event.clientX, event.clientY));
        });
        document.addEventListener("dragleave", event => {
            if (event.relatedTarget === null) {
                this.indicator.remove();
                $("pgDrop").classList.remove("over");
            }
        });
        document.addEventListener("drop", event => {
            if ( !this.active || !hasFiles(event)) {
                return;
            }
            event.preventDefault();
            this.indicator.remove();
            $("pgDrop").classList.remove("over");
            this.addFiles([...event.dataTransfer!.files], this.targetFromPoint(event.clientX, event.clientY));
        });
        document.addEventListener("paste", event => {
            if ( !this.active) {
                return;
            }
            const files = [...(event.clipboardData?.items ?? [])].filter(item => item.type.startsWith("image/")).map(item => item.getAsFile()!).filter(file => file !== null);
            if (files.length > 0) {
                event.preventDefault();
                this.addFiles(files, null);
            }
        });
        window.addEventListener("resize", () => this.active && $<HTMLSelectElement>("pgZoom").value === "fit" && this.scheduleRender());
        window.addEventListener("beforeunload", event => {
            if (this.sources.length > 0) {
                event.preventDefault();
                event.returnValue = "";
            }
        });
    }

    // entering or leaving the mode
    public async setActive(active: boolean): Promise<void> {
        this.active = active;
        if ( !active) {
            this.endDrag(false);
            return;
        }
        if (this.fonts === null) {
            this.host.setStatus("Loading the fonts…");
            try {
                this.fonts = await FontSet.load(async file => new Uint8Array(await (await fetch(`fonts/${file}`)).arrayBuffer()));
                this.host.setStatus("");
            } catch (error) {
                this.host.setStatus(`The fonts can't be loaded: ${error instanceof Error ? error.message : error}`, true);
                return;
            }
        }
        this.render();
    }

    // PRINTING FROM THE ADDRESS

    // what the page's address asks for (see README.md): a collection (?collection=path), or what Main.main says
    // (?main); place ("CxR": C in a row, R rows on a page; null: only into the list) and solutions (pages with the
    // solutions after them) come from the address, or else from Main.main
    public printFromAddress(options: {collection: string | null, main: boolean, place: string | null, solutions: boolean | null}): void {
        this.host.queueTask("Loading the puzzles to print", async progress => {
            let collection = options.collection;
            let place = options.place;
            let solutions = options.solutions;
            const sources: Source[] = [];
            const problems: string[] = [];
            if (options.main) {
                progress("Running Main.main");
                const print = (await this.engine.ask({type: "main"})).print;
                if (print === null) {
                    this.host.setStatus("Main.main (src/main.ts) returns nothing to print.", true);
                    return;
                }
                collection ??= print.collection;
                place ??= print.place;
                solutions ??= print.solutions;
                for (const file of print.files) {
                    const source = await this.puzzleSource(file, null);
                    if (source !== null) {
                        sources.push(source);
                    }
                }
            }
            if (collection !== null) {
                const response = await fetch(collection);
                if ( !response.ok) {
                    this.host.setStatus(`${collection} can't be read (${response.status}).`, true);
                    return;
                }
                sources.push(...await this.collectionSources(await response.text(), progress, problems));
            }
            this.sources.push(...sources);
            let status = `Added ${sources.length} to the list`;
            if (place !== null) {
                const size = /^(\d+)x(\d+)$/.exec(place);
                if (size === null || Number(size[1]) < 1 || Number(size[2]) < 1) {
                    problems.push(`place=${place} isn't "CxR" (C in a row, R rows on a page)`);
                } else {
                    const pages = this.placeAll(sources, Number(size[1]), Number(size[2]));
                    status += ` and on ${pages} ${pages === 1 ? "page" : "pages"}`;
                    if (solutions) {
                        this.addSolutionPages();
                        status += ", with the solutions after them";
                    }
                }
            }
            this.host.setStatus(status + (problems.length > 0 ? `; ${problems.join("; ")}` : "."), problems.length > 0);
            this.render();
        });
    }

    // puts puzzles onto the pages in their order, perRow in a row and rows rows on a page (after what is on the pages,
    // or instead of the empty pages); returns how many pages they are on
    private placeAll(sources: Source[], perRow: number, rows: number): number {
        if (this.pages.every(page => page.rows.length === 0)) {
            this.pages = [];
        }
        const before = this.pages.length;
        for (let i = 0; i < sources.length; i += perRow) {
            const row = {userHeight: null, items: sources.slice(i, i + perRow).map(source => this.newPlacement(source))};
            const last = this.pages[this.pages.length - 1];
            if (last === undefined || this.pages.length === before || last.rows.length >= rows) {
                this.pages.push({rows: [row]});
            } else {
                last.rows.push(row);
            }
        }
        if (this.pages.length === 0) {
            this.pages.push({rows: []});
        }
        return this.pages.length - before;
    }

    // KEYS (returns whether it used the key)

    public key(event: KeyboardEvent): boolean {
        if ((event.key === "Delete" || event.key === "Backspace") && this.selected !== null) {
            event.preventDefault();
            this.removePlacement(this.selected);
            return true;
        }
        if (event.key === "Escape") {
            if (this.drag !== null) {
                this.endDrag(false);
            } else {
                this.select(null);
            }
            return true;
        }
        return false;
    }

    // ADDING TO THE LIST

    // a puzzle (built first if it has no task); returns it, or null if it couldn't be used
    public addPuzzle(file: PuzzleFile, name: string | null): void {
        this.host.queueTask(`Adding ${file.name ?? name ?? "a puzzle"}`, async () => {
            const source = await this.puzzleSource(file, name);
            if (source !== null) {
                this.sources.push(source);
                this.host.setStatus(`Added ${source.name} to the list.`);
                this.render();
            }
        });
    }

    private async puzzleSource(file: PuzzleFile, name: string | null): Promise<PuzzleSource | null> {
        let puzzle = file;
        if (puzzle.task === undefined) {
            const built = await this.engine.ask({type: "build", file: puzzle, newTask: false});
            if ( !built.built) {
                this.host.setStatus(`${file.name ?? name ?? "A puzzle"} has no task, and none could be built.`, true);
                return null;
            }
            puzzle = built.file;
        }
        const references = new Map<State, Scene>();
        for (const state of STATES) {
            if (state !== "task" && puzzle.solution === undefined) {
                continue;
            }
            const drawn = await this.engine.ask({type: "draw", file: puzzle, state, cellSize: REFERENCE_CELL});
            references.set(state, drawn.scene);
        }
        return {id: this.nextId++, kind: "puzzle", name: puzzle.name ?? name ?? `Puzzle ${this.nextId - 1}`, file: puzzle, references};
    }

    // files from the computer: puzzles, collections and images; target: where to put them on the pages
    private async addFiles(files: File[], target: DropTarget | null): Promise<void> {
        const sorted = files.slice().sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true}));
        const images = sorted.filter(file => file.type.startsWith("image/"));
        const texts = sorted.filter(file => !file.type.startsWith("image/"));
        const added: Source[] = [];
        const failed: string[] = [];
        for (const file of images) {
            try {
                added.push(await this.imageSource(file));
            } catch (error) {
                failed.push(file.name);
            }
        }
        this.sources.push(...added);
        if (failed.length > 0) {
            this.host.setStatus(`Couldn't open: ${failed.join(", ")}`, true);
        }
        if (added.length > 0) {
            this.placeAt(target, added);
        }
        this.render();
        if (texts.length > 0) {
            this.host.queueTask("Adding puzzles", async progress => {
                const puzzles: Source[] = [];
                const problems: string[] = [];
                for (const file of texts) {
                    progress(`Adding ${file.name}`);
                    try {
                        const text = await file.text();
                        const json = JSON.parse(text);
                        if (json?.format === "sudoku-creator/collection") {
                            puzzles.push(...await this.collectionSources(text, progress, problems));
                        } else {
                            const read = await this.engine.ask({type: "read", text});
                            const source = await this.puzzleSource(read.file, file.name.replace(/\.json$/i, ""));
                            if (source !== null) {
                                puzzles.push(source);
                            } else {
                                problems.push(file.name);
                            }
                        }
                    } catch (error) {
                        problems.push(`${file.name} (${error instanceof Error ? error.message : error})`);
                    }
                }
                this.sources.push(...puzzles);
                this.placeAt(target, puzzles);
                this.host.setStatus(problems.length > 0 ? `Added ${puzzles.length}; couldn't use: ${problems.join(", ")}` : `Added ${puzzles.length} to the list.`, problems.length > 0);
                this.render();
            });
        }
    }

    // the puzzles of a collection: its files read (from the project), its puzzles, its recipes generated
    private async collectionSources(text: string, progress: (label: string) => void, problems: string[]): Promise<Source[]> {
        const collection: CollectionFile = (await this.engine.ask({type: "readCollection", text})).collection;
        const sources: Source[] = [];
        for (const [i, entry] of collection.puzzles.entries()) {
            progress(`Adding ${collection.name ?? "a collection"}, ${i + 1} of ${collection.puzzles.length}`);
            let file: PuzzleFile | null = null;
            let name: string | null = null;
            try {
                if ("file" in entry) {
                    name = entry.file.replace(/^.*\//, "").replace(/\.json$/i, "");
                    const response = await fetch(entry.file);
                    if ( !response.ok) {
                        throw new Error(`${entry.file} can't be read (${response.status})`);
                    }
                    file = (await this.engine.ask({type: "read", text: await response.text()})).file;
                } else if ("puzzle" in entry) {
                    file = entry.puzzle;
                } else {
                    name = entry.recipe.generator;
                    file = (await this.engine.ask({type: "generate", recipe: entry.recipe})).file;
                    if (file === null) {
                        throw new Error("made no puzzle");
                    }
                }
                const source = await this.puzzleSource(file, name);
                if (source === null) {
                    throw new Error("no task");
                }
                sources.push(source);
            } catch (error) {
                problems.push(`${name ?? `entry ${i + 1}`}: ${error instanceof Error ? error.message : error}`);
            }
        }
        return sources;
    }

    private imageSource(file: File): Promise<ImageSource> {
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
                resolve({id: this.nextId++, kind: "image", name: file.name || "pasted image", url, element, width, height, jpeg, raster});
            };
            element.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error("not an image"));
            };
            element.src = url;
        });
    }

    private placeAt(target: DropTarget | null, sources: Source[]): void {
        if (target === null || sources.length === 0 || target.page >= this.pages.length) {
            return;
        }
        const placements = sources.map(source => this.newPlacement(source));
        applyDrop(this.pages, target, placements, null);
        this.selected = placements[placements.length - 1];
    }

    private newPlacement(source: Source): Placement {
        return {id: this.nextId++, source: source.id, title: source.kind === "puzzle" ? source.name : "", state: "task"};
    }

    // LAYOUT AND DRAWING

    private settings(): PageSettings {
        const read = (id: string, low: number, high: number, fallback: number) => {
            const value = parseFloat($<HTMLInputElement>(id).value);
            return Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : fallback;
        };
        return {
            margin: read("pgMargin", 0, 60, 10), marginV: read("pgMarginV", 0, 60, 15),
            gapAcross: read("pgGapAcross", 0, 50, 5), gapDown: read("pgGapDown", 0, 50, 5),
            titlePosition: <"top" | "left">$<HTMLSelectElement>("pgTpos").value, titleSize: read("pgTsize", 4, 48, 11),
            numbered: $<HTMLInputElement>("pgNumOn").checked, numberText: $<HTMLInputElement>("pgNumText").value,
            pageTitle: $<HTMLInputElement>("pgPtOn").checked, pageTitleText: $<HTMLInputElement>("pgPtText").value, pageTitleSize: read("pgPtSize", 4, 48, 14),
        };
    }

    private metrics(): TextMetrics {
        const fonts = this.fonts!;
        const heights = fonts.heights("sans", false);
        return {width: (text, pt, bold) => fonts.width(text, "sans", bold, pt) * MM_PER_PT, cap: heights.cap, descent: heights.descent};
    }

    private source(id: number): Source {
        return this.sources.find(source => source.id === id)!;
    }

    // the shape of what a placement shows (width / height)
    private aspect(placement: Placement): number {
        const source = this.source(placement.source);
        if (source.kind === "image") {
            return source.width / source.height;
        }
        const scene = source.references.get(placement.state) ?? source.references.get("task")!;
        return scene.width / scene.height;
    }

    private layoutAll(): PageLayout[] {
        // a placement whose source has gone is removed
        for (const page of this.pages) {
            for (const row of page.rows) {
                row.items = row.items.filter(placement => this.sources.some(source => source.id === placement.source));
            }
            page.rows = page.rows.filter(row => row.items.length > 0);
        }
        return layoutPages(this.pages, this.settings(), this.metrics(), placement => this.aspect(placement));
    }

    // px on the screen per mm
    private scale(): number {
        const zoom = $<HTMLSelectElement>("pgZoom").value;
        if (zoom !== "fit") {
            return Number(zoom) * PX_PER_MM;
        }
        const view = $("pagesView");
        const width = view.clientWidth - 40;
        const height = view.clientHeight - $("pgTop").offsetHeight - 50;
        return Math.max(1, Math.min(width / PAGE_WIDTH, height / PAGE_HEIGHT));
    }

    private scheduleRender(): void {
        cancelAnimationFrame(this.renderTimer);
        this.renderTimer = requestAnimationFrame(() => this.render());
    }

    public render(): void {
        if ( !this.active || this.fonts === null) {
            return;
        }
        this.layouts = this.layoutAll();
        const scale = this.scale();
        const box = $("pgPages");
        box.textContent = "";
        this.pageElements = [];
        const count = this.pages.length;
        this.layouts.forEach((layout, index) => {
            const settings = this.settings();
            const wrap = document.createElement("section");
            let note = "";
            if (layout.overflow) {
                note = `<span class="over">too full: rows are at their smallest</span>`;
            } else if (layout.shrink < 0.9995) {
                note = `<span class="fit">rows shrunk to ${Math.floor(layout.shrink * 100)} % to fit</span>`;
            }
            wrap.innerHTML = `<div class="pbar"><b>Page ${index + 1}</b> of ${count} ${note}<span class="sp"></span>`
                + `<button class="ghost small" data-act="add" title="Add an empty page after this one">+ Page</button>`
                + `<button class="ghost small" data-act="del" title="Remove this page" ${count < 2 ? "disabled" : ""}>Remove</button></div>`;
            wrap.querySelector<HTMLButtonElement>("[data-act=add]")!.onclick = () => {
                this.pages.splice(index + 1, 0, {rows: []});
                this.render();
            };
            wrap.querySelector<HTMLButtonElement>("[data-act=del]")!.onclick = () => this.removePage(index);

            const page = document.createElement("div");
            page.className = "page";
            page.style.width = `${PAGE_WIDTH * scale}px`;
            page.style.height = `${PAGE_HEIGHT * scale}px`;
            const m = settings.margin * scale;
            const mv = settings.marginV * scale;
            let html = `<div class="marg" style="left:${m}px;top:${mv}px;right:${m}px;bottom:${mv}px"></div>`;
            let svg = `<svg class="texts" viewBox="0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}" preserveAspectRatio="none" font-family="Pages Sans" style="font-kerning:none">`;
            if (layout.header !== null) {
                svg += `<text x="${r3(layout.header.x)}" y="${r3(layout.header.baseline)}" font-size="${r3(layout.header.pt * MM_PER_PT)}" font-weight="bold">${escape(layout.header.text)}</text>`;
                svg += `<rect x="${settings.margin}" y="${r3(layout.header.ruleY - 0.15)}" width="${r3(layout.width)}" height="0.3" fill="#404040"/>`;
            }
            const titleSize = r3(settings.titleSize * MM_PER_PT);
            layout.rows.forEach((row, r) => {
                row.items.forEach((item, i) => {
                    const source = this.source(item.placement.source);
                    const inner = source.kind === "image" ? `<img src="${source.url}" alt="" draggable="false">` : this.puzzleSvg(source, item.placement.state, item.ih);
                    html += `<div class="item${item.placement === this.selected ? " sel" : ""}" data-r="${r}" data-i="${i}" `
                        + `style="left:${item.ix * scale}px;top:${item.iy * scale}px;width:${item.iw * scale}px;height:${item.ih * scale}px">`
                        + `${inner}<button class="x" title="Remove (Delete)">×</button></div>`;
                    if (item.title !== "") {
                        svg += `<text x="${r3(item.tx)}" y="${r3(item.tb)}" font-size="${titleSize}">${escape(item.title)}</text>`;
                    }
                });
                html += `<div class="rh" data-r="${r}" title="Drag to make the row lower; double-click for full height" `
                    + `style="left:${m}px;width:${layout.width * scale}px;top:${(row.y + row.height) * scale - 5}px"></div>`;
            });
            if (layout.rows.length === 0) {
                html += `<div class="empty">Drag puzzles or images here</div>`;
            }
            page.innerHTML = svg + "</svg>" + html;
            page.querySelectorAll<HTMLElement>(".item").forEach(element => {
                const item = layout.rows[Number(element.dataset.r)].items[Number(element.dataset.i)];
                (<any>element).placement = item.placement;
                element.addEventListener("pointerdown", event => {
                    if ((<Element>event.target).classList.contains("x")) {
                        return;
                    }
                    this.startDrag(event, {placement: item.placement, source: item.placement.source, element});
                });
                element.addEventListener("dblclick", () => {
                    this.select(item.placement);
                    $<HTMLInputElement>("pgSelTitle").focus();
                    $<HTMLInputElement>("pgSelTitle").select();
                });
                element.querySelector<HTMLButtonElement>(".x")!.onclick = event => {
                    event.stopPropagation();
                    this.removePlacement(item.placement);
                };
            });
            page.querySelectorAll<HTMLElement>(".rh").forEach(element => {
                const row = layout.rows[Number(element.dataset.r)];
                element.addEventListener("pointerdown", event => {
                    if (event.button !== 0) {
                        return;
                    }
                    event.preventDefault();
                    this.resize = {row: row.row, startHeight: row.height, y: event.clientY, scale, ideal: row.ideal, minHeight: row.minHeight, moved: false};
                    document.body.classList.add("resizing");
                });
                element.addEventListener("dblclick", () => {
                    row.row.userHeight = null;
                    this.render();
                });
            });
            wrap.append(page);
            box.append(wrap);
            this.pageElements.push(page);
        });
        this.renderTray();
        this.renderSelected();
        this.renderStats();
    }

    // a puzzle as it will be printed (drawn at its size on paper; until that drawing comes, the list's one scaled)
    private puzzleSvg(source: PuzzleSource, state: State, heightMm: number): string {
        const key = this.sceneKey(source, state, heightMm);
        const scene = this.scenes.get(key);
        if (scene !== undefined) {
            return Svg.toSvg(scene);
        }
        this.requestScene(source, state, heightMm);
        return Svg.toSvg(source.references.get(state) ?? source.references.get("task")!);
    }

    // the cell size a puzzle is drawn with to be this high on paper (in steps of a quarter px)
    private cellSize(source: PuzzleSource, state: State, heightMm: number): number {
        const reference = source.references.get(state) ?? source.references.get("task")!;
        return Math.max(4, Math.round(4 * REFERENCE_CELL * heightMm * PX_PER_MM / reference.height) / 4);
    }

    private sceneKey(source: PuzzleSource, state: State, heightMm: number): string {
        return `${source.id}:${state}:${this.cellSize(source, state, heightMm)}`;
    }

    private requestScene(source: PuzzleSource, state: State, heightMm: number): void {
        const key = this.sceneKey(source, state, heightMm);
        if (this.wanted.has(key)) {
            return;
        }
        this.wanted.add(key);
        this.drawScene(source, state, heightMm).then(() => this.scheduleRender(), () => this.wanted.delete(key));
    }

    private async drawScene(source: PuzzleSource, state: State, heightMm: number): Promise<Scene> {
        const key = this.sceneKey(source, state, heightMm);
        const known = this.scenes.get(key);
        if (known !== undefined) {
            return known;
        }
        const drawn = await this.engine.ask({type: "draw", file: source.file, state: source.references.has(state) ? state : "task", cellSize: this.cellSize(source, state, heightMm)});
        this.scenes.set(key, drawn.scene);
        return drawn.scene;
    }

    private renderTray(): void {
        const tray = $("pgTray");
        const used = new Map<number, number>();
        for (const page of this.pages) {
            for (const row of page.rows) {
                for (const placement of row.items) {
                    used.set(placement.source, (used.get(placement.source) ?? 0) + 1);
                }
            }
        }
        tray.textContent = "";
        const onlyUnused = $<HTMLInputElement>("pgOnlyUnused").checked;
        const shown = this.sources.filter(source => !onlyUnused || !used.has(source.id));
        $<HTMLButtonElement>("pgReset").disabled = this.sources.length === 0;
        $("pgTrayHint").textContent = onlyUnused && this.sources.length > 0 && shown.length === 0 ? "Everything in the list is on the pages."
            : this.sources.length === 0 ? "Add puzzles or images, then drag them onto a page." : "Drag one onto a page. The green number tells how often it is used.";
        for (const source of shown) {
            const element = document.createElement("div");
            element.className = "thumb";
            element.title = source.name;
            const count = used.get(source.id) ?? 0;
            const picture = source.kind === "image" ? `<img src="${source.url}" alt="" draggable="false">` : Svg.toSvg(source.references.get("task")!);
            element.innerHTML = `${picture}<span class="name">${escape(source.name)}</span>${count > 0 ? `<span class="n">${count}</span>` : ""}`
                + `<button class="x" title="Remove from the list">×</button>`;
            element.addEventListener("pointerdown", event => {
                if ( !(<Element>event.target).classList.contains("x")) {
                    this.startDrag(event, {placement: null, source: source.id});
                }
            });
            element.querySelector<HTMLButtonElement>(".x")!.onclick = () => this.removeSource(source, count);
            tray.append(element);
        }
    }

    private findSelected(): {layout: PageLayout, row: PageLayout["rows"][number], item: PageLayout["rows"][number]["items"][number]} | null {
        for (const layout of this.layouts) {
            for (const row of layout.rows) {
                for (const item of row.items) {
                    if (item.placement === this.selected) {
                        return {layout, row, item};
                    }
                }
            }
        }
        return null;
    }

    private renderSelected(): void {
        const found = this.selected === null ? null : this.findSelected();
        if (found === null) {
            this.selected = null;
        }
        $("pgSelNone").hidden = found !== null;
        $("pgSelOn").hidden = found === null;
        if (found === null) {
            return;
        }
        const numbered = $<HTMLInputElement>("pgNumOn").checked;
        const title = $<HTMLInputElement>("pgSelTitle");
        if (document.activeElement !== title) {
            title.value = this.selected!.title;
        }
        title.disabled = numbered;
        $("pgSelNumHint").hidden = !numbered;
        const source = this.source(this.selected!.source);
        $("pgSelStateLabel").hidden = source.kind !== "puzzle";
        if (source.kind === "puzzle") {
            const select = $<HTMLSelectElement>("pgSelState");
            for (const option of select.options) {
                option.disabled = !source.references.has(<State>option.value);
            }
            select.value = this.selected!.state;
        }
        if (document.activeElement !== $("pgRowH")) {
            $<HTMLInputElement>("pgRowH").value = found.row.height.toFixed(1);
        }
        let hint = found.row.row.userHeight === null ? `Auto: full width, ${found.row.ideal.toFixed(1)} mm.` : `Lowered by you; full width would be ${found.row.ideal.toFixed(1)} mm.`;
        if (found.layout.shrink < 0.9995) {
            hint += " The page shrinks its rows to fit.";
        }
        $("pgRowHint").textContent = hint;
    }

    private renderStats(): void {
        let placed = 0;
        const used = new Set<number>();
        for (const page of this.pages) {
            for (const row of page.rows) {
                for (const placement of row.items) {
                    placed++;
                    used.add(placement.source);
                }
            }
        }
        const pages = this.pages.length;
        const unused = this.sources.length - used.size;
        $("pgStats").textContent = `${pages} ${pages === 1 ? "page" : "pages"}, ${placed} on them`
            + (this.sources.length > 0 ? `, ${unused} of the ${this.sources.length} in the list not used` : "");
    }

    // EDITING

    // only the highlight changes, so the page isn't built again (that would break double clicks)
    private select(placement: Placement | null): void {
        this.selected = placement;
        document.querySelectorAll<HTMLElement>("#pgPages .item").forEach(element => element.classList.toggle("sel", placement !== null && (<any>element).placement === placement));
        this.renderSelected();
    }

    private removePlacement(placement: Placement): void {
        removePlacement(this.pages, placement);
        if (this.selected === placement) {
            this.selected = null;
        }
        this.render();
    }

    private removePage(index: number): void {
        const count = this.pages[index].rows.reduce((sum, row) => sum + row.items.length, 0);
        if (count > 0 && !confirm(`Page ${index + 1} has ${count} on it. Remove the page?`)) {
            return;
        }
        this.pages.splice(index, 1);
        this.render();
    }

    private removeSource(source: Source, used: number): void {
        if (used > 0 && !confirm(`It is used ${used} ${used === 1 ? "time" : "times"} on the pages. Remove it from the pages too?`)) {
            return;
        }
        this.sources = this.sources.filter(other => other !== source);
        if (source.kind === "image") {
            URL.revokeObjectURL(source.url);
        }
        this.render();
    }

    private resetList(): void {
        const placed = this.pages.reduce((sum, page) => sum + page.rows.reduce((rows, row) => rows + row.items.length, 0), 0);
        if ( !confirm(placed > 0 ? `Remove all ${this.sources.length} from the list? The ${placed} on the pages will be removed too.` : `Remove all ${this.sources.length} from the list?`)) {
            return;
        }
        this.sources.forEach(source => source.kind === "image" && URL.revokeObjectURL(source.url));
        this.sources = [];
        this.pages.forEach(page => page.rows = []);
        this.selected = null;
        this.render();
    }

    private clearPages(): void {
        const placed = this.pages.reduce((sum, page) => sum + page.rows.reduce((rows, row) => rows + row.items.length, 0), 0);
        if (placed > 0 && !confirm(`Remove all ${placed} from the pages and keep one empty page? The list stays.`)) {
            return;
        }
        this.pages = [{rows: []}];
        this.selected = null;
        this.render();
    }

    // the pages with puzzles copied after the others, every puzzle showing its solution with the task's clues (one
    // without a solution is left out); pictures are copied as they are
    private addSolutionPages(): void {
        const copies: Page[] = [];
        let skipped = 0;
        for (const page of this.pages) {
            if ( !page.rows.some(row => row.items.some(placement => this.source(placement.source).kind === "puzzle"))) {
                continue;
            }
            const rows = page.rows.map(row => ({userHeight: row.userHeight, items: row.items.filter(placement => {
                const source = this.source(placement.source);
                if (source.kind === "puzzle" && !source.references.has("solutionWithTaskClues")) {
                    skipped++;
                    return false;
                }
                return true;
            }).map(placement => <Placement>{...placement, id: this.nextId++,
                state: this.source(placement.source).kind === "puzzle" ? "solutionWithTaskClues" : placement.state})}))
                .filter(row => row.items.length > 0);
            if (rows.length > 0) {
                copies.push({rows});
            }
        }
        if (copies.length === 0) {
            this.host.setStatus("No puzzle on the pages has a solution.", true);
            return;
        }
        this.pages.push(...copies);
        this.host.setStatus(`Added ${copies.length} solution ${copies.length === 1 ? "page" : "pages"}` + (skipped > 0 ? ` (${skipped} without a solution left out).` : "."));
        this.render();
    }

    // DRAGGING

    private startDrag(event: PointerEvent, info: {placement: Placement | null, source: number, element?: HTMLElement}): void {
        if (event.button !== 0) {
            return;
        }
        event.preventDefault(); // no text selection or native image drag; this keeps the focus too, so drop it by hand
        if (document.activeElement?.matches("input, select, textarea")) {
            (<HTMLElement>document.activeElement).blur();
        }
        this.drag = {...info, x: event.clientX, y: event.clientY, started: false, target: null};
    }

    private targetFromPoint(x: number, y: number): DropTarget | null {
        for (let index = 0; index < this.pageElements.length; index++) {
            const box = this.pageElements[index].getBoundingClientRect();
            if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) {
                const scale = box.width / PAGE_WIDTH;
                return dropTarget(this.layouts[index], this.settings(), (x - box.left) / scale, (y - box.top) / scale);
            }
        }
        return null;
    }

    private showTarget(target: DropTarget | null): void {
        if (target === null) {
            this.indicator.remove();
            return;
        }
        const page = this.pageElements[target.page];
        const scale = page.getBoundingClientRect().width / PAGE_WIDTH;
        const settings = this.settings();
        if (this.indicator.parentNode !== page) {
            page.append(this.indicator);
        }
        if (target.kind === "new") {
            const y = Math.max(1, Math.min(PAGE_HEIGHT - 1, target.y));
            Object.assign(this.indicator.style, {left: `${settings.margin * scale}px`, width: `${(PAGE_WIDTH - 2 * settings.margin) * scale}px`, top: `${y * scale - 2}px`, height: "4px"});
        } else {
            const x = Math.max(0.5, Math.min(PAGE_WIDTH - 0.5, target.x));
            Object.assign(this.indicator.style, {left: `${x * scale - 2}px`, width: "4px", top: `${target.y * scale}px`, height: `${target.height * scale}px`});
        }
    }

    private pointerMove(event: PointerEvent): void {
        if (this.resize !== null) {
            const resize = this.resize;
            resize.moved = true;
            const height = resize.startHeight + (event.clientY - resize.y) / resize.scale;
            resize.row.userHeight = height >= resize.ideal - 0.3 ? null : Math.max(resize.minHeight, height);
            this.render();
            return;
        }
        const drag = this.drag;
        if (drag === null) {
            return;
        }
        this.lastPoint = {x: event.clientX, y: event.clientY};
        if ( !drag.started) {
            if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) {
                return;
            }
            drag.started = true;
            const source = this.source(drag.source);
            const ghost = document.createElement("div");
            ghost.className = "dragimg";
            ghost.innerHTML = source.kind === "image" ? `<img src="${source.url}" alt="" style="max-width:110px;max-height:110px;display:block">` : Svg.toSvg(source.references.get("task")!);
            ghost.style.width = "110px";
            ghost.style.height = "110px";
            document.body.append(ghost);
            drag.ghost = ghost;
            drag.element?.classList.add("moving");
            document.body.classList.add("grabbing");
            requestAnimationFrame(() => this.autoScroll());
        }
        this.updateDrag();
    }

    private updateDrag(): void {
        const drag = this.drag;
        if (drag === null || !drag.started || this.lastPoint === null) {
            return;
        }
        drag.ghost!.style.left = `${this.lastPoint.x + 10}px`;
        drag.ghost!.style.top = `${this.lastPoint.y + 10}px`;
        drag.target = this.targetFromPoint(this.lastPoint.x, this.lastPoint.y);
        this.showTarget(drag.target);
    }

    // near the top or bottom of the pages while dragging, they scroll
    private autoScroll(): void {
        if (this.drag === null || !this.drag.started) {
            return;
        }
        if (this.lastPoint !== null) {
            const view = $("pagesView");
            const box = view.getBoundingClientRect();
            const margin = 50;
            let dy = 0;
            if (this.lastPoint.y < box.top + margin) {
                dy = -Math.ceil((box.top + margin - this.lastPoint.y) / 3);
            } else if (this.lastPoint.y > box.bottom - margin) {
                dy = Math.ceil((this.lastPoint.y - (box.bottom - margin)) / 3);
            }
            if (dy !== 0) {
                view.scrollTop += dy;
                this.updateDrag();
            }
        }
        requestAnimationFrame(() => this.autoScroll());
    }

    private endDrag(apply: boolean): void {
        const drag = this.drag;
        this.drag = null;
        document.body.classList.remove("grabbing", "resizing");
        if (this.resize !== null) {
            const moved = this.resize.moved;
            this.resize = null;
            if (moved) {
                this.render();
            }
            return;
        }
        if (drag === null) {
            return;
        }
        this.indicator.remove();
        drag.ghost?.remove();
        if ( !drag.started) {
            if (apply && drag.placement !== null) {
                this.select(drag.placement);
            }
            return;
        }
        if (apply && drag.target !== null) {
            const placement = drag.placement ?? this.newPlacement(this.source(drag.source));
            applyDrop(this.pages, drag.target, [placement], drag.placement);
            this.selected = placement;
        }
        this.render();
    }

    // SAVING

    private fileName(): string {
        return ($<HTMLInputElement>("pgFname").value.trim() || "puzzles").replace(/\.(pdf|json)$/i, "").replace(/[\\/:*?"<>|]+/g, "-");
    }

    private async downloadPdf(): Promise<void> {
        if (this.fonts === null) {
            return;
        }
        const button = $<HTMLButtonElement>("pgPdf");
        button.disabled = true;
        this.host.setStatus("Making the PDF…");
        try {
            const bytes = await this.makePdf();
            download(new Blob([bytes], {type: "application/pdf"}), `${this.fileName()}.pdf`);
            this.host.setStatus(`Saved ${this.fileName()}.pdf (${Math.max(1, Math.round(bytes.length / 1024))} KB).`);
        } catch (error) {
            console.error(error);
            this.host.setStatus(`The PDF couldn't be made: ${error instanceof Error ? error.message : error}`, true);
        }
        button.disabled = false;
    }

    private async makePdf(): Promise<Uint8Array> {
        const layouts = this.layoutAll();
        const settings = this.settings();
        const pdf = new PdfDocument(this.fonts!);
        const images = new Map<number, PdfImage>();
        const K = PT_PER_MM;
        for (const layout of layouts) {
            const page = pdf.addPage(PAGE_WIDTH * K, PAGE_HEIGHT * K);
            if (layout.header !== null) {
                page.text(layout.header.text, layout.header.x * K, layout.header.baseline * K, layout.header.pt, {family: "sans", bold: true});
                page.rect(settings.margin * K, (layout.header.ruleY - 0.15) * K, layout.width * K, 0.3 * K, "#404040");
            }
            for (const row of layout.rows) {
                for (const item of row.items) {
                    const source = this.source(item.placement.source);
                    if (source.kind === "image") {
                        if ( !images.has(source.id)) {
                            images.set(source.id, imageData(source));
                        }
                        page.image(images.get(source.id)!, item.ix * K, item.iy * K, item.iw * K, item.ih * K);
                    } else {
                        const scene = await this.drawScene(source, item.placement.state, item.ih);
                        const scale = Math.min(item.iw * K / scene.width, item.ih * K / scene.height);
                        const x = item.ix * K + (item.iw * K - scene.width * scale) / 2;
                        const y = item.iy * K + (item.ih * K - scene.height * scale) / 2;
                        page.scene(scene, x, y, scale);
                    }
                    if (item.title !== "") {
                        page.text(item.title, item.tx * K, item.tb * K, settings.titleSize, {family: "sans"});
                    }
                }
            }
        }
        return pdf.toBytes(this.fileName());
    }

    private async saveCollection(): Promise<void> {
        const puzzles = this.sources.filter((source): source is PuzzleSource => source.kind === "puzzle");
        if (puzzles.length === 0) {
            this.host.setStatus("There are no puzzles in the list.", true);
            return;
        }
        try {
            const collection: CollectionFile = {format: "sudoku-creator/collection", version: 1, name: this.fileName(), puzzles: puzzles.map(source => ({puzzle: source.file}))};
            const text = (await this.engine.ask({type: "writeCollection", collection})).text;
            download(new Blob([text], {type: "application/json"}), `${this.fileName()}.json`);
            this.host.setStatus(`Saved ${this.fileName()}.json (${puzzles.length} ${puzzles.length === 1 ? "puzzle" : "puzzles"}).`);
        } catch (error) {
            this.host.setStatus(`Couldn't save the collection: ${error instanceof Error ? error.message : error}`, true);
        }
    }
}

// HELPERS

function download(blob: Blob, name: string): void {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

function escape(text: string): string {
    return text.replace(/[&<>"]/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"}[char]!));
}

function r3(value: number): number {
    return Math.round(value * 1000) / 1000;
}

// a picture for the PDF: a JPEG as it is, otherwise its pixels (grey if it has no colors, with an alpha channel if
// it isn't opaque)
function imageData(source: ImageSource): PdfImage {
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
