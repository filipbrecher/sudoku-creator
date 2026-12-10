import { Svg } from "../rendering/svg.js";
import { PUZZLE_VERSION } from "../storage/puzzleDefaults.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import { Board, OverlayMark } from "./board.js";
import { ClueMode } from "./clueMode.js";
import { GenerateMode } from "./generateMode.js";
import { PagesMode } from "./pagesMode.js";
import { dropBuilt } from "./clues.js";
import { EngineClient, EngineError } from "./engineClient.js";
import { Help, generatorTarget, ruleTarget } from "./help.js";
import { History } from "./history.js";
import { ImageExport } from "./imageExport.js";
import { SolveBar } from "./solveBar.js";
import { BoardView, resizablePanels } from "./view.js";
import { whiteCellsOnly } from "./whiteCells.js";
import { Editing, MAX_NUMBER, NumberTool, Side, addCells, allNumbers, cellNumbers, compactNumbers, edgeLoss, emptyFile, fileToDraw, fileToSave, isCell, maxNumber,
    emptyTask, removeCells, resizeGrid, rulesTask, setCellNumbers } from "./puzzle.js";

// The editor page (editor.html): Board mode edits the grid (cells, numbers, givens, solution numbers, builder
// settings), Clues mode the clues (see clueMode.ts), Generate mode runs the generators (see generateMode.ts), Pages mode
// lays puzzles out on pages for a PDF (see pagesMode.ts). The puzzle is a puzzle file, changed through History; the engine
// runs in workers (EngineClient) and draws the board.
//
// A built solution (and the task built from it) fits the rules it was built for: changing the rules removes both,
// changing the task by hand removes the solution (after asking, see edit).

type Mode = "board" | "clues" | "generate" | "pages";
type Tool = "cells" | NumberTool | "builder";
const TASK_TOOLS: Tool[] = ["givens"]; // the tools for editing the task; the others edit the rules
const MODE_HELP: Record<Mode, string> = {board: "user/board.md", clues: "user/clues.md", generate: "user/generate.md", pages: "user/pages.md"};

const TEMPLATES = [
    {file: "4x4.json", label: "4x4 (2x2)"},
    {file: "6x6-2x3.json", label: "6x6 (2x3)"},
    {file: "6x6-3x2.json", label: "6x6 (3x2)"},
    {file: "8x8-2x4.json", label: "8x8 (2x4)"},
    {file: "9x9.json", label: "9x9 (3x3)"},
];
const DRAFT_KEY = "sudokuEditorDraft";
const COMBINE_MS = 1000; // how long after a digit the next one can make a two-digit number

const TOOL_HELP: Record<Tool, string> = {
    cells: "Select places (also where there is no cell yet): Delete removes their cells, Enter adds cells. A removed cell is also taken out of its clues.",
    numbers: "The numbers a cell can hold. A digit makes it the cell's only number (the same digit again: no number), Shift + digit adds or removes one, Delete leaves no number (as in an added cell).",
    givens: "The numbers a hand-made task shows. A digit sets the given (the same digit again: clears it), Shift + digit adds or removes one more (the cell is one of them), Delete clears.",
    solution: "Numbers the solution must use in a cell. A digit sets one (the same digit again: clears it), Shift + digit adds or removes one (the cell is one of them), Delete clears.",
    builder: "For building: G: the task must show the cell's number, H: it must hide it, Delete: building decides. Remove priority: lower is tried first, -1 last.",
};

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

// the digit a key types, and whether Shift is held: the number row (with or without Shift), and the number pad with
// Num Lock on. With Num Lock on, Shift + a number pad key comes as the key's other meaning (an arrow, Home, ...) and,
// on Windows, without Shift: that is a digit with Shift too. With Num Lock off the number pad keys are arrows, Home, ...
function typedDigit(event: KeyboardEvent): {digit: number, shift: boolean} | null {
    const row = /^Digit([0-9])$/.exec(event.code);
    if (row) {
        return {digit: Number(row[1]), shift: event.shiftKey};
    }
    const pad = /^Numpad([0-9])$/.exec(event.code);
    if (pad) {
        if (/^[0-9]$/.test(event.key)) {
            return {digit: Number(pad[1]), shift: event.shiftKey};
        }
        if (event.getModifierState("NumLock")) {
            return {digit: Number(pad[1]), shift: true};
        }
    }
    return null;
}

class Editor {
    private history: History;
    private readonly board: Board;
    private readonly clues: ClueMode;
    private readonly view: BoardView;
    private readonly solve: SolveBar;
    private readonly generate: GenerateMode;
    private readonly pages: PagesMode;
    private readonly help = new Help();
    private readonly imageExport: ImageExport;
    private version = 0; // goes up with every change of the file
    private mode: Mode = "board";
    private tool: Tool = "givens";
    private selection: number[] = [];
    private plainNumbers = false; // the board is drawn without the number displays (Plain numbers)
    private editing: Editing = "rules"; // what Board and Clues mode edit
    private rulesTool: Tool = "numbers"; // the tool to go back to when editing the rules again
    private pending: {value: number, shift: boolean, time: number, tool: Tool, selection: string, key: string} | null = null;
    private keyCount = 0;
    private drawCount = 0;
    private drawTimer = 0;

