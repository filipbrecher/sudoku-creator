import type { Catalog } from "../catalog/catalog.js";
import type { ClueShape, ClueType } from "../catalog/clueTypes.js";
import { Patterns, PatternName } from "../catalog/patterns.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import type { OverlayMark } from "./board.js";
import { addClues, addDisplay, addGroup, addNumberDisplay, clueProblems, describeFormat, groupRegions, newClue,
    noRepeatClue, noRepeatCompanion, numberOverlaps, regenerateGroup, removeClues, removeGroup, setRegion, typeName, typeOf } from "./clues.js";
import { CLUE_SETS, squareOf } from "./clueSets.js";
import type { VariantOptions } from "../engine/variantRequest.js";
import { EditScope, Editing, isCell } from "./puzzle.js";
import { ClueHost, ClueView, Item, cellsText, label } from "./clueView.js";
import { ClueList } from "./clueList.js";
import { ClueProperties } from "./clueProperties.js";
import { $, option } from "./panelParts.js";
import { ruleTarget, variantTarget } from "./help.js";

// Clues mode of the editor: the palette (clue types, displays alone, or sets of clues), placing clues and groups, the
// list of the clues, groups and custom displays, and the properties of the one selected.
//
// Placing: select cells (in order) and pick a type, in either order; Enter places the clue. "Add as group" puts a
// clue of the type on every place of a pattern in the selected cells (or the whole grid). Changing a clue's cells
// works like selecting: the selection starts as the clue's cells, Enter applies, Escape cancels. The list is in
// clueList.ts, the properties panel in clueProperties.ts (both see Clues mode through a ClueView).

export type { ClueHost } from "./clueView.js";

const VARIANT = "variant:"; // the palette names of the variants (in Sets of clues)

const NUMBER_DISPLAY_HELP: Record<string, string> = {
    "default": "The numbers as usual (e.g. to draw them over another number display).",
    "default.mapped": "Each number shown as a text of your own (a letter, a symbol, ...), set in its properties.",
}

const SHAPE_LABELS: Record<ClueShape, string> = {cell: "One cell", pair: "Two cells", quad: "2x2 squares", line: "Lines", outside: "From outside", region: "Regions"};

export class ClueMode {
    private catalog: Catalog | null = null;
    private paletteKind: "clues" | "displays" | "sets" | "numbers" = "clues";
    private side: Editing = "rules"; // what is edited: the rules (placing and changing clues), what guides the builder, or the task
    private current: string | null = null; // the type (or display) to place
    private item: Item | null = null; // the selected clue, group or display
    private editing: (Item & {before: number[]}) | null = null; // changing the cells (or area) of an item
    private open = new Set<string>(); // the open parts of the list
    // right clicks on the same place go through what is there
    private cycle: {place: string, items: (Item | null)[], at: number} | null = null;
    private readonly list: ClueList;
    private readonly properties: ClueProperties;

