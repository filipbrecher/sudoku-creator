import type { Catalog } from "../catalog/catalog.js";
import type { Levels } from "../engine/levels.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import type { OverlayMark } from "./board.js";
import { EngineClient, EngineError } from "./engineClient.js";
import { Editing, copyFile, emptyTask, maxNumber, taskIsEmpty } from "./puzzle.js";
import { option } from "./panelParts.js";

// The solve bar of the editor: editing the task, checking it, its candidates, a new task, solving and removing;
// editing what guides the builder, building; editing the rules, nothing.
//
// Every job runs in the engine's slow worker, one at a time, and can be cancelled. A result belongs to the version of
// the puzzle it was made for: after a change it's gone (Auto runs it again). Clues whose hint isn't known yet are left
// out of checking and of the candidates.
//
// Building uses the definition only (and the solution for a new task); the built puzzle is a preview until it's kept
// (its solution and task go into the file, the clues stay as they are; a task it replaces is asked about first) or
// discarded.

export interface SolveHost {
    readonly file: PuzzleFile;
    readonly version: number; // goes up with every change of the file
    edit(apply: (file: PuzzleFile) => void, scope: null): boolean;
    setStatus(text: string, error?: boolean): void;
    redraw(): void; // the board, after the file or the state to show changed
    refresh(): void; // the overlay
    kept(): void; // a built task was kept (the editor goes on with the task)
}

export type ShownState = "task" | "solution" | "solutionWithTaskClues";

type CheckResult = {version: number, count: number, atLeast: boolean, solution: (number | null)[] | null, solutions: (number | null)[][], leftOut: number};
type CandidatesResult = {version: number, numbers: (number[] | null)[], leftOut: number};
// a job: run gets a function to change the label the job shows while it runs
type Job = {kind: "check" | "candidates" | "build" | "generate", label: string, auto: boolean, version: number, run: (progress: (label: string) => void) => Promise<void>};

const OPTIONS_KEY = "sudokuEditorSolve";
// what can't be used while a build's preview is shown (only keeping, discarding, building again and what the board
// shows can, and panning and zooming the board)
const LOCKED = ["name", "new", "open", "save", "undo", "redo", "modes", "left", "right", "resizeLeft", "resizeRight", "checkGroup", "candidatesGroup"];
const AUTO_DELAY = 400;

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

export class SolveBar {
    private catalog: Catalog | null = null;
    // checkView: the last way of showing a check's solutions picked (null: none yet), used again when it fits
    private options = {autoCheck: false, autoCandidates: false, solutions: 2, candidateLevels: "", checkView: <string | null>null};
    private check: CheckResult | null = null;
    private checkView = ""; // "solution": the unique solution, "differences", or a solution's index
    private candidates: CandidatesResult | null = null;
    // what a build makes: a solution and a task, a new task for the solution, or a new solution alone
    private editing: Editing = "rules";
    private preview: {file: PuzzleFile, version: number, seconds: number, kind: BuildKind} | null = null;
    private shown: ShownState = "task";
    private queue: Job[] = [];
    private running: (Job & {start: number}) | null = null;
    private timer = 0;
    private autoTimer = 0;
    private lastVersion = -1;