    constructor(private readonly engine: EngineClient, file: PuzzleFile, saved: boolean) {
        this.history = new History(file);
        if ( !saved) {
            this.history.reset(file, false);
        }
        this.board = new Board($("board"), id => this.cellsTool || isCell(this.file, id), selection => this.select(selection),
            (x, y, cell, shift) => this.mode === "clues" && this.clues.rightClick(this.board.ownersAt(x, y), cell, shift));
        this.view = new BoardView($("main"), $("board"), () => this.scheduleDraw());
        resizablePanels([
            {panel: $("left"), handle: $("resizeLeft"), side: "left"},
            {panel: $("right"), handle: $("resizeRight"), side: "right"},
        ], () => this.scheduleDraw());
        const editor = this;
        this.clues = new ClueMode({
            get file() {
                return editor.file;
            },
            get version() {
                return editor.version;
            },
            get selection() {
                return editor.selection;
            },
            select: cells => this.select(cells),
            edit: (apply, scope, key) => this.edit(apply, scope, key),
            setStatus: (text, error) => this.setStatus(text, error),
            refresh: () => {
                this.updateOverlay();
                this.updateInfo();
            },
            solutionHints: async file => (await engine.ask({type: "solutionHints", file})).hints,
            addVariant: async (file, variant, area, options) => {
                const result = await engine.ask({type: "addVariant", file, variant, area, options}); // (the worker gets a copy)
                return {file: result.file, added: result.added, problem: result.problem};
            },
        });
        this.imageExport = new ImageExport(engine, (text, error) => this.setStatus(text, error));
        this.solve = new SolveBar({
            get file() {
                return editor.file;
            },
            get version() {
                return editor.version;
            },
            edit: (apply, scope) => this.edit(apply, scope),
            setStatus: (text, error) => this.setStatus(text, error),
            redraw: () => this.scheduleDraw(),
            refresh: () => this.updateOverlay(),
            kept: () => this.setEditing("task"),
        }, engine);
        this.generate = new GenerateMode({
            get openFile() {
                return editor.file;
            },
            open: file => {
                if (this.startOver(file, false)) {
                    this.setMode("board");
                    this.setStatus("Opened the generated puzzle.");
                }
            },
            save: async (file, name) => void await this.saveFile(file, name),
            exportImage: (file, name, state) => this.imageExport.open(file, name, state),
            toPages: (file, name) => this.pages.addPuzzle(file, name),
            queueTask: (label, run) => this.solve.queueTask(label, run),
            setStatus: (text, error) => this.setStatus(text, error),
            redraw: () => this.scheduleDraw(),
        }, engine);
        this.pages = new PagesMode({
            get openFile() {
                return fileToSave(editor.file);
            },
            queueTask: (label, run) => this.solve.queueTask(label, run),
            setStatus: (text, error) => this.setStatus(text, error),
        }, engine);
        this.engine.ask({type: "catalog"})
            .then(result => {
                this.clues.setCatalog(result.catalog);
                this.solve.setCatalog(result.catalog);
                this.generate.setCatalog(result.catalog);
                this.help.setCatalog(result.catalog);
            })
            .catch(error => this.setStatus(`The clue types can't be loaded: ${message(error)}`, true));
        this.history.onChange(() => this.changed());
        this.wire();
        this.setEditing(this.file.task !== undefined ? "task" : "rules");
        this.changed();
    }

    private get file(): PuzzleFile {
        return this.history.file;
    }

    // Board mode with the Cells tool: places without a cell can be selected too
    private get cellsTool(): boolean {
        return this.mode === "board" && this.tool === "cells";
    }

    // changes the file (see ClueHost.edit); returns whether it changed
    private edit(apply: (file: PuzzleFile) => string | null | void, scope: "rules" | "task" | null, key: string | null = null): boolean {
        if (scope !== null && this.file.solution !== undefined) {
            const text = scope === "rules"
                ? "The puzzle has a built solution. Changing the rules removes the solution and the task built from it."
                : "The puzzle has a built solution. Changing the task by hand removes the solution (the task stays).";
            if ( !confirm(`${text} Go on?`)) {
                return false;
            }
        }
        return this.history.change(file => {
            const problem = apply(file);
            if ((problem === undefined || problem === null) && scope !== null && file.solution !== undefined) {
                dropBuilt(file, scope === "task");
            }
        }, key);
    }

    // UI

