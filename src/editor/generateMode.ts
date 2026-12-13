import type { Catalog } from "../catalog/catalog.js";
import { checkArgs, KnownNames, Param } from "../catalog/generators.js";
import { Svg } from "../rendering/svg.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import type { Recipe } from "../storage/recipe.js";
import type { EngineClient } from "./engineClient.js";
import type { ShownState } from "./solveBar.js";
import { option, help } from "./panelParts.js";
import { variantTarget } from "./help.js";
import { GenerationQueue, Made } from "./generationQueue.js";

// Generate mode of the editor: runs a generator (a recipe: the generator and its arguments) one or more times and
// shows what it made. The arguments are filled in a form made from the generator's description in the catalog
// (catalog/generators.ts); a result is looked at on the board, opened in the editor, saved, or dropped. Results are
// kept until the page is left. A run that makes no puzzle (after all its tries) is a result too, to retry or drop.
// The runs go through a GenerationQueue (on workers of their own); its state is shown at the bottom of the left panel.

export interface GenerateHost {
    readonly openFile: PuzzleFile; // the puzzle open in the editor
    open(file: PuzzleFile): void; // opens a result in the editor (asks first if the open one isn't saved)
    save(file: PuzzleFile, name: string): Promise<void>;
    exportImage(file: PuzzleFile, name: string, state: ShownState): void; // the Export image dialog
    toPages(file: PuzzleFile, name: string): void; // puts a result into the list of Pages mode
    setStatus(text: string, error?: boolean): void;
    redraw(): void;
}

// a result (tries: how many tries the run took; error: why the last one failed, if it threw)
type Result = {number: number, recipe: Recipe, label: string, seconds: number, tries: number, file: PuzzleFile | null, error: string | null,
    thumbnail: string | null};

// where example arguments come from: the first recipe of a generator in the example collections
// (data/collections/examples has one for every generator)
const EXAMPLES = ["basic", "consecutive", "figural", "fourConnected", "killer", "mashup", "nonconsecutive", "nonstandard", "normal",
    "palindrome", "renban", "samurai", "skyscraper", "testing", "xSkyscraperVisible"].map(name => `examples/${name}`);
const THUMBNAIL_CELL = 14;

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

export class GenerateMode {
    private catalog: Catalog | null = null;
    private generator = ""; // its name
    private fields: Field[] = [];
    private examples: Map<string, unknown[]> | null = null;
    private results: Result[] = [];
    private selected: Result | null = null;
    private shown: ShownState = "task";
    private runCount = 0;
    private readonly queue = new GenerationQueue(made => void this.made(made), () => this.renderQueue());
    private ticking: number | null = null; // the timer that updates the runs' seconds

    constructor(private readonly host: GenerateHost, private readonly engine: EngineClient) {
        $<HTMLSelectElement>("generator").onchange = event => this.pick((<HTMLSelectElement>event.target).value, null);
        $("genExample").onclick = () => this.fillExample();
        $("genFromPuzzle").onclick = () => this.fillFromRecipe(this.host.openFile.recipe ?? null);
        $("genRun").onclick = () => this.run();
        $<HTMLSelectElement>("genShown").onchange = event => {
            this.shown = <ShownState>(<HTMLSelectElement>event.target).value;
            this.host.redraw();
        };
        $("genOpen").onclick = () => this.selected?.file && this.host.open(this.selected.file);
        $("genSave").onclick = () => this.selected?.file && this.host.save(this.selected.file, `${this.selected.label}-${this.selected.number}`);
        $("genImage").onclick = () => this.selected?.file && this.host.exportImage(this.selected.file, `${this.selected.label}-${this.selected.number}`, this.shownState());
        $("genUseRecipe").onclick = () => this.selected && this.fillFromRecipe(this.selected.recipe);
        $("genDrop").onclick = () => this.drop();
        $("genRetry").onclick = () => this.retry();
        $("genToPages").onclick = () => this.selected?.file && this.host.toPages(this.selected.file, `${this.selected.label} ${this.selected.number}`);
        const threads = $<HTMLInputElement>("genThreads");
        threads.max = String(Math.max(1, navigator.hardwareConcurrency || 4));
        threads.onchange = () => this.queue.threads = this.number("genThreads", Number(threads.max));
        $("genStopAll").onclick = () => this.queue.stopAll();
        $("genClearQueue").onclick = () => this.queue.clearQueue();
        $("genShowQueue").onclick = () => {
            $("genQueueList").hidden = !$("genQueueList").hidden;
            this.renderQueue();
        };
        this.renderQueue();
        this.renderResults();
    }

