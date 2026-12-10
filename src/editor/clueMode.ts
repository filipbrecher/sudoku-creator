import type { Catalog } from "../catalog/catalog.js";
import type { ClueShape, ClueType } from "../catalog/clueTypes.js";
import { Patterns, PatternName } from "../catalog/patterns.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import type { OverlayMark } from "./board.js";
import { hintFitsCell } from "../constraints/hintFormat.js";
import { addClues, addDisplay, addGroup, addNumberDisplay, cellBefore, clueHint, clueProblems, describeFormat, displayProblems, groupRegions,
    hintText, inTask, letHintCellHoldAll, setInTask, mappedTexts, newClue, noRepeatClue, noRepeatCompanion, numberOverlaps, parseHint, regenerateGroup,
    removeClues, removeGroup, setClueHint, setDefault, setGroupDisplay, setHintPos, setMappedText, setNumberDisplay, setRegion, setSolve,
    typeName, typeOf } from "./clues.js";
import { CLUE_SETS, squareOf } from "./clueSets.js";
import type { VariantOptions } from "../engine/variantRequest.js";
import type { HintValues } from "../model/types.js";
import { Editing, MAX_NUMBER, compactNumbers, isCell } from "./puzzle.js";

// Clues mode of the editor: the palette (clue types, displays alone, or sets of clues), placing clues and groups, the list of the
// clues, groups and custom displays, and the properties of the one selected.
//
// Placing: select cells (in order) and pick a type, in either order; Enter places the clue. "Add as group" puts a
// clue of the type on every place of a pattern in the selected cells (or the whole grid). Changing a clue's cells
// works like selecting: the selection starts as the clue's cells, Enter applies, Escape cancels.

// what the editor lets Clues mode do
export interface ClueHost {
    readonly file: PuzzleFile;
    readonly version: number; // changes with every change of the file
    readonly selection: number[];
    select(cells: number[]): void;
    // changes the file; scope says what a built solution thinks of it (rules: the solution and its task go, task:
    // the solution goes, null: they stay); apply returns what is wrong, if it can't change it. Returns whether the
    // file changed.
    edit(apply: (file: PuzzleFile) => string | null | void, scope: "rules" | "task" | null, key?: string): boolean;
    setStatus(text: string, error?: boolean): void;
    refresh(): void; // the overlay and the info panels
    // the hint of every clue for the file's solution (by the engine; see engine/solutionHints.ts)
    solutionHints(file: PuzzleFile): Promise<HintValues[]>;
    // the file with a variant's clues added on an area (by the engine), or what went wrong
    addVariant(file: PuzzleFile, variant: string, area: number[], options: VariantOptions): Promise<{file: PuzzleFile, added: number, problem: string | null}>;
}

const VARIANT = "variant:"; // the palette names of the variants (in Sets of clues)

type Item = {kind: "clue" | "group" | "display" | "number", index: number}; // number: a number display

const NUMBER_DISPLAY_HELP: Record<string, string> = {
    "default": "The numbers as usual (e.g. to draw them over another number display).",
    "default.mapped": "Each number shown as a text of your own (a letter, a symbol, ...), set in its properties.",
}

const SHAPE_LABELS: Record<ClueShape, string> = {cell: "One cell", pair: "Two cells", quad: "2x2 squares", line: "Lines", outside: "From outside", region: "Regions"};

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

export class ClueMode {
    private catalog: Catalog | null = null;
    private paletteKind: "clues" | "displays" | "sets" | "numbers" = "clues";
    private side: Editing = "rules"; // what is edited: the rules (placing and changing clues) or the task
    private current: string | null = null; // the type (or display) to place
    private item: Item | null = null; // the selected clue, group or display
    private editing: (Item & {before: number[]}) | null = null; // changing the cells (or area) of an item
    private open = new Set<string>(); // the open parts of the list
    // right clicks on the same place go through what is there
    private cycle: {place: string, items: (Item | null)[], at: number} | null = null;

    constructor(private readonly host: ClueHost) {
        $<HTMLInputElement>("clueSearch").oninput = () => this.renderPalette();
        $<HTMLSelectElement>("paletteKind").onchange = event => {
            this.paletteKind = <"clues" | "displays" | "sets" | "numbers">(<HTMLSelectElement>event.target).value;
            this.current = null;
            this.renderPalette();
        };
        $("placeClue").onclick = () => this.place();
        $("addGroup").onclick = () => this.placeGroup();
    }

    private get file(): PuzzleFile {
        return this.host.file;
    }

    // editing the rules: everything; editing the task: which clues it has and their hints (no placing or removing)
    public setEditing(editing: Editing): void {
        if (editing === this.side) {
            return;
        }
        this.side = editing;
        if (editing === "task" && this.item !== null && (this.item.kind === "display" || this.item.kind === "number")) {
            this.item = null;
        }
        this.editing = null; // (changing a clue's cells stops)
        this.sync();
    }

    public setCatalog(catalog: Catalog): void {
        this.catalog = catalog;
        this.renderPalette();
        this.render();
    }

    public get isEditingCells(): boolean {
        return this.editing !== null;
    }

    // after every change of the file (an undo can take away what was selected)
    public sync(): void {
        const definition = this.file.definition;
        const count = (kind: Item["kind"]) => kind === "clue" ? definition.clues.length : kind === "group" ? definition.groups.length
            : kind === "display" ? definition.displays.length : definition.numberDisplays.length;
        if (this.item !== null && this.item.index >= count(this.item.kind)) {
            this.item = null;
        }
        if (this.editing !== null && this.editing.index >= count(this.editing.kind)) {
            this.editing = null;
        }
        this.render();
    }

    // KEYS (returns whether it used the key)

    public key(event: KeyboardEvent): boolean {
        if (event.key === "Enter") {
            event.preventDefault();
            if (this.editing !== null) {
                this.applyCells();
            } else {
                this.place();
            }
            return true;
        }
        if (event.key === "Escape") {
            if (this.editing !== null) {
                this.cancelCells();
                return true;
            }
            if (this.item !== null && this.host.selection.length === 0) {
                this.selectItem(null);
                return true;
            }
            return false;
        }
        if ((event.key === "Delete" || event.key === "Backspace") && this.editing === null && this.item !== null) {
            event.preventDefault();
            this.deleteItem();
            return true;
        }
        return false;
    }

    // THE BOARD

