import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { Rule } from "../../rules/rule.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";

export const Normal = {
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

        solve(flags: number, binaries: number[], fullBinary: number): void {
            // todo - hidden solves only work with N binaries with the possible values of 1-N
            let _this = Normal.logic;

            let binarySize = BinaryUtils.countBits32(fullBinary);
            if ((flags & Rule.flags.NAKED_SINGLE) !== 0) {
                _this.solveNakedSingle(binaries, fullBinary);
                return;
            }
            if ((flags & Rule.flags.HIDDEN_SINGLE) !== 0) {
                if (binarySize <= binaries.length) {
                    _this.solveHiddenSingle(binaries, fullBinary);
                }
                return;
            }

            _this.solveNakedSingle(binaries, fullBinary);
            if (binarySize < binaries.length) { // every value must be present at least once
                _this.solveHiddenSingle(binaries, fullBinary);
                if ((flags & (Rule.flags.NORMAL_DOUBLE | Rule.flags.NORMAL_TRIPLE)) !== 0) {
                    _this.solveHiddenDouble(binaries, fullBinary);
                }
                if ((flags & Rule.flags.NORMAL_TRIPLE) !== 0) {
                    _this.solveHiddenTriple(binaries, fullBinary);
                }
            } else if (binarySize > binaries.length) { // every value must be present at most once
                if ((flags & (Rule.flags.NORMAL_DOUBLE | Rule.flags.NORMAL_TRIPLE)) !== 0) {
                    _this.solveNakedDouble(binaries);
                }
                if ((flags & Rule.flags.NORMAL_TRIPLE) !== 0) {
                    _this.solveNakedTriple(binaries);
                }
            } else { // normal case
                _this.solveHiddenSingle(binaries, fullBinary);
                if ((flags & (Rule.flags.NORMAL_DOUBLE | Rule.flags.NORMAL_TRIPLE)) !== 0) {
                    _this.solveHiddenDouble(binaries, fullBinary);
                    _this.solveNakedDouble(binaries);
                }
                if ((flags & Rule.flags.NORMAL_TRIPLE) !== 0) {
                    _this.solveHiddenTriple(binaries, fullBinary);
                    _this.solveNakedTriple(binaries);
                }
            }
        },
    },

    solve(flags: number, binaries: number[], fullBinary: number): void {
        Normal.logic.solve(flags, binaries, fullBinary);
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

    displayGreyBackground(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        for (let i = 0; i < region.length; i++) {
            let y = region[i][0];
            let x = region[i][1];
            let square = frame.squares[y][x];
            square.setBackgroundColor(Style.color.grey);
        }
    },
};