    // a whole number from a field of the form, from 1 to max
    private number(id: string, max: number): number {
        return Math.max(1, Math.min(max, Math.round(Number($<HTMLInputElement>(id).value)) || 1));
    }

    // the generator of the form
    public get generatorName(): string {
        return this.generator;
    }

    public setCatalog(catalog: Catalog): void {
        this.catalog = catalog;
        const select = $<HTMLSelectElement>("generator");
        select.textContent = "";
        const groups = new Map<string, HTMLOptGroupElement>();
        for (const generator of catalog.generators) {
            const prefix = generator.name.indexOf(".") === -1 ? "general" : generator.name.slice(0, generator.name.indexOf("."));
            if ( !groups.has(prefix)) {
                const group = document.createElement("optgroup");
                group.label = prefix;
                groups.set(prefix, group);
                select.append(group);
            }
            groups.get(prefix)!.append(option(generator.name, generator.label));
        }
        this.pick(catalog.generators.find(generator => generator.name === "basic")?.name ?? catalog.generators[0].name, null);
    }

    // entering the mode: the examples are read once
    public async entered(): Promise<void> {
        $<HTMLButtonElement>("genFromPuzzle").disabled = this.host.openFile.recipe === undefined;
        if (this.examples !== null) {
            return;
        }
        this.examples = new Map();
        const collections = await Promise.all(EXAMPLES.map(async name => {
            try {
                return await (await fetch(`data/collections/${name}.json`, {cache: "no-cache"})).json();
            } catch (error) {
                return null; // no examples from this one
            }
        }));
        for (const collection of collections) {
            for (const entry of collection?.puzzles ?? []) {
                if (entry.recipe && !this.examples.has(entry.recipe.generator)) {
                    this.examples.set(entry.recipe.generator, entry.recipe.args);
                }
            }
        }
        this.updateExample();
    }

    // WHAT THE BOARD SHOWS

    // the result to draw (null: nothing to draw)
    public shownFile(): PuzzleFile | null {
        return this.selected?.file ?? null;
    }

    // what the board says when it draws nothing
    public emptyText(): string {
        return this.selected !== null ? `Run ${this.selected.number} made no puzzle: retry or drop it.` : "Run a generator: what it makes shows up here.";
    }

    public shownState(): ShownState {
        return this.selected?.file?.solution === undefined ? "task" : this.shown;
    }

    // THE FORM

    private pick(name: string, args: unknown[] | null): void {
        const generator = this.catalog?.generators.find(generator => generator.name === name);
        if (generator === undefined) {
            return;
        }
        this.generator = name;
        $<HTMLSelectElement>("generator").value = name;
        $("genName").textContent = name;
        const form = $("genForm");
        form.textContent = "";
        this.fields = generator.params.map(param => makeField(param, this.catalog!, true));
        this.fields.forEach(field => form.append(field.element));
        $("genProblems").textContent = "";
        const example = this.examples?.get(name);
        if (args !== null) {
            this.setArgs(args);
        } else if (example !== undefined) {
            this.setArgs(example);
        }
        this.updateExample();
    }

    private updateExample(): void {
        $<HTMLButtonElement>("genExample").disabled = this.examples?.get(this.generator) === undefined;
    }

    private setArgs(args: unknown[]): void {
        this.fields.forEach((field, i) => field.set(i < args.length ? args[i] : undefined));
    }

    private fillExample(): void {
        const example = this.examples?.get(this.generator);
        if (example !== undefined) {
            this.setArgs(example);
            $("genProblems").textContent = "";
        }
    }

    private fillFromRecipe(recipe: Recipe | null): void {
        if (recipe === null) {
            this.host.setStatus("The open puzzle has no recipe.", true);
            return;
        }
        this.pick(recipe.generator, recipe.args);
    }