    public marks(): OverlayMark[] {
        const marks: OverlayMark[] = [];
        if (this.item === null || this.editing !== null) {
            return marks;
        }
        const definition = this.file.definition;
        const label = (cells: number[], text: string, drawing = false) => {
            // above the leftmost of the topmost cells
            const width = definition.width;
            const top = Math.min(...cells.map(id => Math.floor(id / width)));
            const cell = Math.min(...cells.filter(id => Math.floor(id / width) === top));
            if (cells.length > 0) {
                marks.push({kind: "label", cell, text, drawing});
            }
        };
        if (this.item.kind === "clue") {
            const clue = definition.clues[this.item.index];
            const type = this.catalog === null ? null : typeOf(this.catalog, clue.solve);
            marks.push({kind: "clue", cells: clue.region, ordered: type?.ordered ?? false});
            label(clue.region, type?.label ?? clue.solve);
            if (clue.hintPos !== null) {
                marks.push({kind: "text", cell: clue.hintPos, text: "hint", corner: "topLeft", color: "#e8890c"});
            }
        } else if (this.item.kind === "group") {
            const group = definition.groups[this.item.index];
            for (const cell of group.area) {
                marks.push({kind: "area", cell});
            }
            const type = this.catalog?.clueTypes.find(type => type.constraint === group.constraint);
            label(group.area, `${type?.label ?? group.constraint} group`);
        } else {
            const number = this.item.kind === "number";
            const display = (number ? definition.numberDisplays : definition.displays)[this.item.index];
            marks.push({kind: "clue", cells: display.region, ordered: false, drawing: true});
            label(display.region, number ? `numbers: ${display.display}` : display.display, true);
        }
        return marks;
    }

    // a right click on the board goes through what is there: what is drawn at the point, the clues on the cell (the
    // smallest first), the drawings on the cell (the largest first), then nothing (unselected), and again. The first
    // right click on a place selects what is drawn there or the first clue, or unselects if there is none; with Shift
    // it goes the other way (so it reaches the smallest drawing first). The selected cells stay as they are.
    public rightClick(owners: string[], cell: number | null, backwards: boolean): void {
        const step = backwards ? -1 : 1;
        let cycle = this.cycle;
        if (cycle === null || cycle.place !== place(owners, cell)) {
            const items: (Item | null)[] = [];
            const seen = new Set<string>();
            const push = (item: Item) => {
                const key = `${item.kind}:${item.index}`;
                if ( !seen.has(key)) {
                    seen.add(key);
                    items.push(item);
                }
            };
            for (const owner of owners) {
                const match = /^(clue|display):(\d+)$/.exec(owner);
                if (match && (match[1] === "clue" || this.side === "rules")) {
                    push({kind: <"clue" | "display">match[1], index: Number(match[2])});
                }
            }
            if (cell !== null) {
                this.cluesOn([cell]).forEach(index => push({kind: "clue", index}));
            }
            const first = items.length; // nothing drawn at the point and no clue: start at "nothing"
            if (cell !== null && this.side === "rules") { // (editing the task: only clues)
                this.displaysOn(cell).reverse().forEach(index => push({kind: "display", index}));
                this.displaysOn(cell, true).reverse().forEach(index => push({kind: "number", index}));
            }
            items.push(null);
            const none = items.length - 1;
            const target = backwards ? (none > 0 ? none - 1 : none) : (first > 0 ? 0 : none);
            cycle = {place: place(owners, cell), items, at: target - step};
        }
        const at = (cycle.at + step + cycle.items.length) % cycle.items.length;
        this.selectItem(cycle.items[at]);
        this.cycle = {...cycle, at};
    }

    // the displays (or number displays) on the cell, the smallest first
    private displaysOn(cell: number, numbers: boolean = false): number[] {
        return (numbers ? this.file.definition.numberDisplays : this.file.definition.displays)
            .map((display, index) => ({index, size: display.region.length, on: display.region.indexOf(cell) !== -1}))
            .filter(entry => entry.on)
            .sort((a, b) => a.size - b.size)
            .map(entry => entry.index);
    }

    // the clues on any of the cells, the smallest first
    private cluesOn(cells: number[]): number[] {
        const set = new Set(cells);
        return this.file.definition.clues
            .map((clue, index) => ({index, size: clue.region.length, on: clue.region.some(id => set.has(id)) || (clue.hintPos !== null && set.has(clue.hintPos))}))
            .filter(entry => entry.on)
            .sort((a, b) => a.size - b.size)
            .map(entry => entry.index);
    }

    // PLACING

