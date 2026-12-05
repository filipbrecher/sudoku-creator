import { Engine, EngineRequest } from "./engine.js";

// The entry point of the engine as a Web Worker, so building and solving don't freeze the page:
//   const engine = new Worker("build/engine/engineWorker.js", {type: "module"});
//   engine.postMessage({id: 1, type: "build", file});
//   engine.onmessage = event => ... event.data is the EngineAnswer with the same id
// Requests are answered one at a time, in order; worker.terminate() stops a long one.
const scope = globalThis as unknown as {
    onmessage: ((event: {data: EngineRequest}) => void) | null,
    postMessage(message: unknown): void,
};

scope.onmessage = event => {
    scope.postMessage(Engine.handle(event.data));
};