    // the arguments of the form, or what is wrong with them
    private args(): {args: unknown[]} | {problems: string[]} {
        const values = this.fields.map(field => field.get());
        const problems: string[] = [];
        for (const value of values) {
            if (typeof value === "object" && value !== null && "error" in value) {
                problems.push((<{error: string}>value).error);
            }
        }
        if (problems.length > 0) {
            return {problems};
        }
        const args = <unknown[]>values;
        // positional: an argument left out (its default) can only be at the end
        while (args.length > 0 && args[args.length - 1] === undefined) {
            args.pop();
        }
        const gap = args.indexOf(undefined);
        if (gap !== -1) {
            return {problems: [`${this.fields[gap].param.name} must be set, as an argument after it is set`]};
        }
        const generator = this.catalog!.generators.find(generator => generator.name === this.generator)!;
        const found = checkArgs({label: generator.label, params: generator.params}, args, knownNames(this.catalog!));
        return found.length > 0 ? {problems: found} : {args};
    }

    // RUNNING

    private run(): void {
        const result = this.args();
        if ("problems" in result) {
            $("genProblems").textContent = result.problems.join(". ") + ".";
            return;
        }
        $("genProblems").textContent = "";
        const recipe: Recipe = {generator: this.generator, args: result.args};
        const label = this.catalog!.generators.find(generator => generator.name === this.generator)!.label;
        this.queue.threads = this.number("genThreads", Number($<HTMLInputElement>("genThreads").max));
        this.queue.add(label, recipe, this.number("genCount", 100), this.number("genTries", 100));
    }

    // a run finished: a new result, or (a retry) the failed result it was for
    private async made(made: Made): Promise<void> {
        const retried = <Result | null>made.tag;
        const thumbnail = made.file === null ? null : await this.thumbnail(made.file);
        if (retried !== null && this.results.indexOf(retried) !== -1) {
            Object.assign(retried, {seconds: made.seconds, tries: made.tries, file: made.file, error: made.error, thumbnail});
            if (this.selected === retried) {
                this.host.redraw();
            }
        } else {
            const result: Result = {number: ++this.runCount, recipe: made.recipe, label: made.label, seconds: made.seconds, tries: made.tries,
                file: made.file, error: made.error, thumbnail};
            this.results.unshift(result);
            if (this.selected === null && result.file !== null) {
                this.select(result);
                return;
            }
        }
        this.renderResults();
    }

    // THE QUEUE

    private renderQueue(): void {
        const running = this.queue.running;
        const waiting = this.queue.waiting;
        $("genQueueText").textContent = running.length === 0 && waiting === 0 ? "Nothing is being generated."
            : `Generating ${running.length} ${running.length === 1 ? "puzzle" : "puzzles"}` + (waiting > 0 ? `, ${waiting} waiting.` : ".");
        $<HTMLButtonElement>("genStopAll").disabled = running.length === 0 && waiting === 0;
        $<HTMLButtonElement>("genClearQueue").disabled = waiting === 0;
        const list = $("genQueueList");
        $("genShowQueue").classList.toggle("on", !list.hidden);
        // (the seconds of the runs go on while the list is open)
        const tick = !list.hidden && running.length > 0;
        if (tick && this.ticking === null) {
            this.ticking = window.setInterval(() => this.renderQueue(), 1000);
        } else if ( !tick && this.ticking !== null) {
            window.clearInterval(this.ticking);
            this.ticking = null;
        }
        if (list.hidden) {
            return;
        }
        list.textContent = "";
        const row = (text: string, button: string, title: string, action: () => void, run: boolean) => {
            const entry = document.createElement("div");
            entry.className = "gen-q" + (run ? " run" : "");
            const label = document.createElement("span");
            label.textContent = text;
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "ghost small";
            remove.textContent = button;
            remove.title = title;
            remove.onclick = action;
            entry.append(label, remove);
            list.append(entry);
        };
        const now = performance.now();
        for (const run of running) {
            row(`${run.label}: try ${run.try} of ${run.tries}, ${Math.floor((now - run.started) / 1000)} s`, "Stop", "Stop this run (it makes nothing)",
                () => this.queue.stop(run.id), true);
        }
        for (const queued of this.queue.queued) {
            const what = queued.tag !== null ? `${queued.label} (retry of run ${(<Result>queued.tag).number})` : queued.label;
            row(`${what}: ${queued.left} waiting` + (queued.tries > 1 ? `, up to ${queued.tries} tries each` : ""), "Remove",
                "Remove the runs of this row that haven't started", () => this.queue.remove(queued.id), false);
        }
        if (running.length === 0 && this.queue.queued.length === 0) {
            list.append(help("The queue is empty."));
        }
    }

