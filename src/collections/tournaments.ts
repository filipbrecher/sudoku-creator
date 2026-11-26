import { Sum } from "../constraints/pair/sum.js";
import { Creator } from "../creation/creator.js";
import { SudokuUtils } from "../creation/sudokuUtils.js";
import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { Sudoku } from "../model/sudoku.js";
import { Display } from "../rendering/display.js";
import { Rule } from "../rules/rule.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Variants } from "../variants/index.js";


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

            sudokus.push(Creator.get.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3}));
            points.push(3);
            sudoku = Creator.get.basic({size: 6, regionType: "irregular", subHeight: 2, subWidth: 3});
            sudoku.name = "nepravidelné";
            sudokus.push(sudoku);
            points.push(5);
            sudoku = Creator.get.basic({size: 6, regionType: "scattered", subHeight: 2, subWidth: 3});
            sudoku.name = "roztroušené";
            sudokus.push(sudoku);
            points.push(6);
            sudokus.push(Creator.get.basic({size: 6, rules: "thermometerUnoriented", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true}));
            points.push(9);
            sudokus.push(Creator.get.basic({size: 6, rules: ["offset", "quadruple"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, solutionTries: 1000}));
            points.push(10);
            sudokus.push(Creator.get.basic({size: 6, rules: "detection", regionType: "region", subHeight: 2, subWidth: 3}));
            points.push(3);
            sudokus.push(Creator.get.basic({size: 6, binarySize: [1, 2, 3, 6, 7, 8], rules: "romanIntersection", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true}));
            points.push(6);
            sudokus.push(Creator.get.basic({size: 6, rules: "clockface", regionType: "region", subHeight: 2, subWidth: 3, solutionTries: 1000, givens: 1}));
            points.push(9);
            sudokus.push(Creator.get.basic({size: 6, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true}));
            points.push(7);
            sudokus.push(Creator.get.basic({size: 6, rules: "skyscraperFirstHidden", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false}));
            points.push(10);
            sudokus.push(Creator.get.basic({size: 6, rules: "secondSeenEvenSecondOdd", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false}));
            points.push(7);
            sudokus.push(Creator.get.basic({size: 6, rules: "starProduct", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true}));
            points.push(7);
            sudokus.push(Creator.get.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3, ruleFlags: Rule.flags.NORMAL_TRIPLE, builderFlags: Builder.flags.TASK_REQUIRE}));
            points.push(13);
            sudokus.push(Creator.get.basic({size: 9, rules: "clone", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, ruleFlags: Rule.flags.NO_FLAG}));
            points.push(31);
            sudokus.push(Creator.get.basic({size: 9, rules: "geometricSequence", regionType: "irregular", subHeight: 3, subWidth: 3, noGivens: true, ruleFlags: Rule.flags.NO_FLAG}));
            points.push(31);
            sudokus.push(Creator.get.basic({size: 9, rules: "xPositionValue", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: true, ruleFlags: Rule.flags.NO_FLAG}));
            points.push(31);
            sudokus.push(Creator.get.basic({size: 9, rules: "nextToBiggest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, ruleFlags: Rule.flags.NO_FLAG}));
            points.push(31);
            sudokus.push(Creator.get.basic({size: 9, rules: "countDifferentOnes", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, ruleFlags: Rule.flags.NO_FLAG}));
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
            sudoku = Creator.get.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3, ruleFlags: Rule.flags.NO_FLAG});
            sudoku.name = `${i + 1}) 6x6`;
            creator.nextSudoku = sudoku;
        }
        for (let i = 0; i < sudokuCount; i++) {
            sudoku = Creator.get.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3, ruleFlags: Rule.flags.NO_FLAG});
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

            sudokus.push(Creator.get.basic({size: 6, rules: "offset", regionType: "irregular", solutionTries: 500, givens: 3}));
            points.push(15);
            sudokus.push(Creator.get.basic({size: 6, rules: "differencePyramid", regionType: "region", subHeight: 2, subWidth: 3}));
            points.push(8);
            sudokus.push(Creator.get.basic({size: 6, rules: "skyscraperFirstHidden", regionType: "none", noGivens: true, outsideCluesAreForced: false}));
            points.push(11);
            sudokus.push(Creator.get.basic({size: 6, rules: ["even", "difference"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true}));
            points.push(8);
            sudoku = Creator.get.basic({size: 6, rules: "clone", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, givens: 5});
            sudoku.addBinaryDisplay(Display.binary.default.displayMapped, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), ["A", "B", "C", "D", "E", "F"]);
            sudoku.name = "A-F písmenné klony";
            sudokus.push(sudoku);
            points.push(8);
            sudokus.push(Creator.get.basic({size: 6, binarySize: [1,2,3,4,8,16], rules: "kropki", regionType: "region", subHeight: 2, subWidth: 3, givens: 5}));
            points.push(6);
            sudokus.push(Creator.get.variations.lowerUpperEstimate(9, "region", 3, 3, false, false));
            points.push(38);
            sudokus.push(Creator.get.basic({size: 9, rules: "neighbors2", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: true, diagonalOutsideClues: true, solutionTries: 1000, solverFlags: Solver.flags.CHILD_STRATEGY}));
            points.push(45);
            sudokus.push(Creator.get.basic({size: 9, rules: ["countDifferentOnes", "killerRepeat"], regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 1000}));
            points.push(23);
            sudokus.push(Creator.get.basic({size: 9, rules: "renban", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 1000}));
            points.push(34);
            sudoku = Creator.get.basic({size: 9, rules: "antiknight", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
            sudoku.addBinaryDisplay(Display.binary.default.displayMapped, ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), ["C", "D", "I", "J", "O", "Q", "U", "V", "Y"]);
            sudoku.name = "(CDIJOQUVY) písmenný antiknight";
            sudokus.push(sudoku);
            points.push(29);
            sudokus.push(Creator.get.basic({size: 9, rules: "starProduct", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 1000}));
            points.push(19);
            sudokus.push(Creator.get.basic({size: 9, binarySize: [2,3,4,9,10,11,12,13,14], rules: ["mines", "nonconsecutive"], regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 20000, givens: 8}));
            points.push(45);
            sudokus.push(Creator.get.basic({size: 9, rules: "childSudoku", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}));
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
            sudokus.push(Creator.get.basic({size: 6, rules: "skyscraper", regionType: "none", noGivens: true, outsideCluesAreForced: false}));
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
                sudoku = Variants.add(sudoku, "antiknight", {area: ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), height: 6, width: 6, normalRegions: normalRegs, digitsRepeat: false, noGivens: false});
                sudoku.updateGivens("binaries", 8, null);
                Builder.build(sudoku);
                sudoku.name = `${i + 1}) 6x6 antiknight`;
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < sudokuCount; i++) {
                sudoku = Creator.get.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3, ruleFlags: Rule.flags.NO_FLAG});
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

            sudoku = Creator.get.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "skyscraper", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: true, diagonalOutsideClues: false, givens: {min: 15, max: null}});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "neighbors5", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "meanArrow", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, diagonalOutsideClues: false, givens: {min: 25, max: null}});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "renban", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, diagonalOutsideClues: false, givens: {min: 25, max: null}});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "xSum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: true, diagonalOutsideClues: false, givens: {min: 5, max: null}});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "quadruple", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "firstSeenEvenFirstOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: true, diagonalOutsideClues: false, givens: {min: 5, max: null}});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "differencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, diagonalOutsideClues: false, givens: {min: 27, max: null}});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "sum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "XV", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: true, diagonalOutsideClues: false, givens: {min: 6, max: null}});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "thermometerUnoriented", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, diagonalOutsideClues: false, givens: {min: 22, max: null}});
            sudokus.push(sudoku);

            sudoku = Creator.get.basic({size: 9, regionType: "irregular", noGivens: false, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.BRUTEFORCE, builderFlags: Builder.flags.TASK_REQUIRE});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "killer", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.BRUTEFORCE, builderFlags: Builder.flags.TASK_REQUIRE});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "neighbors2", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.BRUTEFORCE, builderFlags: Builder.flags.TASK_REQUIRE});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "sumOrDifferencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.BRUTEFORCE, builderFlags: Builder.flags.TASK_REQUIRE});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "clockface", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.BRUTEFORCE, builderFlags: Builder.flags.TASK_REQUIRE});
            sudokus.push(sudoku);
            sudoku = Creator.get.basic({size: 9, rules: "starProduct", regionType: "irregular", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.BRUTEFORCE, builderFlags: Builder.flags.TASK_REQUIRE});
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
                let sudoku = Creator.get.basic({size: 5, regionType: "irregular"});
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

            sudoku = Creator.get.basic({size: 6, rules: "antiknight", regionType: "region", subHeight: 2, subWidth: 3, ruleFlags: Rule.flags.NO_FLAG});
            sudoku.addBinaryDisplay(
                Display.binary.default.displayMapped,
                ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                ["﷽", "𒐫", "𒈙", "⸻", "꧅", "ဪ", "௵", "௸", "‱"]
            );
            sudoku.name = "(﷽ 𒐫 𒈙 ⸻ ꧅ ဪ) antiknight";
            sudokus.push(sudoku);
            points.push(10);

            sudoku = Creator.get.basic({size: 5, rules: "clone", regionType: "none", noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, ruleFlags: Rule.flags.NO_FLAG});
            sudoku.addBinaryDisplay(
                Display.binary.default.displayMapped,
                ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                ["ඞ", "ᑈ", "㋡", "〠", "᧫"]
            );
            sudoku.name = "(ඞ ᑈ ㋡ 〠 ᧫) klony";
            sudokus.push(sudoku);
            points.push(5);

            sudoku = Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, ruleFlags: Rule.flags.NAKED_SINGLE});
            sudoku.addBinaryDisplay(
                Display.binary.default.displayMapped,
                ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                ["⺌", "㋉", "㌧", "㉛", "𒊹", "𒆳"]
            );
            sudoku.name = "(⺌ ㋉ ㌧ ㉛ 𒊹 𒆳) diagonální, pouze naked single";
            sudokus.push(sudoku);
            points.push(8);

            sudoku = Creator.get.basic({size: 6, binarySize: [1, 2, 3, 4, 5, 7], rules: "arithmeticSequence", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, ruleFlags: Rule.flags.NO_FLAG});
            sudokus.push(sudoku);
            points.push(11);

            sudoku = Creator.get.basic({size: 6, binarySize: 4, rules: "antiferz", regionType: "none", noGivens: false, ruleFlags: Rule.flags.NO_FLAG});
            sudoku.name = "(1-4) antiferz(1-1)"
            sudokus.push(sudoku);
            points.push(7);

            sudoku = Creator.get.basic({size: 6, binarySize: [1, 3, 5], rules: "quadSum", regionType: "region", subHeight: 2, subWidth: 3, ruleFlags: Rule.flags.NO_FLAG});
            sudokus.push(sudoku);
            points.push(6);

            sudoku = Creator.get.basic({size: 6, binarySize: [2, 3], rules: "xSum", regionType: "irregular", noGivens: false, outsideCluesAreForced: false});
            sudokus.push(sudoku);
            points.push(6);

            sudoku = Creator.get.basic({size: 6, binarySize: [1, 2, 3, 5, 8, 13], rules: "firstPairOfSameParitySum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG});
            sudokus.push(sudoku);
            points.push(12);

            sudoku = Creator.get.basic({size: 4, binarySize: [1, 3, 4, 7, 9], rules: "prime", regionType: "none", noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG});
            sudokus.push(sudoku);
            points.push(3);

            sudoku = Creator.get.basic({size: 6, binarySize: [1, 2, 3, 7, 8, 9], rules: "offset", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, ruleFlags: Rule.flags.NO_FLAG});
            sudokus.push(sudoku);
            points.push(8);

            sudoku = Creator.get.mashup.threeSideBySide6x6("killerRepeat", "japaneseArrowDiagonal", "extraRegion", Sum.solveDigitsRepeat, Sum.displayInOneCellGap, "sum");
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
                sudoku = Variants.add(sudoku, "antiking", {area: ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), height: 6, width: 6, normalRegions: normalRegs, digitsRepeat: false, noGivens: false});
                sudoku.updateGivens("binaries", 8, null);
                Builder.build(sudoku);
                sudoku.name = `${i + 1}) 6x6 antiking`;
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < sudokuCount; i++) {
                sudoku = Creator.get.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3, ruleFlags: Rule.flags.NO_FLAG});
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
                let sudoku = Creator.get.basic({size: 5, regionType: "irregular"});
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
