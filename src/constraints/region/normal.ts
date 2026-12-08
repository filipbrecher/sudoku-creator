import { ResolvedLevels } from "../../engine/levels.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// "hiddenSingles" only solves hidden singles; the baby and child solver use it (it isn't a level of difficulty)
export type NormalMode = "nakedSingles" | "hiddenSingles" | "singles" | "doubles" | "triples";

// the strategies the normal regions solve with: "nakedSingles" only naked singles, "singles" also hidden singles,
// "doubles" also naked and hidden doubles, "triples" also triples (a separate constant, so that the types don't go in a circle)
export const NormalLevels = {
    normal: {order: ["nakedSingles", "singles", "doubles", "triples"], default: "singles", internal: ["hiddenSingles"]},
} as const;

export const Normal = {
    hint: HintFormats.none,
    // its cells can only repeat a number if there are more cells than numbers
    forbidsRepeats(cellCount: number, maxBinary: number): boolean {
        return cellCount <= BinaryUtils.countBits32(maxBinary);
    },
    levels: NormalLevels,

    logic: {
        solveNakedSingle(binaries: number[], fullBinary: number): void {
            let once = 0;
            let onceCount = 0;
            for (let i = 0; i < binaries.length; i++) {
                if (BinaryUtils.has1Bit32(binaries[i])) {
                    once |= binaries[i];
                    onceCount++;
                }
            }

            let extraCount = onceCount - BinaryUtils.countBits32(once)
            let extraBinary = binaries.length - BinaryUtils.countBits32(fullBinary)
            if (extraCount !== 0) {
                if (extraBinary < extraCount) {
                    binaries[0] = 0;
                    return;
                }
            }
            if (extraBinary > 0 && extraCount !== extraBinary) {
                return;
            }

            for (let i = 0; i < binaries.length; i++) {
                if ( !BinaryUtils.has1Bit32(binaries[i])) {
                    binaries[i] &= ~once;
                }
            }
        },

        solveHiddenSingle(binaries: number[], fullBinary: number): void {
            let once = 0;
            let multiple = 0;
            for (let i = 0; i < binaries.length; i++) {
                multiple |= once & binaries[i];
                once |= binaries[i];
            }

            let hidden = once & ~multiple;

            for (let i = 0; i < binaries.length; i++) {
                let commonHidden = hidden & binaries[i]
                if (commonHidden !== 0) {
                    if ( !BinaryUtils.has1Bit32(commonHidden)) {
                        binaries[0] = 0;
                        return;
                    }
                    binaries[i] = commonHidden;
                }
            }

            if ((fullBinary & ~(once)) !== 0) {
                binaries[0] = 0;
                return;
            }
        },

        solveNakedDouble(binaries: number[]): void {
            let once = new Set<number>();
            let twice = new Set<number>();
            let multiple = false;
            for (let i = 0; i < binaries.length; i++) {
                let binary = binaries[i]
                if (BinaryUtils.countBits32(binary) === 2) {
                    if (twice.has(binary)) {
                        multiple = true;
                    } else if (once.has(binary)) {
                        twice.add(binary);
                    } else {
                        once.add(binary);
                    }
                }
            }

            if (multiple) {
                binaries[0] = 0;
                return;
            }

            twice.forEach(
                (value: number) => {
                    for (let i = 0; i < binaries.length; i++) {
                        if (value !== binaries[i]) {
                            binaries[i] &= ~value;
                        }
                    }
                }
            );
        },

        solveHiddenDouble(binaries: number[], fullBinary: number): void {
            let toFullBinary = (1 << binaries.length) - 1;
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, fullBinary, toFullBinary);
            Normal.logic.solveNakedDouble(binaries);
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, toFullBinary, fullBinary);
        },

        // assumes that naked single and double have been solved
        solveNakedTriple(binaries: number[]): void {let once = new Set<number>();
            let twice = new Set<number>();
            let thrice = new Set<number>();
            let multiple = false;
            for (let i = 0; i < binaries.length; i++) {
                let bitCount = BinaryUtils.countBits32(binaries[i]);
                if (bitCount === 2 || bitCount === 3) {
                    thrice.forEach(
                        (value: number) => {
                            if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                multiple = true;
                            }
                        }
                    );
                    twice.forEach(
                        (value: number) => {
                            if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                thrice.add(value);
                            }
                        }
                    );
                    once.forEach(
                        (value: number) => {
                            if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                twice.add(value | binaries[i]);
                            }
                        }
                    );
                    once.add(binaries[i]);
                }
            }

            if (multiple) {
                binaries[0] = 0;
                return;
            }

            thrice.forEach(
                (value: number) => {
                    for (let i = 0; i < binaries.length; i++) {
                        if (BinaryUtils.countBits32(value | binaries[i]) !== 3) {
                            binaries[i] &= ~value;
                        }
                    }
                }
            );
        },

        solveHiddenTriple(binaries: number[], fullBinary: number): void {
            let toFullBinary = (1 << binaries.length) - 1;
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, fullBinary, toFullBinary);
            Normal.logic.solveNakedTriple(binaries);
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, toFullBinary, fullBinary);
        },

        solve(mode: NormalMode, binaries: number[], fullBinary: number): void {
            // binarySize is the count of possible numbers (they don't have to be 1 to N, gaps are fine). Naked singles always
            // work; the rest depends on the count of numbers compared to the count of cells:
            //   fewer numbers than cells - every number is there at least once, so only the hidden techniques work
            //   more numbers than cells - every number is there at most once, so only naked doubles and triples work
            //   as many numbers as cells - every number is there exactly once, so both work
            let binarySize = BinaryUtils.countBits32(fullBinary);
            let doubles = mode === "doubles" || mode === "triples";
            let triples = mode === "triples";
            if (mode === "nakedSingles") {
                Normal.logic.solveNakedSingle(binaries, fullBinary);
                return;
            }
            if (mode === "hiddenSingles") {
                if (binarySize <= binaries.length) {
                    Normal.logic.solveHiddenSingle(binaries, fullBinary);
                }
                return;
            }

            Normal.logic.solveNakedSingle(binaries, fullBinary);
            if (binarySize < binaries.length) { // every value must be present at least once
                Normal.logic.solveHiddenSingle(binaries, fullBinary);
                if (doubles) {
                    Normal.logic.solveHiddenDouble(binaries, fullBinary);
                }
                if (triples) {
                    Normal.logic.solveHiddenTriple(binaries, fullBinary);
                }
            } else if (binarySize > binaries.length) { // every value must be present at most once
                if (doubles) {
                    Normal.logic.solveNakedDouble(binaries);
                }
                if (triples) {
                    Normal.logic.solveNakedTriple(binaries);
                }
            } else { // normal case
                Normal.logic.solveHiddenSingle(binaries, fullBinary);
                if (doubles) {
                    Normal.logic.solveHiddenDouble(binaries, fullBinary);
                    Normal.logic.solveNakedDouble(binaries);
                }
                if (triples) {
                    Normal.logic.solveHiddenTriple(binaries, fullBinary);
                    Normal.logic.solveNakedTriple(binaries);
                }
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Normal.logic.solve(levels.normal, binaries, fullBinary);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        for (let i = 0; i < region.length; i++) {
            let y = region[i][0];
            let x = region[i][1];
            let square = frame.squares[y][x];
            for (let i = 0; i < 4; i++) {
                let newY = square.y + Style.DIRS_8_XY[i].y;
                let newX = square.x + Style.DIRS_8_XY[i].x;
                if (ArrayUtils.indexOfPosXY(region, [newY, newX]) === -1) {
                    square.setBorder(i, Style.border.width.strong, Style.border.style.solid, Style.PREVIOUS);
                }
            }
        }
    },

    displayDashedBorder(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        for (let i = 0; i < region.length; i++) {
            let y = region[i][0];
            let x = region[i][1];
            let square = frame.squares[y][x];
            for (let i = 0; i < 4; i++) {
                let newY = square.y + Style.DIRS_8_XY[i].y;
                let newX = square.x + Style.DIRS_8_XY[i].x;
                if (ArrayUtils.indexOfPosXY(region, [newY, newX]) === -1) {
                    square.setBorder(i, Style.border.width.strong, Style.border.style.dashed, Style.PREVIOUS);
                }
            }
        }
    },

    // the grey cells of one pyramid clue (variants/region/pyramid.ts): the pair and the cell with the hint
    displayPyramidPair(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (region.length < 2 || hintPos === null) {
            return;
        }
        Normal.displayGreyBackground(frame, [region[0], region[1], hintPos], null, null);
    },

    displayGreyBackground(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        for (let i = 0; i < region.length; i++) {
            let y = region[i][0];
            let x = region[i][1];
            let square = frame.squares[y][x];
            square.setBackgroundColor(Style.color.grey);
        }
    },
};