    private wire(): void {
        $("new").onclick = () => this.openNewDialog();
        $("open").onclick = () => $<HTMLInputElement>("file").click();
        $<HTMLInputElement>("file").onchange = async event => {
            const input = <HTMLInputElement>event.target;
            const chosen = input.files?.[0];
            input.value = "";
            if (chosen) {
                await this.openText(await chosen.text(), chosen.name);
            }
        };
        $("save").onclick = () => this.save();
        $("exportImage").onclick = () => this.imageExport.open(fileToDraw(this.file), this.file.name ?? "puzzle", this.solve.shownState(this.file));
        // right clicks beside the board (outside its drawing): no browser menu, and in Clues mode they unselect
        const besideBoard = (event: MouseEvent) => (this.mode === "board" || this.mode === "clues")
            && !(<Element>event.target).closest(".board-overlay, button, input, select, textarea, a");
        $("main").addEventListener("pointerdown", event => {
            if (event.button === 2 && besideBoard(event) && this.mode === "clues") {
                this.clues.rightClick([], null, event.shiftKey || event.ctrlKey);
            }
        });
        $("main").addEventListener("contextmenu", event => {
            if (besideBoard(event)) {
                event.preventDefault();
            }
        });
        $("fit").onclick = () => this.view.fit();
        $("plainNumbers").onclick = () => {
            this.plainNumbers = !this.plainNumbers;
            this.scheduleDraw();
        };
        $("undo").onclick = () => this.history.undo();
        $("redo").onclick = () => this.history.redo();
        $<HTMLInputElement>("name").oninput = event => {
            const name = (<HTMLInputElement>event.target).value.trim();
            this.history.change(file => file.name = name === "" ? null : name, "name");
        };
        $<HTMLInputElement>("name").onchange = () => this.history.endRun();
        for (const button of document.querySelectorAll<HTMLButtonElement>("#modes button[data-mode]")) {
            button.onclick = () => this.setMode(<Mode>button.dataset.mode);
        }
        for (const button of document.querySelectorAll<HTMLButtonElement>("#editingSwitch button")) {
            button.onclick = () => this.setEditing(<Editing>button.dataset.editing);
        }
        for (const radio of document.querySelectorAll<HTMLInputElement>("input[name=tool]")) {
            radio.onchange = () => this.setTool(<Tool>radio.value);
        }
        $("removeCells").onclick = () => this.removeSelectedCells();
        document.querySelectorAll<HTMLButtonElement>("#gridSize button").forEach(button => {
            button.onclick = () => this.resize(<Side>button.dataset.side, <1 | -1>Number(button.dataset.by));
        });
        $("addCells").onclick = () => this.addSelectedCells();
        $("mustGiven").onclick = () => this.setTaskCells("given");
        $("mustHidden").onclick = () => this.setTaskCells("hidden");
        $("either").onclick = () => this.setTaskCells(null);
        $("setPriority").onclick = () => this.setPriority();
        for (const button of document.querySelectorAll<HTMLButtonElement>("button.ask[data-help]")) {
            button.onclick = event => {
                event.preventDefault(); // (in a legend: not its label's)
                this.help.open(button.dataset.help!);
            };
        }
        $("currentTypeHelp").onclick = () => {
            const type = this.clues.currentType();
            if (type !== null) {
                this.help.open(ruleTarget(type));
            }
        };
        $("generatorHelp").onclick = () => this.help.open(generatorTarget(this.generate.generatorName));

        document.addEventListener("keydown", event => this.key(event));
        window.addEventListener("resize", () => this.scheduleDraw());
        document.addEventListener("dragover", event => event.preventDefault());
        document.addEventListener("drop", async event => {
            event.preventDefault();
            const dropped = event.dataTransfer?.files[0];
            if (dropped) {
                await this.openText(await dropped.text(), dropped.name);
            }
        });
        window.addEventListener("beforeunload", event => {
            if ( !this.history.isSaved) {
                event.preventDefault();
            }
        });

        const templates = $("templates");
        for (const template of TEMPLATES) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "ghost";
            button.textContent = template.label;
            button.onclick = async () => {
                (<HTMLDialogElement>$("newDialog")).close();
                await this.newFromTemplate(template.file);
            };
            templates.append(button);
        }
        const read = (id: string, max: number) => Math.max(1, Math.min(max, Math.round(Number($<HTMLInputElement>(id).value)) || 1));
        for (const [id, withCells] of <[string, boolean][]>[["newEmpty", true], ["newBlank", false]]) {
            $(id).onclick = event => {
                event.preventDefault();
                (<HTMLDialogElement>$("newDialog")).close();
                this.startOver(emptyFile(read("newHeight", 40), read("newWidth", 40), read("newNumbers", MAX_NUMBER), withCells), false);
                if ( !withCells) {
                    this.setMode("board");
                    this.setTool("cells");
                    this.setStatus("A grid without cells: select places and press Enter to add cells.");
                }
            };
        }
        // the numbers of the first cells added to a grid without cells: the New dialog's