    private async thumbnail(file: PuzzleFile): Promise<string | null> {
        try {
            const drawn = await this.engine.ask({type: "draw", file, state: "task", cellSize: THUMBNAIL_CELL});
            return Svg.toSvg(drawn.scene);
        } catch (error) {
            return null;
        }
    }

    // THE RESULTS

    private select(result: Result | null): void {
        this.selected = result;
        this.renderResults();
        this.host.redraw();
    }

    private drop(): void {
        if (this.selected === null) {
            return;
        }
        this.results = this.results.filter(result => result !== this.selected);
        this.select(this.results.find(result => result.file !== null) ?? null);
    }

    // a run that made no puzzle, once more with its recipe (and the form's tries): its card gets what it makes
    private retry(): void {
        const result = this.selected;
        if (result === null || result.file !== null) {
            return;
        }
        this.queue.add(result.label, result.recipe, 1, this.number("genTries", 100), result);
    }

    public renderResults(): void {
        const list = $("genResults");
        list.textContent = "";
        if (this.results.length === 0) {
            list.append(help("Nothing generated yet. Results are kept until the page is left."));
        }
        for (const result of this.results) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "gen-card" + (result === this.selected ? " on" : "") + (result.file === null ? " failed" : "");
            const picture = document.createElement("span");
            picture.className = "gen-thumb";
            if (result.thumbnail !== null) {
                picture.innerHTML = result.thumbnail;
            } else {
                picture.textContent = result.file === null ? "no puzzle" : "";
            }
            const caption = document.createElement("span");
            caption.className = "gen-caption";
            caption.textContent = `${result.number}. ${result.label}, ${result.seconds.toFixed(1)} s` + (result.tries > 1 ? `, ${result.tries} tries` : "");
            card.append(picture, caption);
            card.onclick = () => this.select(result === this.selected ? null : result);
            list.append(card);
        }
        // a result with a puzzle can be opened or saved; one without can be tried again. The section keeps its look
        // (what doesn't apply is off), so the list below doesn't move.
        const selected = this.selected;
        const failed = selected !== null && selected.file === null;
        $("genSelectedText").textContent = selected === null ? "None: click a result below."
            : failed ? `Run ${selected.number} made no puzzle` + (selected.tries > 1 ? ` in ${selected.tries} tries` : "")
                + (selected.error !== null ? ` (${selected.error})` : "") + ": retry or drop it."
            : `Run ${selected.number}: ${selected.label}, ${selected.seconds.toFixed(1)} s.`;
        for (const id of ["genOpen", "genSave", "genImage", "genToPages"]) {
            $<HTMLButtonElement>(id).disabled = selected === null || failed;
        }
        $<HTMLButtonElement>("genRetry").disabled = !failed;
        $<HTMLButtonElement>("genUseRecipe").disabled = selected === null;
        $<HTMLButtonElement>("genDrop").disabled = selected === null;
        const shown = $<HTMLSelectElement>("genShown");
        shown.value = this.shown;
        shown.disabled = selected?.file?.solution === undefined;
    }
}

// THE FIELDS OF THE FORM

type Field = {
    param: Param;
    element: HTMLElement;
    get(): unknown; // undefined: left out (the default); {error}: what is wrong
    set(value: unknown): void; // undefined: the default
};

// a field for a parameter; top: an argument of the generator (otherwise a field of an object)
function makeField(param: Param, catalog: Catalog, top: boolean): Field {
    const wrap = document.createElement(param.type === "object" ? "fieldset" : "div");
    wrap.className = "gen-field";
    const head = document.createElement(param.type === "object" ? "legend" : "div");
    head.className = "gen-head";
    const name = document.createElement("span");
    name.textContent = param.name;
    head.append(name);
    wrap.append(head);

    const inner = makeInput(param, catalog);
    const defaultBox = param.optional ? box("default") : null;
    const chooseBox = param.nullable ? box(top ? "the generator chooses" : "none") : null;
    for (const option of [defaultBox, chooseBox]) {
        if (option !== null) {
            head.append(option.label);
        }
    }
    wrap.append(inner.element);
    const update = () => {
        const off = (defaultBox?.input.checked ?? false) || (chooseBox?.input.checked ?? false);
        inner.element.classList.toggle("off", off);
        inner.element.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement>("input, select, textarea, button")
            .forEach(control => control.disabled = off);
    };
    defaultBox?.input.addEventListener("change", () => {
        if (defaultBox.input.checked && chooseBox) {
            chooseBox.input.checked = false;
        }
        update();
    });
    chooseBox?.input.addEventListener("change", () => {
        if (chooseBox.input.checked && defaultBox) {
            defaultBox.input.checked = false;
        }
        update();
    });
    const field: Field = {
        param,
        element: wrap,
        get() {
            if (defaultBox?.input.checked) {
                return undefined;
            }
            if (chooseBox?.input.checked) {
                return null;
            }
            return inner.get();
        },
        set(value) {
            if (defaultBox) {
                defaultBox.input.checked = value === undefined;
            }
            if (chooseBox) {
                chooseBox.input.checked = value === null;
            }
            if (value !== undefined && value !== null) {
                inner.set(value);
            }
            update();
        },
    };
    field.set(param.optional ? undefined : param.nullable ? null : undefined);
    return field;
}

