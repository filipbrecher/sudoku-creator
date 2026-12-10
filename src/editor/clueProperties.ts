import type { ClueType } from "../catalog/clueTypes.js";
import { Patterns, PatternName } from "../catalog/patterns.js";
import { hintFitsCell } from "../constraints/hintFormat.js";
import { addClues, cellBefore, clueHint, clueProblems, describeFormat, displayProblems, groupRegions, hintText,
    inTask, letHintCellHoldAll, setInTask, mappedTexts, noRepeatClue, noRepeatCompanion, numberOverlaps, parseHint,
    regenerateGroup, removeClues, setClueHint, setDefault, setGroupDisplay, setHintPos, setMappedText,
    setNumberDisplay, setSolve, typeOf } from "./clues.js";
import type { HintValues } from "../model/types.js";
import { EditScope, MAX_NUMBER, compactNumbers } from "./puzzle.js";
import type { ClueView, Item } from "./clueView.js";
import { $, option, group, select, check, numberField, button, buttonRow, heading, help, warning } from "./panelParts.js";

// The properties panel of Clues mode: the selected clue, group, drawing or number display, and changing it (editing
// the task: whether the task has the clue, and its hint).

export class ClueProperties {
    constructor(private readonly view: ClueView) {}

    public render(): void {
        const panel = $("properties");
        panel.textContent = "";
        if (this.view.item === null) {
            panel.append(help("Select a clue in the list, or right-click it on the board: again goes to the next one there, then the drawings there, then nothing. Shift+right-click (or Ctrl) goes the other way (drawings first). A right-click where there is no clue unselects."));
            return;
        }
        if (this.view.side === "task") {
            if (this.view.item.kind === "clue") {
                this.taskClueProperties(panel, this.view.item.index);
            } else {
                heading(panel, "Group");
                panel.append(help("A group belongs to the rules; tick its clues one by one to put them in the task."));
            }
            return;
        }
        if (this.view.item.kind === "clue") {
            this.clueProperties(panel, this.view.item.index);
        } else if (this.view.item.kind === "group") {
            this.groupProperties(panel, this.view.item.index);
        } else if (this.view.item.kind === "number") {
            this.numberDisplayProperties(panel, this.view.item.index);
        } else {
            this.displayProperties(panel, this.view.item.index);
        }
    }

    private clueProperties(panel: HTMLElement, index: number): void {
        const file = this.view.file;
        const catalog = this.view.catalog;
        const clue = file.definition.clues[index];
        const type = typeOf(catalog, clue.solve);
        heading(panel, type?.label ?? clue.solve);
        if (clue.group !== null) {
            panel.append(help(`Made by a group (${Patterns[<PatternName>file.definition.groups[clue.group].pattern]?.label}): its cells come from the group.`));
            const row = document.createElement("div");
            row.className = "f";
            row.append(`Cells: ${this.view.cellsText(clue.region)}`);
            panel.append(row);
        } else {
            this.cellsField(panel, {kind: "clue", index}, clue.region);
        }

        // display
        const display = select("Display", [
            ...(type?.displays ?? []).map(d => option(d.name, d.name)),
            group("Other displays", catalog.displays.filter(d => !(type?.displays ?? []).some(t => t.name === d.name)).map(d => option(d.name, d.name))),
        ], clue.display, value => this.view.host.edit(file => void (file.definition.clues[index].display = value), null));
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
        advanced.open = this.view.open.has("advanced");
        advanced.ontoggle = () => advanced.open ? this.view.open.add("advanced") : this.view.open.delete("advanced");
        const summary = document.createElement("summary");
        summary.textContent = "Advanced";
        advanced.append(summary);
        advanced.append(select("Rule (solve)", catalog.solves.map(solve => option(solve, solve)), clue.solve,
            value => this.view.host.edit(file => setSolve(file, index, value, typeOf(catalog, value)), "rules")));
        if (type?.hasGeneralSolve) {
            const companion = noRepeatClue(file, index);
            advanced.append(check("Numbers can't repeat in its cells", companion !== -1, on => this.view.host.edit(file => {
                if (on) {
                    addClues(file, [noRepeatCompanion(file.definition.clues[index].region)]);
                } else {
                    removeClues(file, [noRepeatClue(file, index)]);
                }
            }, "rules"), "Adds a normal clue on the same cells. Without it, numbers can repeat unless other clues forbid it."));
        }
        if (clue.hasHint) {
            advanced.append(check("Part of the rules (default)", clue.default, on => this.view.edit(file => setDefault(file, index, on), "rules"),
                "A rule of the puzzle, like the rows: the solution must obey it (and its hint, if typed), and the task always shows it."));
        }
        advanced.append(check("Must be in the task (forced)", clue.forced, on => this.view.host.edit(file => void (file.definition.clues[index].forced = on), null),
            "Building never removes it from the task. Without it, building removes the clue if the task can be solved without it."));
        advanced.append(numberField("Remove priority", clue.removePriority, -1, value => this.view.host.edit(file => void (file.definition.clues[index].removePriority = value), null)));
        panel.append(advanced);
        panel.append(buttonRow(button("Delete clue", () => this.view.deleteItem(), "danger")));
    }