        // only the mouse changes the panels: a button, a choice or a box gives the keys back to the board when used
        document.addEventListener("change", event => {
            const target = <HTMLElement>event.target;
            if (target.matches("select, input[type=radio], input[type=checkbox]")) {
                target.blur();
            }
        }, true);
        document.addEventListener("click", event => {
            const button = (<HTMLElement>event.target).closest("button");
            if (button !== null && button.closest("dialog") === null) {
                button.blur();
            }
        }, true);
        // a click where nothing can be selected unselects (the board's own places are handled by the board)
        $("main").addEventListener("pointerdown", event => {
            if (event.button === 0 && !event.shiftKey && !this.solve.previewing && (<Element>event.target).closest(".board-overlay, button") === null) {
                this.select([]);
            }
        });
        this.setTool(this.tool);
    }

    private setMode(mode: Mode): void {
        this.mode = mode;
        for (const button of document.querySelectorAll<HTMLButtonElement>("#modes button[data-mode]")) {
            button.setAttribute("aria-selected", String(button.dataset.mode === mode));
        }
        $("boardTools").hidden = mode !== "board";
        $("clueTools").hidden = mode !== "clues" || this.editing !== "rules";
        $("clueTaskTools").hidden = mode !== "clues" || this.editing !== "task";
        $("clueSide").hidden = mode !== "clues";
        $("generateTools").hidden = mode !== "generate";
        $("generateSide").hidden = mode !== "generate";
        $("pagesTools").hidden = mode !== "pages";
        $("pagesSide").hidden = mode !== "pages";
        $("boardSide").hidden = mode === "generate" || mode === "pages";
        // the open puzzle's name, New, Open, Save and undo belong to Board and Clues; the other modes have a title of
        // their own
        const puzzleMode = mode === "board" || mode === "clues";
        for (const id of ["name", "saved", "new", "open", "save", "exportImage", "undo", "redo", "editingSwitch"]) {
            $(id).hidden = !puzzleMode;
        }
        $("modeTitle").hidden = puzzleMode;
        $("modeTitle").textContent = mode === "generate" ? "Generate puzzles" : mode === "pages" ? "Pages and PDF" : "";
        // Pages mode shows the pages instead of the board
        const paging = mode === "pages";
        if (document.body.classList.contains("paging") !== paging) {
            document.body.classList.toggle("paging", paging);
            $("pagesView").hidden = !paging;
            this.view.enabled = !paging;
            this.pages.setActive(paging);
            this.scheduleDraw();
        }
        // Generate mode shows its results on the board, not the puzzle (the selection comes back after it)
        const generating = mode === "generate";
        if (document.body.classList.contains("generating") !== generating) {
            document.body.classList.toggle("generating", generating);
            this.scheduleDraw();
        }
        if (generating) {
            this.generate.entered();
            this.generate.renderResults();
        }
        this.select(this.selection.filter(id => this.cellsTool || isCell(this.file, id)));
    }

    // what Board and Clues mode edit: the rules (cells, numbers, clues, ...) or the task (givens, its clues and hints)
    private setEditing(editing: Editing): void {
        this.editing = editing;
        document.body.classList.toggle("editing-task", editing === "task");
        for (const button of document.querySelectorAll<HTMLButtonElement>("#editingSwitch button")) {
            button.setAttribute("aria-pressed", String(button.dataset.editing === editing));
        }
        for (const radio of document.querySelectorAll<HTMLInputElement>("input[name=tool]")) {
            radio.closest("label")!.hidden = TASK_TOOLS.indexOf(<Tool>radio.value) === -1 ? editing === "task" : editing === "rules";
        }
        if ((TASK_TOOLS.indexOf(this.tool) !== -1) !== (editing === "task")) {
            if (editing === "task") {
                this.rulesTool = this.tool;
            }
            this.setTool(editing === "task" ? "givens" : this.rulesTool);
        }
        $("clueTools").hidden = this.mode !== "clues" || editing !== "rules";
        $("clueTaskTools").hidden = this.mode !== "clues" || editing !== "task";
        this.clues.setEditing(editing);
        this.solve.setEditing(editing);
        this.scheduleDraw();
        this.updateOverlay();
    }

    private setTool(tool: Tool): void {
        this.tool = tool;
        this.pending = null;
        this.history.endRun();
        const radio = document.querySelector<HTMLInputElement>(`input[name=tool][value=${tool}]`);
        if (radio) {
            radio.checked = true;
        }
        $("toolHelp").textContent = TOOL_HELP[tool];
        $("pad").hidden = tool === "cells" || tool === "builder";
        $("cellButtons").hidden = tool !== "cells";
        $("gridSize").hidden = tool !== "cells";
        $("builderControls").hidden = tool !== "builder";
        if ( !this.cellsTool) {
            this.select(this.selection.filter(id => isCell(this.file, id)));
        }
        this.updatePad();
        this.updateOverlay();
    }

    private select(selection: number[]): void {
        const before = this.selection.join(",");
        this.selection = selection;
        if (selection.join(",") !== before) {
            this.pending = null;
            this.history.endRun();
        }
        this.updateOverlay();
        this.updatePad();
        this.updateInfo();
        this.clues.selectionChanged();
    }

    private setStatus(text: string, error: boolean = false): void {
        $("status").textContent = text;
        $("status").className = error ? "err" : "";
    }

    // after every change of the file
    private changed(): void {
        const file = this.file;
        this.version++;
        const name = $<HTMLInputElement>("name");
        if (document.activeElement !== name) {
            name.value = file.name ?? "";
        }
        $<HTMLButtonElement>("undo").disabled = !this.history.canUndo;
        $<HTMLButtonElement>("redo").disabled = !this.history.canRedo;
        $("saved").textContent = this.history.isSaved ? "" : "· not saved";
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify({file, saved: this.history.isSaved}));
        } catch (error) {
            // no storage (e.g. a private window): the draft just isn't kept
        }
        this.selection = this.selection.filter(id => id < file.definition.cells.length && (this.cellsTool || isCell(file, id)));
        this.clues.sync();
        this.solve.changed();
        this.scheduleDraw();
        this.updatePad();
        this.updateInfo();
    }

    // DRAWING

    private scheduleDraw(): void {
        cancelAnimationFrame(this.drawTimer);
        this.drawTimer = requestAnimationFrame(() => this.draw());
    }

    private async draw(): Promise<void> {
        if (this.mode === "pages") {
            $("board").hidden = true;
            $("genEmpty").hidden = true;
            return;
        }
        const generating = this.mode === "generate";
        const result = generating ? this.generate.shownFile() : null;
        $("genEmpty").hidden = !generating || result !== null;
        $("genEmpty").textContent = this.generate.emptyText();
        $("board").hidden = generating && result === null;
        if (generating && result === null) {
            return;
        }
        const file = result ?? this.file;
        const main = $("main");
        const {height, width} = file.definition;
        const fitCell = Math.max(20, Math.min(72, Math.floor(Math.min((main.clientWidth - 40) / (width + 2), (main.clientHeight - 40) / (height + 2)))));
        const cellSize = this.view.cellSize(fitCell);
        const count = ++this.drawCount;
        try {
            let shown = generating ? file : this.solve.shownFile(file);
            // editing the rules: the rules alone (every clue, the hints of those of the rules; no givens)
            if ( !generating && !this.solve.previewing && this.editing === "rules") {
                shown = {...shown, solution: undefined, task: rulesTask(shown)};
            }
            const plain = $("plainNumbers");
            plain.hidden = generating || shown.definition.numberDisplays.length === 0;
            plain.classList.toggle("on", this.plainNumbers);
            if (this.plainNumbers && !generating) {
                shown = {...shown, definition: {...shown.definition, numberDisplays: []}};
            }
            const state = generating ? this.generate.shownState() : this.solve.shownState(file);
            const result = await this.engine.ask({type: "draw", file: fileToDraw(shown), state, cellSize});
            if (count !== this.drawCount) {
                return; // a newer drawing is coming
            }
            // places without cells: lighter than the board's background, with a line around the grid, so that its edge shows
            const scene = whiteCellsOnly(result.scene, shown, result.grid, {fill: "#f8faf9", stroke: "#a9b4ae", width: 1});
            this.board.show(Svg.toSvg(scene, true), scene, result.grid, width);
            this.view.drawn(cellSize);
            this.updateOverlay();
        } catch (error) {
            if (count === this.drawCount) {
                this.setStatus(`The board can't be drawn: ${error instanceof Error ? error.message : error}`, true);
            }
        }
    }

    private updateOverlay(): void {
        const file = this.file;
        if (this.solve.previewing || this.mode === "generate") {
            // the preview alone (the selection and the marks come back after it)
            this.board.drawOverlay([], []);
            return;
        }
        const marks: OverlayMark[] = [];
        if (this.mode === "board") {
            // (the drawing may still be of the grid before a New or Open)
            for (const cell of this.board.cellsInView().filter(id => id < file.definition.cells.length)) {
                if ( !isCell(file, cell)) {
                    if (this.tool === "cells") {
                        marks.push({kind: "hatch", cell});
                    }
                    continue;
                }
                if (this.tool === "numbers") {
                    marks.push({kind: "text", cell, text: compactNumbers(file.definition.cells[cell]!), corner: "bottomLeft", color: "#1f6f54"});
                }
                if (this.tool === "solution" || this.tool === "builder") {
                    const fixed = file.definition.fixed[cell];
                    if (fixed !== null) {
                        marks.push({kind: "text", cell, text: fixed.join(" "), corner: "topRight", color: "#2f6fd6"});
                    }
                }
                if (this.tool === "builder") {
                    const taskCell = file.definition.taskCells[cell];
                    if (taskCell !== null) {
                        marks.push({kind: "text", cell, text: taskCell === "given" ? "G" : "H", corner: "topLeft", color: taskCell === "given" ? "#1f6f54" : "#b3261e"});
                    }
                    const priority = file.definition.removePriority[cell];
                    if (priority !== 1) {
                        marks.push({kind: "text", cell, text: String(priority), corner: "bottomRight", color: "#9a5b00"});
                    }
                }
            }
        } else {
            marks.push(...this.clues.marks());
        }
        marks.unshift(...this.solve.marks());
        this.board.drawOverlay(this.selection, marks);
    }

    private updatePad(): void {
        this.updateToolButtons();
        const pad = $("pad");
        if (this.tool === "cells" || this.tool === "builder") {
            return;
        }
        const tool = this.tool;
        const file = this.file;
        const top = tool === "numbers" ? MAX_NUMBER : Math.max(1, maxNumber(file));
        const counts = new Map<number, number>();
        for (const cell of this.selection) {
            for (const number of cellNumbers(file, tool, cell)) {
                counts.set(number, (counts.get(number) ?? 0) + 1);
            }
        }
        pad.textContent = "";
        pad.classList.toggle("wide", top > 15);
        for (let number = 1; number <= top; number++) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = String(number);
            const count = counts.get(number) ?? 0;
            button.className = this.selection.length > 0 && count === this.selection.length ? "all" : count > 0 ? "some" : "";
            button.title = "Click sets (again: clears), Shift + click adds or removes";
            button.disabled = this.selection.length === 0;
            button.onclick = event => this.enterNumber(number, event.shiftKey, `pad:${this.keyCount++}`);
            pad.append(button);
        }
    }

    // a tool's buttons can only be pressed when they would change something in the selected cells
    private updateToolButtons(): void {
        const definition = this.file.definition;
        const cells = this.selection.filter(id => isCell(this.file, id));
        $<HTMLButtonElement>("removeCells").disabled = cells.length === 0;
        $<HTMLButtonElement>("addCells").disabled = cells.length === this.selection.length;
        const all = (value: "given" | "hidden" | null) => cells.every(id => (definition.taskCells[id] ?? null) === value);
        $<HTMLButtonElement>("mustGiven").disabled = cells.length === 0 || all("given");
        $<HTMLButtonElement>("mustHidden").disabled = cells.length === 0 || all("hidden");
        $<HTMLButtonElement>("either").disabled = cells.length === 0 || all(null);
        $<HTMLButtonElement>("setPriority").disabled = cells.length === 0;
    }

    private updateInfo(): void {
        const file = this.file;
        const definition = file.definition;
        const cellCount = definition.cells.filter(cell => cell !== null).length;
        $("gridSizeText").textContent = `${definition.height}×${definition.width}`;
        $("puzzleInfo").innerHTML = "";
        $("puzzleInfo").append(list([
            ["Size", `${definition.height} x ${definition.width}`],
            ["Cells", String(cellCount)],
            ["Numbers", compactNumbers(allNumbers(file))],
            ["Clues", String(definition.clues.length)],
            ["Givens", String((file.task?.numbers ?? []).filter(number => number !== null).length)],
        ]));
        const info = $("selectionInfo");
        info.innerHTML = "";
        if (this.selection.length === 0) {
            info.textContent = "No cells selected.";
            return;
        }
        if (this.mode === "clues") {
            const position = (id: number) => `r${Math.floor(id / definition.width) + 1}c${id % definition.width + 1}`;
            info.append(list([["Cells", this.selection.length <= 6 ? this.selection.map(position).join(", ") : `${this.selection.length} cells`]]));
            this.clues.selectionInfo(info);
            return;
        }
        const position = (id: number) => `r${Math.floor(id / definition.width) + 1}c${id % definition.width + 1}`;
        const rows: [string, string][] = [["Cells", this.selection.length <= 6 ? this.selection.map(position).join(", ") : `${this.selection.length} cells`]];
        if (this.selection.length === 1) {
            const id = this.selection[0];
            if (isCell(file, id)) {
                rows.push(["Numbers", compactNumbers(definition.cells[id]!)]);
                rows.push(["Given", cellNumbers(file, "givens", id).join(", ") || "none"]);
                rows.push(["Solution", cellNumbers(file, "solution", id).join(", ") || "any"]);
                rows.push(["In the task", definition.taskCells[id] ?? "either"]);
                rows.push(["Remove priority", String(definition.removePriority[id])]);
                rows.push(["Clues", String(definition.clues.filter(clue => clue.region.indexOf(id) !== -1).length)]);
            } else {
                rows.push(["", "not a cell"]);
            }
        }
        info.append(list(rows));
    }

    // EDITING

    private key(event: KeyboardEvent): void {
        const target = <HTMLElement>event.target;
        if (document.querySelector("dialog[open]") !== null || target.matches("textarea, input:not([type=radio]):not([type=checkbox])")) {
            return; // typing into a field, or a dialog
        }
        if (target.matches("select, input, button")) {
            // a choice, a box or a button that kept the focus: the key is the board's, not theirs
            event.preventDefault();
            target.blur();
        }
        if (event.key === "F1") {
            event.preventDefault();
            this.help.open(MODE_HELP[this.mode]);
            return;
        }
        if (event.key === "Escape" && this.help.isOpen) {
            this.help.close();
            return;
        }
        if (this.solve.previewing) {
            return;
        }
        const ctrl = event.ctrlKey || event.metaKey;
        const puzzleMode = this.mode === "board" || this.mode === "clues";
        if (ctrl && puzzleMode && event.key.toLowerCase() === "z") {
            event.preventDefault();
            if (event.shiftKey) {
                this.history.redo();
            } else {
                this.history.undo();
            }
            return;
        }
        if (ctrl && puzzleMode && event.key.toLowerCase() === "a") {
            // every place that can be selected with the tool (Cells: also where there is no cell)
            event.preventDefault();
            this.select(this.file.definition.cells.map((_, id) => id).filter(id => this.cellsTool || isCell(this.file, id)));
            return;
        }
        if (ctrl && puzzleMode && event.key.toLowerCase() === "y") {
            event.preventDefault();
            this.history.redo();
            return;
        }
        if (ctrl || event.altKey) {
            return;
        }
        // Tab (or Shift+Tab) switches between Board and Clues mode; in the other modes it moves the focus as usual
        if (event.key === "Tab" && puzzleMode) {
            event.preventDefault();
            this.setMode(this.mode === "board" ? "clues" : "board");
            return;
        }
        if (this.mode === "generate") {
            return;
        }
        if (this.mode === "pages") {
            this.pages.key(event);
            return;
        }
        if (this.mode === "clues" && this.clues.key(event)) {
            return;
        }
        if (event.key === "Escape") {
            this.select([]);
            return;
        }
        const digit = typedDigit(event);
        if (digit !== null) {
            event.preventDefault();
            if (this.mode === "board" && (this.tool === "numbers" || this.tool === "givens" || this.tool === "solution")) {
                this.typeDigit(digit.digit, digit.shift);
            }
            return;
        }
        if (event.key.startsWith("Arrow")) {
            event.preventDefault();
            this.moveCursor(event.key, event.shiftKey);
            return;
        }
        if (this.mode !== "board") {
            return;
        }
        if (event.key === "Delete" || event.key === "Backspace") {
            event.preventDefault();
            this.clearSelected();
            return;
        }
        if (this.tool === "cells" && (event.key === "Enter" || event.key === "Insert")) {
            event.preventDefault();
            this.addSelectedCells();
            return;
        }
        if (this.tool === "builder" && (event.key === "g" || event.key === "h")) {
            this.setTaskCells(event.key === "g" ? "given" : "hidden");
        }
    }

    // a digit typed: sets (or with Shift toggles) the number; where numbers go above 9, a second digit soon after
    // makes a two-digit number when it isn't above the highest one
    private typeDigit(digit: number, shift: boolean): void {
        const tool = this.tool;
        const max = tool === "numbers" ? MAX_NUMBER : maxNumber(this.file);
        const now = performance.now();
        const selection = this.selection.join(",");
        const pending = this.pending;
        let value: number;
        let key: string;
        if (max >= 10 && pending !== null && now - pending.time < COMBINE_MS && pending.shift === shift && pending.tool === tool
            && pending.selection === selection && pending.value * 10 + digit <= max) {
            value = pending.value * 10 + digit;
            key = pending.key;
        } else {
            if (digit === 0) {
                this.pending = null;
                return;
            }
            value = digit;
            key = `digit:${this.keyCount++}`;
        }
        this.enterNumber(value, shift, key);
        this.pending = max >= 10 && value * 10 <= max ? {value, shift, time: now, tool, selection, key} : null;
    }

    // sets the number in the selected cells, or clears them if it's already their only number (shift: adds or removes
    // it); key: see History.change
    private enterNumber(value: number, shift: boolean, key: string): void {
        const tool = this.tool;
        if (tool === "cells" || tool === "builder" || this.selection.length === 0) {
            return;
        }
        if (tool === "givens" && this.file.solution !== undefined) {
            this.reveal(value, key);
            return;
        }
        let skipped = 0;
        this.edit(file => {
            skipped = 0;
            const cells = this.selection.filter(cell => isCell(file, cell));
            const fits = cells.filter(cell => tool === "numbers" || file.definition.cells[cell]!.indexOf(value) !== -1);
            skipped = cells.length - fits.length;
            const already = fits.length > 0 && fits.every(cell => cellNumbers(file, tool, cell).join(",") === String(value));
            for (const cell of fits) {
                const numbers = cellNumbers(file, tool, cell);
                const at = numbers.indexOf(value);
                setCellNumbers(file, tool, cell, shift ? (at === -1 ? [...numbers, value] : numbers.filter(number => number !== value)) : already ? [] : [value]);
            }
        }, scopeOf(tool), key);
        this.setStatus(skipped > 0 ? `${value} isn't one of the numbers of ${skipped} of the cells, so they were left as they were.` : "");
    }

    private clearSelected(): void {
        if (this.tool === "cells") {
            this.removeSelectedCells();
            return;
        }
        if (this.tool === "givens" && this.file.solution !== undefined) {
            // (a task over a solution: the cells are hidden again)
            this.edit(file => this.selection.filter(cell => isCell(file, cell)).forEach(cell => void (file.task!.numbers[cell] = null)), null);
            return;
        }
        if (this.tool === "builder") {
            this.setTaskCells(null);
            return;
        }
        const tool = this.tool;
        this.edit(file => {
            for (const cell of this.selection) {
                if (isCell(file, cell)) {
                    setCellNumbers(file, tool, cell, []);
                }
            }
        }, scopeOf(tool));
    }

    // a task over a solution: typing the solution's number of the selected cells makes them givens (again: hides them);
    // other numbers are refused, since the task can only show the solution's numbers
    private reveal(value: number, key: string): void {
        const solution = this.file.solution!;
        const cells = this.selection.filter(cell => isCell(this.file, cell));
        const fits = cells.filter(cell => solution.numbers[cell] === value);
        if (fits.length > 0) {
            this.edit(file => {
                file.task ??= emptyTask(file);
                const task = file.task;
                const shown = fits.every(cell => task.numbers[cell] === value);
                fits.forEach(cell => task.numbers[cell] = shown ? null : value);
            }, null, key);
        }
        const others = cells.length - fits.length;
        this.setStatus(others === 0 ? "" : `The solution has another number in ${others === 1 ? "that cell" : `${others} of the cells`}: `
            + "with a solution, the task can only show the solution's numbers (Remove solution to type others).", fits.length === 0);
    }

    private removeSelectedCells(): void {
        const cells = this.selection.filter(id => isCell(this.file, id));
        if (cells.length === 0) {
            return;
        }
        let removedClues = 0;
        if ( !this.edit(file => void (removedClues = removeCells(file, cells)), "rules")) {
            return;
        }
        this.setStatus(`Removed ${cells.length} ${cells.length === 1 ? "cell" : "cells"}` + (removedClues > 0 ? `, and ${removedClues} clues that were only on them.` : "."));
    }

    // one row or column more or less on a side of the grid (taking one away asks first if anything is on it)
    private resize(side: Side, by: 1 | -1): void {
        if (by === -1) {
            const loss = edgeLoss(this.file, side);
            const lost = [
                loss.cells > 0 ? `${loss.cells} ${loss.cells === 1 ? "cell" : "cells"}` : "",
                loss.clues > 0 ? `${loss.clues} ${loss.clues === 1 ? "clue" : "clues"} (only on them, or with a hint cell there)` : "",
                loss.displays > 0 ? `${loss.displays} ${loss.displays === 1 ? "drawing" : "drawings"}` : "",
                loss.numberDisplays > 0 ? `${loss.numberDisplays} number ${loss.numberDisplays === 1 ? "display" : "displays"}` : "",
            ].filter(text => text !== "");
            const line = side === "top" || side === "bottom" ? "row" : "column";
            if (lost.length > 0 && !confirm(`Taking away the ${side} ${line} also takes away ${lost.join(", ")}; the other clues on it lose those cells. Go on?`)) {
                return;
            }
        }
        let problem: string | null = null;
        if ( !this.edit(file => void (problem = resizeGrid(file, side, by)), "rules")) {
            if (problem !== null) {
                this.setStatus(problem, true);
            }
            return;
        }
        this.select([]);
        const {height, width} = this.file.definition;
        this.setStatus(`The grid is ${height}×${width} now.`);
    }

    private addSelectedCells(): void {
        const cells = this.selection.filter(id => !isCell(this.file, id));
        if (cells.length > 0) {
            if ( !this.edit(file => addCells(file, cells), "rules")) {
                return;
            }
            this.setStatus(`Added ${cells.length} ${cells.length === 1 ? "cell" : "cells"}. They hold no number and belong to no clue yet: give them numbers with the Numbers tool.`);
        }
    }

    private setTaskCells(value: "given" | "hidden" | null): void {
        this.history.change(file => {
            for (const cell of this.selection) {
                if (isCell(file, cell)) {
                    file.definition.taskCells[cell] = value;
                }
            }
        });
    }

    private setPriority(): void {
        const priority = Math.round(Number($<HTMLInputElement>("priority").value));
        if ( !Number.isFinite(priority) || priority < -1) {
            this.setStatus("The remove priority is a whole number, -1 or more.", true);
            return;
        }
        this.history.change(file => {
            for (const cell of this.selection) {
                if (isCell(file, cell)) {
                    file.definition.removePriority[cell] = priority;
                }
            }
        });
    }

    // arrows: move to the next cell from the last selected one (Shift: add it to the selection)
    private moveCursor(key: string, shift: boolean): void {
        const {height, width} = this.file.definition;
        const last = this.selection[this.selection.length - 1];
        if (last === undefined) {
            const first = this.board.cellsInView().find(id => this.cellsTool || isCell(this.file, id));
            if (first !== undefined) {
                this.select([first]);
            }
            return;
        }
        const [dy, dx] = key === "ArrowUp" ? [-1, 0] : key === "ArrowDown" ? [1, 0] : key === "ArrowLeft" ? [0, -1] : [0, 1];
        let y = Math.floor(last / width) + dy;
        let x = last % width + dx;
        // skip over the places without a cell
        while (y >= 0 && y < height && x >= 0 && x < width && !this.cellsTool && !isCell(this.file, y * width + x)) {
            y += dy;
            x += dx;
        }
        if (y < 0 || y >= height || x < 0 || x >= width) {
            return;
        }
        const next = y * width + x;
        if (shift) {
            this.select([...this.selection.filter(id => id !== next), next]);
        } else {
            this.select([next]);
        }
    }

    // FILES

    private openNewDialog(): void {
        (<HTMLDialogElement>$("newDialog")).showModal();
    }

    private async newFromTemplate(name: string): Promise<void> {
        try {
            const response = await fetch(`data/templates/${name}`);
            if ( !response.ok) {
                throw new Error(`${response.status} ${response.statusText}`);
            }
            const result = await this.engine.ask({type: "read", text: await response.text()});
            this.startOver(result.file, false);
        } catch (error) {
            this.setStatus(`Couldn't open the template: ${message(error)}`, true);
        }
    }

    private async openText(text: string, name: string): Promise<void> {
        try {
            const result = await this.engine.ask({type: "read", text});
            this.startOver(result.file, true);
            this.setStatus(`Opened ${name}.`);
        } catch (error) {
            this.setStatus(`Couldn't open ${name}: ${message(error)}`, true);
        }
    }

    // the page's address: ?collection=path or ?main puts puzzles onto pages to print (with &place=CxR and &solutions,
    // see README.md)
    public fromAddress(parameters: URLSearchParams): void {
        const collection = parameters.get("collection");
        const main = parameters.has("main");
        if (collection === null && !main) {
            return;
        }
        const solutions = parameters.get("solutions");
        this.setMode("pages");
        this.pages.printFromAddress({collection, main, place: parameters.get("place"),
            solutions: solutions === null ? (main ? null : false) : solutions !== "0" && solutions !== "false"});
    }

    // returns whether it started over (it asks first if the puzzle isn't saved)
    private startOver(file: PuzzleFile, saved: boolean): boolean {
        if ( !this.history.isSaved && !confirm("The puzzle isn't saved. Start over anyway?")) {
            return false;
        }
        this.selection = [];
        this.pending = null;
        this.history.reset(file, saved);
        this.setEditing(file.task !== undefined ? "task" : "rules"); // (a puzzle with a task opens on it)
        this.setStatus("");
        return true;
    }

    private async save(): Promise<void> {
        if (await this.saveFile(fileToSave(this.file), this.file.name ?? "puzzle")) {
            this.history.markSaved();
        }
    }

    // downloads a puzzle file; returns whether it did
    private async saveFile(file: PuzzleFile, name: string): Promise<boolean> {
        try {
            const result = await this.engine.ask({type: "write", file});
            const link = document.createElement("a");
            link.href = URL.createObjectURL(new Blob([result.text], {type: "application/json"}));
            link.download = `${name.replace(/[\\/:*?"<>|]+/g, "-")}.json`;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 2000);
            this.setStatus(`Saved ${link.download}.`);
            return true;
        } catch (error) {
            this.setStatus(`Couldn't save: ${message(error)}`, true);
            return false;
        }
    }
}