    constructor(private readonly host: SolveHost, private readonly engine: EngineClient) {
        try {
            Object.assign(this.options, JSON.parse(localStorage.getItem(OPTIONS_KEY) ?? "{}") ?? {});
        } catch (error) {
            // the usual options
        }
        $<HTMLInputElement>("autoCheck").checked = this.options.autoCheck;
        $<HTMLInputElement>("autoCandidates").checked = this.options.autoCandidates;
        $<HTMLInputElement>("solutionCount").value = String(this.options.solutions);
        $("runCheck").onclick = () => this.queueCheck(false);
        $("runCandidates").onclick = () => {
            if (this.candidates !== null && !this.options.autoCandidates) {
                this.candidates = null; // shown: the button hides them
                this.render();
                return;
            }
            this.queueCandidates(false);
        };
        $<HTMLInputElement>("autoCheck").onchange = event => {
            this.setOption("autoCheck", (<HTMLInputElement>event.target).checked);
            if (this.options.autoCheck) {
                this.queueCheck(true);
            }
        };
        $<HTMLInputElement>("autoCandidates").onchange = event => {
            this.setOption("autoCandidates", (<HTMLInputElement>event.target).checked);
            if (this.options.autoCandidates) {
                this.queueCandidates(true);
            }
        };
        $<HTMLInputElement>("solutionCount").onchange = event => {
            const value = Math.max(0, Math.min(50, Math.round(Number((<HTMLInputElement>event.target).value)) || 0));
            (<HTMLInputElement>event.target).value = String(value);
            this.setOption("solutions", value);
        };
        $<HTMLSelectElement>("candidateLevels").onchange = event => {
            this.setOption("candidateLevels", (<HTMLSelectElement>event.target).value);
            this.candidates = null;
            if (this.options.autoCandidates) {
                this.queueCandidates(true);
            }
            this.render();
        };
        $<HTMLSelectElement>("checkView").onchange = event => {
            this.checkView = (<HTMLSelectElement>event.target).value;
            this.setOption("checkView", this.checkView);
        };
        $("build").onclick = () => this.queueBuild("all");
        $("newSolution").onclick = () => this.queueBuild("solution");
        $("newTask").onclick = () => this.queueBuild("task");
        $("removeTask").onclick = () => this.remove(false);
        $("solveTask").onclick = () => this.solveTask();
        $("removeSolution").onclick = () => this.remove(true);
        $("cancelJob").onclick = () => this.cancel();
        $("keep").onclick = () => this.keep();
        $("buildAgain").onclick = () => this.queueBuild(this.preview?.kind ?? "all");
        $("discard").onclick = () => this.discard();
        $<HTMLSelectElement>("shown").onchange = event => {
            this.shown = <ShownState>(<HTMLSelectElement>event.target).value;
            this.host.redraw();
        };
        $("buildSettings").onclick = () => this.openSettings();
    }

    public get previewing(): boolean {
        return this.preview !== null;
    }

    // editing the task: Check and Candidates work on the task, and New task, Solve task and removing are offered;
    // editing what guides the builder: building; editing the rules: nothing
    public setEditing(editing: Editing): void {
        if (editing !== this.editing) {
            this.editing = editing;
            this.check = null;
            this.checkView = "";
            this.candidates = null;
            this.render();
        }
    }

    public setCatalog(catalog: Catalog): void {
        this.catalog = catalog;
        const select = $<HTMLSelectElement>("candidateLevels");
        select.textContent = "";
        select.append(option("", "the puzzle's levels"));
        select.append(option("bruteforce", "bruteforce (exact, can be slow)"));
        for (const axis of catalog.levels) {
            for (const level of axis.order.filter(level => !(axis.axis === "solver" && level === "bruteforce"))) {
                select.append(option(`${axis.axis}:${level}`, `${axis.axis}: ${level}`));
            }
        }
        select.value = this.options.candidateLevels;
        if (select.value !== this.options.candidateLevels) {
            this.options.candidateLevels = "";
            select.value = "";
        }
    }

    private setOption<K extends keyof SolveBar["options"]>(key: K, value: SolveBar["options"][K]): void {
        this.options[key] = value;
        try {
            localStorage.setItem(OPTIONS_KEY, JSON.stringify(this.options));
        } catch (error) {
            // not kept
        }
        this.render();
    }

    // WHAT THE BOARD SHOWS

    // the file the board draws: the preview of a build, or the file
    public shownFile(file: PuzzleFile): PuzzleFile {
        return this.preview?.file ?? file;
    }

