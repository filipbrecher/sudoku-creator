import type { EngineAnswer, EngineRequest, EngineResult } from "../engine/engine.js";

// Distributes Omit over the request types, so each keeps its own fields.
type WithoutId<T> = T extends unknown ? Omit<T, "id"> : never;
export type Request = WithoutId<EngineRequest>;
type ResultOf<R extends Request> = Extract<EngineResult, {type: R["type"]}>;

export class EngineError extends Error {
    public readonly kind: string;

    constructor(kind: string, message: string) {
        super(message);
        this.kind = kind;
    }
}

// One engine worker (build/engine/engineWorker.js): sends requests and resolves each with its answer.
// cancel() stops whatever it is doing (the worker is replaced) and rejects the waiting requests.
export class EngineWorker {
    private worker: Worker;
    private nextId = 1;
    private waiting = new Map<number, {resolve: (answer: EngineAnswer) => void, reject: (error: Error) => void}>();

    constructor() {
        this.worker = this.start();
    }

    private start(): Worker {
        const worker = new Worker(new URL("../engine/engineWorker.js", import.meta.url), {type: "module"});
        worker.onmessage = (event: MessageEvent<EngineAnswer>) => {
            const waiting = this.waiting.get(event.data.id);
            if (waiting) {
                this.waiting.delete(event.data.id);
                waiting.resolve(event.data);
            }
        };
        worker.onerror = event => {
            const error = new EngineError("Internal", event.message || "The engine stopped.");
            this.rejectAll(error);
        };
        return worker;
    }

    public get busy(): boolean {
        return this.waiting.size > 0;
    }

    // the result of a request, or an EngineError (with the warnings the engine logged in its message)
    public async ask<R extends Request>(request: R): Promise<ResultOf<R>> {
        const answer = await this.send(request);
        if (answer.error) {
            throw new EngineError(answer.error.kind, answer.error.message);
        }
        return <ResultOf<R>>answer.result;
    }

    public send(request: Request): Promise<EngineAnswer> {
        const id = this.nextId++;
        return new Promise((resolve, reject) => {
            this.waiting.set(id, {resolve, reject});
            this.worker.postMessage({...request, id});
        });
    }

    public cancel(): void {
        this.worker.terminate();
        this.rejectAll(new EngineError("Cancelled", "Cancelled."));
        this.worker = this.start();
    }

    private rejectAll(error: Error): void {
        const waiting = [...this.waiting.values()];
        this.waiting.clear();
        for (const {reject} of waiting) {
            reject(error);
        }
    }
}

// The editor's engine: a quick worker for drawing, reading and writing files and the catalog, and a slow one for
// building and solving (so the board keeps redrawing while it works, and a long job can be cancelled). Generate mode
// runs its generators on workers of its own (GenerationQueue).
export class EngineClient {
    private readonly quick = new EngineWorker();
    private readonly slow = new EngineWorker();

    // the result of a request, or an EngineError (with the warnings the engine logged in its message)
    public async ask<R extends Request>(request: R): Promise<ResultOf<R>> {
        const worker = request.type === "build" || request.type === "validate" || request.type === "candidates" || request.type === "generate" || request.type === "main"
            || request.type === "addVariant" ? this.slow : this.quick;
        return worker.ask(request);
    }

    public get slowBusy(): boolean {
        return this.slow.busy;
    }

    public cancelSlow(): void {
        this.slow.cancel();
    }
}
