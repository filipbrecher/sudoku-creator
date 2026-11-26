import { Builder } from "../sudoku/builder.js";
import { Creator } from "../sudoku/creator.js";
import { Sudoku } from "../sudoku/data/sudoku.js";
import { Display } from "../sudoku/rendering/display.js";
import { Rule } from "../sudoku/rules/rule.js";
import { Solve } from "../sudoku/rules/solve.js";
import { Solver } from "../sudoku/solver.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { SudokuUtils } from "../utils/sudokuUtils.js";


export class Tournaments {

    public static getNameWithPoints(position: number | null, name: string | null, point: number | string): string {
        let cz: string;
        if (typeof point === "number") {
            switch (point) {
                case 1: cz = "bod"; break;
                case 2: case 3: case 4: cz = "body"; break;
                default: cz = "bodů";
            }
        } else {
            cz = "bodů";
        }
        if (name === null) {
            name = "normální";
        }
        let positionString = position === null ? "" : position.toString() + ") ";
        return `${positionString}${name} - ${point} ${cz}`;
    };
    
    public static turnaj1 = {
        // 60 minutes
        roundOne(copyCount: number): void {
            let creator = new Creator();
            let sudoku: Sudoku;

            let sudokus: Sudoku[] = [];
            let points: number[] = [];

            sudokus.push(Creator.get.basic(6, 6, null, "region", 2, 3));
            points.push(3);
            sudoku = Creator.get.basic(6, 6, null, "irregular", 2, 3);
            sudoku.name = "nepravidelné";
            sudokus.push(sudoku);
            points.push(5);
            sudoku = Creator.get.basic(6, 6, null, "scattered", 2, 3);
            sudoku.name = "roztroušené";
            sudokus.push(sudoku);
            points.push(6);
            sudokus.push(Creator.get.basic(6, 6, "thermometerUnoriented", "region", 2, 3, true));
            points.push(9);
            sudokus.push(Creator.get.basic(6, 6, ["offset", "quadruple"], "region", 2, 3, true, null, null, 1000));
            points.push(10);
            sudokus.push(Creator.get.basic(6, 6, "detection", "region", 2, 3));
            points.push(3);
            sudokus.push(Creator.get.basic(6, [1, 2, 3, 6, 7, 8], "romanIntersection", "region", 2, 3, true));
            points.push(6);
            sudokus.push(Creator.get.basic(6, 6, "clockface", "region", 2, 3, null, null, null, 1000, 1));
            points.push(9);
            sudokus.push(Creator.get.basic(6, 6, "killer", "region", 2, 3, true));
            points.push(7);
            sudokus.push(Creator.get.basic(6, 6, "skyscraperFirstHidden", "region", 2, 3, true, false));
            points.push(10);
            sudokus.push(Creator.get.basic(6, 6, "secondSeenEvenSecondOdd", "region", 2, 3, true, false));
            points.push(7);
            sudokus.push(Creator.get.basic(6, 6, "starProduct", "region", 2, 3, true));
            points.push(7);
            sudokus.push(Creator.get.basic(9, 9, null, "region", 3, 3, null, null, null, null, null, Rule.flags.NORMAL_TRIPLE, null, Builder.flags.TASK_REQUIRE));
            points.push(13);
            sudokus.push(Creator.get.basic(9, 9, "clone", "region", 3, 3, true, null, null, null, null, Rule.flags.NO_FLAG));
            points.push(31);
            sudokus.push(Creator.get.basic(9, 9, "geometricSequence", "irregular", 3, 3, true, null, null, null, null, Rule.flags.NO_FLAG));
            points.push(31);
            sudokus.push(Creator.get.basic(9, 9, "xPositionValue", "region", 3, 3, false, true, null, null, null, Rule.flags.NO_FLAG));
            points.push(31);
            sudokus.push(Creator.get.basic(9, 9, "nextToBiggest", "region", 3, 3, false, null, null, null, null, Rule.flags.NO_FLAG));
            points.push(31);
            sudokus.push(Creator.get.basic(9, 9, "countDifferentOnes", "region", 3, 3, false, null, null, null, null, Rule.flags.NO_FLAG));
            points.push(31);

            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points[i]);
                creator.nextSudoku = sudokus[i];
            }
            creator.setLastDimensions(6, 290, 290);