    // a clue when editing the task: whether the task has it, and its hint
    private taskClueProperties(panel: HTMLElement, index: number): void {
        const file = this.view.file;
        const catalog = this.view.catalog;
        const clue = file.definition.clues[index];
        const type = typeOf(catalog, clue.solve);
        heading(panel, type?.label ?? clue.solve);
        const cells = document.createElement("div");
        cells.className = "f";
        cells.append(`Cells: ${this.view.cellsText(clue.region)}`);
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
            // a hint that is only shown here
            const shownHint = (note: string) => {
                const values = clueHint(file, index);
                const text = document.createElement("div");
                text.className = "f";
                text.append(`Hint: ${values === null ? "not known" : hintText(type.hint, values)} (${note})`);
                panel.append(text);
            };
            if (clue.default) {
                shownHint("part of the rules: changed when editing the rules");
            } else if (inTask(file, index) && file.solution !== undefined) {
                shownHint("from the solution"); // a task over a solution: the hint is the solution's
            } else if (inTask(file, index)) {
                panel.append(this.hintField(index, type));
                if (clue.hintPos !== null) {
                    const name = this.view.cellsText([clue.hintPos]);
                    panel.append(help(`The hint is ${name}'s number: type it here, or as a given in ${name} (Board mode).`));
                }
            }
        }
    }

    // puts a clue in the task or leaves it out. A task over a solution keeps it: a clue put in gets its hint from the
    // solution (worked out by the engine)
    public async toggleInTask(index: number, on: boolean): Promise<void> {
        const file = this.view.file;
        if (file.solution === undefined) {
            this.view.edit(file => setInTask(file, index, on), "task");
            return;
        }
        const clue = file.definition.clues[index];
        let hint: HintValues = null;
        if (on && clue.hasHint && clue.hintPos === null && !clue.default) {
            const version = this.view.host.version;
            let hints: HintValues[];
            try {
                hints = await this.view.host.solutionHints(file);
            } catch (error) {
                this.view.host.setStatus(`The clue's hint can't be worked out: ${error instanceof Error ? error.message : String(error)}`, true);
                return;
            }
            if (this.view.host.version !== version) {
                return;
            }
            hint = hints[index];
            if (hint !== null && hint.length === 0) {
                this.view.host.setStatus("This clue has no hint for the solution, so the task can't have it.", true);
                return;
            }
        }
        this.view.edit(file => {
            const problem = setInTask(file, index, on);
            if (problem === null) {
                file.task!.hints[index] = on ? hint : null;
            }
            return problem;
        }, null);
    }

    // the cell that holds the hint (instead of the drawing): the selected cell, or (outside clues) the cell before it
    // (fits: the hint can be a cell's number at all)
    private hintCellField(index: number, outside: boolean, fits: boolean): HTMLElement {
        const file = this.view.file;
        const clue = file.definition.clues[index];
        const scope: EditScope = clue.default ? "rules" : "task";
        const wrap = document.createElement("div");
        wrap.className = "f";
        wrap.append(`Hint cell: ${clue.hintPos === null ? "none (the drawing shows the hint)" : this.view.cellsText([clue.hintPos])}`);
        if ( !fits && clue.hintPos === null) {
            wrap.append(help("This clue's hint can't be in a cell: a cell holds one number from 1 to 31."));
            return wrap;
        }
        const buttons: HTMLButtonElement[] = [];
        if ( !clue.default) {
            buttons.push(button("Use selected cell", () => {
                const cell = this.view.host.selection[this.view.host.selection.length - 1];
                if (cell === undefined) {
                    this.view.host.setStatus("Select the cell for the hint first.", true);
                    return;
                }
                this.useHintCell(index, cell);
            }));
            const before = outside && clue.hintPos === null ? cellBefore(file, clue.region) : null;
            if (before !== null) {
                buttons.push(button(`Use ${this.view.cellsText([before])} (before it)`, () => this.useHintCell(index, before)));
            }
            if (clue.hintPos !== null) {
                buttons.push(button("None", () => this.view.edit(file => setHintPos(file, index, null), scope)));
            }
            wrap.append(buttonRow(...buttons));
        }
        if (clue.hintPos !== null) {
            const cell = clue.hintPos;
            const holds = file.definition.cells[cell] ?? [];
            const name = this.view.cellsText([cell]);
            wrap.append(help(`The hint is ${name}'s number: type it here, or in ${name} in Board mode (${clue.default ? "Numbers" : "Givens"} tool). `
                + `${name} can hold ${holds.length === 0 ? "no number" : compactNumbers(holds)}; a cell holds 1 to ${MAX_NUMBER} at most, so a larger hint can't be in a cell.`));
            const inOthers = file.definition.clues.some((other, i) => i !== index && other.region.indexOf(cell) !== -1);
            if ( !clue.default && !inOthers && holds.length < MAX_NUMBER) {
                wrap.append(buttonRow(button(`Let ${name} hold 1-${MAX_NUMBER}`, () => this.view.host.edit(file => letHintCellHoldAll(file, index), "rules"))));
            }
        }
        return wrap;
    }

    private useHintCell(index: number, cell: number): void {
        const before = clueHint(this.view.file, index);
        this.view.edit(file => setHintPos(file, index, cell), "task");
        const after = clueHint(this.view.file, index);
        if (before !== null && after === null && this.view.file.definition.clues[index].hintPos === cell) {
            this.view.host.setStatus(`The hint (${before.join(" | ")}) isn't a number ${this.view.cellsText([cell])} can hold, so it was left out: let the cell hold more numbers, then type the hint again.`, true);
        }
    }

    private hintField(index: number, type: ClueType): HTMLElement {
        const clue = this.view.file.definition.clues[index];
        const values = clueHint(this.view.file, index);
        const scope: EditScope = clue.default ? "rules" : "task";
        const wrap = document.createElement("label");
        wrap.className = "f";
        wrap.append(clue.default ? "Hint (part of the rules)" : "Hint");
        if (type.hint.kind === "choice" && (values === null || values.length <= 1)) {
            const choices = type.hint.values;
            const input = document.createElement("select");
            input.className = "hint-input";
            input.append(option("", "not known"), ...choices.map(choice => option(String(choice.value), choice.label)));
            input.value = values === null ? "" : String(values[0]);
            input.onchange = () => this.view.edit(file => setClueHint(file, index, input.value === "" ? null : [Number(input.value)]), scope);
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
                    this.view.host.setStatus(parsed.error, true);
                    return;
                }
                this.view.edit(file => setClueHint(file, index, parsed.values), scope);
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
        const file = this.view.file;
        const catalog = this.view.catalog;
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
                this.view.host.edit(file => regenerateGroup(file, index, type, value, group.area, regions), "rules");
            }));
        }
        this.cellsField(panel, {kind: "group", index}, group.area, "Area");
        const displays = type?.displays ?? catalog.displays;
        const current = clues[0]?.display ?? "";
        panel.append(select("Display of every clue", displays.map(d => option(d.name, d.name)), current,
            value => this.view.host.edit(file => setGroupDisplay(file, index, value), null)));
        panel.append(buttonRow(button("Delete group", () => this.view.deleteItem(), "danger")));
    }

    private displayProperties(panel: HTMLElement, index: number): void {
        const file = this.view.file;
        const display = file.definition.displays[index];
        heading(panel, "Drawing");
        panel.append(help("Draws only: no rule goes with it."));
        panel.append(select("Display", this.view.catalog.displays.map(d => option(d.name, d.name)), display.display,
            value => this.view.host.edit(file => void (file.definition.displays[index].display = value), null)));
        this.cellsField(panel, {kind: "display", index}, display.region);
        displayProblems(this.view.catalog, file, index).forEach(problem => panel.append(warning(problem)));
        panel.append(buttonRow(button("Delete drawing", () => this.view.deleteItem(), "danger")));
    }

    private numberDisplayProperties(panel: HTMLElement, index: number): void {
        const file = this.view.file;
        const display = file.definition.numberDisplays[index];
        heading(panel, "Number display");
        panel.append(help("How the numbers of its cells are drawn, instead of the usual way. Cells without a number display show their numbers as usual."));
        panel.append(select("Display", this.view.catalog.numberDisplays.map(name => option(name, name)), display.display,
            value => this.view.host.edit(file => setNumberDisplay(file, index, value), null)));
        this.cellsField(panel, {kind: "number", index}, display.region);
        for (const other of numberOverlaps(file, index)) {
            const shared = other.cells;
            panel.append(warning(`It overlaps the number display ${file.definition.numberDisplays[other.index].display} (${this.view.cellsText(file.definition.numberDisplays[other.index].region)}) `
                + `on ${this.view.cellsText(shared)}: both draw the numbers there.`));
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
                input.onchange = () => this.view.host.edit(file => setMappedText(file, index, number, input.value), null);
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
                    this.view.host.setStatus("The parameters aren't valid JSON.", true);
                    return;
                }
                if (value !== null && !Array.isArray(value)) {
                    this.view.host.setStatus("The parameters must be a list (or null).", true);
                    return;
                }
                this.view.host.edit(file => void (file.definition.numberDisplays[index].parameters = value), null);
            };
            field.append(input);
            panel.append(field);
        }
        panel.append(buttonRow(button("Delete number display", () => this.view.deleteItem(), "danger")));
    }

    // the cells of an item, and changing them
    private cellsField(panel: HTMLElement, item: Item, cells: number[], name: string = "Cells"): void {
        const row = document.createElement("div");
        row.className = "f";
        row.append(`${name}: ${this.view.cellsText(cells)}`);
        const editing = this.view.editing !== null && this.view.editing.kind === item.kind && this.view.editing.index === item.index;
        row.append(editing
            ? buttonRow(button("Apply (Enter)", () => this.view.applyCells()), button("Cancel (Esc)", () => this.view.cancelCells()))
            : buttonRow(button(`Change ${name.toLowerCase()}`, () => this.view.startCells(item, cells))));
        panel.append(row);
    }
}