// what a built solution thinks of a change by a number tool
function scopeOf(tool: NumberTool): "rules" | "task" {
    return tool === "givens" ? "task" : "rules";
}

function message(error: unknown): string {
    return error instanceof EngineError || error instanceof Error ? error.message : String(error);
}

function list(rows: [string, string][]): HTMLElement {
    const dl = document.createElement("dl");
    for (const [term, value] of rows) {
        const dt = document.createElement("dt");
        dt.textContent = term;
        const dd = document.createElement("dd");
        dd.textContent = value;
        dl.append(dt, dd);
    }
    return dl;
}

// starts with the draft of the last visit, or the 9x9 template; then does what the address asks for (printing)
async function start(): Promise<void> {
    const editor = await open();
    editor.fromAddress(new URLSearchParams(location.search));
}

async function open(): Promise<Editor> {
    let draft: {file: PuzzleFile, saved: boolean} | null = null;
    try {
        const text = localStorage.getItem(DRAFT_KEY);
        draft = text === null ? null : JSON.parse(text);
    } catch (error) {
        draft = null;
    }
    const engine = new EngineClient();
    if (draft !== null && draft.file && draft.file.definition) {
        // (a draft of an older file version is read again, which brings it up to date)
        let file = draft.file;
        if (file.version !== PUZZLE_VERSION) {
            try {
                file = (await engine.ask({type: "read", text: JSON.stringify(file)})).file;
            } catch (error) {
                file = emptyFile(9, 9, 9);
            }
        }
        return new Editor(engine, file, draft.saved);
    }
    let file: PuzzleFile;
    try {
        file = (await engine.ask({type: "read", text: await (await fetch("data/templates/9x9.json")).text()})).file;
    } catch (error) {
        file = emptyFile(9, 9, 9);
    }
    return new Editor(engine, file, true);
}

start();