    public shownState(file: PuzzleFile): ShownState {
        if (this.preview?.kind === "solution") {
            return "solution"; // (a new solution has no task yet)
        }
        return this.shownFile(file).solution === undefined ? "task" : this.shown;
    }

    // the results on the board: the solution(s) of the check and the candidates, in the cells without a given
    public marks(): OverlayMark[] {
        const file = this.host.file;
        const marks: OverlayMark[] = [];
        if (this.preview !== null || this.editing !== "task" || this.shownState(file) !== "task") {
            return marks; // (editing the rules or what guides the builder, the board shows the rules alone)
        }
        const numbers = file.task?.numbers ?? [];
        // (a cell without a given, or with several: its numbers are drawn over them)
        const empty = (cell: number) => file.definition.cells[cell] !== null && typeof (numbers[cell] ?? null) !== "number";
        const max = maxNumber(file);
        const check = this.check;
        if (check !== null) {
            const solutions = check.count === 1 ? (this.checkView === "solution" && check.solution ? [check.solution] : [])
                : this.checkView === "differences" ? check.solutions
                : this.checkView === "" ? [] : [check.solutions[Number(this.checkView)]].filter(solution => solution !== undefined);
            if (solutions.length === 1) {
                solutions[0].forEach((value, cell) => {
                    if (value !== null && empty(cell)) {
                        marks.push({kind: "value", cell, value});
                    }
                });
                return marks;
            }
            if (solutions.length > 1) {
                for (let cell = 0; cell < file.definition.cells.length; cell++) {
                    const values = [...new Set(solutions.map(solution => solution[cell]).filter((value): value is number => value !== null))].sort((a, b) => a - b);
                    if (values.length > 1) {
                        marks.push({kind: "tint", cell}, {kind: "candidates", cell, numbers: values, max});
                    } else if (values.length === 1 && empty(cell)) {
                        marks.push({kind: "value", cell, value: values[0]});
                    }
                }
                return marks;
            }
        }
        if (this.candidates !== null) {
            this.candidates.numbers.forEach((values, cell) => {
                if (values !== null && empty(cell)) {
                    marks.push(values.length === 1 ? {kind: "value", cell, value: values[0]} : {kind: "candidates", cell, numbers: values, max});
                }
            });
        }
        return marks;
    }

    // after every change of the file: the results are gone (Auto runs them again), and so is a preview
    public changed(): void {
        const version = this.host.version;
        if (version === this.lastVersion) {
            return;
        }
        this.lastVersion = version;
        const hadPreview = this.preview !== null;
        if (this.check !== null && this.check.version !== version) {
            this.check = null;
            this.checkView = "";
        }
        if (this.candidates !== null && this.candidates.version !== version) {
            this.candidates = null;
        }
        if (this.preview !== null && this.preview.version !== version) {
            this.preview = null;
            this.host.setStatus("The build's preview was dropped: the puzzle changed.");
        }
        // what waits for an older version is dropped; a check or candidates for one is stopped
        this.queue = this.queue.filter(job => !job.auto || job.version === version);
        if (this.running !== null && (this.running.kind === "check" || this.running.kind === "candidates") && this.running.version !== version) {
            this.engine.cancelSlow();
        }
        clearTimeout(this.autoTimer);
        if (this.options.autoCheck || this.options.autoCandidates) {
            this.autoTimer = window.setTimeout(() => {
                if (this.options.autoCheck) {
                    this.queueCheck(true);
                }
                if (this.options.autoCandidates) {
                    this.queueCandidates(true);
                }
            }, AUTO_DELAY);
        }
        this.render();
        if (hadPreview) {
            this.host.redraw();
        }
    }

    // JOBS

    private queueJob(job: Job): void {
        this.queue = this.queue.filter(other => other.kind !== job.kind);
        this.queue.push(job);
        this.pump();
        this.render();
    }

