// How a constraint's hint value is written, so that an editor can show and enter it (every constraint has one, see
// storage/registry.ts). One hint value is a number or a string; a clue's hint may hold several possible values.
// This module has no imports, so a page can use it without the engine.
//   none: the constraint has no hint
//   number: a whole number (a sum, a count, a digit, ...)
//   choice: one of a few values, each with its meaning
//   numbers: a few numbers in one value, two decimal digits each (e.g. 3 and 12 as 312 or 1203, see order)
//   numbersText: a few numbers in a string, separated by spaces (e.g. "4 8 7")
export type HintFormat =
    | {kind: "none"}
    | {kind: "number", min?: number}
    | {kind: "choice", values: {value: number, label: string}[]}
    | {kind: "numbers",
       order: "firstHighest" | "firstLowest", // which of the numbers is in the highest two digits
       sorted: boolean, // the numbers are written smallest first
       count: {min: number, max: number},
       labels?: string[]} // what each number means, in order
    | {kind: "numbersText", count: {min: number, max: number | null}};

// the numbers of a hint value
export function hintNumbers(format: HintFormat, value: number | string): number[] {
    switch (format.kind) {
        case "none":
            return [];
        case "number":
        case "choice":
            return [Number(value)];
        case "numbers": {
            let numbers: number[] = [];
            let rest = Number(value);
            do {
                numbers.push(rest % 100);
                rest = Math.floor(rest / 100);
            } while (rest > 0);
            return format.order === "firstLowest" ? numbers : numbers.reverse();
        }
        case "numbersText":
            return String(value).trim().split(/\s+/).map(Number);
    }
}

// the hint value of some numbers (as the constraint writes it), or null if they don't fit the format
export function hintValue(format: HintFormat, numbers: number[]): number | string | null {
    const whole = numbers.every(number => Number.isInteger(number));
    switch (format.kind) {
        case "none":
            return null;
        case "number":
            return numbers.length === 1 && whole && numbers[0] >= (format.min ?? -Infinity) ? numbers[0] : null;
        case "choice":
            return numbers.length === 1 && format.values.some(choice => choice.value === numbers[0]) ? numbers[0] : null;
        case "numbers": {
            if ( !whole || numbers.length < format.count.min || numbers.length > format.count.max || numbers.some(number => number < 1 || number > 99)) {
                return null;
            }
            let ordered = format.sorted ? numbers.slice().sort((a, b) => a - b) : numbers.slice();
            if (format.order === "firstLowest") {
                ordered.reverse();
            }
            return ordered.reduce((value, number) => value * 100 + number, 0);
        }
        case "numbersText":
            if ( !whole || numbers.length < format.count.min || (format.count.max !== null && numbers.length > format.count.max)) {
                return null;
            }
            return numbers.join(" ");
    }
}

// shorthands for the constraints
export const HintFormats = {
    none: {kind: "none"},
    number: {kind: "number"},
    positive: {kind: "number", min: 1},
    count: {kind: "number", min: 0},
    yesNo: (no: string, yes: string): HintFormat => ({kind: "choice", values: [{value: 0, label: no}, {value: 1, label: yes}]}),
    choice: (...values: [number, string][]): HintFormat => ({kind: "choice", values: values.map(([value, label]) => ({value, label}))}),
} as const satisfies Record<string, HintFormat | ((...args: any[]) => HintFormat)>;

// can a hint of this format be a cell's number (a hint cell)? A cell holds one number from 1 to 31, so only a number,
// or a choice whose values are all such numbers
export function hintFitsCell(format: HintFormat): boolean {
    return format.kind === "number"
        || (format.kind === "choice" && format.values.every(choice => Number.isInteger(choice.value) && choice.value >= 1 && choice.value <= 31));
}

// do all the possible hint values of a clue pass the test (and is there at least one)? null: the hint isn't known
export function hintsAre(hintValues: (number | string)[] | null, test: (value: number) => boolean): boolean {
    return hintValues !== null && hintValues.length > 0 && hintValues.every(value => test(Number(value)));
}
