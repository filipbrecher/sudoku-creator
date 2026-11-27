import { SudokuError } from "./errors.js";

// debug: progress of the creation (builder tries, steps of a puzzle), for developers
// info: something worth knowing that went as expected
// warning: a step that was skipped or failed without stopping the puzzle (an unsuccessful variant, an unsupported variant)
export type LogLevel = "debug" | "info" | "warning";

export type LogEntry = {
    level: LogLevel,
    where: string,
    message: string,
    data: unknown[], // extra values printed after the message (boards, regions, ...)
    error: SudokuError | null,
};

const LEVELS: LogLevel[] = ["debug", "info", "warning"];

// Keeps what happened while creating puzzles. Entries at the echo level or above are also printed to the console
// (only warnings by default). In the browser console the log is window.Log, so a developer can read Log.entries later,
// or set Log.echo = "debug" to see everything as it happens.
export class Log {
    public static echo: LogLevel | null = "warning";
    // about the most entries kept; when there are more, the oldest debug entries are dropped first
    public static limit = 10000;
    public static entries: LogEntry[] = [];
    private static collectors: LogEntry[][] = [];

    public static debug(where: string, message: string, ...data: unknown[]): void {
        Log.add({level: "debug", where, message, data, error: null});
    }

    public static info(where: string, message: string, ...data: unknown[]): void {
        Log.add({level: "info", where, message, data, error: null});
    }

    public static warning(where: string, message: string, error: SudokuError | null = null): void {
        Log.add({level: "warning", where, message, data: [], error});
    }

    // runs the creation and returns its result together with the entries logged during it
    public static collect<T>(create: () => T): [T, LogEntry[]] {
        let collected: LogEntry[] = [];
        Log.collectors.push(collected);
        try {
            return [create(), collected];
        } finally {
            Log.collectors.splice(Log.collectors.indexOf(collected), 1);
        }
    }

    public static clear(): void {
        Log.entries = [];
    }

    private static add(entry: LogEntry): void {
        Log.keep(Log.entries, entry);
        for (let i = 0; i < Log.collectors.length; i++) {
            Log.keep(Log.collectors[i], entry);
        }
        if (Log.echo !== null && LEVELS.indexOf(entry.level) >= LEVELS.indexOf(Log.echo)) {
            let text = `[${entry.where}] ${entry.message}`;
            if (entry.level === "warning") {
                console.warn(text, ...entry.data); // the error itself (with its stack) is in the entry
            } else {
                console.log(text, ...entry.data);
            }
        }
    }

    private static keep(list: LogEntry[], entry: LogEntry): void {
        list.push(entry);
        // trimmed in batches, so that logging stays cheap when the builder logs every try
        if (list.length > Log.limit * 1.1) {
            let drop = list.length - Log.limit;
            let kept: LogEntry[] = [];
            for (let i = 0; i < list.length; i++) {
                if (drop > 0 && list[i].level === "debug") {
                    drop--;
                } else {
                    kept.push(list[i]);
                }
            }
            kept = kept.slice(Math.max(0, kept.length - Log.limit));
            list.length = 0;
            for (let i = 0; i < kept.length; i++) {
                list.push(kept[i]);
            }
        }
    }
}