    private async pump(): Promise<void> {
        if (this.running !== null || this.queue.length === 0) {
            return;
        }
        const job = this.queue.shift()!;
        this.running = {...job, start: performance.now()};
        this.timer = window.setInterval(() => this.renderRunning(), 100);
        this.render();
        try {
            await job.run(label => {
                if (this.running !== null) {
                    this.running.label = label;
                    this.renderRunning();
                }
            });
        } catch (error) {
            if ( !(error instanceof EngineError && error.kind === "Cancelled")) {
                this.host.setStatus(`${job.label} failed: ${error instanceof Error ? error.message : error}`, true);
            }
        }
        clearInterval(this.timer);
        this.running = null;
        this.render();
        this.host.refresh();
        this.pump();
    }

    // another part of the editor's job (generating): one at a time with the others, shown and cancelled the same way
    public queueTask(label: string, run: (progress: (label: string) => void) => Promise<void>): void {
        this.queueJob({kind: "generate", label, auto: false, version: this.host.version, run});
    }

    public get busy(): boolean {
        return this.running !== null || this.queue.length > 0;
    }

    private cancel(): void {
        if (this.running === null) {
            return;
        }
        const label = this.running.label;
        this.queue = [];
        this.engine.cancelSlow();
        this.host.setStatus(`${label} cancelled.`);
    }

    private queueCheck(auto: boolean): void {
        const version = this.host.version;
        if ( !hasTask(this.host.file)) {
            this.check = null;
            this.render();
            return; // (nothing to check)
        }
        const {file, leftOut} = solvable(this.host.file);
        const solutions = this.options.solutions;
        this.queueJob({kind: "check", label: "Checking", auto, version, run: async () => {
            const result = await this.engine.ask({type: "validate", file, solutions});
            if (this.host.version !== version) {
                return;
            }
            this.check = {version, count: result.solutionCount, atLeast: result.atLeast, solution: result.solution, solutions: result.solutions, leftOut};
            this.checkView = this.chooseCheckView(this.check);
        }});
    }

    // the way of showing the solutions of a check: the one picked last if it can, otherwise where they differ
    private chooseCheckView(check: CheckResult): string {
        const possible = check.count === 1 ? ["", "solution"]
            : ["", ...(check.solutions.length > 1 ? ["differences"] : []), ...check.solutions.map((_, i) => String(i))];
        const picked = this.options.checkView;
        if (picked !== null && possible.indexOf(picked) !== -1) {
            return picked;
        }
        return check.solutions.length > 1 ? "differences" : "";
    }

    private queueCandidates(auto: boolean): void {
        const version = this.host.version;
        const {file, leftOut} = solvable(this.host.file);
        const exact = this.options.candidateLevels === "bruteforce";
        const levels = exact ? null : this.candidateLevels(file);
        this.queueJob({kind: "candidates", label: "Finding the candidates", auto, version, run: async () => {
            const result = await this.engine.ask({type: "candidates", file, levels, exact});
            if (this.host.version === version) {
                this.candidates = {version, numbers: result.numbers, leftOut};
            }
        }});
    }

    // the puzzle's levels, with one axis set to the chosen level
    private candidateLevels(file: PuzzleFile): Levels | null {
        if (this.options.candidateLevels === "") {
            return null;
        }
        const [axis, level] = this.options.candidateLevels.split(":");
        return <Levels>{...file.definition.build.levels, [axis]: level};
    }

