// Entry point of the page (index.html loads the compiled index.js as a module).
import { Log } from "./log.js";
import { Main } from "./main.js";

// so that a developer can read Log.entries or set Log.echo = "debug" in the browser console
(globalThis as {Log?: typeof Log}).Log = Log;

Main.main();
