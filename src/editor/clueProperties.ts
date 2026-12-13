import type { ClueType } from "../catalog/clueTypes.js";
import { Patterns, PatternName } from "../catalog/patterns.js";
import { hintFitsCell } from "../constraints/hintFormat.js";
import { addClues, cellBefore, clueHint, clueProblems, describeFormat, displayProblems, groupRegions, hintText,
    inTask, letHintCellHoldAll, setInTask, mappedTexts, noRepeatClue, noRepeatCompanion, numberOverlaps, parseHint,
    regenerateGroup, removeClues, setClueHint, setGroupDisplay, setHintPos, setMappedText, setNumberDisplay,
    setPossibleHints, setSolve, typeOf } from "./clues.js";
import { MAX_NUMBER, compactNumbers } from "./puzzle.js";
import type { ClueView, Item } from "./clueView.js";
import { $, option, group, select, check, numberField, button, buttonRow, heading, help, warning } from "./panelParts.js";

// The properties panel of Clues mode: the selected clue, group, drawing or number display, and changing it. Editing the
// rules: its cells, display, hint cell, rule; editing what guides the builder: Forced, Guides the builder (with
// possible hints), remove priority; editing the task: whether the task has the clue, and its hint.

export class ClueProperties {
    constructor(private readonly view: ClueView) {}

    public render(): void {
        const panel = $("properties");
        panel.textContent = "";
        const item = this.view.item;
        if (item === null) {
            panel.append(help("Select a clue in the list, or right-click it on the board: again goes to the next one there, then the drawings there, then nothing. Shift+right-click (or Ctrl) goes the other way (drawings first). A right-click where there is no clue unselects."));
            return;
        }
        const side = this.view.side;
        if (side !== "rules") {
            if (item.kind === "clue") {
                side === "task" ? this.taskClueProperties(panel, item.index) : this.builderClueProperties(panel, item.index);
            } else if (item.kind === "group") {
                side === "task" ? this.taskGroupProperties(panel, item.index) : this.builderGroupProperties(panel, item.index);
            }
            return;
        }
        if (item.kind === "clue") {
            this.clueProperties(panel, item.index);
        } else if (item.kind === "group") {
            this.groupProperties(panel, item.index);
        } else if (item.kind === "number") {
            this.numberDisplayProperties(panel, item.index);
        } else {
            this.displayProperties(panel, item.index);
        }
    }

    // a clue when editing the rules: its cells, display, hint cell, rule (solve) and whether numbers repeat in it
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

        // the hint is the task's (Editing: Task); here only where it is drawn
        if (clue.hasHint && type !== null) {
            panel.append(this.hintCellField(index, shape === "outside", hintFitsCell(type.hint)));
            panel.append(help("Its hint is part of the task (Editing: Task); possible hints for building are in Editing: Builder."));
        }

