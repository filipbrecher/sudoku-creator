import { Patterns, PatternName } from "../catalog/patterns.js";
import { clueHint, clueProblems, displayProblems, hintText, inTask, numberOverlaps, typeName, typeOf } from "./clues.js";
import type { ClueView, Item } from "./clueView.js";
import { label } from "./clueView.js";
import { $, bang } from "./panelParts.js";

// The list of Clues mode: the groups, the clues by type, the drawings and the number displays (with a warning mark on
// those that have a warning). Editing the rules, a clue shows its cells; editing what guides the builder, whether it is
// forced and its possible hints; editing the task, its hint, and a box on it says whether the task has it.

export class ClueList {
    constructor(private readonly view: ClueView) {}

    public render(): void {
        const list = $("clueList");
        const scroll = list.scrollTop;
        list.textContent = "";
        const definition = this.view.file.definition;
        const catalog = this.view.catalog;
        const task = this.view.side === "task";
        const rules = this.view.side === "rules";
        const row = (item: Item, label: string, detail: string, bad: boolean = false) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "row" + (this.view.item?.kind === item.kind && this.view.item.index === item.index ? " on" : "") + (item.kind === "display" || item.kind === "number" ? " drawing" : "");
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
            button.onclick = () => this.view.toggleItem(item);
            return button;
        };
        // (bad: something in it has a warning)
        const part = (key: string, summary: HTMLElement | string, count: number, bad: boolean = false) => {
            const details = document.createElement("details");
            details.open = this.view.open.has(key);
            details.ontoggle = () => details.open ? this.view.open.add(key) : this.view.open.delete(key);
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
        // (the warnings of a side: of the rules, or (the task) a clue in it without a hint, other than in a hint cell)
        const file = this.view.file;
        const bad = definition.clues.map((clue, index) => rules ? clueProblems(catalog, file, index).length > 0
            : task && clue.hasHint && clue.hintPos === null && inTask(file, index) && clueHint(file, index) === null);
        const clueRow = (index: number) => {
            const clue = definition.clues[index];
            const type = typeOf(catalog, clue.solve);
            let detail = "";
            if (task) {
                const hint = type === null ? "" : hintText(type.hint, clueHint(file, index));
                detail = hint === "" ? "" : `hint ${hint}`;
            } else if ( !rules) {
                const hints = type === null || clue.defaultHints === null ? "" : `, hints ${hintText(type.hint, clue.defaultHints)}`;
                detail = (clue.forced ? "forced" : "not forced") + hints;
            }
            return row({kind: "clue", index}, this.view.cellsText(clue.region), detail, bad[index]);
        };

        // groups
        definition.groups.forEach((group, g) => {
            const clues = definition.clues.map((clue, i) => clue.group === g ? i : -1).filter(i => i !== -1);
            const type = catalog.clueTypes.find(type => type.constraint === group.constraint);
            const head = row({kind: "group", index: g}, `${type?.label ?? group.constraint} group`, `${Patterns[<PatternName>group.pattern]?.label ?? group.pattern}, ${clues.length}`,
                clues.some(index => bad[index]));
            head.onclick = event => {
                event.preventDefault();
                this.view.toggleItem({kind: "group", index: g});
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
        if (rules && definition.displays.length > 0) {
            const badDrawings = definition.displays.map((_, index) => displayProblems(catalog, this.view.file, index).length > 0);
            const details = part("displays", "Drawings only", definition.displays.length, badDrawings.some(bad => bad));
            definition.displays.forEach((display, index) => details.append(row({kind: "display", index}, display.display, this.view.cellsText(display.region), badDrawings[index])));
        }
        // number displays (rules only)
        if (rules && definition.numberDisplays.length > 0) {
            const badNumbers = definition.numberDisplays.map((_, index) => numberOverlaps(this.view.file, index).length > 0);
            const details = part("numberDisplays", "Number displays", definition.numberDisplays.length, badNumbers.some(bad => bad));
            definition.numberDisplays.forEach((display, index) => details.append(row({kind: "number", index}, display.display, this.view.cellsText(display.region), badNumbers[index])));
        }
        if (list.childElementCount === 0) {
            list.textContent = "No clues yet.";
        }
        list.scrollTop = scroll;
    }

    // the box of a clue's row (editing the task): is it in the task? Clicking it changes that
    private inTaskBox(index: number): HTMLElement {
        const on = inTask(this.view.file, index);
        const box = document.createElement("span");
        box.className = "row-check" + (on ? " on" : "");
        box.setAttribute("role", "checkbox");
        box.setAttribute("aria-checked", String(on));
        box.title = on ? "In the task (click: leave it out)" : "Not in the task (click: put it in)";
        box.onclick = event => {
            event.stopPropagation();
            this.view.toggleInTask(index, !on);
        };
        return box;
    }
}