            creator.printInBatches(copyCount, true);
        },

        // 15 minutes
        sprint(copyCount: number): void {
            let creator = new Creator();

            let taskDefaults: number[][] = [
                [
                    1, 0, 0, 0, 0, 1,
                    1, 0, 0, 0, 0, 1,
                    0, 0, 1, 1, 0, 0,
                    0, 0, 1, 1, 0, 0,
                    1, 0, 0, 0, 0, 1,
                    1, 0, 0, 0, 0, 1,
                ],
                [
                    0, 1, 0, 0, 1, 0,
                    1, 0, 0, 0, 0, 1,
                    0, 0, 1, 0, 0, 0,
                    0, 0, 0, 1, 0, 0,
                    1, 0, 0, 0, 0, 1,
                    0, 1, 0, 0, 1, 0,
                ],
                [
                    0, 1, 1, 0, 0, 0,
                    0, 0, 0, 0, 0, 1,
                    0, 0, 0, 0, 0, 1,
                    1, 0, 0, 0, 0, 0,
                    1, 0, 0, 0, 0, 0,
                    0, 0, 0, 1, 1, 0,
                ],
                [
                    1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1,
                    0, 0, 0, 0, 0, 0, 0, 0,
                    1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1,
                    0, 0, 0, 0, 0, 0, 0, 0,
                    1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1,
                ],
                [
                    1, 0, 0, 0, 0, 0, 0, 1,
                    0, 1, 1, 0, 0, 1, 1, 0,
                    0, 1, 0, 1, 1, 0, 1, 0,
                    0, 0, 1, 0, 0, 1, 0, 0,
                    0, 0, 1, 0, 0, 1, 0, 0,
                    0, 1, 0, 1, 1, 0, 1, 0,
                    0, 1, 1, 0, 0, 1, 1, 0,
                    1, 0, 0, 0, 0, 0, 0, 1,
                ],
                [
                    1, 1, 0, 1, 0, 1, 0, 0, 1,
                    1, 0, 0, 0, 0, 1, 0, 0, 0,
                    1, 1, 0, 1, 0, 1, 0, 0, 1,
                    1, 0, 0, 1, 0, 1, 1, 0, 1,
                    0, 0, 0, 0, 0, 0, 0, 0, 0,
                    0, 1, 0, 1, 1, 0, 0, 1, 0,
                    1, 0, 0, 1, 0, 1, 0, 0, 1,
                    0, 1, 0, 1, 1, 0, 0, 1, 0,
                    1, 0, 0, 1, 0, 0, 0, 0, 1,
                ],
            ];
            let params: [number, number, number, number, boolean, boolean][] = [ // [size, fullBinary, subHeight, subWidth, isDiagonal, taskRequire]
                [6, 63, 2, 3, false, false],
                [6, 63, 2, 3, false, false],
                [6, 63, 2, 3, true, false],
                [8, 255, 2, 4, false, true],
                [8, 255, 2, 4, false, true],
                [9, 511, 3, 3, false, true],
            ];
            let points: number[] = [
                2, 3, 5, 12, 12, 18
            ]
            let heights: number[] = [
                200, 200, 200, 300, 300, 300
            ];
            for (let i = 0; i < taskDefaults.length; i++) {
                let sudoku = Creator.get.normal.withSetGivens(...params[i], taskDefaults[i]);
                if (i === 5) {
                    sudoku.name = "FILIP";
                }
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points[i]);
                creator.nextSudoku = sudoku;
                creator.setLastDimensions(1, heights[i], null);
            }

            let lines: number[][][] = [
                [
                    [0, 9], [9, 18], [0, 10], [9, 10], [9, 19], [18, 19],
                    [3, 4], [3, 12], [4, 13], [12, 13], [12, 21], [12, 22],
                    [6, 7], [6, 15], [15, 16], [15, 24], [24, 25],
                    [28, 29], [28, 37], [37, 46], [46, 47],
                    [31, 40], [32, 41], [40, 41], [40, 49], [41, 50],
                    [34, 35], [43, 44], [52, 53], [34, 43], [43, 52],
                    [57, 58], [57, 66], [58, 67], [66, 67], [66, 75], [66, 76],
                ],
            ];
            for (let i = 0; i < lines.length; i++) {
                let sudoku = Creator.get.nonconsecutive.byLines99region33(lines[i]);
                sudoku.name = "BRECHER - " + sudoku.name;
                sudoku.name = "7) " + sudoku.name + " - 23 bodů";
                creator.nextSudoku = sudoku;
            }
            creator.setLastDimensions(lines.length, 300, null);

            creator.printInBatches(copyCount, true);
        },

        // 42 minutes
        variantRound(copyCount: number): void {
            let creator = new Creator();

            let sudokus: Sudoku[] = [];
            let heights: number[] = [];
            let points: number[] = [];

            sudokus.push(Creator.get.variations.doubleSkyscraper(5, 1));
            heights.push(220);
            points.push(12);
            sudokus.push(Creator.get.variations.halvedSquares(6));
            heights.push(300);
            points.push(10);
            sudokus.push(Creator.get.variations.splitSquares(6));
            heights.push(300);
            points.push(12);
            sudokus.push(Creator.get.variations.nonconsecutiveSpiral(9));
            heights.push(300);
            points.push(23);
            sudokus.push(Creator.get.variations.parquet(9, false))
            heights.push(290);
            points.push(17);
            sudokus.push(Creator.get.variations.suguru(5, 5, 1, 5, 1000));
            heights.push(290);
            points.push(3);
            sudokus.push(Creator.get.variations.suguru(10, 10, 2, 6, 1000));
            heights.push(280);
            points.push(11);
            sudokus.push(Creator.get.variations.japaneseArrows(4, 4, 2000, 1, 3));
            heights.push(300);
            points.push(4);
            sudokus.push(Creator.get.variations.japaneseArrows(6, 6, 2000, 1, 3));
            heights.push(300);
            points.push(10);
            sudokus.push(Creator.get.variations.shifted(9));
            heights.push(300);
            points.push(15);
            sudokus.push(Creator.get.figural.beer10x10());
            heights.push(280);
            points.push(21);
            sudokus.push(Creator.get.figural.mario16x12());
            heights.push(900);
            points.push(42);

            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points[i]);
                creator.nextSudoku = sudokus[i];
                creator.setLastDimensions(1, heights[i], null);

            }

            creator.printInBatches(copyCount, true);
        },

        // 30 minutes
        roundFour(copyCount: number): void {
            let creator = new Creator();

            let sudoku = Creator.get.mashup.clump19x19();
            sudoku.name = Tournaments.getNameWithPoints(1, sudoku.name, "45+15");
            creator.nextSudoku = sudoku;

            let left = 2;
            while (left > 0) {
                let sudoku = Creator.get.fourConnected.random6666();
                if (sudoku !== null) {
                    sudoku.name = `${2 - left + 2}) ${sudoku.name} - 10+10+10+10+5 bodů`;
                    creator.nextSudoku = sudoku;
                    left--;
                }
            }
            creator.setLastDimensions(2, 415, null);

            creator.printInBatches(copyCount, true, true);
        },

        // racing against each other with 2 minute timers with 2 seconds bronstein leeway
        roundFive(peopleCount: number): void {
        let sudokuCount = (peopleCount * (peopleCount - 1)) / 2;
        let sudoku: Sudoku;

        let creator = new Creator();
        for (let i = 0; i < sudokuCount; i++) {
            sudoku = Creator.get.basic(6, 6, null, "region", 2, 3, null, null, null, null, null, Rule.flags.NO_FLAG);
            sudoku.name = `${i + 1}) 6x6`;
            creator.nextSudoku = sudoku;
        }
        for (let i = 0; i < sudokuCount; i++) {
            sudoku = Creator.get.basic(9, 9, null, "region", 3, 3, null, null, null, null, null, Rule.flags.NO_FLAG);
            sudoku.name = `${i + 1}) 9x9`;
            creator.nextSudoku = sudoku;
        }
        creator.setLastDimensions(sudokuCount * 2, 450, null);

        creator.printInBatches(2, true);
    },
    };

    public static turnaj2 = {
        // 60 minutes - basic
        roundOne(copyCount: number): void {
            let creator = new Creator();
            let sudoku: Sudoku;
            let sudokus: Sudoku[] = [];
            let points: number[] = [];

            sudokus.push(Creator.get.basic(6, 6, "offset", "irregular", null, null, null, null, null, 500, 3));
            points.push(15);
            sudokus.push(Creator.get.basic(6, 6, "differencePyramid", "region", 2, 3));
            points.push(8);
            sudokus.push(Creator.get.basic(6, 6, "skyscraperFirstHidden", "none", null, null, true, false));
            points.push(11);
            sudokus.push(Creator.get.basic(6, 6, ["even", "difference"], "region", 2, 3, true));
            points.push(8);
            sudoku = Creator.get.basic(6, 6, "clone", "region", 2, 3, true, null, null, null, 5);
            sudoku.addBinaryDisplay(Display.binary.default.displayMapped, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), ["A", "B", "C", "D", "E", "F"]);
            sudoku.name = "A-F písmenné klony";
            sudokus.push(sudoku);
            points.push(8);
            sudokus.push(Creator.get.basic(6, [1,2,3,4,8,16], "kropki", "region", 2, 3, null, null, null, null, 5));
            points.push(6);
            sudokus.push(Creator.get.variations.lowerUpperEstimate(9, "region", 3, 3, false, false));
            points.push(38);
            sudokus.push(Creator.get.basic(9, 9, "neighbors2", "region", 3, 3, false, true, true, 1000, null, null, Solver.flags.CHILD_STRATEGY));
            points.push(45);
            sudokus.push(Creator.get.basic(9, 9, ["countDifferentOnes", "killerRepeat"], "region", 3, 3, true, null, null, 1000));
            points.push(23);
            sudokus.push(Creator.get.basic(9, 9, "renban", "region", 3, 3, true, null, null, 1000));
            points.push(34);
            sudoku = Creator.get.basic(9, 9, "antiknight", "region", 3, 3, false, null, null, 1000);
            sudoku.addBinaryDisplay(Display.binary.default.displayMapped, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), ["C", "D", "I", "J", "O", "Q", "U", "V", "Y"]);
            sudoku.name = "(CDIJOQUVY) písmenný antiknight";
            sudokus.push(sudoku);
            points.push(29);
            sudokus.push(Creator.get.basic(9, 9, "starProduct", "region", 3, 3, true, null, null, 1000));
            points.push(19);
            sudokus.push(Creator.get.basic(9, [2,3,4,9,10,11,12,13,14], ["mines", "nonconsecutive"], "region", 3, 3, false, null, null, 20000, 8));
            points.push(45);
            sudokus.push(Creator.get.basic(9, 9, "childSudoku", "region", 3, 3, false, null, null, 1000, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY));
            points.push(38);
            sudoku = Creator.get.figural.knight16x16();
            sudoku.addBinaryDisplay(Display.binary.default.displayMapped, ArrayUtils.createArray1dIncremented(sudoku.board.fullBinaries.length, 0, 1), ["OŘ", "LÓ", "AT", "马", "馬", "말"]);
            sudoku.name = "(OŘ LÓ AT 马 馬 말) slovní antiknight bez řádků a sloupců";
            sudokus.push(sudoku);
            points.push(30);

            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points[i]);
                creator.nextSudoku = sudokus[i];
                if (i < 6) {
                    creator.setLastDimensions(1, 230, 230);
                } else if (i < 8) {
                    creator.setLastDimensions(1, 340, 340);
                } else if (i < 14) {
                    if (i===13) {
                        creator.setLastDimensions(1, 330, 460);
                        continue;
                    }
                    creator.setLastDimensions(1, 290, 290);
                } else {
                    creator.setLastDimensions(1, 670, 670);
                }
            }

            creator.printInBatches(copyCount, true);
        },

        // 15 minutes - sprint
        roundTwo(copyCount: number): void {
            let creator = new Creator();

            let taskDefaults: number[][] = [
            [
                0, 1, 0, 0,
                0, 0, 0, 1,
                1, 0, 0, 0,
                0, 0, 1, 0,
            ],
            [
                1, 0, 0, 1, 0, 0,
                1, 0, 0, 1, 0, 0,
                0, 1, 0, 0, 1, 0,
                0, 1, 0, 0, 1, 0,
                0, 0, 1, 0, 0, 1,
                0, 0, 1, 0, 0, 1,
            ],
            [
                0, 1, 0, 0, 1, 0,
                1, 1, 0, 0, 1, 1,
                0, 0, 0, 0, 0, 0,
                1, 0, 0, 0, 0, 1,
                1, 0, 0, 0, 0, 1,
                0, 1, 1, 1, 1, 0,
            ],
            [
                1, 0, 0, 1, 1, 1, 0, 0, 1,
                0, 1, 1, 0, 0, 0, 1, 1, 1,
                0, 1, 1, 0, 1, 0, 0, 0, 1,
                1, 0, 0, 1, 0, 0, 1, 0, 0,
                1, 0, 1, 0, 1, 1, 0, 0, 1,
                1, 0, 0, 0, 1, 1, 0, 1, 0,
                0, 1, 0, 1, 0, 0, 1, 0, 0,
                0, 1, 0, 0, 0, 1, 0, 1, 0,
                1, 1, 1, 0, 1, 0, 0, 0, 1,
            ],
            [
                0, 1, 0, 1, 0, 1, 0, 1, 0,
                1, 0, 1, 0, 1, 0, 1, 0, 1,
                0, 1, 0, 0, 0, 0, 0, 1, 0,
                1, 0, 0, 1, 1, 1, 0, 0, 1,
                0, 1, 0, 1, 0, 1, 0, 1, 0,
                1, 0, 0, 1, 1, 1, 0, 0, 1,
                0, 1, 0, 0, 0, 0, 0, 1, 0,
                1, 0, 1, 0, 1, 0, 1, 0, 1,
                0, 1, 0, 1, 0, 1, 0, 1, 0,
            ],
        ];
            let params: [number, number, number, number, boolean, boolean][] = [ // [size, fullBinary, subHeight, subWidth, isDiagonal, taskRequire]
                [4, 15, 2, 2, false, false],
                [6, 63, 2, 3, false, false],
                [6, 63, 2, 3, false, false],
                [9, 511, 3, 3, false, false],
                [9, 511, 3, 3, true, false],
            ];
            let points: number[] = [
                1, 6, 6, 6, 9
            ]
            let heights: number[] = [
                200, 200, 200, 300, 300
            ];
            let mapping: [boolean, string, string[], string][] = [
                [true, "↖↗↘↙", ["↖", "↗", "↘", "↙"], "šipkové"], [true, "日白目自皿血", ["日", "白", "目", "自", "皿", "血"], "znakové"],
                [true, "土上止正比北", ["土", "上", "止", "正", "比", "北"], "znakové"], [false, "", [], "normální"], [false, "", [], "diagonální"]
            ];
            for (let i = 0; i < taskDefaults.length; i++) {
                let sudoku = Creator.get.normal.withSetGivens(...params[i], taskDefaults[i]);
                let name = (mapping[i][0] ? `(${mapping[i][1]}) ` : "") + mapping[i][3];
                sudoku.name = Tournaments.getNameWithPoints(i + 1, name, points[i]);
                if (mapping[i][0]) {
                    sudoku.addBinaryDisplay(Display.binary.default.displayMapped, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), mapping[i][2]);
                }
                creator.nextSudoku = sudoku;
                creator.setLastDimensions(1, heights[i], null);
            }

            let sudokus: Sudoku[] = [];


            sudokus.push(Creator.get.variations.multidimensional(3, 3, false));
            points.push(2);
            heights.push(560);
            sudokus.push(Creator.get.variations.lowerUpperEstimate(6, "irregular", 6, 6, false, false));
            points.push(8);
            heights.push(200);
            sudokus.push(Creator.get.variations.duodoku(6, true, 2, 3));
            points.push(6);
            heights.push(200);
            sudokus.push(Creator.get.variations.halvedSquares(4, false));
            points.push(2);
            heights.push(200);
            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                sudoku.name = Tournaments.getNameWithPoints(i + taskDefaults.length + 1, sudoku.name, points[i + taskDefaults.length]);
                creator.nextSudoku = sudoku;
                creator.setLastDimensions(1, heights[i + taskDefaults.length], null);
            }

            creator.printInBatches(copyCount, true);
        },

        // 45 minutes - four variant and clump
        roundThree(copyCount: number): void {
            let creator = new Creator();

            // let sudoku = Creator.get.mashup.clump25x19();
            // sudoku.name = Tournaments.getNameWithPoints(1, sudoku.name, "70+10");
            // creator.nextSudoku = sudoku;
            // creator.setLastDimensions(1, 950, 690);

            let left = 2;
            while (left > 0) {
                let sudoku = Creator.get.fourConnected.random6666();
                if (sudoku !== null) {
                    sudoku.name = `${2 - left + 2}) ${sudoku.name} - 10+10+5+5 bodů`;
                    creator.nextSudoku = sudoku;
                    left--;
                }
            }
            creator.setLastDimensions(2, 415, null);

            creator.printInBatches(copyCount, true, true);
        },

        // 15 minutes - inserted logic
        roundFour(copyCount: number): void {
            let creator = new Creator();

            let sudokus: Sudoku[] = [];
            let points: number[] = [];
            let heights: number[] = [];

            sudokus.push(Creator.get.variations.doubleSkyscraper(4, 1));
            points.push(6);
            heights.push(700);
            sudokus.push(Creator.get.basic(6, 6, "skyscraper", "none", null, null, true, false));
            points.push(13);
            heights.push(220);
            sudokus.push(Creator.get.variations.mokunarabe(8, 8, "sanmoku", true, true, 7))
            points.push(5);
            heights.push(220);
            sudokus.push(Creator.get.variations.mokunarabe(8, 8, "sanmoku", false, true, 3))
            points.push(3);
            heights.push(220);
            sudokus.push(Creator.get.variations.mokunarabe(8, 8, "yonmoku", true, true, 3))
            points.push(6);
            heights.push(220);
            sudokus.push(Creator.get.variations.mokunarabe(8, 8, "gomoku", true, true, 3))
            points.push(6);
            heights.push(220);
            sudokus.push(Creator.get.variations.suguru(8, 8, 2, 5, 1000, true));
            points.push(8);
            heights.push(220);
            sudokus.push(Creator.get.variations.suguru(8, 8, 5, 6, 1000, false));
            points.push(8);
            heights.push(220);
            sudokus.push(Creator.get.variations.japaneseArrows(5, 5, 1000, 1, 4));
            points.push(4);
            heights.push(220);
            sudokus.push(Creator.get.variations.japaneseArrows(7, 7, 1000, 4, 5));
            points.push(9);
            heights.push(220);


            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points[i]);
                creator.nextSudoku = sudokus[i];
                creator.setLastDimensions(1, heights[i], heights[i]);
            }

            creator.printInBatches(copyCount, true);
        },

        // racing against each other with 2 minute timers with 2 seconds bronstein leeway
        roundFive(peopleCount: number): void {
            let sudokuCount = (peopleCount * (peopleCount - 1)) / 2;
            let sudoku: Sudoku;

            let creator = new Creator();
            for (let i = 0; i < sudokuCount; i++) {
                sudoku = new Sudoku(6, 6);
                let normalRegs = SudokuUtils.addNormalRegions(sudoku, 0, 63, 6, 6, "region", 2, 3, null, Rule.flags.NO_FLAG);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), 6, 6, normalRegs, "antiknight", false, false);
                sudoku.updateGivens("binaries", 8, null);
                Builder.build(sudoku);
                sudoku.name = `${i + 1}) 6x6 antiknight`;
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < sudokuCount; i++) {
                sudoku = Creator.get.basic(9, 9, null, "region", 3, 3, null, null, null, null, null, Rule.flags.NO_FLAG);
                sudoku.name = `${i + 1}) 9x9`;
                creator.nextSudoku = sudoku;
            }
            creator.setLastDimensions(sudokuCount * 2, 450, null);

            creator.printInBatches(2, true);
        },
    };

    public static turnaj3 = {
        // 30 minutes - normal difficulty round TODO
        roundOne(copyCount: number): void {
            let creator = new Creator();
            let sudoku: Sudoku;
            let sudokus: Sudoku[] = [];

            sudoku = Creator.get.basic(9, 9, null, "region", 3, 3);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "skyscraper", "region", 3, 3, false, true, false, null, {min: 15, max: null});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "neighbors5", "region", 3, 3, true, false);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "meanArrow", "region", 3, 3, true, null, false, null, {min: 25, max: null});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "renban", "region", 3, 3, true, null, false, null, {min: 25, max: null});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "xSum", "region", 3, 3, false, true, false, null, {min: 5, max: null});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "quadruple", "region", 3, 3, true);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "firstSeenEvenFirstOdd", "region", 3, 3, false, true, false, null, {min: 5, max: null});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "differencePyramid", "region", 3, 3, true, null, false, null, {min: 27, max: null});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "sum", "region", 3, 3, true);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "XV", "region", 3, 3, false, true, false, null, {min: 6, max: null});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "thermometerUnoriented", "region", 3, 3, true, null, false, null, {min: 22, max: null});
            sudokus.push(sudoku);

            sudoku = Creator.get.basic(9, 9, null, "irregular", null, null, false, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "killer", "region", 3, 3, true, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "neighbors2", "region", 3, 3, false, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "sumOrDifferencePyramid", "region", 3, 3, true, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "clockface", "region", 3, 3, false, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
            sudokus.push(sudoku);
            sudoku = Creator.get.basic(9, 9, "starProduct", "irregular", 3, 3, false, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
            sudokus.push(sudoku);

            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                let points = i < 12 ? 12 : 36;
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points);
                creator.nextSudoku = sudokus[i];
                if (i < 100) {
                    creator.setLastDimensions(1, 300, 300);
                } else {
                    creator.setLastDimensions(1, 670, 670);
                }
            }

            creator.printInBatches(copyCount, true);
        },

        // 15 minutes - some quick easy and fun puzzles
        roundTwo(copyCount: number): void {

            let creator = new Creator();

            let taskDefaults: number[][] = [
                [
                    0, 0, 1, 1, 0, 0,
                    0, 1, 1, 1, 0, 0,
                    1, 0, 1, 1, 0, 0,
                    0, 0, 1, 1, 0, 0,
                    0, 0, 1, 1, 0, 0,
                    0, 1, 1, 1, 1, 0,
                ],
                [
                    0, 0, 1, 1, 0, 0,
                    0, 1, 0, 1, 1, 0,
                    0, 0, 0, 1, 1, 0,
                    0, 0, 1, 1, 0, 0,
                    0, 1, 1, 0, 0, 0,
                    1, 1, 1, 1, 1, 0,
                ],
                [
                    0, 0, 1, 1, 0, 0,
                    0, 1, 0, 0, 1, 0,
                    0, 0, 0, 1, 0, 0,
                    0, 0, 0, 0, 1, 0,
                    0, 1, 0, 0, 1, 0,
                    0, 0, 1, 1, 0, 0,
                ],
                [
                    1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1,
                    1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1,
                    1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1,
                    1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1,
                ],
                [
                    1, 0, 0, 1, 1, 1, 1, 1, 1,
                    0, 1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 1, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 1, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1, 0,
                    0, 1, 0, 1, 0, 1, 1, 1, 0,
                    0, 1, 0, 1, 0, 1, 0, 1, 0,
                    1, 1, 1, 1, 1, 1, 0, 0, 1,
                ],
            ];
            let params: [number, number, number, number, boolean, boolean][] = [ // [size, fullBinary, subHeight, subWidth, isDiagonal, taskRequire]
                [6, 63, 2, 3, false, false],
                [6, 63, 2, 3, false, false],
                [6, 63, 2, 3, false, false],
                [8, 255, 2, 4, false, false],
                [9, 511, 3, 3, false, false],
            ];
            let points: number[] = [
                3, 3, 3, 5, 12
            ]
            let heights: number[] = [
                170, 170, 170, 280, 280
            ];
            let mapping: [boolean, string, string[], string][] = [
                [true, "1 ¹ ႞ ① ⑴ ⺅", ["1", "¹", "႞", "①", "⑴", "⺅"], "jedna"],
                [true, "2 ² ↊ ➁ ⑵ ೩", ["2", "²", "↊", "➁", "⑵", "೩"], "dva"],
                [true, "3 ³ ↋ ③ ⑶ ३", ["3", "³", "↋", "③", "⑶", "३"], "tři"],
                [true, "✶ ⧠ ∰ ⋰ ⅏ ⎳ Ω Ñ", ["✶", "⧠", "∰", "⋰", "⅏", "⎳", "Ω", "Ñ"], "lehká"],
                [true, "⸺ │ ╲ ╱ 〈 〲 〉 〢 〣", ["⸺", "│", "╲", "╱", "〈", "〲", "〉", "〢", "〣"], "čáry"],
            ];

            let symbolSets: string[] = [
                "Ⓡ⧳␠⏞ⱇ", "⢤╢⩨⌱⛷", "ⵕ❼⫡♆⸕", "ⓁↃ⼇┶⮆", "≿™◅⚦⟢", "⦗⚕◱⫾⛠"
            ];
            for (let i = 0; i < 6; i++) {
                let sudoku = Creator.get.basic(5, 5, null, "irregular");
                sudoku.name = `(${symbolSets[i][0]} ${symbolSets[i][1]} ${symbolSets[i][2]} ${symbolSets[i][3]} ${symbolSets[i][4]}) normální`;
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, 3);
                sudoku.addBinaryDisplay(
                    Display.binary.default.displayMapped,
                    ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                    [...symbolSets[i]]
                );
                creator.nextSudoku = sudoku;
                creator.setLastDimensions(1, 170, null);
            }

            for (let i = 0; i < taskDefaults.length; i++) {
                let sudoku = Creator.get.normal.withSetGivens(...params[i], taskDefaults[i]);
                let name = (mapping[i][0] ? `(${mapping[i][1]}) ` : "") + mapping[i][3];
                sudoku.name = Tournaments.getNameWithPoints(i + 6 + 1, name, points[i]);
                if (mapping[i][0]) {
                    sudoku.addBinaryDisplay(Display.binary.default.displayMapped, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), mapping[i][2]);
                }
                creator.nextSudoku = sudoku;
                creator.setLastDimensions(1, heights[i], null);
            }

            creator.printInBatches(copyCount, true);
        },

        // 50 minutes - puzzles combined from multiples sudokus and easy puzzles with weird values inside
        roundThree(copyCount: number): void {
            let creator = new Creator();
            let sudoku: Sudoku | null;
            let sudokus: Sudoku[] = [];
            let points: (number | string)[] = [];

            sudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3, null, null, null, null, null, Rule.flags.NO_FLAG);
            sudoku.addBinaryDisplay(
                Display.binary.default.displayMapped,
                ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                ["﷽", "𒐫", "𒈙", "⸻", "꧅", "ဪ", "௵", "௸", "‱"]
            );
            sudoku.name = "(﷽ 𒐫 𒈙 ⸻ ꧅ ဪ) antiknight";
            sudokus.push(sudoku);
            points.push(10);

            sudoku = Creator.get.basic(5, 5, "clone", "none", null, null, true, false, false, null, null, Rule.flags.NO_FLAG);
            sudoku.addBinaryDisplay(
                Display.binary.default.displayMapped,
                ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                ["ඞ", "ᑈ", "㋡", "〠", "᧫"]
            );
            sudoku.name = "(ඞ ᑈ ㋡ 〠 ᧫) klony";
            sudokus.push(sudoku);
            points.push(5);

            sudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3, false, null, null, null, null, Rule.flags.NAKED_SINGLE);
            sudoku.addBinaryDisplay(
                Display.binary.default.displayMapped,
                ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                ["⺌", "㋉", "㌧", "㉛", "𒊹", "𒆳"]
            );
            sudoku.name = "(⺌ ㋉ ㌧ ㉛ 𒊹 𒆳) diagonální, pouze naked single";
            sudokus.push(sudoku);
            points.push(8);

            sudoku = Creator.get.basic(6, [1, 2, 3, 4, 5, 7], "arithmeticSequence", "region", 2, 3, true,null, null, null, null, Rule.flags.NO_FLAG);
            sudokus.push(sudoku);
            points.push(11);

            sudoku = Creator.get.basic(6, 4, "antiferz", "none", null, null, false,null, null, null, null, Rule.flags.NO_FLAG);
            sudoku.name = "(1-4) antiferz(1-1)"
            sudokus.push(sudoku);
            points.push(7);

            sudoku = Creator.get.basic(6, [1, 3, 5], "quadSum", "region", 2, 3, null, null, null, null, null, Rule.flags.NO_FLAG);
            sudokus.push(sudoku);
            points.push(6);

            sudoku = Creator.get.basic(6, [2, 3], "xSum", "irregular", null, null, false, false);
            sudokus.push(sudoku);
            points.push(6);

            sudoku = Creator.get.basic(6, [1, 2, 3, 5, 8, 13], "firstPairOfSameParitySum", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG);
            sudokus.push(sudoku);
            points.push(12);

            sudoku = Creator.get.basic(4, [1, 3, 4, 7, 9], "prime", "none", null, null, false, false, null, null, null, Rule.flags.NO_FLAG);
            sudokus.push(sudoku);
            points.push(3);

            sudoku = Creator.get.basic(6, [1, 2, 3, 7, 8, 9], "offset", "region", 2, 3, false, null, null, null, null, Rule.flags.NO_FLAG);
            sudokus.push(sudoku);
            points.push(8);

            sudoku = Creator.get.mashup.threeSideBySide6x6("killerRepeat", "japaneseArrowDiagonal", "extraRegion", Solve.pair.sum.solveDigitsRepeat, Display.orthogonal.sum.displayInOneCellGap, "sum");
            sudokus.push(sudoku);
            points.push("5 + 5 + 5");

            sudokus.push(Creator.get.figural.fish12x12());
            points.push(20);

            for (let i = 0; i < 2; i++) {
                sudoku = null;
                while (sudoku === null) {
                    sudoku = Creator.get.fourConnected.random6666();
                }
                sudokus.push(sudoku);
                points.push("14+14+9+9");
            }

            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points[i]);
                creator.nextSudoku = sudokus[i];
                if (i < 1) {
                    creator.setLastDimensions(1, 300, 700);
                    creator.setLastRelativeSizes(1, { height: 2, width: 9 });
                } else if (i < 10) {
                    creator.setLastDimensions(1, 210, null);
                } else if (i < 12) {
                    creator.setLastDimensions(1, 660, null);
                } else if (i < 14) {
                    creator.setLastDimensions(1, 430, null);
                }
            }

            creator.printInBatches(copyCount, true);
        },

        // 15 minutes - logic
        roundFour(copyCount: number): void {
            let creator = new Creator();
            let sudoku: Sudoku | null;
            let sudokus: Sudoku[] = [];
            let points: (number | string)[] = [];

            sudoku = Creator.get.variations.suguru(9, 9, 4, 6, 100, true);
            sudokus.push(sudoku);
            points.push(7);

            sudoku = Creator.get.variations.mokunarabe(10, 10, "sanmoku", true, false, 3);
            sudokus.push(sudoku);
            points.push(3);

            sudoku = Creator.get.variations.mokunarabe(10, 10, "sanmoku", true, false, 7);
            sudokus.push(sudoku);
            points.push(1);

            sudoku = Creator.get.variations.mokunarabe(20, 5, "sanmoku", true, true, 7);
            sudokus.push(sudoku);
            points.push(30);

            sudoku = Creator.get.variations.mokunarabe(10, 10, "yonmoku", true, true, 3);
            sudokus.push(sudoku);
            points.push(12);

            sudoku = Creator.get.variations.mokunarabe(10, 20, "yonmoku", true, true, 7);
            sudokus.push(sudoku);
            points.push(6);

            for (let i = 0; i < 6; i++) {
                sudoku = Creator.get.variations.japaneseArrows(4, 4, 1000, 4, Math.floor(Math.random() * 2) + 2);
                sudokus.push(sudoku);
                points.push(1);
            }

            for (let i = 0; i < sudokus.length; i++) {
                let sudoku = sudokus[i];
                sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, points[i]);
                creator.nextSudoku = sudokus[i];
                if (i < 1) {
                    creator.setLastDimensions(1, 200, null);
                } else if (i < 3) {
                    creator.setLastDimensions(1, 210, null);
                } else if (i < 4) {
                    creator.setLastDimensions(1, 300, 700);
                    creator.setLastRelativeSizes(1, { height: 1, width: 9 });
                } else if (i < 5) {
                    creator.setLastDimensions(1, 210, null);
                } else if (i < 6) {
                    creator.setLastDimensions(1, 240, 480);
                } else {
                    creator.setLastDimensions(1, 110, null);
                }
            }

            creator.printInBatches(copyCount, true);
        },

        // racing against each other
        roundFive(peopleCount: number): void {
            let sudokuCount = (peopleCount * (peopleCount - 1)) / 2;
            let sudoku: Sudoku;

            let creator = new Creator();
            for (let i = 0; i < sudokuCount; i++) {
                sudoku = new Sudoku(6, 6);
                let normalRegs = SudokuUtils.addNormalRegions(sudoku, 0, 63, 6, 6, "region", 2, 3, null, Rule.flags.NO_FLAG);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), 6, 6, normalRegs, "antiking", false, false);
                sudoku.updateGivens("binaries", 8, null);
                Builder.build(sudoku);
                sudoku.name = `${i + 1}) 6x6 antiking`;
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < sudokuCount; i++) {
                sudoku = Creator.get.basic(9, 9, null, "region", 3, 3, null, null, null, null, null, Rule.flags.NO_FLAG);
                sudoku.name = `${i + 1}) 9x9`;
                creator.nextSudoku = sudoku;
            }
            creator.setLastDimensions(sudokuCount * 2, 450, null);

            creator.printInBatches(2, true);
        },
    };

    public static turnaj4 = {

        // quick and easy puzzles
        roundTwo(copyCount: number): void {

            let creator = new Creator();

            let symbolSets: string[] = [
                "⑨ⷉ⽫⋂≸", "⌦⎣ⷁ⩪⏔ⷭ", "☲⑶ⴤ⁆☛", "⭰ⱍⶩⷨ⏣⧦", "⥦↰ₜ⭽⣗", "័ώਚᦚౡ",
                "ꕻ㱦⠞蚇砦", "ሄ⼷쳀珬亓", "꜂फ़尙ᖵɆ", "ǋ྅沴⏬㍝", "ಥ슿𐎅⤯𐋋", "⛬⛁⌏凤ṹ"
            ];
            for (let i = 0; i < symbolSets.length; i++) {
                let sudoku = Creator.get.basic(5, 5, null, "irregular");
                sudoku.name = `${symbolSets[i][0]} ${symbolSets[i][1]} ${symbolSets[i][2]} ${symbolSets[i][3]} ${symbolSets[i][4]}`;
                // sudoku.name = Tournaments.getNameWithPoints(i + 1, sudoku.name, 3);
                sudoku.addBinaryDisplay(
                    Display.binary.default.displayMapped,
                    ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                    [...symbolSets[i]]
                );
                creator.nextSudoku = sudoku;
                creator.setLastDimensions(1, 170, null);
            }

            creator.printInBatches(copyCount, true);
        },
    };
}