    constructor(private readonly host: ClueHost) {
        const mode = this;
        const view: ClueView = {
            host,
            get file() { return host.file; },
            get catalog() { return mode.catalog!; },
            get item() { return mode.item; },
            get side() { return mode.side; },
            get editing() { return mode.editing; },
            open: this.open,
            toggleItem: item => this.toggleItem(item),
            toggleInTask: (index, on) => this.properties.toggleInTask(index, on),
            startCells: (item, cells) => this.startCells(item, cells),
            applyCells: () => this.applyCells(),
            cancelCells: () => this.cancelCells(),
            deleteItem: () => this.deleteItem(),
            edit: (apply, scope) => this.edit(apply, scope),
            render: () => this.render(),
            cellsText: cells => this.cellsText(cells),
        };
        this.list = new ClueList(view);
        this.properties = new ClueProperties(view);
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

    // editing the rules: everything; editing what guides the builder: the clues' Forced, possible hints, remove
    // priority; editing the task: which clues it has and their hints (no placing or removing, no drawings)
    public setEditing(editing: Editing): void {
        if (editing === this.side) {
            return;
        }
        this.side = editing;
        if (editing !== "rules" && this.item !== null && (this.item.kind === "display" || this.item.kind === "number")) {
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
        const letter = event.key.toLowerCase();
        if ((letter === "r" || letter === "f" || letter === "g") && this.editing === null && this.item?.kind === "clue") {
            event.preventDefault();
            this.toggleFlag(letter, this.item.index);
            return true;
        }
        return false;
    }

    // the R, F and G keys: whether numbers may repeat in the selected clue (editing the rules), whether it is forced and
    // whether it guides the builder (editing what guides the builder)
    private toggleFlag(letter: "r" | "f" | "g", index: number): void {
        const clue = this.file.definition.clues[index];
        const side = letter === "r" ? "rules" : "builder";
        if (this.side !== side) {
            this.host.setStatus(letter === "r" ? "R (numbers may repeat) is changed with Editing: Rules."
                : `${letter === "f" ? "F (forced)" : "G (guides the builder)"} is changed with Editing: Builder.`, true);
            return;
        }
        if (letter === "r") {
            const problem = this.properties.setRepeats(index, noRepeatClue(this.file, index) !== -1);
            if (problem !== null) {
                this.host.setStatus(problem, true);
            }
        } else if (letter === "f") {
            this.properties.setForced(index, !clue.forced);
        } else {
            this.properties.setGuides(index, !clue.default);
        }
    }

    // the letters after a clue's label on the board: R (numbers may repeat in its cells), and editing what guides the
    // builder, F (forced) and G (guides the builder)
    private flags(index: number): string {
        const clue = this.file.definition.clues[index];
        const type = this.catalog === null ? null : typeOf(this.catalog, clue.solve);
        const flags: string[] = [];
        if (type?.hasGeneralSolve && noRepeatClue(this.file, index) === -1) {
            flags.push("R");
        }
        if (this.side === "builder") {
            if (clue.forced) {
                flags.push("F");
            }
            if (clue.default) {
                flags.push("G");
            }
        }
        return flags.length === 0 ? "" : `: ${flags.join(" ")}`;
    }

    // THE BOARD

    public marks(): OverlayMark[] {
        const marks: OverlayMark[] = [];
        if (this.item === null || this.editing !== null) {
            return marks;
        }
        const definition = this.file.definition;
        const labelOn = (cells: number[], text: string, drawing = false) => {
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
            labelOn(clue.region, (type?.label ?? clue.solve) + this.flags(this.item.index));
            if (clue.hintPos !== null) {
                marks.push({kind: "text", cell: clue.hintPos, text: "hint", corner: "topLeft", color: "#e8890c"});
            }
        } else if (this.item.kind === "group") {
            const group = definition.groups[this.item.index];
            for (const cell of group.area) {
                marks.push({kind: "area", cell});
            }
            const type = this.catalog?.clueTypes.find(type => type.constraint === group.constraint);
            labelOn(group.area, `${type?.label ?? group.constraint} group`);
        } else {
            const number = this.item.kind === "number";
            const display = (number ? definition.numberDisplays : definition.displays)[this.item.index];
            marks.push({kind: "clue", cells: display.region, ordered: false, drawing: true});
            labelOn(display.region, number ? `numbers: ${display.display}` : display.display, true);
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
            if (cell !== null && this.side === "rules") { // (otherwise: only clues)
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

    // the page of the manual about what is picked (a clue type's rule, a variant), or null
    public helpTarget(): string | null {
        const type = this.currentType();
        const variant = this.currentVariant();
        return type !== null ? ruleTarget(type) : variant !== null ? variantTarget(variant.name) : null;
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
        $("currentTypeHelp").hidden = this.helpTarget() === null;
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
        if (this.side !== "rules") {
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
        this.list.render();
        this.properties.render();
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
        if (this.side !== "rules") {
            this.host.setStatus(this.side === "task" ? "Clues are removed when editing the rules; here, untick \"In the task\" to leave one out."
                : "Clues are removed when editing the rules (Editing: Rules).", true);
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
    private edit(apply: (file: PuzzleFile) => string | null, scope: EditScope): void {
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
        return cellsText(this.file, cells);
    }
}

// where a click is: its cell, or what is drawn there (outside the grid)
function place(owners: string[], cell: number | null): string {
    return cell !== null ? `cell:${cell}` : owners.join(" ");
}