    private queueBuild(kind: BuildKind): void {
        const newTask = kind === "task";
        const current = this.host.file;
        if (newTask && current.solution === undefined) {
            this.host.setStatus("A new task needs a solution: build first.", true);
            return;
        }
        const version = this.host.version;
        // the definition only (and the solution for a new task): the task's givens and hints aren't used
        const file: PuzzleFile = {format: current.format, version: current.version, name: current.name, definition: current.definition};
        if (current.recipe) {
            file.recipe = current.recipe;
        }
        if (newTask) {
            file.solution = current.solution;
        }
        const label = kind === "task" ? "Building a new task" : kind === "solution" ? "Building a new solution" : "Building";
        this.queueJob({kind: "build", label, auto: false, version, run: async () => {
            const start = performance.now();
            const result = await this.engine.ask({type: "build", file: copyFile(file), newTask, solutionOnly: kind === "solution"});
            const seconds = (performance.now() - start) / 1000;
            if (this.host.version !== version) {
                this.host.setStatus("The build was dropped: the puzzle changed while building.", true);
                return;
            }
            if ( !result.built) {
                this.host.setStatus(`No ${kind === "solution" ? "solution" : "task"} was found within the tries (${seconds.toFixed(1)} s). Build again, or change the build settings.`, true);
                return;
            }
            this.preview = {file: result.file, version, seconds, kind};
            this.host.setStatus(`Built in ${seconds.toFixed(1)} s. Keep it, build again, or discard it.`);
            this.host.redraw();
        }});
    }

    private keep(): void {
        const preview = this.preview;
        if (preview === null) {
            return;
        }
        const file = this.host.file;
        const built = preview.file;
        const solutionOnly = preview.kind === "solution";
        if (built.solution === undefined || (built.task === undefined && !solutionOnly) || built.solution.clues.length !== file.definition.clues.length) {
            this.host.setStatus("The built puzzle doesn't fit the clues any more.", true);
            return;
        }
        // a built solution or task takes the place of the puzzle's task (a task fits only its own solution)
        if (file.task !== undefined && !taskIsEmpty(file.task)
            && !confirm(`Keeping the ${solutionOnly ? "solution removes" : "build replaces"} the puzzle's task (its givens and hints). Go on?`)) {
            return;
        }
        this.preview = null;
        // the clues stay as they are (with their general solves); the solution and the task come from the build (a new
        // solution alone has no task: the old one was another solution's)
        this.host.edit(file => {
            file.solution = built.solution;
            file.task = built.task;
        }, null);
        this.host.setStatus(solutionOnly ? "Kept the new solution: New task (Editing: Task) builds a task for it." : "Kept the built solution and task.");
        if ( !solutionOnly) {
            this.host.kept(); // (the editor goes on with the task)
        }
        // (a kept build that is the same as the puzzle doesn't change it, so nothing else redraws the bar)
        this.render();
        this.host.redraw();
    }

    // the task's solution (it must have exactly one), kept with the task: the task's unknown hints come from it (a clue
    // with no hint for it leaves the task)
    private solveTask(): void {
        const version = this.host.version;
        const current = this.host.file;
        const {file} = solvable(current);
        this.queueJob({kind: "build", label: "Solving the task", auto: false, version, run: async () => {
            const solved = await this.engine.ask({type: "build", file: copyFile({format: file.format, version: file.version, name: file.name, definition: file.definition, task: file.task})});
            const solution = solved.file.solution;
            if (solution === undefined) {
                this.host.setStatus("The task has no solution.", true);
                return;
            }
            const hints = (await this.engine.ask({type: "solutionHints", file: {...file, solution}})).hints;
            if (this.host.version !== version) {
                this.host.setStatus("Solving was dropped: the puzzle changed meanwhile.", true);
                return;
            }
            let filled = 0;
            let left = 0;
            this.host.edit(file => {
                file.solution = solution;
                const task = file.task!;
                file.definition.clues.forEach((clue, i) => {
                    if (task.clues[i] && clue.hasHint && clue.hintPos === null && task.hints[i] === null) {
                        const hint = hints[i];
                        if (hint !== null && hint.length === 0) {
                            task.clues[i] = false;
                            left++;
                        } else {
                            task.hints[i] = hint;
                            filled++;
                        }
                    }
                });
            }, null);
            this.host.setStatus("Solved: the task has one solution, kept with it."
                + (filled > 0 ? ` ${filled} unknown ${filled === 1 ? "hint was" : "hints were"} filled in from it.` : "")
                + (left > 0 ? ` ${left} ${left === 1 ? "clue has" : "clues have"} no hint for it and left the task.` : ""));
        }});
    }

