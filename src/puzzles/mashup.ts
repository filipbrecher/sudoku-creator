import { FirstSeen } from "../constraints/line/firstSeen.js";
import { OutsideSum } from "../constraints/line/outsideSum.js";
import { SkyscraperFirstHidden } from "../constraints/line/skyscraperFirstHidden.js";
import { SkyscraperVisible } from "../constraints/line/skyscraperVisible.js";
import { XPositionValue } from "../constraints/line/xPositionValue.js";
import { Difference } from "../constraints/pair/difference.js";
import { GreaterThanOrEqual } from "../constraints/pair/greaterThanOrEqual.js";
import { Clone } from "../constraints/region/clone.js";
import { Killer } from "../constraints/region/killer.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { ClueDisplay, ClueSolve } from "../model/types.js";
import { CloneRegions } from "../regions/clones.js";
import { Directions } from "../regions/directions.js";
import { KillerRegions } from "../regions/killer.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";
import { DisplayNames, SolveNames } from "../storage/registry.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { InsideVariantName, Variants } from "../variants/index.js";

// Mashups with random parts: several sudokus of different sizes or variants in one puzzle. The hand-made mashups are
// puzzle files in data/puzzles/mashup/.
export const MashupPuzzles = {
    clones6_s(): Sudoku {
        let sudoku = new Sudoku(16, 16);
        sudoku.name = "klonový kruh";
        let pos: [number, number][] = [
            [9, 1], [9, 9], [5, 5], [6, 0], [1, 9], [12, 6], [1, 1], [6, 12], [0, 6]
        ];
        let binary = [63, 63, 63, 15, 63, 15, 63, 15, 15];
        let size = [6, 6, 6, 4, 6, 4, 6, 4, 4];

        let area: number[] = [];
        let normalRegions = [];
        for (let i = 0; i < pos.length; i++) {
            let subWidth = size[i] === 4 ? 2 : 3;
            let nextNormal = SudokuUtils.addRegionSudoku(sudoku, binary[i], pos[i], size[i], size[i], 2, subWidth);
            for (let j = 0; j < nextNormal.length; j++) {
                normalRegions.push(nextNormal[j]);
                for (let k = 0; k < nextNormal[j].length; k++) {
                    if (area.indexOf(nextNormal[j][k]) === -1) {
                        area.push(nextNormal[j][k]);
                    }
                }
            }
        }
        ArrayUtils.sortNumbers(area);

        sudoku.updateBuilderTries(5, 2, 10);
        sudoku.hasSolution = false;
        let copy = sudoku.deepcopy();
        let triesLeft = 1000;
        let regions: number[][] = [];
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            triesLeft--;

            let clonePairs = CloneRegions.getClonePairsForArea(area, sudoku.width, normalRegions, 3, 3, 2, 4, 7);
            regions = [];
            for (let i = 0; i < clonePairs.length; i++) {
                regions.push(clonePairs[i][0].concat(clonePairs[i][1]));
            }

            sudoku.addClues(regions, {
                solve: Clone.solve,
                display: Clone.display,
                isDefault: true,
                isForced: true,
            });
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
        }

        for (let i = 0; i < regions.length; i++) {
            sudoku.updateBoardPreset("task", regions[i], 0);
        }
        sudoku.updateBuilderTries(1000, 1, 1000);
        Builder.build(sudoku);
        return sudoku;
    },

    killer6_s(): Sudoku {
        let sudoku = new Sudoku(16, 16);
        sudoku.name = "killerRepeat kruh";
        let pos: [number, number][] = [
            [9, 1], [9, 9], [5, 5], [6, 0], [1, 9], [12, 6], [1, 1], [6, 12], [0, 6]
        ];
        let binary = [63, 63, 63, 15, 63, 15, 63, 15, 15];
        let size = [6, 6, 6, 4, 6, 4, 6, 4, 4];

        let area: number[] = [];
        let normalRegions = [];
        for (let i = 0; i < pos.length; i++) {
            let subWidth = size[i] === 4 ? 2 : 3;
            let nextNormal = SudokuUtils.addRegionSudoku(sudoku, binary[i], pos[i], size[i], size[i], 2, subWidth);
            for (let j = 0; j < nextNormal.length; j++) {
                normalRegions.push(nextNormal[j]);
                for (let k = 0; k < nextNormal[j].length; k++) {
                    if (area.indexOf(nextNormal[j][k]) === -1) {
                        area.push(nextNormal[j][k]);
                    }
                }
            }
        }
        ArrayUtils.sortNumbers(area);

        sudoku.hasTask = false;
        sudoku.updateBuilderTries(5, 1, 5);
        let copy = sudoku.deepcopy();
        let regions: number[][] = [];
        let killerRegions: number[][] | null = null;
        let triesLeft = 100;
        while ( !sudoku.hasTask && triesLeft > 0) {
            sudoku = copy.deepcopy();
            sudoku.updateBoardPreset("task", area, 0);
            killerRegions = KillerRegions.getKillerRegionsForArea(area, sudoku.width, 3, 5, 0.4);
            if (killerRegions !== null) {
                regions = killerRegions;
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    false,
                    true,
                    Killer.solve,
                    Killer.solveDigitsRepeat,
                    regions,
                    {
                        display: Killer.display,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                    }
                );
                Builder.build(sudoku);
            }
            triesLeft--;
        }

        return sudoku;
    },

    clump19x19(): Sudoku {
        let sudoku = new Sudoku(19, 19);
        sudoku.name = "↖antiknight ↗nesousledné ↘diagonální ↙renban ・ spojené nerovnostmi a klony";

        let areas = {
            first: Shapes.getRectangle([0, 0], sudoku.width, 9, 9),
            second: Shapes.getRectangle([3, 10], sudoku.width, 6, 6),
            third: Shapes.getRectangle([10, 10], sudoku.width, 9, 9),
            fourth: Shapes.getRectangle([10, 3], sudoku.width, 6, 6),
        }

        let normalRegions = {
            first: SudokuUtils.addRegionSudoku(sudoku, 511, [0, 0], 9, 9, 3, 3, {normal: "triples"}, 0),
            second: SudokuUtils.addRegionSudoku(sudoku, 63, [3, 10], 6, 6, 2, 3, {normal: "triples"}, 1),
            third: SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3, {normal: "triples"}, 0),
            fourth: SudokuUtils.addRegionSudoku(sudoku, 63, [10, 3], 6, 6, 2, 3, {normal: "triples"}, 1),
        }

        sudoku = Variants.add(sudoku, "renban", {area: areas.fourth, height: 6, width: 6, normalRegions: normalRegions.fourth, digitsRepeat: false, noGivens: true});

        sudoku = Variants.add(sudoku, "antiknight", {area: areas.first, height: 9, width: 9, normalRegions: normalRegions.first, digitsRepeat: false, noGivens: false});
        sudoku = Variants.add(sudoku, "nonconsecutive", {area: areas.second, height: 6, width: 6, normalRegions: normalRegions.second, digitsRepeat: false, noGivens: false});
        sudoku = Variants.add(sudoku, "diagonal", {area: areas.third, height: 9, width: 9, normalRegions: normalRegions.third, digitsRepeat: false, noGivens: true});

        let pairs = [
            [65, 67], [103, 105], [122, 124], [160, 162],
            [198, 200], [236, 238], [255, 257], [293, 295],
            [155, 193], [157, 195], [158, 196], [160, 198],
            [162, 200], [164, 202], [165, 203], [167, 205]
        ];
        for (let i = 0; i < pairs.length; i++) {
            sudoku.updateBoardPreset("task", pairs[i], 0);
        }
        sudoku.addClues(pairs, {
            solve: GreaterThanOrEqual.solve,
            display: GreaterThanOrEqual.displayInOneCellGap,
            isDefault: true,
            isForced: true,
            hasHint: true,
            defaultHintValues: [-1, 1],
        });

        let clone = [21, 22, 68, 69, 70, 89, 117, 135, 136, 269, 270, 288, 289, 147, 148, 240, 241, 242, 261, 216, 234, 235, 300, 301, 319, 320];
        sudoku.updateBoardPreset("task", clone, 0);
        sudoku.addClue(clone, {
            solve: Clone.solve,
            display: Clone.display,
            isDefault: true,
            isForced: true,
        })

        let left = 234;
        let toPlace = 45;
        let i = -1;
        let starCells: number[] = [];
        while (toPlace > 0) {
            i++;
            if (sudoku.board.fullBinaries[i] === null) {
                continue;
            }
            if (Math.random() < toPlace / left) {
                toPlace--;
                starCells.push(i);
            }
            left--;
        }
        sudoku.updateBoardPreset("task", starCells, 0);
        sudoku.addCustomDisplay(Display.custom.mashup.clump.displayTopRightStars, starCells);

        sudoku.updateBoardPreset("task", areas.second, 0);
        sudoku.updateBuilderTries(1000, 1, 1);
        Builder.build(sudoku);
        return sudoku;
    },

    clump25x19(): Sudoku {
        let sudoku = new Sudoku(25, 19);
        sudoku.name = "↖↗antiking  🡑délky X cyklů  🡘normální  ↙↘palindromy  🡓dětské sudoku  ・ spojené klony + mezi rozdíly + odshora 1.první skrytý mrakodrap, 2.první liché/sudé, 3.vnější dvojsoučty, 4.číslo na pozici X, 5. viditelné mrakodrapy";

        let areas = [
            Shapes.getRectangle(0, sudoku.width, 6, 6),
            Shapes.getRectangle(13, sudoku.width, 6, 6),
            Shapes.getRectangle(26, sudoku.width, 5, 5),
            Shapes.getRectangle(152, sudoku.width, 9, 9),
            Shapes.getRectangle(162, sudoku.width, 9, 9),
            Shapes.getRectangle(361, sudoku.width, 6, 6),
            Shapes.getRectangle(374, sudoku.width, 6, 6),
            Shapes.getRectangle(368, sudoku.width, 5, 5),
        ];

        let normalRegions = [
            SudokuUtils.addNormalRegions(sudoku, 0, 63, 6, 6, "region", 2, 3, null, {}),
            SudokuUtils.addNormalRegions(sudoku, 13, 63, 6, 6, "region", 2, 3, null, {}),
            SudokuUtils.addNormalRegions(sudoku, 26, 31, 5, 5, "none", null, null, null, {}),
            SudokuUtils.addNormalRegions(sudoku, 152, 511, 9, 9, "region", 3, 3, null, {}),
            SudokuUtils.addNormalRegions(sudoku, 162, 511, 9, 9, "region", 3, 3, null, {}),
            SudokuUtils.addNormalRegions(sudoku, 361, 63, 6, 6, "region", 2, 3, null, {}),
            SudokuUtils.addNormalRegions(sudoku, 374, 63, 6, 6, "region", 2, 3, null, {}),
            SudokuUtils.addNormalRegions(sudoku, 368, 31, 5, 5, "none", null, null, null, {}),
        ];

        // INDIVIDUAL
        sudoku = Variants.add(sudoku, "palindrome", {area: areas[5], height: 6, width: 6, normalRegions: normalRegions[5], digitsRepeat: false, noGivens: true});
        sudoku = Variants.add(sudoku, "palindrome", {area: areas[6], height: 6, width: 6, normalRegions: normalRegions[6], digitsRepeat: false, noGivens: true});
        sudoku = Variants.add(sudoku, "antiking", {area: areas[0], height: 6, width: 6, normalRegions: normalRegions[0], digitsRepeat: false, noGivens: false});
        sudoku = Variants.add(sudoku, "antiking", {area: areas[1], height: 6, width: 6, normalRegions: normalRegions[1], digitsRepeat: false, noGivens: false});
        sudoku = Variants.add(sudoku, "xLoopLengths", {area: areas[2], height: 5, width: 5, normalRegions: normalRegions[2], digitsRepeat: false, hasHintPos: false, directions: Directions.UP, noGivens: false, areForced: true});
        sudoku = Variants.add(sudoku, "childSudoku", {area: areas[7], height: 5, width: 5, normalRegions: normalRegions[7], digitsRepeat: false, hasHintPos: false, directions: Directions.DOWN, noGivens: false, areForced: true});

        // INNER
        let lines: number[][] = [
            [25, 44, 63, 82, 101], [25, 44, 63, 82, 101],
            [31, 50, 69, 88, 107], [31, 50, 69, 88, 107],
            [114, 115, 116, 117, 118, 119, 127, 128, 129, 130, 131, 132],
            [133, 134, 135, 136, 137, 138, 146, 147, 148, 149, 150, 151],
            [121, 122, 124, 125],
            [140, 141, 143, 144],
            [161, 180, 199, 218, 237, 256, 275, 294, 313], [161, 180, 199, 218, 237, 256, 275, 294, 313],
            [323, 324, 325, 326, 327, 328, 336, 337, 338, 339, 340, 341],
            [342, 343, 344, 345, 346, 347, 355, 356, 357, 358, 359, 360],
            [330, 331, 333, 334],
            [349, 350, 352, 353],
            [367, 386, 405, 424, 443], [367, 386, 405, 424, 443],
            [373, 392, 411, 430, 449], [373, 392, 411, 430, 449],
        ];
        let hintLines: [number, number, ClueSolve, ClueDisplay, number][] = [ // [length, dir, solve, display, fullBinary]
            [6, Directions.LEFT, SkyscraperFirstHidden.solve, SkyscraperFirstHidden.display, (1 << 4) - 1],
            [5, Directions.RIGHT, SkyscraperFirstHidden.solve, SkyscraperFirstHidden.display, (1 << 4) - 1],
            [5, Directions.LEFT, SkyscraperFirstHidden.solve, SkyscraperFirstHidden.display, (1 << 4) - 1],
            [6, Directions.RIGHT, SkyscraperFirstHidden.solve, SkyscraperFirstHidden.display, (1 << 4) - 1],
            [6, Directions.UP, FirstSeen.firstSeenEvenOrFirstOdd.solve, FirstSeen.display, (1 << 6) - 1],
            [9, Directions.DOWN, FirstSeen.firstSeenEvenOrFirstOdd.solve, FirstSeen.display, (1 << 6) - 1],
            [5, Directions.UP, FirstSeen.firstSeenEvenOrFirstOdd.solve, FirstSeen.display, (1 << 5) - 1],
            [9, Directions.DOWN, FirstSeen.firstSeenEvenOrFirstOdd.solve, FirstSeen.display, (1 << 5) - 1],
            [2, Directions.LEFT, OutsideSum.solve, OutsideSum.display, (1 << 17) - 1 - 0b11111],
            [2, Directions.RIGHT, OutsideSum.solve, OutsideSum.display, (1 << 17) - 1 - 0b11111],
            [9, Directions.UP, XPositionValue.solve, XPositionValue.display, (1 << 6) - 1],
            [6, Directions.DOWN, XPositionValue.solve, XPositionValue.display, (1 << 6) - 1],
            [9, Directions.UP, XPositionValue.solve, XPositionValue.display, (1 << 5) - 1],
            [5, Directions.DOWN, XPositionValue.solve, XPositionValue.display, (1 << 5) - 1],
            [6, Directions.LEFT, SkyscraperVisible.solve, SkyscraperVisible.display, (1 << 5) - 1],
            [5, Directions.RIGHT, SkyscraperVisible.solve, SkyscraperVisible.display, (1 << 5) - 1],
            [5, Directions.LEFT, SkyscraperVisible.solve, SkyscraperVisible.display, (1 << 5) - 1],
            [6, Directions.RIGHT, SkyscraperVisible.solve, SkyscraperVisible.display, (1 << 5) - 1],
        ];
        for (let i = 0; i < lines.length; i++) {
            let line = lines[i];
            let hintLine = hintLines[i];
            sudoku.updateBoardPreset("fullBinary", line, hintLine[4]);
            for (let j = 0; j < line.length; j++) {
                let region = Shapes.getStraightLineByDirection(line[j], sudoku.width, hintLine[0] + 1, hintLine[1]);
                region.shift();
                sudoku.addClue(region, {
                    solve: hintLine[2],
                    display: hintLine[3],
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                    hintPos: line[j],
                })
            }
        }
        sudoku.addCustomDisplays(Normal.displayGreyBackground, lines);

        // INNER DIFFERENCE
        let pairs: [number, number][] = [
            [114, 133], [115, 134], [116, 135], [117, 136], [118, 137], [119, 138], [121, 140], [122, 141],
            [124, 143], [125, 144], [127, 146], [128, 147], [129, 148], [130, 149], [131, 150], [132, 151],
            [323, 342], [324, 343], [325, 344], [326, 345], [327, 346], [328, 347], [330, 349], [331, 350],
            [333, 352], [334, 353], [336, 355], [337, 356], [338, 357], [339, 358], [340, 359], [341, 360],
        ];
        sudoku.addClues(pairs, {
            solve: Difference.solveDigitsRepeat,
            display: Difference.display,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });

        // CLONE
        let clone = [53, 66, 67, 59, 60, 78, 79, 229, 230, 247, 248, 421, 426, 427, 395, 396, 414, 415, 226, 227, 244, 245];
        sudoku.updateBoardPreset("task", clone, 0);
        sudoku.addClue(clone, {
            solve: Clone.solve,
            display: Normal.displayGreyBackground,
            isDefault: true,
            isForced: true,
        });

        sudoku.updateBoardPreset("task", [26, 30, 46, 48, 84, 86, 102, 106], 1);
        sudoku.updateBuilderTries(10000, 4, 40000);
        sudoku.updateLevels({solver: "child"});
        Builder.build(sudoku);

        if ( !sudoku.hasTask) {
            return sudoku;
        }
        // STARS
        let left = 0;
        for (let i = 0; i < sudoku.task.board.length; i++) {
            let binary = sudoku.task.board[i];
            if (binary !== null && BinaryUtils.countBits32(binary)!==1) {
                left++;
            }
        }
        let toPlace = 70;
        let i = -1;
        let starCells: number[] = [];
        while (toPlace > 0) {
            i++;
            let binary = sudoku.task.board[i];
            if (binary === null || BinaryUtils.countBits32(binary) === 1) {
                continue;
            }
            if (Math.random() < toPlace / left) {
                toPlace--;
                starCells.push(i);
            }
            left--;
        }
        sudoku.updateBoardPreset("task", starCells, 0);
        sudoku.addCustomDisplay(Display.custom.mashup.clump.displayTopRightStars, starCells);

        sudoku.renderMargin = SudokuUtils.getRenderMargins(sudoku);
        return sudoku;
    },

    // pairSolve and pairDisplay: the names (see storage/registry.ts) of the solve and display of the pairs that join the sudokus
    threeSideBySide6x6(variant1: InsideVariantName | "none", variant2: InsideVariantName | "none", variant3: InsideVariantName | "none", pairSolve: keyof typeof SolveNames, pairDisplay: keyof typeof DisplayNames, variantName: string): Sudoku {
        let sudoku = new Sudoku(6, 20);
        sudoku.name = `${variant1} - ${variant2} - ${variant3} joined with ${variantName}`;

        let areas = {
            one: Shapes.getRectangle(0, sudoku.width, 6, 6),
            two: Shapes.getRectangle(7, sudoku.width, 6, 6),
            three: Shapes.getRectangle(14, sudoku.width, 6, 6),
        }
        let normalRegions = {
            one: SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3, {}),
            two: SudokuUtils.addRegionSudoku(sudoku, 63, 7, 6, 6, 2, 3, {}),
            three: SudokuUtils.addRegionSudoku(sudoku, 63, 14, 6, 6, 2, 3, {}),
        }

        if (variant1 !== "none") {
            let added: boolean;
            [sudoku, added] = Variants.tryAdd(sudoku, variant1, {area: areas.one, height: 6, width: 6, normalRegions: normalRegions.one, digitsRepeat: false, noGivens: false});
            if ( !added) { // the requested variant can't be in this sudoku, so the puzzle fails
                sudoku.hasSolution = false;
                sudoku.hasTask = false;
                return sudoku;
            }
        }
        if (variant2 !== "none") {
            let added: boolean;
            [sudoku, added] = Variants.tryAdd(sudoku, variant2, {area: areas.two, height: 6, width: 6, normalRegions: normalRegions.two, digitsRepeat: false, noGivens: false});
            if ( !added) { // the requested variant can't be in this sudoku, so the puzzle fails
                sudoku.hasSolution = false;
                sudoku.hasTask = false;
                return sudoku;
            }
        }
        if (variant3 !== "none") {
            let added: boolean;
            [sudoku, added] = Variants.tryAdd(sudoku, variant3, {area: areas.three, height: 6, width: 6, normalRegions: normalRegions.three, digitsRepeat: false, noGivens: false});
            if ( !added) { // the requested variant can't be in this sudoku, so the puzzle fails
                sudoku.hasSolution = false;
                sudoku.hasTask = false;
                return sudoku;
            }
        }

        let pairs: [number, number][] = [
            [5, 7], [25, 27], [45, 47], [65, 67], [85, 87], [105, 107], [12, 14], [32, 34], [52, 54], [72, 74], [92, 94], [112, 114]
        ];
        sudoku.addClues(pairs, {
            solve: SolveNames[pairSolve],
            display: DisplayNames[pairDisplay],
            isDefault: false,
            isForced: true,
            hasHint: true,
        });

        Builder.build(sudoku);
        return sudoku;
    },
};