    private renderPalette(): void {
        const palette = $("palette");
        palette.textContent = "";
        if (this.catalog === null) {
            palette.textContent = "Loading…";
            return;
        }
        const search = $<HTMLInputElement>("clueSearch").value.trim().toLowerCase();
        const fits = (text: string) => search === "" || text.toLowerCase().indexOf(search) !== -1;
        const entry = (name: string, label: string, title: string) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "pal" + (name === this.current ? " on" : "");
            button.textContent = label;
            button.title = title;
            button.onclick = () => {
                // a click on the picked one unpicks it
                const unpick = this.current === name;
                this.current = unpick ? null : name;
                palette.querySelectorAll("button.pal.on").forEach(other => other.classList.remove("on"));
                if ( !unpick) {
                    button.classList.add("on");
                }
                this.updatePlace();
            };
            return button;
        };
        if (this.paletteKind === "clues") {
            for (const shape of <ClueShape[]>Object.keys(SHAPE_LABELS)) {
                const types = this.catalog.clueTypes.filter(type => type.shape === shape && (fits(type.label) || fits(type.name)));
                if (types.length === 0) {
                    continue;
                }
                const heading = document.createElement("h3");
                heading.textContent = SHAPE_LABELS[shape];
                palette.append(heading);
                for (const type of types) {
                    palette.append(entry(type.name, type.label, `${type.name}\nHint: ${describeFormat(type.hint)}`));
                }
            }
        } else if (this.paletteKind === "numbers") {
            for (const name of this.catalog.numberDisplays.filter(name => fits(name))) {
                palette.append(entry(name, name, NUMBER_DISPLAY_HELP[name] ?? "How the numbers of its cells are drawn (instead of the usual way)."));
            }
        } else if (this.paletteKind === "sets") {
            for (const set of CLUE_SETS.filter(set => fits(set.label) || fits(set.name))) {
                palette.append(entry(set.name, set.label, set.help));
            }
            // the variants of the generators: their clues on the selected cells, as a generator adds them
            for (const placement of <("inside" | "outside")[]>["inside", "outside"]) {
                const variants = this.catalog.variants.filter(variant => variant.placement === placement && (fits(variant.label) || fits(variant.name)));
                if (variants.length === 0) {
                    continue;
                }
                const heading = document.createElement("h3");
                heading.textContent = placement === "inside" ? "Variants" : "Variants outside (a free row or column around)";
                palette.append(heading);
                for (const variant of variants) {
                    palette.append(entry(VARIANT + variant.name, variant.label, `The ${variant.label} variant of the generators: its clues on the selected cells (${variant.name}).`));
                }
            }
        } else {
            for (const display of this.catalog.displays.filter(display => fits(display.name))) {
                palette.append(entry(display.name, display.name, `Draws only (no rule). Cells: ${display.shape}`));
            }
        }
        if (palette.childElementCount === 0) {
            palette.textContent = "Nothing matches.";
        }
        this.updatePlace();
    }

    // the variant to place (null: none, or not a variant)
    private currentVariant() {
        return this.paletteKind !== "sets" || this.current === null || !this.current.startsWith(VARIANT) || this.catalog === null ? null
            : this.catalog.variants.find(variant => variant.name === this.current!.slice(VARIANT.length)) ?? null;
    }

    // the set of clues to place (null: none, or not a set)
    private currentSet() {
        return this.paletteKind !== "sets" || this.current === null ? null : CLUE_SETS.find(set => set.name === this.current) ?? null;
    }

    // the selected cells changed (a set's choices depend on them)
    public selectionChanged(): void {
        if (this.paletteKind === "sets") {
            this.updatePlace();
        }
    }

    // the clue type to place (null: none, or a display)
    public currentType(): ClueType | null {
        return this.catalog === null || this.paletteKind !== "clues" || this.current === null ? null
            : this.catalog.clueTypes.find(type => type.name === this.current) ?? null;
    }

    // the place buttons and the patterns of the current type
    private updatePlace(): void {
        const type = this.currentType();
        const set = this.currentSet();
        const variant = this.currentVariant();
        $("currentType").textContent = this.current === null ? "Pick a clue type." : this.paletteKind === "clues" ? type?.label ?? this.current
            : set !== null ? set.label : variant !== null ? `Variant: ${variant.label}`
            : this.paletteKind === "numbers" ? `Number display ${this.current}` : `Display ${this.current}`;
        $("variantControls").hidden = variant === null;
        $("variantNoGivensLabel").hidden = variant === null || !variant.canHaveNoGivens;
        $("variantDiagonalsLabel").hidden = variant === null || variant.placement !== "outside";
        // a set: its choices for the selected square
        const square = set === null ? null : squareOf(this.file, this.host.selection);
        const setOptions = set === null || square === null || "error" in square ? [] : set.options(square.size);
        $("setControls").hidden = set === null;
        $("setOptionsLabel").hidden = setOptions.length === 0;
        const setSelect = $<HTMLSelectElement>("setOptions");
        const chosen = setSelect.value;
        setSelect.textContent = "";
        setOptions.forEach(choice => setSelect.append(option(choice.value, choice.label)));
        if (setOptions.some(choice => choice.value === chosen)) {
            setSelect.value = chosen;
        }
        $("setHelp").textContent = set === null ? "" : square === null || "error" in square ? (square?.error ?? "") : `${square.size}x${square.size} square selected.`;
        $<HTMLButtonElement>("placeClue").disabled = this.current === null || (set !== null && (square === null || "error" in square));
        $("currentTypeHelp").hidden = type === null;
        const patterns = type?.patterns ?? [];
        $("groupControls").hidden = patterns.length === 0;
        const select = $<HTMLSelectElement>("groupPattern");
        const before = select.value;
        select.textContent = "";
        for (const pattern of patterns) {
            select.append(option(pattern, Patterns[<PatternName>pattern].label));
        }
        if (patterns.indexOf(before) !== -1) {
            select.value = before;
        }
    }

    // places the current type on the selected cells
    private place(): void {
        if (this.side === "task") {
            this.host.setStatus("Clues are placed when editing the rules (Editing: Rules).", true);
            return;
        }
        const cells = this.host.selection.filter(id => isCell(this.file, id));
        if (this.current === null) {
            this.host.setStatus("Pick a clue type first.", true);
            return;
        }
        const variant = this.currentVariant();
        if (variant !== null) {
            void this.placeVariant(variant.name, variant.label, cells);
            return;
        }
        if (cells.length === 0) {
            this.host.setStatus("Select the cells of the clue first (in order), then press Enter.", true);
            return;
        }
        const set = this.currentSet();
        if (set !== null) {
            const square = squareOf(this.file, cells);
            if ("error" in square) {
                this.host.setStatus(square.error, true);
                return;
            }
            const made = set.make(square.square, square.size, $<HTMLSelectElement>("setOptions").value);
            let index = -1;
            if (this.host.edit(file => {
                index = addClues(file, made.clues);
                for (const display of made.displays) {
                    const same = file.definition.displays.some(other => other.display === display.display && other.region.join(",") === display.region.join(","));
                    if ( !same) {
                        file.definition.displays.push(display);
                    }
                }
            }, "rules")) {
                const numbers = new Set(square.square.map(id => (this.file.definition.cells[id] ?? []).join(",")));
                const expected = Array.from({length: square.size}, (_, i) => i + 1).join(",");
                const note = numbers.size === 1 && numbers.has(expected) ? "" : ` Note: its cells don't all hold 1-${square.size} (the Numbers tool in Board mode changes that).`;
                this.host.select([]);
                this.host.setStatus(`Placed ${made.clues.length} clues.${note}`, note !== "");
                this.selectItem({kind: "clue", index});
            }
            return;
        }
        if (this.paletteKind === "displays") {
            const name = this.current;
            let index = -1;
            if (this.host.edit(file => void (index = addDisplay(file, name, cells)), null)) {
                this.afterPlacing({kind: "display", index}, null);
            }
            return;
        }
        if (this.paletteKind === "numbers") {
            const name = this.current;
            let index = -1;
            if (this.host.edit(file => void (index = addNumberDisplay(file, name, cells)), null)) {
                const overlaps = numberOverlaps(this.file, index);
                this.afterPlacing({kind: "number", index}, overlaps.length === 0 ? null
                    : `Placed, but it overlaps ${overlaps.length === 1 ? "another number display" : `${overlaps.length} other number displays`}: both draw the numbers of the shared cells.`);
            }
            return;
        }
        const type = this.currentType();
        if (type === null) {
            return;
        }
        let index = -1;
        const clues = [newClue(type, cells), ...(type.noRepeats ? [noRepeatCompanion(cells)] : [])];
        if (this.host.edit(file => void (index = addClues(file, clues)), "rules")) {
            const problems = clueProblems(this.catalog!, this.file, index);
            this.afterPlacing({kind: "clue", index}, problems.length === 0 ? null : `Placed, but: ${problems.join(" ")}`);
            if (type.hint.kind !== "none") {
                const input = document.querySelector<HTMLInputElement | HTMLSelectElement>("#properties .hint-input");
                input?.focus();
            }
        }
    }

    private afterPlacing(item: Item, warning: string | null): void {
        this.host.select([]);
        this.selectItem(item);
        this.host.setStatus(warning ?? "Placed. Select the next cells, or pick another type.", warning !== null);
    }

    // a group of the current type on the selected cells (none: the whole grid)
    private placeGroup(): void {
        const type = this.currentType();
        const pattern = $<HTMLSelectElement>("groupPattern").value;
        if (type === null || pattern === "") {
            return;
        }
        const area = this.areaOfSelection();
        const regions = groupRegions(this.file, Patterns[<PatternName>pattern].regions, area);
        if (regions.length === 0) {
            this.host.setStatus("The pattern has no place in these cells.", true);
            return;
        }
        let index = -1;
        if (this.host.edit(file => void (index = addGroup(file, type, pattern, area, regions)), "rules")) {
            this.host.select([]);
            this.selectItem({kind: "group", index});
            this.host.setStatus(`Added ${regions.length} ${type.label} clues.`);
        }
    }

    private areaOfSelection(): number[] {
        const selected = this.host.selection.filter(id => isCell(this.file, id));
        return selected.length > 0 ? selected : this.file.definition.cells.map((cell, id) => cell === null ? -1 : id).filter(id => id !== -1);
    }

    // THE LIST AND THE PROPERTIES

    private selectItem(item: Item | null): void {
        if (this.editing !== null) {
            this.editing = null;
        }
        this.cycle = null;
        this.item = item;
        if (item !== null && item.kind === "clue") {
            const clue = this.file.definition.clues[item.index];
            if (clue.group !== null) {
                this.open.add(`group:${clue.group}`);
            } else {
                this.open.add(`type:${typeName(clue.solve)}`);
            }
        } else if (item !== null && (item.kind === "display" || item.kind === "number")) {
            this.open.add(item.kind === "display" ? "displays" : "numberDisplays");
        }
        this.render();
        this.host.refresh();
        document.querySelector("#clueList .on")?.scrollIntoView({block: "nearest"});
    }

    // a click in the list: selects the item, or unselects it if it was selected
    private toggleItem(item: Item): void {
        const selected = this.item !== null && this.item.kind === item.kind && this.item.index === item.index;
        this.selectItem(selected ? null : item);
    }

    public render(): void {
        if (this.catalog === null) {
            return;
        }
        this.renderList();
        this.renderProperties();
    }

    private renderList(): void {
        const list = $("clueList");
        const scroll = list.scrollTop;
        list.textContent = "";
        const definition = this.file.definition;
        const catalog = this.catalog!;
        const task = this.side === "task";
        const row = (item: Item, label: string, detail: string, bad: boolean = false) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "row" + (this.item?.kind === item.kind && this.item.index === item.index ? " on" : "") + (item.kind === "display" || item.kind === "number" ? " drawing" : "");
            const name = document.createElement("span");
            if (task && item.kind === "clue") {
                name.append(this.inTaskBox(item.index));
            }
            name.append(label);
            if (bad) {
                name.append(bang());
            }
            const more = document.createElement("span");
            more.className = "mute";
            more.textContent = detail;
            button.append(name, more);
            button.onclick = () => this.toggleItem(item);
            return button;
        };
        // (bad: something in it has a warning)
        const part = (key: string, summary: HTMLElement | string, count: number, bad: boolean = false) => {
            const details = document.createElement("details");
            details.open = this.open.has(key);
            details.ontoggle = () => details.open ? this.open.add(key) : this.open.delete(key);
            const head = document.createElement("summary");
            if (typeof summary === "string") {
                head.textContent = `${summary} (${count})`;
                if (bad) {
                    head.append(bang());
                }
            } else {
                head.append(summary);
            }
            details.append(head);
            list.append(details);
            return details;
        };
        const bad = definition.clues.map((_, index) => !task && clueProblems(catalog, this.file, index).length > 0);
        const clueRow = (index: number) => {
            const clue = definition.clues[index];
            const type = typeOf(catalog, clue.solve);
            const hint = type === null ? "" : hintText(type.hint, clueHint(this.file, index));
            return row({kind: "clue", index}, this.cellsText(clue.region), hint === "" ? "" : `hint ${hint}`, bad[index]);
        };

        // groups
        definition.groups.forEach((group, g) => {
            const clues = definition.clues.map((clue, i) => clue.group === g ? i : -1).filter(i => i !== -1);
            const type = catalog.clueTypes.find(type => type.constraint === group.constraint);
            const head = row({kind: "group", index: g}, `${type?.label ?? group.constraint} group`, `${Patterns[<PatternName>group.pattern]?.label ?? group.pattern}, ${clues.length}`,
                clues.some(index => bad[index]));
            head.onclick = event => {
                event.preventDefault();
                this.toggleItem({kind: "group", index: g});
            };
            const details = part(`group:${g}`, head, clues.length);
            clues.forEach(index => details.append(clueRow(index)));
        });
        // single clues, by type
        const byType = new Map<string, number[]>();
        definition.clues.forEach((clue, i) => {
            if (clue.group === null) {
                const name = typeName(clue.solve);
                byType.set(name, [...(byType.get(name) ?? []), i]);
            }
        });
        const names = [...byType.keys()].sort((a, b) => label(catalog, a).localeCompare(label(catalog, b)));
        for (const name of names) {
            const details = part(`type:${name}`, label(catalog, name), byType.get(name)!.length, byType.get(name)!.some(index => bad[index]));
            byType.get(name)!.forEach(index => details.append(clueRow(index)));
        }
        // custom displays (rules only)
        if ( !task && definition.displays.length > 0) {
            const badDrawings = definition.displays.map((_, index) => displayProblems(catalog, this.file, index).length > 0);
            const details = part("displays", "Drawings only", definition.displays.length, badDrawings.some(bad => bad));
            definition.displays.forEach((display, index) => details.append(row({kind: "display", index}, display.display, this.cellsText(display.region), badDrawings[index])));
        }
        // number displays (rules only)
        if ( !task && definition.numberDisplays.length > 0) {
            const badNumbers = definition.numberDisplays.map((_, index) => numberOverlaps(this.file, index).length > 0);
            const details = part("numberDisplays", "Number displays", definition.numberDisplays.length, badNumbers.some(bad => bad));
            definition.numberDisplays.forEach((display, index) => details.append(row({kind: "number", index}, display.display, this.cellsText(display.region), badNumbers[index])));
        }
        if (list.childElementCount === 0) {
            list.textContent = "No clues yet.";
        }
        list.scrollTop = scroll;
    }

    private renderProperties(): void {
        const panel = $("properties");
        panel.textContent = "";
        if (this.item === null) {
            panel.append(help("Select a clue in the list, or right-click it on the board: again goes to the next one there, then the drawings there, then nothing. Shift+right-click (or Ctrl) goes the other way (drawings first). A right-click where there is no clue unselects."));
            return;
        }
        if (this.side === "task") {
            if (this.item.kind === "clue") {
                this.taskClueProperties(panel, this.item.index);
            } else {
                heading(panel, "Group");
                panel.append(help("A group belongs to the rules; tick its clues one by one to put them in the task."));
            }
            return;
        }
        if (this.item.kind === "clue") {
            this.clueProperties(panel, this.item.index);
        } else if (this.item.kind === "group") {
            this.groupProperties(panel, this.item.index);
        } else if (this.item.kind === "number") {
            this.numberDisplayProperties(panel, this.item.index);
        } else {
            this.displayProperties(panel, this.item.index);
        }
    }

    private clueProperties(panel: HTMLElement, index: number): void {
        const file = this.file;
        const catalog = this.catalog!;
        const clue = file.definition.clues[index];
        const type = typeOf(catalog, clue.solve);
        heading(panel, type?.label ?? clue.solve);
        if (clue.group !== null) {
            panel.append(help(`Made by a group (${Patterns[<PatternName>file.definition.groups[clue.group].pattern]?.label}): its cells come from the group.`));
            const row = document.createElement("div");
            row.className = "f";
            row.append(`Cells: ${this.cellsText(clue.region)}`);
            panel.append(row);
        } else {
            this.cellsField(panel, {kind: "clue", index}, clue.region);
        }

        // display
        const display = select("Display", [
            ...(type?.displays ?? []).map(d => option(d.name, d.name)),
            group("Other displays", catalog.displays.filter(d => !(type?.displays ?? []).some(t => t.name === d.name)).map(d => option(d.name, d.name))),
        ], clue.display, value => this.host.edit(file => void (file.definition.clues[index].display = value), null));
        panel.append(display);
        const shape = catalog.displays.find(d => d.name === clue.display)?.shape;
        clueProblems(catalog, file, index).forEach(problem => panel.append(warning(problem)));

        // hint: a rule's hint is part of the rules; another clue's is part of the task
        if (clue.hasHint && type !== null) {
            if (clue.default) {
                panel.append(this.hintField(index, type));
            } else {
                panel.append(help("Its hint is part of the task: edit it with Editing: Task."));
            }
            panel.append(this.hintCellField(index, shape === "outside", hintFitsCell(type.hint)));
        }

        // advanced
        const advanced = document.createElement("details");
        advanced.className = "adv";
        advanced.open = this.open.has("advanced");
        advanced.ontoggle = () => advanced.open ? this.open.add("advanced") : this.open.delete("advanced");
        const summary = document.createElement("summary");
        summary.textContent = "Advanced";
        advanced.append(summary);
        advanced.append(select("Rule (solve)", catalog.solves.map(solve => option(solve, solve)), clue.solve,
            value => this.host.edit(file => setSolve(file, index, value, typeOf(catalog, value)), "rules")));
        if (type?.hasGeneralSolve) {
            const companion = noRepeatClue(file, index);
            advanced.append(check("Numbers can't repeat in its cells", companion !== -1, on => this.host.edit(file => {
                if (on) {
                    addClues(file, [noRepeatCompanion(file.definition.clues[index].region)]);
                } else {
                    removeClues(file, [noRepeatClue(file, index)]);
                }
            }, "rules"), "Adds a normal clue on the same cells. Without it, numbers can repeat unless other clues forbid it."));
        }
        if (clue.hasHint) {
            advanced.append(check("Part of the rules (default)", clue.default, on => this.edit(file => setDefault(file, index, on), "rules"),
                "A rule of the puzzle, like the rows: the solution must obey it (and its hint, if typed), and the task always shows it."));
        }
        advanced.append(check("Must be in the task (forced)", clue.forced, on => this.host.edit(file => void (file.definition.clues[index].forced = on), null),
            "Building never removes it from the task. Without it, building removes the clue if the task can be solved without it."));
        advanced.append(numberField("Remove priority", clue.removePriority, -1, value => this.host.edit(file => void (file.definition.clues[index].removePriority = value), null)));
        panel.append(advanced);
        panel.append(buttonRow(button("Delete clue", () => this.deleteItem(), "danger")));
    }

    // a clue when editing the task: whether the task has it, and its hint
    private taskClueProperties(panel: HTMLElement, index: number): void {
        const file = this.file;
        const catalog = this.catalog!;
        const clue = file.definition.clues[index];
        const type = typeOf(catalog, clue.solve);
        heading(panel, type?.label ?? clue.solve);
        const cells = document.createElement("div");
        cells.className = "f";
        cells.append(`Cells: ${this.cellsText(clue.region)}`);
        panel.append(cells);
        const locked = clue.default ? "It is part of the rules, so the task always has it." : clue.forced ? "It is forced, so the task always has it." : null;
        const box = check("In the task", inTask(file, index), on => void this.toggleInTask(index, on),
            "Whether the task has this clue (and shows it).");
        (<HTMLInputElement>box.querySelector("input")).disabled = locked !== null;
        panel.append(box);
        if (locked !== null) {
            panel.append(help(locked));
        }
        if (clue.hasHint && type !== null) {
            if (clue.default) {
                const values = clueHint(file, index);
                const text = document.createElement("div");
                text.className = "f";
                text.append(`Hint: ${values === null ? "not known" : hintText(type.hint, values)} (part of the rules: changed when editing the rules)`);
                panel.append(text);
            } else if (inTask(file, index) && file.solution !== undefined) {
                // a task over a solution: the hint is the solution's
                const values = clueHint(file, index);
                const text = document.createElement("div");
                text.className = "f";
                text.append(`Hint: ${values === null ? "not known" : hintText(type.hint, values)} (from the solution)`);
                panel.append(text);
            } else if (inTask(file, index)) {
                panel.append(this.hintField(index, type));
                if (clue.hintPos !== null) {
                    const name = this.cellsText([clue.hintPos]);
                    panel.append(help(`The hint is ${name}'s number: type it here, or as a given in ${name} (Board mode).`));
                }
            }
        }
    }

    // puts a clue in the task or leaves it out. A task over a solution keeps it: a clue put in gets its hint from the
    // solution (worked out by the engine)
    private async toggleInTask(index: number, on: boolean): Promise<void> {
        const file = this.file;
        if (file.solution === undefined) {
            this.edit(file => setInTask(file, index, on), "task");
            return;
        }
        const clue = file.definition.clues[index];
        let hint: HintValues = null;
        if (on && clue.hasHint && clue.hintPos === null && !clue.default) {
            const version = this.host.version;
            let hints: HintValues[];
            try {
                hints = await this.host.solutionHints(file);
            } catch (error) {
                this.host.setStatus(`The clue's hint can't be worked out: ${error instanceof Error ? error.message : String(error)}`, true);
                return;
            }
            if (this.host.version !== version) {
                return;
            }
            hint = hints[index];
            if (hint !== null && hint.length === 0) {
                this.host.setStatus("This clue has no hint for the solution, so the task can't have it.", true);
                return;
            }
        }
        this.edit(file => {
            const problem = setInTask(file, index, on);
            if (problem === null) {
                file.task!.hints[index] = on ? hint : null;
            }
            return problem;
        }, null);
    }

    // the box of a clue's row (editing the task): is it in the task? Clicking it changes that
    private inTaskBox(index: number): HTMLElement {
        const clue = this.file.definition.clues[index];
        const on = inTask(this.file, index);
        const locked = clue.default || clue.forced;
        const box = document.createElement("span");
        box.className = "row-check" + (on ? " on" : "") + (locked ? " locked" : "");
        box.setAttribute("role", "checkbox");
        box.setAttribute("aria-checked", String(on));
        box.title = clue.default ? "Part of the rules: always in the task" : clue.forced ? "Forced: always in the task" : on ? "In the task (click: leave it out)" : "Not in the task (click: put it in)";
        box.onclick = event => {
            event.stopPropagation();
            if ( !locked) {
                void this.toggleInTask(index, !on);
            }
        };
        return box;
    }

    // the cell that holds the hint (instead of the drawing): the selected cell, or (outside clues) the cell before it
    // (fits: the hint can be a cell's number at all)
    private hintCellField(index: number, outside: boolean, fits: boolean): HTMLElement {
        const file = this.file;
        const clue = file.definition.clues[index];
        const scope = clue.default ? "rules" : "task";
        const wrap = document.createElement("div");
        wrap.className = "f";
        wrap.append(`Hint cell: ${clue.hintPos === null ? "none (the drawing shows the hint)" : this.cellsText([clue.hintPos])}`);
        if ( !fits && clue.hintPos === null) {
            wrap.append(help("This clue's hint can't be in a cell: a cell holds one number from 1 to 31."));
            return wrap;
        }
        const buttons: HTMLButtonElement[] = [];
        if ( !clue.default) {
            buttons.push(button("Use selected cell", () => {
                const cell = this.host.selection[this.host.selection.length - 1];
                if (cell === undefined) {
                    this.host.setStatus("Select the cell for the hint first.", true);
                    return;
                }
                this.useHintCell(index, cell);
            }));
            const before = outside && clue.hintPos === null ? cellBefore(file, clue.region) : null;
            if (before !== null) {
                buttons.push(button(`Use ${this.cellsText([before])} (before it)`, () => this.useHintCell(index, before)));
            }
            if (clue.hintPos !== null) {
                buttons.push(button("None", () => this.edit(file => setHintPos(file, index, null), scope)));
            }
            wrap.append(buttonRow(...buttons));
        }
        if (clue.hintPos !== null) {
            const cell = clue.hintPos;
            const holds = file.definition.cells[cell] ?? [];
            const name = this.cellsText([cell]);
            wrap.append(help(`The hint is ${name}'s number: type it here, or in ${name} in Board mode (${clue.default ? "Numbers" : "Givens"} tool). `
                + `${name} can hold ${holds.length === 0 ? "no number" : compactNumbers(holds)}; a cell holds 1 to ${MAX_NUMBER} at most, so a larger hint can't be in a cell.`));
            const inOthers = file.definition.clues.some((other, i) => i !== index && other.region.indexOf(cell) !== -1);
            if ( !clue.default && !inOthers && holds.length < MAX_NUMBER) {
                wrap.append(buttonRow(button(`Let ${name} hold 1-${MAX_NUMBER}`, () => this.host.edit(file => letHintCellHoldAll(file, index), "rules"))));
            }
        }
        return wrap;
    }

    private useHintCell(index: number, cell: number): void {
        const before = clueHint(this.file, index);
        this.edit(file => setHintPos(file, index, cell), "task");
        const after = clueHint(this.file, index);
        if (before !== null && after === null && this.file.definition.clues[index].hintPos === cell) {
            this.host.setStatus(`The hint (${before.join(" | ")}) isn't a number ${this.cellsText([cell])} can hold, so it was left out: let the cell hold more numbers, then type the hint again.`, true);
        }
    }

    private hintField(index: number, type: ClueType): HTMLElement {
        const clue = this.file.definition.clues[index];
        const values = clueHint(this.file, index);
        const scope = clue.default ? "rules" : "task";
        const wrap = document.createElement("label");
        wrap.className = "f";
        wrap.append(clue.default ? "Hint (part of the rules)" : "Hint");
        if (type.hint.kind === "choice" && (values === null || values.length <= 1)) {
            const choices = type.hint.values;
            const input = document.createElement("select");
            input.className = "hint-input";
            input.append(option("", "not known"), ...choices.map(choice => option(String(choice.value), choice.label)));
            input.value = values === null ? "" : String(values[0]);
            input.onchange = () => this.edit(file => setClueHint(file, index, input.value === "" ? null : [Number(input.value)]), scope);
            wrap.append(input);
        } else {
            const input = document.createElement("input");
            input.type = "text";
            input.className = "hint-input";
            input.value = hintText(type.hint, values);
            input.placeholder = "not known";
            const commit = () => {
                const parsed = parseHint(type.hint, input.value);
                if ("error" in parsed) {
                    this.host.setStatus(parsed.error, true);
                    return;
                }
                this.edit(file => setClueHint(file, index, parsed.values), scope);
            };
            input.onchange = commit;
            input.onkeydown = event => {
                if (event.key === "Enter") {
                    commit();
                    input.blur();
                } else if (event.key === "Escape") {
                    input.blur();
                }
            };
            wrap.append(input);
        }
        const more = document.createElement("span");
        more.className = "help";
        more.textContent = describeFormat(type.hint) + (type.hint.kind === "choice" ? "" : ". Several possible values: separate them by |.") + " Empty: building finds it.";
        wrap.append(more);
        return wrap;
    }

    private groupProperties(panel: HTMLElement, index: number): void {
        const file = this.file;
        const catalog = this.catalog!;
        const group = file.definition.groups[index];
        const type = catalog.clueTypes.find(type => type.constraint === group.constraint) ?? null;
        const clues = file.definition.clues.filter(clue => clue.group === index);
        heading(panel, `${type?.label ?? group.constraint} group`);
        panel.append(help(`${clues.length} clues. Select one in the list to change it alone.`));
        const bad = file.definition.clues.filter((clue, i) => clue.group === index && clueProblems(catalog, file, i).length > 0).length;
        if (bad > 0) {
            panel.append(warning(`${bad} of its clues ${bad === 1 ? "has a warning" : "have warnings"} (marked ! in the list).`));
        }
        if (type !== null) {
            panel.append(select("Pattern", type.patterns.map(pattern => option(pattern, Patterns[<PatternName>pattern].label)), group.pattern, value => {
                const regions = groupRegions(file, Patterns[<PatternName>value].regions, group.area);
                this.host.edit(file => regenerateGroup(file, index, type, value, group.area, regions), "rules");
            }));
        }
        this.cellsField(panel, {kind: "group", index}, group.area, "Area");
        const displays = type?.displays ?? catalog.displays;
        const current = clues[0]?.display ?? "";
        panel.append(select("Display of every clue", displays.map(d => option(d.name, d.name)), current,
            value => this.host.edit(file => setGroupDisplay(file, index, value), null)));
        panel.append(buttonRow(button("Delete group", () => this.deleteItem(), "danger")));
    }

    private displayProperties(panel: HTMLElement, index: number): void {
        const file = this.file;
        const display = file.definition.displays[index];
        heading(panel, "Drawing");
        panel.append(help("Draws only: no rule goes with it."));
        panel.append(select("Display", this.catalog!.displays.map(d => option(d.name, d.name)), display.display,
            value => this.host.edit(file => void (file.definition.displays[index].display = value), null)));
        this.cellsField(panel, {kind: "display", index}, display.region);
        displayProblems(this.catalog!, file, index).forEach(problem => panel.append(warning(problem)));
        panel.append(buttonRow(button("Delete drawing", () => this.deleteItem(), "danger")));
    }

    private numberDisplayProperties(panel: HTMLElement, index: number): void {
        const file = this.file;
        const display = file.definition.numberDisplays[index];
        heading(panel, "Number display");
        panel.append(help("How the numbers of its cells are drawn, instead of the usual way. Cells without a number display show their numbers as usual."));
        panel.append(select("Display", this.catalog!.numberDisplays.map(name => option(name, name)), display.display,
            value => this.host.edit(file => setNumberDisplay(file, index, value), null)));
        this.cellsField(panel, {kind: "number", index}, display.region);
        for (const other of numberOverlaps(file, index)) {
            const shared = other.cells;
            panel.append(warning(`It overlaps the number display ${file.definition.numberDisplays[other.index].display} (${this.cellsText(file.definition.numberDisplays[other.index].region)}) `
                + `on ${this.cellsText(shared)}: both draw the numbers there.`));
        }
        if (display.display === "default.mapped") {
            // what each number is shown as (up to the highest number its cells hold)
            const top = Math.max(1, ...display.region.map(id => Math.max(0, ...(file.definition.cells[id] ?? []))));
            const table = document.createElement("div");
            table.className = "f mapped";
            table.append("Shown as (each number)");
            const grid = document.createElement("div");
            grid.className = "mapped-grid";
            const texts = mappedTexts(display.parameters);
            for (let number = 1; number <= top; number++) {
                const name = document.createElement("span");
                name.textContent = String(number);
                const input = document.createElement("input");
                input.type = "text";
                input.value = texts[number - 1];
                input.setAttribute("aria-label", `Number ${number} is shown as`);
                input.onchange = () => this.host.edit(file => setMappedText(file, index, number, input.value), null);
                grid.append(name, input);
            }
            table.append(grid);
            panel.append(table);
        } else if (display.parameters !== null || display.display !== "default") {
            const field = document.createElement("label");
            field.className = "f";
            field.append("Parameters (JSON, as the display takes them)");
            const input = document.createElement("input");
            input.type = "text";
            input.value = JSON.stringify(display.parameters);
            input.onchange = () => {
                let value: any;
                try {
                    value = JSON.parse(input.value);
                } catch {
                    this.host.setStatus("The parameters aren't valid JSON.", true);
                    return;
                }
                if (value !== null && !Array.isArray(value)) {
                    this.host.setStatus("The parameters must be a list (or null).", true);
                    return;
                }
                this.host.edit(file => void (file.definition.numberDisplays[index].parameters = value), null);
            };
            field.append(input);
            panel.append(field);
        }
        panel.append(buttonRow(button("Delete number display", () => this.deleteItem(), "danger")));
    }

    // a variant's clues on the cells (the engine adds them; it may take a while): kept unless the puzzle changed meanwhile
    private async placeVariant(name: string, label: string, cells: number[]): Promise<void> {
        if (cells.length === 0) {
            this.host.setStatus("Select the cells of the variant's area first, then press Enter.", true);
            return;
        }
        const tries = Math.max(1, Math.min(50, Math.round(Number($<HTMLInputElement>("variantTries").value)) || 1));
        const options: VariantOptions = {
            tries,
            noGivens: $<HTMLInputElement>("variantNoGivens").checked,
            diagonals: $<HTMLInputElement>("variantDiagonals").checked,
        };
        const sent = this.file;
        const version = this.host.version;
        this.host.setStatus(`Adding ${label}…`);
        let answer: {file: PuzzleFile, added: number, problem: string | null};
        try {
            answer = await this.host.addVariant(sent, name, cells, options);
        } catch (error) {
            this.host.setStatus(`Adding ${label} failed: ${error instanceof Error ? error.message : String(error)}`, true);
            return;
        }
        if (answer.problem !== null) {
            this.host.setStatus(answer.problem, true);
            return;
        }
        if (this.host.version !== version) {
            this.host.setStatus(`The puzzle changed while ${label} was being added: place it again.`, true);
            return;
        }
        const first = this.file.definition.clues.length;
        if (this.host.edit(file => {
            file.definition = answer.file.definition;
            file.task = answer.file.task;
            file.solution = answer.file.solution;
        }, "rules")) {
            this.host.setStatus(`Added ${label}: ${answer.added} ${answer.added === 1 ? "clue" : "clues"}. Building works their hints out; undo and place again for others.`);
            this.selectItem({kind: "clue", index: first});
        }
    }

    // the cells of an item, and changing them
    private cellsField(panel: HTMLElement, item: Item, cells: number[], name: string = "Cells"): void {
        const row = document.createElement("div");
        row.className = "f";
        row.append(`${name}: ${this.cellsText(cells)}`);
        const editing = this.editing !== null && this.editing.kind === item.kind && this.editing.index === item.index;
        row.append(editing
            ? buttonRow(button("Apply (Enter)", () => this.applyCells()), button("Cancel (Esc)", () => this.cancelCells()))
            : buttonRow(button(`Change ${name.toLowerCase()}`, () => this.startCells(item, cells))));
        panel.append(row);
    }

    private startCells(item: Item, cells: number[]): void {
        this.editing = {...item, before: cells};
        this.host.select([...cells]);
        this.host.setStatus("Change the selection (Shift adds or removes), then Enter applies, Escape cancels.");
        this.render();
    }

    private applyCells(): void {
        const editing = this.editing!;
        const cells = this.host.selection.filter(id => isCell(this.file, id));
        if (cells.length === 0) {
            this.host.setStatus("Select at least one cell (Delete removes the whole thing).", true);
            return;
        }
        this.editing = null;
        if (editing.kind === "clue") {
            this.edit(file => setRegion(file, editing.index, cells), "rules");
        } else if (editing.kind === "display") {
            this.host.edit(file => void (file.definition.displays[editing.index].region = cells), null);
        } else if (editing.kind === "number") {
            this.host.edit(file => void (file.definition.numberDisplays[editing.index].region = cells), null);
        } else {
            const group = this.file.definition.groups[editing.index];
            const type = this.catalog!.clueTypes.find(type => type.constraint === group.constraint);
            if (type !== undefined) {
                const regions = groupRegions(this.file, Patterns[<PatternName>group.pattern].regions, cells);
                this.host.edit(file => regenerateGroup(file, editing.index, type, group.pattern, cells, regions), "rules");
            }
        }
        this.host.select([]);
        this.host.setStatus("");
        this.render();
        this.host.refresh();
    }

    private cancelCells(): void {
        this.editing = null;
        this.host.select([]);
        this.host.setStatus("");
        this.render();
        this.host.refresh();
    }

    private deleteItem(): void {
        const item = this.item;
        if (item === null) {
            return;
        }
        if (this.side === "task") {
            this.host.setStatus("Clues are removed when editing the rules; here, untick \"In the task\" to leave one out.", true);
            return;
        }
        this.item = null;
        if (item.kind === "clue") {
            this.host.edit(file => removeClues(file, [item.index]), "rules");
        } else if (item.kind === "group") {
            this.host.edit(file => removeGroup(file, item.index), "rules");
        } else if (item.kind === "number") {
            this.host.edit(file => void file.definition.numberDisplays.splice(item.index, 1), null);
        } else {
            this.host.edit(file => void file.definition.displays.splice(item.index, 1), null);
        }
        this.render();
        this.host.refresh();
    }

    // an edit whose problem is shown
    private edit(apply: (file: PuzzleFile) => string | null, scope: "rules" | "task" | null): void {
        let problem: string | null = null;
        this.host.edit(file => {
            problem = apply(file);
            return problem;
        }, scope);
        this.host.setStatus(problem ?? "", problem !== null);
    }

    // the clues on the selected cells, for the info panel
    public selectionInfo(container: HTMLElement): void {
        if (this.catalog === null || this.host.selection.length === 0) {
            return;
        }
        const clues = this.cluesOn(this.host.selection);
        const title = document.createElement("p");
        title.className = "help";
        title.textContent = clues.length === 0 ? "No clues on these cells." : "Clues on these cells:";
        container.append(title);
        for (const index of clues.slice(0, 30)) {
            const clue = this.file.definition.clues[index];
            const entry = document.createElement("button");
            entry.type = "button";
            entry.className = "row";
            entry.textContent = `${label(this.catalog, typeName(clue.solve))}: ${this.cellsText(clue.region)}`;
            entry.onclick = () => {
                this.host.select([]);
                this.selectItem({kind: "clue", index});
            };
            container.append(entry);
        }
    }

    private cellsText(cells: number[]): string {
        const width = this.file.definition.width;
        const position = (id: number) => `r${Math.floor(id / width) + 1}c${id % width + 1}`;
        return cells.length <= 4 ? cells.map(position).join(" ") : `${position(cells[0])} … ${position(cells[cells.length - 1])} (${cells.length})`;
    }
}