    // removes the task (the solution stays; asked first: its givens and hints go), or the solution (the task stays)
    private remove(solution: boolean): void {
        const file = this.host.file;
        if ( !solution && file.task !== undefined && !taskIsEmpty(file.task)
            && !confirm("This removes the task: its givens and hints. Go on?")) {
            return;
        }
        const hadTask = file.task !== undefined;
        this.host.edit(file => {
            if (solution) {
                file.solution = undefined;
            } else {
                file.task = undefined;
            }
        }, null);
        this.host.setStatus(solution ? (hadTask ? "Removed the solution: the task stays (Solve task finds it again)." : "Removed the solution.")
            : file.solution !== undefined ? "Removed the task: New task builds another for the solution." : "Removed the task.");
        this.render();
        this.host.redraw();
    }

    private discard(): void {
        this.preview = null;
        this.host.setStatus("");
        this.render();
        this.host.redraw();
    }

    // THE BAR

    private renderRunning(): void {
        if (this.running !== null) {
            const seconds = (performance.now() - this.running.start) / 1000;
            $("jobText").textContent = `${this.running.label}… ${seconds.toFixed(1)} s` + (this.queue.length > 0 ? ` (then ${this.queue.map(job => job.label.toLowerCase()).join(", ")})` : "");
        }
    }

    public render(): void {
        const file = this.host.file;
        // check
        const check = this.check;
        let text = "";
        if (this.running?.kind === "check" || this.queue.some(job => job.kind === "check")) {
            text = "checking…";
        } else if ( !hasTask(file)) {
            text = "no task to check yet";
        } else if (check === null) {
            text = "not checked since the last change";
        } else {
            text = check.count === 0 ? "no solution" : check.count === 1 ? "unique solution" : `${check.count}${check.atLeast ? " or more" : ""} solutions`;
            if (check.leftOut > 0) {
                text += ` (${check.leftOut} ${check.leftOut === 1 ? "clue" : "clues"} without a hint left out)`;
            }
        }
        $("checkText").textContent = text;
        $("checkText").className = "result" + (check === null ? " mute" : check.count === 1 ? " good" : " bad");
        const view = $<HTMLSelectElement>("checkView");
        view.textContent = "";
        if (check !== null && check.count === 1 && check.solution !== null) {
            view.append(option("", "hide the solution"), option("solution", "show the solution"));
        } else if (check !== null && check.solutions.length > 0) {
            view.append(option("", "hide the solutions"));
            if (check.solutions.length > 1) {
                view.append(option("differences", `where the ${check.solutions.length} solutions differ`));
            }
            check.solutions.forEach((_, i) => view.append(option(String(i), `solution ${i + 1}`)));
        }
        view.value = this.checkView;
        view.hidden = view.childElementCount === 0;

        // candidates
        $("runCandidates").textContent = this.candidates !== null && !this.options.autoCandidates ? "Hide candidates" : "Candidates";
        $("candidatesText").textContent = this.candidates !== null && this.candidates.leftOut > 0 ? `(${this.candidates.leftOut} without a hint left out)` : "";

        // build; while a preview is shown, nothing else can be done
        const previewing = this.preview !== null;
        document.body.classList.toggle("previewing", previewing);
        for (const id of LOCKED) {
            $(id).inert = previewing;
        }
        $("buildIdle").hidden = previewing;
        $("buildPreview").hidden = !previewing;
        const builder = this.editing === "builder";
        const task = this.editing === "task";
        $("build").hidden = !builder;
        $("newSolution").hidden = !builder;
        $("buildSettings").hidden = !builder;
        $("checkGroup").hidden = !task;
        $("candidatesGroup").hidden = !task;
        $("buildGroup").hidden = !builder && !task && !previewing;
        $<HTMLButtonElement>("runCheck").disabled = !hasTask(file);
        $("newTask").hidden = !task || file.solution === undefined && file.task !== undefined && !taskIsEmpty(file.task);
        $("solveTask").hidden = !task || file.solution !== undefined || file.task === undefined || taskIsEmpty(file.task);
        $<HTMLButtonElement>("newTask").disabled = file.solution === undefined;
        $("removeTask").hidden = !task || file.task === undefined || taskIsEmpty(file.task) && file.solution === undefined;
        $("removeSolution").hidden = !task || file.solution === undefined;
        const shown = $<HTMLSelectElement>("shown");
        shown.hidden = ( !task && !previewing) || this.shownFile(file).solution === undefined || this.preview?.kind === "solution";
        shown.value = this.shownState(file);

        // the job
        $("job").hidden = this.running === null;
        this.renderRunning();
        this.host.refresh();
    }

