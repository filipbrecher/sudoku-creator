import type { PuzzleFile } from "../storage/puzzleFile.js";
import type { Recipe } from "../storage/recipe.js";
import { EngineWorker } from "./engineClient.js";

// The queue of Generate mode: what is still to be generated, and the runs that are going on. A row of the queue is a
// recipe to run some more times; the rows are worked off in order, on up to `threads` workers of their own (apart from
// the editor's, so the open puzzle keeps being drawn and checked). A run tries its recipe up to `tries` times, on the
// same worker, until it makes a puzzle. Rows can be removed and runs stopped (a stopped run makes nothing).

// a row of the queue: its recipe, to run `left` more times (tag: passed on with what it makes, e.g. the result a retry
// replaces)
export type QueueRow = {id: number, label: string, recipe: Recipe, left: number, tries: number, tag: unknown};

// a run going on: which try of how many, since when (performance.now())
export type Run = {id: number, label: string, try: number, tries: number, started: number};

// what a run made: a puzzle, or none after all its tries (error: why the last try failed, if it threw)
export type Made = {label: string, recipe: Recipe, file: PuzzleFile | null, seconds: number, tries: number, error: string | null, tag: unknown};

type Job = Run & {worker: EngineWorker, stopped: boolean};

export class GenerationQueue {
    private rows: QueueRow[] = [];
    private jobs: Job[] = [];
    private idle: EngineWorker[] = [];
    private nextId = 1;
    private threadCount = 1;

    // made: a run finished (not one that was stopped); changed: the queue or a run changed
    constructor(private readonly made: (made: Made) => void, private readonly changed: () => void) {}

    // how many runs at most at once
    public get threads(): number {
        return this.threadCount;
    }

    public set threads(count: number) {
        this.threadCount = Math.max(1, Math.floor(count));
        this.pump();
    }

    public get queued(): readonly QueueRow[] {
        return this.rows;
    }

    public get running(): readonly Run[] {
        return this.jobs;
    }

    // how many runs are still waiting
    public get waiting(): number {
        return this.rows.reduce((sum, row) => sum + row.left, 0);
    }

    // queues a recipe to run `count` times, each run trying up to `tries` times
    public add(label: string, recipe: Recipe, count: number, tries: number, tag: unknown = null): void {
        this.rows.push({id: this.nextId++, label, recipe, left: Math.max(1, count), tries: Math.max(1, tries), tag});
        this.pump();
        this.changed();
    }

    // removes a row (the runs it has not started yet)
    public remove(row: number): void {
        this.rows = this.rows.filter(entry => entry.id !== row);
        this.changed();
    }

    public clearQueue(): void {
        this.rows = [];
        this.changed();
    }

    // stops a run: its worker is stopped (and started again), and the run makes nothing
    public stop(run: number): void {
        const job = this.jobs.find(job => job.id === run);
        if (job !== undefined) {
            job.stopped = true;
            job.worker.cancel();
        }
    }

    public stopAll(): void {
        this.rows = [];
        [...this.jobs].forEach(job => this.stop(job.id));
        this.changed();
    }

    // starts runs while there are threads free and rows waiting
    private pump(): void {
        while (this.jobs.length < this.threadCount && this.rows.length > 0) {
            const row = this.rows[0];
            row.left--;
            if (row.left === 0) {
                this.rows.shift();
            }
            const job: Job = {id: this.nextId++, label: row.label, try: 0, tries: row.tries, started: performance.now(),
                worker: this.idle.pop() ?? new EngineWorker(), stopped: false};
            this.jobs.push(job);
            void this.work(job, row);
        }
    }

    private async work(job: Job, row: QueueRow): Promise<void> {
        let file: PuzzleFile | null = null;
        let error: string | null = null;
        try {
            for (job.try = 1; job.try <= job.tries && !job.stopped; job.try++) {
                this.changed();
                try {
                    file = (await job.worker.ask({type: "generate", recipe: JSON.parse(JSON.stringify(row.recipe))})).file;
                    error = null;
                } catch (thrown) {
                    error = thrown instanceof Error ? thrown.message : String(thrown);
                }
                if (file !== null) {
                    break;
                }
            }
            if ( !job.stopped) {
                this.made({label: row.label, recipe: row.recipe, file, seconds: (performance.now() - job.started) / 1000,
                    tries: Math.min(job.try, job.tries), error, tag: row.tag});
            }
        } finally {
            this.jobs = this.jobs.filter(other => other !== job);
            this.idle.push(job.worker);
            this.pump();
            this.changed();
        }
    }
}