type Input = {element: HTMLElement, get(): unknown, set(value: unknown): void};

function makeInput(param: Param, catalog: Catalog): Input {
    const error = (text: string) => ({error: `${param.name}: ${text}`});
    switch (param.type) {
        case "integer": {
            if (param.values !== undefined) {
                const select = selectOf(param.values.map(value => [String(value), String(value)]));
                return {element: select, get: () => Number(select.value), set: value => select.value = String(value)};
            }
            const input = document.createElement("input");
            input.type = "number";
            input.step = "1";
            if (param.min !== undefined) {
                input.min = String(param.min);
            }
            if (param.max !== undefined) {
                input.max = String(param.max);
            }
            input.value = String(param.min ?? 1);
            return {element: input, get: () => input.value.trim() === "" ? error("missing") : Number(input.value), set: value => input.value = String(value)};
        }
        case "boolean": {
            const {label, input} = box("yes");
            return {element: label, get: () => input.checked, set: value => input.checked = value === true};
        }
        case "text": {
            if (param.values !== undefined) {
                const select = selectOf(param.values.map(value => [value, value]));
                return {element: select, get: () => select.value, set: value => select.value = String(value)};
            }
            const input = document.createElement("input");
            input.type = "text";
            return {element: input, get: () => input.value, set: value => input.value = String(value)};
        }
        case "variant": {
            const variants = catalog.variants.filter(variant => param.placement === null || variant.placement === param.placement);
            const select = selectOf([...(param.allowNone ? [["none", "none"]] : []), ...variants.map(variant => [variant.name, `${variant.label} (${variant.name})`])]);
            return {element: select, get: () => select.value, set: value => select.value = String(value)};
        }
        case "variants":
            return variantList(catalog);
        case "solveName": {
            const select = selectOf(catalog.solves.map(solve => [solve, solve]));
            return {element: select, get: () => select.value, set: value => select.value = String(value)};
        }
        case "displayName": {
            const select = selectOf(catalog.displays.map(display => [display.name, display.name]));
            return {element: select, get: () => select.value, set: value => select.value = String(value)};
        }
        case "numbers":
        case "binary": {
            // "6" (the numbers 1 to 6) or "1 2 3 5"; a binary as its numbers
            const input = document.createElement("input");
            input.type = "text";
            input.placeholder = param.type === "numbers" ? "6, or 1 2 3 5" : "1 2 3 5";
            return {
                element: input,
                get: () => {
                    const numbers = input.value.trim().split(/[\s,]+/).filter(word => word !== "").map(Number);
                    if (numbers.length === 0 || numbers.some(number => !Number.isInteger(number) || number < 1 || number > 31)) {
                        return error("whole numbers from 1 to 31");
                    }
                    if (param.type === "binary") {
                        return numbers.reduce((bits, number) => bits | (1 << (number - 1)), 0) >>> 0;
                    }
                    return numbers.length === 1 ? numbers[0] : numbers;
                },
                set: value => {
                    if (param.type === "binary" && typeof value === "number") {
                        input.value = Array.from({length: 31}, (_, i) => i + 1).filter(number => (value >>> (number - 1)) & 1).join(" ");
                    } else {
                        input.value = Array.isArray(value) ? value.join(" ") : String(value);
                    }
                },
            };
        }
        case "levels": {
            const element = document.createElement("div");
            element.className = "g2";
            const selects = catalog.levels.map(axis => {
                const select = selectOf([["", `${axis.axis}: usual`], ...axis.order.map(level => [level, `${axis.axis}: ${level}`])]);
                element.append(select);
                return {axis: axis.axis, select};
            });
            return {
                element,
                get: () => {
                    const levels: Record<string, string> = {};
                    selects.forEach(({axis, select}) => select.value !== "" && (levels[axis] = select.value));
                    return levels;
                },
                set: value => selects.forEach(({axis, select}) => select.value = (<Record<string, string>>value)[axis] ?? ""),
            };
        }
        case "givens": {
            // a maximum, or {min, max}
            const element = document.createElement("div");
            element.className = "inl";
            const min = document.createElement("input");
            const max = document.createElement("input");
            [min, max].forEach((input, i) => {
                input.type = "number";
                input.min = "0";
                input.placeholder = i === 0 ? "at least" : "at most";
            });
            element.append(min, max);
            const read = (input: HTMLInputElement) => input.value.trim() === "" ? null : Number(input.value);
            return {
                element,
                get: () => ({min: read(min), max: read(max)}),
                set: value => {
                    const givens = typeof value === "number" ? {min: null, max: value} : <{min: number | null, max: number | null}>value;
                    min.value = givens.min === null || givens.min === undefined ? "" : String(givens.min);
                    max.value = givens.max === null || givens.max === undefined ? "" : String(givens.max);
                },
            };
        }
        case "object": {
            const element = document.createElement("div");
            const fields = param.fields.map(field => makeField(field, catalog, false));
            fields.forEach(field => element.append(field.element));
            return {
                element,
                get: () => {
                    const object: Record<string, unknown> = {};
                    for (const field of fields) {
                        const value = field.get();
                        if (typeof value === "object" && value !== null && "error" in value) {
                            return value;
                        }
                        if (value !== undefined) {
                            object[field.param.name] = value;
                        }
                    }
                    return object;
                },
                set: value => fields.forEach(field => field.set((<Record<string, unknown>>value)[field.param.name])),
            };
        }
        case "cellValues":
        case "cellLists":
        case "levelsList": {
            // rare and long: as JSON
            const input = document.createElement("textarea");
            input.rows = 3;
            input.placeholder = "JSON";
            return {
                element: input,
                get: () => {
                    try {
                        return JSON.parse(input.value);
                    } catch (thrown) {
                        return error("not JSON");
                    }
                },
                set: value => input.value = JSON.stringify(value),
            };
        }
    }
}