// where a click is: its cell, or what is drawn there (outside the grid)
function place(owners: string[], cell: number | null): string {
    return cell !== null ? `cell:${cell}` : owners.join(" ");
}

function label(catalog: Catalog, name: string): string {
    return catalog.clueTypes.find(type => type.constraint === name)?.label ?? name;
}

// small DOM helpers

function option(value: string, text: string): HTMLOptionElement {
    const element = document.createElement("option");
    element.value = value;
    element.textContent = text;
    return element;
}

function group(text: string, options: HTMLOptionElement[]): HTMLOptGroupElement {
    const element = document.createElement("optgroup");
    element.label = text;
    element.append(...options);
    return element;
}

function select(text: string, options: (HTMLOptionElement | HTMLOptGroupElement)[], value: string, onChange: (value: string) => void): HTMLElement {
    const wrap = document.createElement("label");
    wrap.className = "f";
    const element = document.createElement("select");
    element.append(...options);
    element.value = value;
    element.onchange = () => onChange(element.value);
    wrap.append(text, element);
    return wrap;
}

function check(text: string, value: boolean, onChange: (value: boolean) => void, title: string = ""): HTMLElement {
    const wrap = document.createElement("label");
    wrap.className = "chk";
    wrap.title = title;
    const element = document.createElement("input");
    element.type = "checkbox";
    element.checked = value;
    element.onchange = () => onChange(element.checked);
    wrap.append(element, text);
    return wrap;
}

