import type { PuzzleFile } from "../storage/puzzleFile.js";
import { copyFile, fitClueFlags } from "./puzzle.js";

// The puzzle being edited and its history. Every change makes a new version of the file (files are small, so a copy
// per step is cheap); undo and redo move between versions. A change with the same key as the one before it replaces
// that step instead of adding one (e.g. the second digit of a two-digit number). A file that comes in is fitted to
// what the editor expects of its clues (see fitClueFlags).
export class History {
    private versions: string[];
    private position = 0;
    private lastKey: string | null = null;
    private listeners: (() => void)[] = [];
    private savedVersion: string;

    constructor(file: PuzzleFile) {
        this.versions = [JSON.stringify(fitted(file))];
        this.savedVersion = this.versions[0];
    }

    public get file(): PuzzleFile {
        return JSON.parse(this.versions[this.position]);
    }

    public get canUndo(): boolean {
        return this.position > 0;
    }

    public get canRedo(): boolean {
        return this.position < this.versions.length - 1;
    }

    public get isSaved(): boolean {
        return this.versions[this.position] === this.savedVersion;
    }

    public onChange(listener: () => void): void {
        this.listeners.push(listener);
    }

    // applies a change to a copy of the file; returns false if nothing changed
    public change(apply: (file: PuzzleFile) => void, key: string | null = null): boolean {
        const replace = key !== null && key === this.lastKey && this.position > 0;
        const base = replace ? this.versions[this.position - 1] : this.versions[this.position];
        const file: PuzzleFile = JSON.parse(base);
        apply(file);
        const text = JSON.stringify(file);
        if ( !replace && text === base) {
            return false;
        }
        if (replace) {
            this.versions.splice(this.position, this.versions.length - this.position, text);
        } else {
            this.versions.splice(this.position + 1, this.versions.length - this.position - 1, text);
            this.position++;
        }
        this.lastKey = key;
        this.notify();
        return true;
    }

    // starts over with another file (New, Open)
    public reset(file: PuzzleFile, saved: boolean): void {
        this.versions = [JSON.stringify(fitted(file))];
        this.position = 0;
        this.lastKey = null;
        this.savedVersion = saved ? this.versions[0] : "";
        this.notify();
    }

    public markSaved(): void {
        this.savedVersion = this.versions[this.position];
        this.notify();
    }

    // ends a run of changes with the same key
    public endRun(): void {
        this.lastKey = null;
    }

    public undo(): void {
        if (this.canUndo) {
            this.position--;
            this.lastKey = null;
            this.notify();
        }
    }

    public redo(): void {
        if (this.canRedo) {
            this.position++;
            this.lastKey = null;
            this.notify();
        }
    }

    private notify(): void {
        for (const listener of this.listeners) {
            listener();
        }
    }
}

function fitted(file: PuzzleFile): PuzzleFile {
    const copy = copyFile(file);
    fitClueFlags(copy);
    return copy;
}