// a list of variants: one select per variant, with buttons to add and remove
function variantList(catalog: Catalog): Input {
    const element = document.createElement("div");
    const rows = document.createElement("div");
    const add = document.createElement("button");
    add.type = "button";
    add.className = "ghost small";
    add.textContent = "Add a variant";
    element.append(rows, add);
    const addRow = (value: string) => {
        const row = document.createElement("div");
        row.className = "inl gen-row";
        const select = selectOf(catalog.variants.map(variant => [variant.name, `${variant.label} (${variant.name})`]));
        select.value = value;
        const ask = document.createElement("button");
        ask.type = "button";
        ask.className = "ask";
        ask.textContent = "?";
        ask.title = "What this variant puts into the puzzle";
        const target = () => ask.dataset.help = variantTarget(select.value);
        select.addEventListener("change", target);
        target();
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "ghost small";
        remove.textContent = "×";
        remove.title = "Remove";
        remove.onclick = () => row.remove();
        row.append(select, ask, remove);
        rows.append(row);
    };
    add.onclick = () => addRow(catalog.variants[0].name);
    return {
        element,
        get: () => [...rows.querySelectorAll("select")].map(select => select.value),
        set: value => {
            rows.textContent = "";
            (Array.isArray(value) ? value : [value]).forEach(name => addRow(String(name)));
        },
    };
}

function knownNames(catalog: Catalog): KnownNames {
    return {variants: catalog.variants, solves: catalog.solves, displays: catalog.displays.map(display => display.name)};
}

function selectOf(options: string[][]): HTMLSelectElement {
    const select = document.createElement("select");
    options.forEach(([value, text]) => select.append(option(value, text)));
    return select;
}

function box(text: string): {label: HTMLLabelElement, input: HTMLInputElement} {
    const label = document.createElement("label");
    label.className = "chk";
    const input = document.createElement("input");
    input.type = "checkbox";
    label.append(input, text);
    return {label, input};
}