function numberField(text: string, value: number, min: number, onChange: (value: number) => void): HTMLElement {
    const wrap = document.createElement("label");
    wrap.className = "f";
    const element = document.createElement("input");
    element.type = "number";
    element.step = "1";
    element.min = String(min);
    element.value = String(value);
    element.onchange = () => {
        const number = Math.round(Number(element.value));
        if (Number.isFinite(number) && number >= min) {
            onChange(number);
        }
    };
    wrap.append(text, element);
    return wrap;
}

function button(text: string, onClick: () => void, className: string = "ghost"): HTMLButtonElement {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = text;
    element.onclick = onClick;
    return element;
}

function buttonRow(...buttons: HTMLButtonElement[]): HTMLElement {
    const row = document.createElement("div");
    row.className = "btns";
    row.append(...buttons);
    return row;
}

function heading(panel: HTMLElement, text: string): void {
    const element = document.createElement("h3");
    element.textContent = text;
    panel.append(element);
}

function help(text: string): HTMLElement {
    const element = document.createElement("p");
    element.className = "help";
    element.textContent = text;
    return element;
}

// the mark of something with a warning (in the list): a red triangle with rounded corners and a white exclamation mark
function bang(): HTMLElement {
    const element = document.createElement("span");
    element.className = "bang";
    element.title = "It has a warning (see its properties)";
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", "warning");
    element.innerHTML = '<svg viewBox="0 0 16 14" aria-hidden="true"><path d="M8 1.6 15 12.6H1Z" fill="currentColor" stroke="currentColor"'
        + ' stroke-width="2.4" stroke-linejoin="round"/><text x="8" y="11.9" text-anchor="middle" font-size="9.5" font-weight="700"'
        + ' font-family="system-ui, sans-serif" fill="#fff">!</text></svg>';
    return element;
}

function warning(text: string): HTMLElement {
    const element = document.createElement("p");
    element.className = "warn";
    element.textContent = text;
    return element;
}
