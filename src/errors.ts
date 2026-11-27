// InvalidArgument: the caller gave a wrong value (an unknown name, a size out of range, ...)
// Unsupported: the values make sense, but the generator can't do this (a variant that doesn't fit the area, ...)
// Require: a required strategy level can't be met
// Internal: a state that should never happen, i.e. a bug
export type SudokuErrorKind = "InvalidArgument" | "Unsupported" | "Require" | "Internal";

export class SudokuError extends Error {
    public readonly kind: SudokuErrorKind;
    public readonly where: string;

    constructor(kind: SudokuErrorKind, where: string, message: string) {
        super(`${where}: ${message}`);
        this.name = kind + "Error";
        this.kind = kind;
        this.where = where;
    }
}
