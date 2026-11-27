import { FirstSeen } from "../constraints/line/firstSeen.js";
import { OutsideSum } from "../constraints/line/outsideSum.js";
import { Sandwich } from "../constraints/line/sandwich.js";
import { Skyscraper } from "../constraints/line/skyscraper.js";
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
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { InsideVariantName, Variants } from "../variants/index.js";

// Mashups: several sudokus of different sizes, number sets or variants in one puzzle.
export const MashupPuzzles = {
    ultimate16_9_6_4(): Sudoku {
        let sudoku = new Sudoku(40, 40);

        SudokuUtils.addRegionSudoku(sudoku, 65535, [12, 12], 16, 16, 4, 4);

        let ninePos: [number ,number][] = [[6, 6], [5, 26], [26, 5], [25, 25]];
        for (let i = 0; i < ninePos.length; i++) {
            SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
        }

        let sixPos: [number ,number][] = [
            [13, 3], [3, 13], [2, 22], [12, 32], [22, 2], [32, 12], [31, 21], [21, 31]
        ];
        let dim: [number, number][] = [
            [2, 3], [3, 2], [3, 2], [2, 3], [2, 3], [3, 2], [3, 2], [2, 3]
        ]
        for (let i = 0; i < sixPos.length; i++) {
            SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, dim[i][0], dim[i][1]);
        }

        let fourPos: [number ,number][] = [
            [11, 1], [17, 7], [1, 11], [7, 17], [6, 20], [0, 26], [16, 30], [10, 36],
            [26, 0], [20, 6], [36, 10], [30, 16], [29, 19], [35, 25], [19, 29], [25, 35]
        ];
        for (let i = 0; i < fourPos.length; i++) {
            SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
        }

        sudoku.updateLevels({normal: "singles"});
        sudoku.updateBuilderTries(50000, null, null);
        Builder.build(sudoku);
        return sudoku;
    },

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

    differentBinary6_4(): Sudoku {
        let sudoku = new Sudoku(16, 16);
        sudoku.name = "zleva nahoře po směru 1-4 1-2 1-5 1-3 1-7 1-5 1-8 1-6";

        let pos: [number, number][] = [
            [9, 1], [9, 9], [5, 5], [6, 0], [1, 9], [12, 6], [1, 1], [6, 6], [6, 12], [0, 6]
        ];
        let binary = [255, 127, 63, 63, 31, 31, 15, 15, 7, 3];
        let size = [6, 6, 6, 4, 6, 4, 6, 4, 4, 4];

        for (let i = 0; i < pos.length; i++) {
            if (i === 7) {
                continue;
            }
            let subWidth = size[i] === 4 ? 2 : 3;
            SudokuUtils.addRegionSudoku(sudoku, binary[i], pos[i], size[i], size[i], 2, subWidth);
        }

        Builder.build(sudoku);
        return sudoku;
    },

    sizes99to11(): Sudoku {
        let sudoku = new Sudoku(50, 40);

        let ninePos: [number, number][] = [
            [9, 11], [11, 31], [27, 15], [18, 0], [41, 16]
        ];
        for (let i = 0; i < ninePos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let eightPos: [number, number][] = [
            [3, 16], [21, 10], [19, 24], [34, 32]
        ];
        let eightOtherDir: boolean[] = [
            false, true, false, true
        ];
        for (let i = 0; i < eightPos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 255, eightPos[i], 8, 8, eightOtherDir[i] ? 4 : 2, eightOtherDir[i] ? 2 : 4);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let sevenPos: [number, number][] = [
            [1, 0], [26, 26], [34, 8], [43, 0]
        ];
        for (let i = 0; i < sevenPos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 127, sevenPos[i], 7, 7);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let sixPos: [number, number][] = [
            [9, 22], [16, 7], [0, 29], [30, 10], [39, 4], [43, 27]
        ];
        let sixOtherDir: boolean[] = [
            true, false, false, true, false, false
        ];
        for (let i = 0; i < sixPos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, sixOtherDir[i] ? 3 : 2, sixOtherDir[i] ? 2 : 3);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let fivePos: [number, number][] = [
            [12, 5], [3, 26], [0, 5], [7, 32], [12, 27], [22, 31], [32, 23], [28, 6], [45, 32], [39, 28], [23, 34]
        ];
        for (let i = 0; i < fivePos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 31, fivePos[i], 5, 5);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let fourPos: [number, number][] = [
            [2, 13], [4, 10], [9, 6], [14, 21], [16, 18], [19, 17], [6, 23], [0, 24], [10, 0], [7, 1], [19, 35],
            [24, 21], [29, 1], [38, 13], [41, 13], [36, 1], [43, 9], [32, 30], [29, 36]
        ];
        for (let i = 0; i < fourPos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let threePos: [number, number][] = [
            [7, 9], [1, 19], [2, 9], [13, 3], [5, 33], [17, 23], [31, 4], [36, 25], [39, 22], [32, 0],
            [41, 0], [46, 7], [44, 25], [44, 35], [41, 37], [27, 36]
        ];
        for (let i = 0; i < threePos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 7, threePos[i], 3, 3);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let twoPos: [number, number][] = [
            [0, 23], [0, 22], [0, 21], [0, 2], [17, 1], [26, 2], [23, 5], [27, 2], [28, 2],
            [33, 4], [34, 5], [35, 6], [35, 7], [38, 24], [34, 0], [35, 0], [43, 12],
            [47, 6], [46, 24], [43, 37], [33, 35], [32, 36]
        ];
        for (let i = 0; i < twoPos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 3, twoPos[i], 2, 2);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let onePos: [number, number][] = [
            [31, 31]
        ];
        for (let i = 0; i < onePos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 1, onePos[i], 1, 1);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        sudoku.updateLevels({normal: "singles"});
        sudoku.updateBuilderTries(2000, null, null);
        Builder.build(sudoku);
        return sudoku;
    },

    sizes99to11n2(): Sudoku {
        let sudoku = new Sudoku(50, 40);

        let ninePos: [number, number][] = [
            [11, 7], [4, 31], [21, 11], [40, 18]
        ];
        for (let i = 0; i < ninePos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let eightPos: [number, number][] = [
            [0, 5], [9, 19], [25, 29], [33, 6]
        ];
        let eightOtherDir: boolean[] = [
            false, true, false, false
        ];
        for (let i = 0; i < eightPos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 255, eightPos[i], 8, 8, eightOtherDir[i] ? 4 : 2, eightOtherDir[i] ? 2 : 4);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let sevenPos: [number, number][] = [
            [6, 11], [11, 32], [16, 17], [28, 21], [43, 30], [38, 11]
        ];
        for (let i = 0; i < sevenPos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 127, sevenPos[i], 7, 7);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let sixPos: [number, number][] = [
            [5, 2], [4, 26], [16, 25], [26, 3], [37, 34], [31, 16], [39, 3]
        ];
        let sixOtherDir: boolean[] = [
            true, false, true, false, true, false, true
        ];
        for (let i = 0; i < sixPos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, sixOtherDir[i] ? 3 : 2, sixOtherDir[i] ? 2 : 3);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let fivePos: [number, number][] = [
            [5, 19], [0, 14], [0, 29], [19, 5], [21, 22], [19, 35], [31, 26], [42, 35], [36, 17], [45, 13]
        ];
        for (let i = 0; i < fivePos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 31, fivePos[i], 5, 5);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let fourPos: [number, number][] = [
            [12, 15], [12, 2], [3, 0], [2, 23], [0, 21], [11, 24], [15, 30], [17, 3], [23, 8], [20, 32],
            [32, 35], [25, 19], [35, 27], [38, 28], [38, 31], [46, 28], [38, 26], [30, 1], [33, 0], [40, 1],
            [46, 2], [45, 5], [46, 8]
        ];
        for (let i = 0; i < fourPos.length; i++) {
            let regions = SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let threePos: [number, number][] = [
            [4, 18], [1, 12], [10, 5], [15, 1], [1, 1], [0, 3], [0, 33], [23, 26], [23, 28], [21, 30], [35, 37],
            [47, 26], [29, 14], [36, 21], [31, 12], [43, 0], [44, 10], [46, 12], [35, 3], [35, 4]
        ];
        for (let i = 0; i < threePos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 7, threePos[i], 3, 3);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let twoPos: [number, number][] = [
            [5, 17], [8, 1], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0], [14, 0], [13, 18], [3, 20], [2, 35],
            [3, 36], [13, 27], [19, 6], [20, 2], [21, 1], [22, 0], [23, 0], [24, 1], [25, 2], [25, 3], [24, 4],
            [23, 4], [18, 18], [17, 36], [18, 37], [37, 23], [37, 24], [37, 25], [43, 17], [45, 1]
        ];
        for (let i = 0; i < twoPos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 3, twoPos[i], 2, 2);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        let onePos: [number, number][] = [
            [15, 11], [10, 22], [20, 27], [48, 22]
        ];
        for (let i = 0; i < onePos.length; i++) {
            let regions = SudokuUtils.addNonRegionSudoku(sudoku, 1, onePos[i], 1, 1);
            sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regions[0]);
        }

        sudoku.updateLevels({normal: "singles"});
        sudoku.updateBuilderTries(2000, null, null);
        Builder.build(sudoku);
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

    fiveConnectedSimon(): Sudoku {
        let sudoku = new Sudoku(33, 27);
        sudoku.name = "Š = vnější trojsoučty, I = sendvič, M = číslo na pozici X, O = mrakodrapy, N = první liché nebo sudé, 3x3 = druhé liché, spojené rozdíly";

        let keys: string[] = ["outsideSumOfThree", "sandwich", "xPositionValue", "skyscraper", "firstSeenEvenOrFirstOdd", "secondSeenOdd"];
        let areas = {
            outsideSumOfThree: Shapes.getRectangle([0, 3], sudoku.width, 9, 9),
            sandwich: Shapes.getRectangle([6, 15], sudoku.width, 9, 9),
            xPositionValue: Shapes.getRectangle([18, 18], sudoku.width, 9, 9),
            skyscraper: Shapes.getRectangle([24, 6], sudoku.width, 9, 9),
            firstSeenEvenOrFirstOdd: Shapes.getRectangle([12, 0], sudoku.width, 9, 9),
            secondSeenOdd: Shapes.getRectangle([18, 12], sudoku.width, 3, 3),
        }

        // the regions of the six sudokus
        SudokuUtils.addRegionSudoku(sudoku, 511, [0, 3], 9, 9, 3, 3, {normal: "doubles"}, 0);
        SudokuUtils.addRegionSudoku(sudoku, 511, [6, 15], 9, 9, 3, 3, {normal: "doubles"}, 0);
        SudokuUtils.addRegionSudoku(sudoku, 511, [18, 18], 9, 9, 3, 3, {normal: "doubles"}, 0);
        SudokuUtils.addRegionSudoku(sudoku, 511, [24, 6], 9, 9, 3, 3, {normal: "doubles"}, 0);
        SudokuUtils.addRegionSudoku(sudoku, 511, [12, 0], 9, 9, 3, 3, {normal: "doubles"}, 0);
        SudokuUtils.addNonRegionSudoku(sudoku, 7, [18, 12], 3, 3, {}, 1);

        let pairsSmall = [
            [174, 176], [201, 203], [228, 230],
        ];
        sudoku.addClues(pairsSmall, {
            solve: Difference.solveDigitsRepeat,
            display: Difference.displayInOneCellGap,
            isDefault: true,
            isForced: true,
            hasHint: true,
            defaultHintValues: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        })
        sudoku.updateBoardPreset("task", [174, 176, 201, 203, 228, 230], 0);
        let pairs = [
            [246, 300], [247, 301], [248, 302], [249, 303], [250, 304],
            [251, 305], [423, 477], [424, 478], [425, 479], [426, 480], [427, 481], [428, 482], [495, 497],
            [522, 524], [549, 551], [501, 503], [528, 530], [555, 557], [573, 627], [574, 628], [575, 629],
            [579, 633], [580, 634], [581, 635], [663, 665], [690, 692], [717, 719],
        ];
        sudoku.addClues(pairs, {
            solve: Difference.solveDigitsRepeat,
            display: Difference.displayInOneCellGap,
            isDefault: false,
            isForced: true,
            hasHint: true,
        })

        let hints = {
            outsideSumOfThree: [174, 201, 228, 246, 247, 248, 249, 250, 251],
            sandwich: [176, 203, 230, 423, 424, 425, 426, 427, 428],
            xPositionValue: [477, 478, 479, 480, 481, 482, 503, 530, 557, 665, 692, 719],
            skyscraper: [627, 628, 629, 633, 634, 635, 663, 690, 717],
            firstSeenEvenOrFirstOdd: [300, 301, 302, 303, 304, 305, 495, 522, 549, 573, 574, 575],
            secondSeenOdd: [497, 524, 551, 501, 528, 555, 579, 580, 581],
        }
        sudoku.updateBoardPreset("fullBinary", hints.sandwich, (1 << 30) - 1);
        sudoku.updateBoardPreset("fullBinary", hints.outsideSumOfThree, (1 << 24) - 1);
        sudoku.updateBoardPreset("fullBinary", hints.xPositionValue, (1 << 9) - 1);
        sudoku.updateBoardPreset("fullBinary", hints.skyscraper, (1 << 9) - 1);
        sudoku.updateBoardPreset("fullBinary", hints.firstSeenEvenOrFirstOdd, (1 << 9) - 1);
        sudoku.updateBoardPreset("fullBinary", hints.secondSeenOdd, (1 << 3) - 1);

        let lineParams = {
            outsideSumOfThree: [
                [173, 3, Directions.LEFT], [200, 3, Directions.LEFT], [227, 3, Directions.LEFT],
                [219, 3, Directions.UP], [220, 3, Directions.UP], [221, 3, Directions.UP],
                [222, 3, Directions.UP], [223, 3, Directions.UP], [224, 3, Directions.UP],
            ],
            sandwich: [
                [177, 9, Directions.RIGHT], [204, 9, Directions.RIGHT], [231, 9, Directions.RIGHT],
                [396, 9, Directions.UP], [397, 9, Directions.UP], [398, 9, Directions.UP],
                [399, 9, Directions.UP], [400, 9, Directions.UP], [401, 9, Directions.UP],
            ],
            xPositionValue: [
                [504, 9, Directions.DOWN], [505, 9, Directions.DOWN], [506, 9, Directions.DOWN],
                [507, 9, Directions.DOWN], [508, 9, Directions.DOWN], [509, 9, Directions.DOWN],
                [504, 9, Directions.RIGHT], [531, 9, Directions.RIGHT], [558, 9, Directions.RIGHT],
                [666, 9, Directions.RIGHT], [693, 9, Directions.RIGHT], [720, 9, Directions.RIGHT],
            ],
            skyscraper: [
                [654, 9, Directions.DOWN], [655, 9, Directions.DOWN], [656, 9, Directions.DOWN],
                [660, 9, Directions.DOWN], [661, 9, Directions.DOWN], [662, 9, Directions.DOWN],
                [662, 9, Directions.LEFT], [689, 9, Directions.LEFT], [716, 9, Directions.LEFT],
            ],
            firstSeenEvenOrFirstOdd: [
                [327, 9, Directions.DOWN], [328, 9, Directions.DOWN], [329, 9, Directions.DOWN],
                [330, 9, Directions.DOWN], [331, 9, Directions.DOWN], [332, 9, Directions.DOWN],
                [494, 9, Directions.LEFT], [521, 9, Directions.LEFT], [548, 9, Directions.LEFT],
                [546, 9, Directions.UP], [547, 9, Directions.UP], [548, 9, Directions.UP],
            ],
            secondSeenOdd: [
                [498, 3, Directions.RIGHT], [525, 3, Directions.RIGHT], [552, 3, Directions.RIGHT],
                [500, 3, Directions.LEFT], [527, 3, Directions.LEFT], [554, 3, Directions.LEFT],
                [552, 3, Directions.UP], [553, 3, Directions.UP], [554, 3, Directions.UP],
            ],
        }

        let lines: {
            [key: string]: number[][];
        } = {
            outsideSumOfThree: [],
            sandwich: [],
            xPositionValue: [],
            skyscraper: [],
            firstSeenEvenOrFirstOdd: [],
            secondSeenOdd: [],
        }

        for (const keyStr of keys) {
            const key =  <"outsideSumOfThree" | "sandwich" | "xPositionValue" | "skyscraper" | "firstSeenEvenOrFirstOdd" | "secondSeenOdd">keyStr;
            for (let i = 0; i < hints[key].length; i++) {
                const parameters = lineParams[key][i];
                lines[key].push(Shapes.getStraightLineByDirection(parameters[0], sudoku.width, parameters[1], parameters[2]));
            }
            const constraints = {
                outsideSumOfThree: OutsideSum, sandwich: Sandwich, xPositionValue: XPositionValue, skyscraper: Skyscraper,
                firstSeenEvenOrFirstOdd: FirstSeen.firstSeenEvenOrFirstOdd, secondSeenOdd: FirstSeen.secondSeenOdd,
            };
            sudoku.addClues(lines[key], {
                solve: constraints[key].solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
                hasHint: true,
                removePriority: 2,
            }, {hintPos: hints[key]});
            // sudoku.updateBoardPreset("task", areas[key], 0);
        }

        sudoku.updateBoardPreset("task", areas.secondSeenOdd, 0);

        let forcedGivens: number[] = [
            6, 8, 34, 86, 87, 88, 89, 90, 113, 140, 141, 142, 143, 144, 171, 194, 195, 196, 197, 198, // Š
            207, 208, 209, 235, 262, 289, 316, 343, 369, 370, 371, // I
            532, 538, 559, 560, 564, 565, 586, 588, 590, 592, 613, 616, 619, 640, 646, 667, 673, 694, 700, // M
            683, 684, 685, 686, 687, 710, 714, 737, 741, 764, 768, 791, 795, 818, 822, 845, 846, 847, 848, 849, // O
            352, 358, 379, 380, 385, 406, 408, 412, 433, 436, 439, 460, 464, 466, 487, 492, 493, 514, 520 // N
        ];
        sudoku.updateBoardPreset("task", forcedGivens, 1);
        sudoku.addCustomDisplay(Normal.displayGreyBackground, forcedGivens);

        sudoku.updateBuilderTries(10, 1, 10);
        Builder.build(sudoku);
        return sudoku;
    },

    threeSideBySide6x6(variant1: InsideVariantName | "none", variant2: InsideVariantName | "none", variant3: InsideVariantName | "none", pairSolve: ClueSolve, pairDisplay: ClueDisplay, variantName: string): Sudoku {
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
            solve: pairSolve,
            display: pairDisplay,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });

        Builder.build(sudoku);
        return sudoku;
    },
};