        panel.append(select("Rule (solve)", catalog.solves.map(solve => option(solve, solve)), clue.solve,
            value => this.view.host.edit(file => setSolve(file, index, value, typeOf(catalog, value)), "rules")));
        if (type?.hasGeneralSolve) {
            const companion = noRepeatClue(file, index);
            panel.append(check("Numbers can't repeat in its cells", companion !== -1, on => this.setRepeats(index, !on),
                "Adds a normal clue on the same cells. Without it, numbers can repeat unless other clues forbid it. (R in the clue's label: they may repeat; the R key changes it.)"));
        }
        panel.append(buttonRow(button("Delete clue", () => this.view.deleteItem(), "danger")));
    }

    // a clue when editing what guides the builder: whether a built task keeps it, whether (and with which hints) the
    // solution is built with it, and its remove priority
    private builderClueProperties(panel: HTMLElement, index: number): void {
        const file = this.view.file;
        const catalog = this.view.catalog;
        const clue = file.definition.clues[index];
        const type = typeOf(catalog, clue.solve);
        heading(panel, type?.label ?? clue.solve);
        const cells = document.createElement("div");
        cells.className = "f";
        cells.append(`Cells: ${this.view.cellsText(clue.region)}`);
        panel.append(cells);
        panel.append(check("Forced", clue.forced, on => this.setForced(index, on),
            "A built task keeps it. Without it, building leaves the clue out if the task can be solved without it. (F in the clue's label; the F key changes it.)"));
        if ( !clue.forced && clue.display === "none") {
            panel.append(warning("It isn't drawn: with Forced off, a built task may leave it out, and nothing on the puzzle shows that. "
                + "Leave it forced unless the puzzle's written rules cover it."));
        }
        const always = !clue.hasHint || clue.hintPos !== null;
        const guides = check("Guides the builder", clue.default, on => this.setGuides(index, on),
            "The solution is built with it, so that it holds (with one of its possible hints). (G in the clue's label; the G key changes it.)");
        (<HTMLInputElement>guides.querySelector("input")).disabled = always;
        panel.append(guides);
        if ( !clue.hasHint) {
            panel.append(help("Always: a clue without a hint is a rule the solution is built with."));
        } else if (clue.hintPos !== null) {
            const name = this.view.cellsText([clue.hintPos]);
            const holds = file.definition.cells[clue.hintPos] ?? [];
            panel.append(help(`Always: its hint is ${name}'s number, so its possible hints are the numbers ${name} can hold (${holds.length === 0 ? "none" : compactNumbers(holds)}; Numbers tool in Editing: Rules).`));
        } else if (type !== null) {
            panel.append(this.possibleHintsField(index, type));
        }
        panel.append(numberField("Remove priority", clue.removePriority, -1, value => this.view.host.edit(file => void (file.definition.clues[index].removePriority = value), null)));
        panel.append(help("When building, lower is tried first; -1 last."));
    }

    // the hints the builder may give a clue (empty: it doesn't guide the builder)
    private possibleHintsField(index: number, type: ClueType): HTMLElement {
        const clue = this.view.file.definition.clues[index];
        const wrap = document.createElement("label");
        wrap.className = "f";
        wrap.append("Possible hints");
        const input = document.createElement("input");
        input.type = "text";
        input.className = "hint-input";
        input.value = hintText(type.hint, clue.defaultHints);
        input.placeholder = "any (doesn't guide the builder)";
        const commit = () => {
            const parsed = parseHint(type.hint, input.value);
            if ("error" in parsed) {
                this.view.host.setStatus(parsed.error, true);
                return;
            }
            this.view.edit(file => setPossibleHints(file, index, parsed.values), null);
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
        const more = document.createElement("span");
        more.className = "help";
        more.textContent = describeFormat(type.hint) + ". Several: separate them by |. The solution is built so that the clue has one of them; empty: it doesn't guide the builder.";
        wrap.append(more);
        return wrap;
    }

    // a group when editing what guides the builder: Forced for all its clues
    private builderGroupProperties(panel: HTMLElement, index: number): void {
        const file = this.view.file;
        const group = file.definition.groups[index];
        const type = this.view.catalog.clueTypes.find(type => type.constraint === group.constraint) ?? null;
        const clues = file.definition.clues.map((clue, i) => ({clue, i})).filter(({clue}) => clue.group === index);
        heading(panel, `${type?.label ?? group.constraint} group`);
        panel.append(help(`${clues.length} clues. Select one in the list to change it alone.`));
        const forced = clues.filter(({clue}) => clue.forced).length;
        const box = check("Forced (every clue)", forced === clues.length, on => this.view.host.edit(file => {
            clues.forEach(({i}) => file.definition.clues[i].forced = on);
        }, null), "A built task keeps them.");
        (<HTMLInputElement>box.querySelector("input")).indeterminate = forced > 0 && forced < clues.length;
        panel.append(box);
    }

    private taskGroupProperties(panel: HTMLElement, index: number): void {
        const file = this.view.file;
        const group = file.definition.groups[index];
        const type = this.view.catalog.clueTypes.find(type => type.constraint === group.constraint) ?? null;
        heading(panel, `${type?.label ?? group.constraint} group`);
        panel.append(help("Tick its clues one by one to put them in the task, and give them their hints."));
    }

    // a clue when editing the task: whether the task has it, and its hint (also when it isn't in the task)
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
        const shown = inTask(file, index);
        panel.append(check("In the task", shown, on => this.view.toggleInTask(index, on), "Whether the task has this clue (and shows it)."));
        if (clue.hasHint && type !== null) {
            panel.append(this.hintField(index, type));
            if (clue.hintPos !== null) {
                const name = this.view.cellsText([clue.hintPos]);
                panel.append(help(`The hint is ${name}'s number: type it here, or as a given in ${name} (Givens tool in Board mode).`));
            }
            if (shown && clue.hintPos === null && clueHint(file, index) === null) {
                panel.append(warning("It is in the task without a hint: give it one (Check and Candidates leave it out, and the picture shows a placeholder)."));
            }
        }
    }

    // whether numbers may repeat in a clue's cells (without them, a normal clue on the same cells forbids it); returns
    // what is wrong, if it can't (only for a clue whose rule lets numbers repeat)
    public setRepeats(index: number, repeat: boolean): string | null {
        const type = typeOf(this.view.catalog, this.view.file.definition.clues[index].solve);
        if ( !type?.hasGeneralSolve) {
            return `Numbers never repeat in a ${type?.label ?? "clue"} of this rule.`;
        }
        if ((noRepeatClue(this.view.file, index) === -1) === repeat) {
            return null;
        }
        this.view.host.edit(file => {
            if (repeat) {
                removeClues(file, [noRepeatClue(file, index)]);
            } else {
                addClues(file, [noRepeatCompanion(file.definition.clues[index].region)]);
            }
        }, "rules");
        return null;
    }

    // whether a built task keeps the clue
    public setForced(index: number, on: boolean): void {
        this.view.host.edit(file => void (file.definition.clues[index].forced = on), null);
    }

    // whether the clue guides the builder: on, it takes the task's hint as its possible hints (they can be changed
    // below); returns what is wrong, if it can't
    public setGuides(index: number, on: boolean): string | null {
        const clue = this.view.file.definition.clues[index];
        if ( !clue.hasHint || clue.hintPos !== null) {
            const problem = `${clue.hasHint ? "A clue with a hint cell" : "A clue without a hint"} always guides the builder.`;
            this.view.host.setStatus(problem, true);
            return problem;
        }
        if (on === clue.default) {
            return null;
        }
        const values = on ? clueHint(this.view.file, index) : null;
        if (on && values === null) {
            const problem = "Type its possible hints first (Possible hints, in its properties).";
            this.view.host.setStatus(problem, true);
            this.view.render();
            return problem;
        }
        this.view.edit(file => setPossibleHints(file, index, values), null);
        return null;
    }

    // puts a clue in the task or leaves it out. With a solution, a clue put in without a hint gets the solution's hint
    // (if it is known yet), so that the solution can stay (see solutionKeep.ts)
    public toggleInTask(index: number, on: boolean): void {
        const hints = this.view.host.knownSolutionHints();
        this.view.edit(file => {
            const problem = setInTask(file, index, on);
            const clue = file.definition.clues[index];
            if (problem === null && on && file.solution !== undefined && hints !== null && clue.hasHint && clue.hintPos === null
                && file.task!.hints[index] === null && hints[index] !== null && hints[index]!.length > 0) {
                file.task!.hints[index] = <number[] | string[]>[...hints[index]!];
            }
            return problem;
        }, "task");
    }

    // the cell that holds the hint (instead of the drawing): the selected cell, or (outside clues) the cell before it
    // (fits: the hint can be a cell's number at all)
    private hintCellField(index: number, outside: boolean, fits: boolean): HTMLElement {
        const file = this.view.file;
        const clue = file.definition.clues[index];
        const wrap = document.createElement("div");
        wrap.className = "f";
        wrap.append(`Hint cell: ${clue.hintPos === null ? "none (the drawing shows the hint)" : this.view.cellsText([clue.hintPos])}`);
        if ( !fits && clue.hintPos === null) {
            wrap.append(help("This clue's hint can't be in a cell: a cell holds one number from 1 to 31."));
            return wrap;
        }
        const buttons: HTMLButtonElement[] = [];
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
            buttons.push(button("None", () => this.view.edit(file => setHintPos(file, index, null), "rules")));
        }
        wrap.append(buttonRow(...buttons));
        if (clue.hintPos !== null) {
            const cell = clue.hintPos;
            const holds = file.definition.cells[cell] ?? [];
            const name = this.view.cellsText([cell]);
            wrap.append(help(`The hint is ${name}'s number: in the task, a given in ${name}. ${name} can hold `
                + `${holds.length === 0 ? "no number" : compactNumbers(holds)} (the possible hints when building); a cell holds 1 to ${MAX_NUMBER} at most, so a larger hint can't be in a cell.`));
            const inOthers = file.definition.clues.some((other, i) => i !== index && other.region.indexOf(cell) !== -1);
            if ( !inOthers && holds.length < MAX_NUMBER) {
                wrap.append(buttonRow(button(`Let ${name} hold 1-${MAX_NUMBER}`, () => this.view.host.edit(file => letHintCellHoldAll(file, index), "rules"))));
            }
        }
        return wrap;
    }

    private useHintCell(index: number, cell: number): void {
        const before = clueHint(this.view.file, index);
        this.view.edit(file => setHintPos(file, index, cell), "rules");
        const after = clueHint(this.view.file, index);
        if (before !== null && after === null && this.view.file.definition.clues[index].hintPos === cell) {
            this.view.host.setStatus(`The hint (${before.join(" | ")}) isn't a number ${this.view.cellsText([cell])} can hold, so it was left out: let the cell hold more numbers, then type the hint again.`, true);
        }
    }

    // the clue's hint in the task (one value; in a hint cell, the numbers of the given)
    private hintField(index: number, type: ClueType): HTMLElement {
        const clue = this.view.file.definition.clues[index];
        const values = clueHint(this.view.file, index);
        const single = clue.hintPos === null;
        const wrap = document.createElement("label");
        wrap.className = "f";
        wrap.append("Hint");
        const set = (values: (number | string)[] | null) => {
            if (single && values !== null && values.length > 1) {
                this.view.host.setStatus("The task gives a clue one hint (possible hints for building are set in Editing: Builder).", true);
                this.view.render();
                return;
            }
            this.view.edit(file => setClueHint(file, index, values), "task");
        };
        if (type.hint.kind === "choice" && (values === null || values.length <= 1)) {
            const choices = type.hint.values;
            const input = document.createElement("select");
            input.className = "hint-input";
            input.append(option("", "not known"), ...choices.map(choice => option(String(choice.value), choice.label)));
            input.value = values === null ? "" : String(values[0]);
            input.onchange = () => set(input.value === "" ? null : [Number(input.value)]);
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
                set(parsed.values);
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
        more.textContent = describeFormat(type.hint) + (single ? "." : ". Several numbers in the cell: separate them by |.") + " Empty: not known (Solve task fills it in).";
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