    // BUILD SETTINGS

    private openSettings(): void {
        const catalog = this.catalog;
        if (catalog === null) {
            return;
        }
        const build = this.host.file.definition.build;
        const dialog = <HTMLDialogElement>$("buildDialog");
        const body = $("buildBody");
        body.textContent = "";

        const heading = (text: string, help: string) => {
            const h = document.createElement("h3");
            h.textContent = text;
            const p = document.createElement("p");
            p.className = "help";
            p.textContent = help;
            body.append(h, p);
        };
        const levelSelect = (axis: {axis: string, order: string[], default: string}, value: string | undefined, withDefault: boolean) => {
            const select = document.createElement("select");
            if (withDefault) {
                select.append(option("", `usual (${axis.default})`));
            }
            axis.order.forEach(level => select.append(option(level, level)));
            select.value = value ?? (withDefault ? "" : axis.order[0]);
            return select;
        };

        heading("Levels", "How hard the solver may go: the task must be solvable with these. Usual: the level a clue sets, or the axis's default.");
        const levelInputs = new Map<string, HTMLSelectElement>();
        const levelGrid = document.createElement("div");
        levelGrid.className = "g2";
        for (const axis of catalog.levels) {
            const select = levelSelect(axis, (<Record<string, string | undefined>>build.levels)[axis.axis], true);
            levelInputs.set(axis.axis, select);
            levelGrid.append(field(axis.axis, select));
        }
        body.append(levelGrid);

        heading("Required levels", "The task must need each of these: it can't be solved with the level before it.");
        const requireList = document.createElement("div");
        const requireRow = (requirement: Levels) => {
            const row = document.createElement("div");
            row.className = "inl req";
            const entries = Object.keys(requirement);
            if (entries.length !== 1) {
                // several axes in one requirement (from a file): kept as it is
                row.dataset.levels = JSON.stringify(requirement);
                row.append(entries.map(axis => `${axis}: ${(<Record<string, string>>requirement)[axis]}`).join(", "));
            } else {
                const axisSelect = document.createElement("select");
                catalog.levels.forEach(axis => axisSelect.append(option(axis.axis, axis.axis)));
                axisSelect.value = entries[0];
                const level = document.createElement("span");
                const fill = () => {
                    const axis = catalog.levels.find(axis => axis.axis === axisSelect.value)!;
                    level.textContent = "";
                    level.append(levelSelect(axis, (<Record<string, string>>requirement)[axis.axis], false));
                };
                axisSelect.onchange = fill;
                fill();
                row.append(axisSelect, level);
            }
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "ghost";
            remove.textContent = "Remove";
            remove.onclick = () => row.remove();
            row.append(remove);
            requireList.append(row);
        };
        build.require.forEach(requireRow);
        const add = document.createElement("button");
        add.type = "button";
        add.className = "ghost";
        add.textContent = "Add a required level";
        add.onclick = () => requireRow({[catalog.levels[0].axis]: catalog.levels[0].order[catalog.levels[0].order.length - 1]});
        body.append(requireList, add);

        heading("Givens", "How many numbers and clues the task may give (empty: any).");
        const count = (value: number | null) => {
            const input = document.createElement("input");
            input.type = "number";
            input.min = "0";
            input.step = "1";
            input.value = value === null ? "" : String(value);
            return input;
        };
        const givens = {
            numbersMin: count(build.givens.numbers.min), numbersMax: count(build.givens.numbers.max),
            cluesMin: count(build.givens.clues.min), cluesMax: count(build.givens.clues.max),
        };
        const givensGrid = document.createElement("div");
        givensGrid.className = "g2";
        givensGrid.append(field("Numbers, at least", givens.numbersMin), field("Numbers, at most", givens.numbersMax),
            field("Clues, at least", givens.cluesMin), field("Clues, at most", givens.cluesMax));
        body.append(givensGrid);

        heading("Tries", "How often the builder tries before it gives up.");
        const tries = {solution: count(build.tries.solution), taskPerSolution: count(build.tries.taskPerSolution), task: count(build.tries.task)};
        const triesGrid = document.createElement("div");
        triesGrid.className = "g3";
        triesGrid.append(field("Solutions", tries.solution), field("Tasks per solution", tries.taskPerSolution), field("Tasks", tries.task));
        body.append(triesGrid);

        $("buildSave").onclick = event => {
            event.preventDefault();
            const number = (input: HTMLInputElement, fallback: number | null) => {
                const value = Math.round(Number(input.value));
                return input.value.trim() === "" || !Number.isFinite(value) || value < 0 ? fallback : value;
            };
            const levels: Record<string, string> = {};
            levelInputs.forEach((select, axis) => {
                if (select.value !== "") {
                    levels[axis] = select.value;
                }
            });
            const require: Levels[] = [];
            for (const row of requireList.children) {
                const element = <HTMLElement>row;
                if (element.dataset.levels) {
                    require.push(JSON.parse(element.dataset.levels));
                    continue;
                }
                const [axisSelect, levelSpan] = [element.querySelector("select")!, element.querySelector("span select")!];
                require.push(<Levels>{[axisSelect.value]: (<HTMLSelectElement>levelSpan).value});
            }
            this.host.edit(file => {
                file.definition.build = {
                    levels: <Levels>levels,
                    require,
                    givens: {
                        numbers: {min: number(givens.numbersMin, null), max: number(givens.numbersMax, null)},
                        clues: {min: number(givens.cluesMin, null), max: number(givens.cluesMax, null)},
                    },
                    tries: {
                        solution: number(tries.solution, build.tries.solution)!,
                        taskPerSolution: number(tries.taskPerSolution, build.tries.taskPerSolution)!,
                        task: number(tries.task, build.tries.task)!,
                    },
                };
            }, null);
            dialog.close();
        };
        dialog.showModal();
    }
}

// the file to check or solve: with a task (an empty one if there is none), and the clues whose hint isn't known left
// out of it (they can't be solved with)
// whether the puzzle has a task to check: one with a solution, or with givens or hints
function hasTask(file: PuzzleFile): boolean {
    return file.task !== undefined && (file.solution !== undefined || !taskIsEmpty(file.task));
}

export function solvable(source: PuzzleFile): {file: PuzzleFile, leftOut: number} {
    const file = copyFile(source);
    file.task ??= emptyTask(file);
    const task = file.task;
    let leftOut = 0;
    file.definition.clues.forEach((clue, i) => {
        if ( !clue.hasHint || !task.clues[i]) {
            return;
        }
        // (a hint in a hint cell is that cell's number, solved like the others: known or not, the clue counts)
        if (clue.hintPos === null && task.hints[i] === null) {
            task.clues[i] = false;
            leftOut++;
        }
    });
    return {file, leftOut};
}

type BuildKind = "all" | "task" | "solution";

function field(text: string, input: HTMLElement): HTMLElement {
    const label = document.createElement("label");
    label.className = "f";
    label.append(text, input);
    return label;
}
