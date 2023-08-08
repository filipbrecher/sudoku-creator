class Main {

    public static create = {
        testRule(rule: BasicRuleType, noTaskInBinaries: boolean, maxSolutionTries: number): void {
            console.log("TEST RULE: " + rule, ", noTaskInBinareis: " + noTaskInBinaries, ", maxSolutionTries: " + maxSolutionTries);
            let failed = false;
            let sudoku: Sudoku;

            // sizes 1 - 9
            let params: [number, NormalRegionType, (number | null), (number | null)][] = [
                [1, "none", null, null], [2, "none", null, null], [3, "none", null, null], [4, "region", 2, 2],
                [5, "none", null, null], [6, "region", 2, 3], [7, "none", null, null], [8, "region", 2, 4],
                [9, "region", 3, 3]
            ];
            for (let i = 0; i < 9; i++) {
                sudoku = Creator.get.basic(params[i][0], params[i][0], rule, params[i][1], params[i][2], params[i][3], noTaskInBinaries, true, maxSolutionTries);
                failed = sudoku.hasTask ? failed : true;
                console.log(`${sudoku.hasTask ? "success" : "FAIL"} - normal ${params[i][0]}x${params[i][0]}`);
            }

            // test with irregular and scattered 6x6
            sudoku = Creator.get.basic(6, 6, rule, "irregular", null, null, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - irregular 6x6 was `);
            sudoku = Creator.get.basic(6, 6, rule, "scattered", null, null, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - scattered 6x6`);
            sudoku = Creator.get.basic(9, 9, rule, "irregular", null, null, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - irregular 9x9`);
            sudoku = Creator.get.basic(9, 9, rule, "scattered", null, null, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - scattered 9x9`);

            // starting from bigger value with some values skipped
            sudoku = Creator.get.basic(6, [2, 3, 4, 9, 10, 11], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 [2-4,9-11]`);
            sudoku = Creator.get.basic(9, [2, 3, 4, 9, 10, 11, 15, 16, 17], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 [2-4,9-11,15-17]`);

            // more even numbers
            sudoku = Creator.get.basic(6, [2, 4, 6, 8, 10, 12], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 [2,4,6,8,10,12] - nula lichých`);
            sudoku = Creator.get.basic(6, [2, 4, 6, 8, 10, 11], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 [2,4,6,8,10,11] - jedna lichá`);
            sudoku = Creator.get.basic(6, [2, 4, 6, 8, 9, 11], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 [2,4,6,8,9,11] - dvě liché`);
            sudoku = Creator.get.basic(9, [2, 4, 6, 8, 10, 12, 14, 16, 18], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 [2,4,6,8,10,12,14,16,18] - nula lichých`);
            sudoku = Creator.get.basic(9, [2, 4, 6, 8, 10, 12, 14, 16, 17], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 [2,4,6,8,10,12,14,16,17] - jedna lichá`);
            sudoku = Creator.get.basic(9, [2, 4, 6, 8, 10, 12, 14, 15, 17], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region v [2,4,6,8,10,12,14,15,17] - dvě liché`);

            // more odd numbers
            sudoku = Creator.get.basic(6, [3, 5, 7, 9, 11, 13], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 [3,5,7,9,11,13] - nula sudých`);
            sudoku = Creator.get.basic(6, [3, 5, 7, 9, 11, 12], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 [3,5,7,9,11,12] - jedna sudá`);
            sudoku = Creator.get.basic(6, [3, 5, 7, 9, 10, 12], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 [3,5,7,9,10,12] - dvě sudé`);
            sudoku = Creator.get.basic(9, [3, 5, 7, 9, 11, 13, 15, 17, 19], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 [3,5,7,9,11,13,15,17,19] - nula sudých`);
            sudoku = Creator.get.basic(9, [3, 5, 7, 9, 11, 13, 15, 17, 18], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 [3,5,7,9,11,13,15,17,18] - jedna sudá`);
            sudoku = Creator.get.basic(9, [3, 5, 7, 9, 11, 13, 15, 16, 18], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 [3,5,7,9,11,13,15,16,18] - dvě sudé`);

            // smaller and bigger binary
            sudoku = Creator.get.basic(6, 1, rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 binary 1`);
            sudoku = Creator.get.basic(6, 2, rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 binary 2`);
            sudoku = Creator.get.basic(6, 5, rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 binary 5`);
            sudoku = Creator.get.basic(6, 7, rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 binary 7`);
            sudoku = Creator.get.basic(6, 10, rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 binary 10`);

            sudoku = Creator.get.basic(9, 1, rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary 1`);
            sudoku = Creator.get.basic(9, 2, rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary 2`);
            sudoku = Creator.get.basic(9, 7, rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary 7`);
            sudoku = Creator.get.basic(9, 8, rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary 8`);
            sudoku = Creator.get.basic(9, 10, rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary 10`);
            sudoku = Creator.get.basic(9, 15, rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary 15`);

            // with 1 << 30 (1 << 31 is not accounted for)
            sudoku = Creator.get.basic(6, [25, 26, 27, 28, 29, 30], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 binary [25-30]`);
            sudoku = Creator.get.basic(9, [22, 23, 24, 25, 26, 27, 28, 29, 30], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary [22-30]`);
            sudoku = Creator.get.basic(6, [26, 27, 28, 29, 30, 31], rule, "region", 2, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 6x6 binary [26-31]`);
            sudoku = Creator.get.basic(9, [23, 24, 25, 26, 27, 28, 29, 30, 31], rule, "region", 3, 3, noTaskInBinaries, true, maxSolutionTries);
            failed = sudoku.hasTask ? failed : true;
            console.log(`${sudoku.hasTask ? "success" : "FAIL"} - region 9x9 binary [23-31]`);

            if (failed) {
                console.log("SOMEWHERE failed");
            } else {
                console.log("EVERYTHING seems OK");
            }
        },

        turnaj: {
            getNameWithPoints(position: number | null, name: string | null, point: number | string): string {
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
            },

            small66(copyCount: number): void {
                let creator = new Creator();

                creator.nextSudoku = Creator.get.basic(6, 6, null, "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, null, "none");
                creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, null, "irregular");
                creator.nextSudoku = Creator.get.basic(6, 6, "killer", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antiking", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "nonconsecutive", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "consecutive", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "XV", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "quotient", "region", 2, 3, true);
                creator.setLastDimensions(12, 200, null);
                let left = 2;
                while (left > 0) {
                    let sudoku = Creator.get.fourConnected.random6666()
                    if (sudoku !== null) {
                        creator.nextSudoku = sudoku;
                        left--;
                    }
                }
                creator.setLastDimensions(2, 415, null);

                creator.printInBatches(copyCount, true);
            },

            regionAndLineSmall66(copyCount: number): void {
                let creator = new Creator();

                creator.nextSudoku = Creator.get.basic(6, 6, null, "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "renban", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "killer", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "palindrome", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "arithmeticSequence", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "sumArrow", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["palindrome", "sumArrow"], "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["palindrome", "arithmeticSequence"], "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["renban", "arithmeticSequence"], "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["renban", "palindrome"], "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["renban", "sumArrow"], "region", 2, 3, true);
                creator.setLastDimensions(12, 200, null);

                creator.printInBatches(copyCount, true, true);
            },

            antiVariants(copyCount: number): void {
                let creator = new Creator();

                creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 5, "antiferz", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 5, "antiking", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antiking", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "anticamel", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antignu", "none");
                creator.nextSudoku = Creator.get.basic(6, 6, "antielephant", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antigiraffe", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antizebra", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antibison", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "antiantelope", "region", 2, 3);
                creator.setLastDimensions(12, 200, null);

                creator.nextSudoku = Creator.get.basic(9, 9, null, "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "diagonal", "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiking", "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiknight", "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "anticamel", "region", 3, 3, false, null, 2000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antielephant", "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "antikangaroo", "region", 3, 3, false, null, 1000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antigiraffe", "region", 3, 3, false, null, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antizebra", "region", 3, 3, false, null, 1000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antibison", "region", 3, 3, false, null, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiantelope", "region", 3, 3, false, null, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiwizard", "region", 3, 3, false, null, 500);
                creator.setLastDimensions(12, 290, null);

                creator.printInBatches(copyCount, true, true);
            },

            forSimon(): void {
                let creator = new Creator();

                // // (evenOrOdd, fortress), (antiking, antiknight), (nonconsecutive, consecutive)
                // // (greaterThanConsecutive, greaterThanOrEqual),  (sum, difference), (product, quotient), (quadro, fullOrHalf)
                // // (palindrome, thermometer), (arithmeticSequence, consecutiveLine), (sumArrow, renban)
                // let two: [BasicRuleType, BasicRuleType][] = [["evenOrOdd", "fortress"], ["antiking", "antiknight"], ["nonconsecutive", "consecutive"],
                //     ["greaterThanConsecutive", "greaterThanOrEqual"], ["sum", "difference"], ["product", "quotient"], ["quadro", "fullOrHalf"],
                //     ["palindrome", "thermometer"], ["arithmeticSequence", "consecutiveLine"], ["sumArrow", "renban"]];
                // for (let i = 0; i < two.length; i++) {
                //     let noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(two[i][0]) !== -1;
                //     for (let j = 0; j < 6; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, two[i][0], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(two[i][1]) !== -1;
                //     for (let j = 0; j < 6; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, two[i][1], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(two[i][0]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, two[i][0], "region", 3, 3, noTaskBins, 20000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(two[i][1]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, two[i][1], "region", 3, 3, noTaskBins, 20000);
                //     }
                // }

                // // kropki, XV, killer
                // let one: BasicRuleType[] = ["kropki", "XV", "killer"];
                // for (let i = 2; i < 3; i++) {
                //     let noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(one[i]) !== -1;
                //     for (let j = 0; j < 12; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, one[i], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     for (let j = 0; j < 6; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, one[i], "region", 3, 3, noTaskBins, 2000);
                //     }
                // }

                // // one paper - 1st side nonconsecutive + evenOrOdd(jen 9x9), 2nd side nonconsecutive, no region (7x7)
                // for (let i = 0; i < 12; i++) {
                //     creator.nextSudoku = Creator.get.basic(7, 7, "nonconsecutive", "none", null, null, false, 500);
                // }
                // for (let i = 0; i < 6; i++) {
                //     creator.nextSudoku = Creator.get.basic(9, 9, ["nonconsecutive", "evenOrOdd"], "region", 3, 3, false, 20000);
                // }

                // // (disjoint groups, diagonal, irregular)
                // for (let i = 0; i < 4; i++) {
                //     creator.nextSudoku = Creator.get.variations.disjointGroups(6);
                // }
                // for (let i = 0; i < 4; i++) {
                //     creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
                // }
                // for (let i = 0; i < 4; i++) {
                //     creator.nextSudoku = Creator.get.basic(6, 6, null, "irregular");
                // }
                // for (let i = 0; i < 2; i++) {
                //     creator.nextSudoku = Creator.get.variations.disjointGroups(9);
                // }
                // for (let i = 0; i < 2; i++) {
                //     creator.nextSudoku = Creator.get.basic(9, 9, "diagonal", "region", 3, 3);
                // }
                // for (let i = 0; i < 2; i++) {
                //     creator.nextSudoku = Creator.get.basic(9, 9, null, "irregular", null, null, false, 1000);
                // }

                // // extra
                // for (let i = 0; i < 12; i++) {
                //     creator.nextSudoku = Creator.get.basic(6, 6, null, "scattered", 2, 3);
                // }
                // for (let i = 0; i < 6; i++) {
                //     creator.nextSudoku = Creator.get.basic(9, 9, null, "scattered", 3, 3);
                // }
                // let twoExtra: [BasicRuleType, BasicRuleType][] = [["even", "odd"], ["groupSum", "squarePrime"],
                //     ["thermometerUnoriented", "thermometerUnoriented"], ["skyscraper", "xSkyscraperVisible"], ["outsideSumOfTwo", "outsideSumOfThree"],
                //     ["xSum", "xPositionValue"], ["rossini", "rossini"], ["firstSeenEvenFirstOdd", "firstSeenOtherParity"]];
                // for (let i = 3; i < 8; i++) {
                // // for (let i = 0; i < twoExtra.length; i++) {
                //     let count = i < 3 ? 6 : 3;
                //     let noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(twoExtra[i][0]) !== -1;
                //     if (twoExtra[i][0] === "outsideSumOfThree") {
                //         noTaskBins = false;
                //     }
                //     for (let j = 0; j < count; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, twoExtra[i][0], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(twoExtra[i][1]) !== -1;
                //     if (twoExtra[i][1] === "outsideSumOfThree") {
                //         noTaskBins = false;
                //     }
                //     for (let j = 0; j < count; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, twoExtra[i][1], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(twoExtra[i][0]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, twoExtra[i][0], "region", 3, 3, noTaskBins, 20000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES.indexOf(twoExtra[i][1]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, twoExtra[i][1], "region", 3, 3, noTaskBins, 20000);
                //     }
                // }

                creator.printOnce(false, true, true);
            },

            variants(copyCount: number): void {
                let creator = new Creator();

                creator.nextSudoku = Creator.get.skyscraper.double(3);
                creator.nextSudoku = Creator.get.skyscraper.double(4);
                creator.nextSudoku = Creator.get.skyscraper.double(5);
                creator.nextSudoku = Creator.get.skyscraper.double(6, 5);
                creator.setLastDimensions(4, null, 650);

                creator.nextSudoku = Creator.get.variations.suguru(5, 5, 1, 4, 1000);
                creator.setLastDimensions(1, 180, 180);
                creator.nextSudoku = Creator.get.variations.suguru(5, 10, 2, 5, 1000);
                creator.setLastDimensions(1, 180, 360);
                creator.nextSudoku = Creator.get.variations.suguru(10, 10, 3, 6, 1000);
                creator.setLastDimensions(1, 360, 360);
                creator.nextSudoku = Creator.get.variations.suguru(10, 15, 3, 6, 1000);
                creator.setLastDimensions(1, 360, 540);

                creator.nextSudoku = Creator.get.variations.shifted(4);
                creator.nextSudoku = Creator.get.variations.shifted(6);
                creator.nextSudoku = Creator.get.variations.shifted(9);
                creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(5);
                creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(6);
                creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(9);
                creator.setLastDimensions(6, 280, 280);

                creator.printInBatches(2, true, true);
            },

            japaneseArrows(copyCount: number): void {
                let creator = new Creator();

                creator.nextSudoku = Creator.get.variations.japaneseArrows(1, 10, 200, 1, 6);
                creator.nextSudoku = Creator.get.variations.japaneseArrows(2, 10, 1000, 1, 5);
                creator.nextSudoku = Creator.get.variations.japaneseArrows(3, 10, 3000, 2, 4);
                creator.nextSudoku = Creator.get.variations.japaneseArrows(4, 10, 20000, 3, 4);
                creator.setLastDimensions(4, null, 650);
                creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 5, 1000, 1, 3);
                creator.setLastDimensions(1, null, 220);
                creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 10, 1000, 5, 4);
                creator.setLastDimensions(1, null, 440);
                creator.nextSudoku = Creator.get.variations.japaneseArrows(7, 7, 30000, 5, 4);
                creator.setLastDimensions(1, null, 650);

                creator.nextSudoku = Creator.get.basic(4, 4, "japaneseArrowDiagonal", "region", 2, 2);
                creator.nextSudoku = Creator.get.basic(6, 6, "japaneseArrowDiagonal", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "japaneseArrowDiagonal", "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(4, 3, "japaneseArrowAllDirs", "region", 2, 2);
                creator.nextSudoku = Creator.get.basic(6, 5, "japaneseArrowAllDirs", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(9, 8, "japaneseArrowAllDirs", "region", 3, 3);
                creator.setLastDimensions(6, null, 300);

                creator.printInBatches(2, true, true);
            },

            fourConnected(copyCount: number, sudokuCount: number, printSolution: boolean = true): void {
                let creator = new Creator();

                let left = sudokuCount;
                while (left > 0) {
                    let sudoku = Creator.get.fourConnected.random6666();
                    if (sudoku !== null) {
                        sudoku.name = `${sudokuCount - left + 1}. ${sudoku.name}`;
                        creator.nextSudoku = sudoku;
                        left--;
                    }
                }
                creator.setLastDimensions(sudokuCount, 415, null);

                creator.printInBatches(copyCount, printSolution, true, 13);
            },

            turnaj1: {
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
                    sudokus.push(Creator.get.basic(6, 6, ["offset", "quadruple"], "region", 2, 3, true, null, 1000));
                    points.push(10);
                    sudokus.push(Creator.get.basic(6, 6, "detection", "region", 2, 3));
                    points.push(3);
                    sudokus.push(Creator.get.basic(6, [1, 2, 3, 6, 7, 8], "romanIntersection", "region", 2, 3, true));
                    points.push(6);
                    sudokus.push(Creator.get.basic(6, 6, "clockface", "region", 2, 3, null, null, 1000, 1));
                    points.push(9);
                    sudokus.push(Creator.get.basic(6, 6, "killer", "region", 2, 3));
                    points.push(7);
                    sudokus.push(Creator.get.basic(6, 6, "skyscraperFirstHidden", "region", 2, 3, true, false));
                    points.push(10);
                    sudokus.push(Creator.get.basic(6, 6, "secondSeenEvenSecondOdd", "region", 2, 3, true, false));
                    points.push(7);
                    sudokus.push(Creator.get.basic(6, 6, "starProduct", "region", 2, 3, true));
                    points.push(7);
                    sudokus.push(Creator.get.basic(9, 9, null, "region", 3, 3, null, null, null, null, Solver.flags.NORMAL_TRIPLE | Solver. flags.TASK_REQUIRE));
                    points.push(13);
                    sudokus.push(Creator.get.basic(9, 9, "clone", "region", 3, 3, true, null, null, null, Solver.flags.BASIC_STRATEGY));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "geometricSequence", "irregular", 3, 3, true, null, null, null, Solver.flags.BASIC_STRATEGY));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "xPositionValue", "region", 3, 3, false, true, null, null, Solver.flags.BASIC_STRATEGY));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "nextToBiggest", "region", 3, 3, false, null, null, null, Solver.flags.BASIC_STRATEGY));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "countDifferentOnes", "region", 3, 3, false, null, null, null, Solver.flags.BASIC_STRATEGY));
                    points.push(31);

                    for (let i = 0; i < sudokus.length; i++) {
                        let sudoku = sudokus[i];
                        sudoku.name = Main.create.turnaj.getNameWithPoints(i + 1, sudoku.name, points[i]);
                        creator.nextSudoku = sudokus[i];

                    }

                    creator.printInBatches(copyCount, true);
                },

                // 12 minutes
                filipThemedSprint(copyCount: number): void {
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
                        let sudoku = Creator.get.normal.withSetTaskBinaries(...params[i], taskDefaults[i]);
                        sudoku.name = Main.create.turnaj.getNameWithPoints(i + 1, sudoku.name, points[i]);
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

                    sudokus.push(Creator.get.skyscraper.double(5));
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
                        sudoku.name = Main.create.turnaj.getNameWithPoints(i + 1, sudoku.name, points[i]);
                        creator.nextSudoku = sudokus[i];
                        creator.setLastDimensions(1, heights[i], null);

                    }

                    creator.printInBatches(copyCount, true);
                },

                // 30 minutes
                roundFour(copyCount: number): void {
                    let creator = new Creator();

                    let sudoku = Creator.get.mashup.clump19x19();
                    sudoku.name = Main.create.turnaj.getNameWithPoints(1, sudoku.name, "");
                    creator.nextSudoku = sudoku;

                    let left = 2;
                    while (left > 0) {
                        let sudoku = Creator.get.fourConnected.random6666();
                        if (sudoku !== null) {
                            sudoku.name = `${2 - left + 2}) ${sudoku.name}`;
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
                        sudoku = Creator.get.basic(6, 6, null, "region", 2, 3, null, null, null, null, Solver.flags.BASIC_STRATEGY);
                        sudoku.name = `${i + 1}) 6x6`;
                        creator.nextSudoku = sudoku;
                    }
                    creator.setLastDimensions(sudokuCount, 300, null);
                    for (let i = 0; i < sudokuCount; i++) {
                        sudoku = Creator.get.basic(9, 9, null, "region", 3, 3, null, null, null, null, Solver.flags.BASIC_STRATEGY);
                        sudoku.name = `${i + 1}) 9x9`;
                        creator.nextSudoku = sudoku;
                    }
                    creator.setLastDimensions(sudokuCount, 450, null);

                    creator.printInBatches(2, true);
                },
            },
        },
    }

    public static testing(): void {
        let binaries = [3, 3, 6, 15, 256, 128, 64, 12, 32];
        // BinaryUtils.diagonallyReflectBits32Array1d(binaries);
        console.log(binaries);
        let deep;
        let arrs = [];
        let arr;
        let binary;
        for (let i = 0; i < 1000; i++) {
            arr = [];
            for (let j = 0; j < 25; j++) {
                binary = 1 << Math.floor(Math.random() * 25);
                binary |= 1 << Math.floor(Math.random() * 25);
                if (Math.random() < 0.5) {
                    binary |= 1 << Math.floor(Math.random() * 25);
                }
                arr.push(binary);
            }
            arr[0] = 3;
            arr[1] = 5;
            arr[2] = 6;
            arr[3] = 24;
            arr[4] = 40;
            arr[5] = 48;
            arrs.push(arr);
        }

        let then = new Date().getTime();
        for (let i = 0; i < 1000; i++) {
            deep = ArrayUtils.deepcopy(arrs[i]);
            LineRule.arithmeticSequence.solve(deep, false);
        }
        let now = new Date().getTime();
        console.log("bef", arrs[999]);
        console.log("aft", deep);
        console.log("OLD time", (now - then) / 1000, "s");

        then = new Date().getTime();
        for (let i = 0; i < 1000; i++) {
            deep = ArrayUtils.deepcopy(arrs[i]);
        }
        now = new Date().getTime();
        console.log("bef", arrs[999]);
        console.log("aft", deep);
        console.log("NEW time", (now - then) / 1000, "s");

    }

    public static main() {
        let then = new Date().getTime();

        // return;
        this.create.testRule("skyscraperFirstHidden", false, 1000);

        // this.create.turnaj.fourConnected(1, 1, false);
        // this.create.turnaj.small66(2);
        // this.create.turnaj.regionAndLineSmall66(2);
        // this.create.turnaj.antiVariants(2);
        // this.create.turnaj.forSimon();
        // this.create.turnaj.variants(2);
        // this.create.turnaj.japaneseArrows(2);
        // this.create.turnaj.turnaj1.roundOne(4);
        // this.create.turnaj.turnaj1.filipThemedSprint(4);
        // this.create.turnaj.turnaj1.variantRound(4);
        // this.create.turnaj.turnaj1.roundFour(4);
        // this.create.turnaj.turnaj1.roundFive(4);

        // return;
        let creator = new Creator();


        // creator.nextSudoku = Creator.get.normal._99region33BruteforceTest();
        // creator.nextSudoku = Creator.get.normal._99region33removePrioritiesTest();

        // creator.nextSudoku = Creator.get.variations.shifted(9);
        // creator.nextSudoku = Creator.get.variations.parquet(4, true);
        // creator.nextSudoku = Creator.get.variations.parquet(6, true);
        // creator.nextSudoku = Creator.get.variations.parquet(9, true);
        // creator.nextSudoku = Creator.get.variations.parquetOther66(true);
        // creator.nextSudoku = Creator.get.variations.halvedSquares(4, false);
        // creator.nextSudoku = Creator.get.variations.halvedSquares(6, false);
        // creator.nextSudoku = Creator.get.variations.halvedSquares(8, true);
        // creator.nextSudoku = Creator.get.variations.splitSquares(4);
        // creator.nextSudoku = Creator.get.variations.splitSquares(6);
        // creator.nextSudoku = Creator.get.variations.splitSquaresEverywhere(4);
        // creator.nextSudoku = Creator.get.variations.splitSquaresEverywhere(6);
        // creator.nextSudoku = Creator.get.variations.disjointGroups(6);
        // creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(9);
        // creator.nextSudoku = Creator.get.variations.suguru(10, 15, 2, 6, 50);
        // creator.nextSudoku = Creator.get.variations.suguru(15, 20, 4, 6, 500);
        // creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 5, 1000, 1);

        // creator.nextSudoku = Creator.get.basic(4, 4, "diagonal", "region", 2, 2);
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(16, 16, null, "region", 4, 4);
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "scattered");
        // creator.nextSudoku = Creator.get.basic(6, 5, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 7, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraper", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "skyscraperVisible", "region", 2, 3, false, false, 1000, 8);
        // creator.nextSudoku = Creator.get.basic(6, 6, "skyscraperVisible", "region", 2, 3, true, false, 2000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperVisible", "region", 3, 3, false, false, 500, 10);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperFirstHidden", "region", 3, 3, true, false, 1000);
        // creator.nextSudoku = Creator.get.basic(7, 7, "xSkyscraperVisible", "irregular", null, null, null, null, 100, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "xSkyscraperVisible", "region", 2, 3, null, null, 1000, 2);
        // creator.nextSudoku = Creator.get.basic(6, 6, "outsideSum", "irregular", 2, 3, true, false, 100);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfTwo", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfThree", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xSum", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenOddSum", "region", 3, 3, true, false, 1000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sandwich", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "littleKiller", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "starProduct", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "rossini", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xPositionValue", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "nextToSmallest", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "nextToBiggest", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outside", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEven", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEven", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenOrFirstOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenOrSecondOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenFirstOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenSecondOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenFirstOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenSecondOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenSameParity", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenOtherParity", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenOtherParity", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenOrOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenAndOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "even", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "odd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "antiferz", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "antiking", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiking", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiking", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiknight", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "anticamel", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "anticamel", "region", 3, 3, false, null, 1000);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antignu", "none");
        // creator.nextSudoku = Creator.get.basic(10, 10, "antignu", "none");
        // creator.nextSudoku = Creator.get.basic(6, 6, "antielephant", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antielephant", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(8, 8, "antikangaroo", "none");
        // creator.nextSudoku = Creator.get.basic(9, 9, "antikangaroo", "region", 3, 3, false, null, 1000);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antigiraffe", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antigiraffe", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antizebra", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antizebra", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antibison", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antibison", "region", 3, 3, false, null, 500);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiantelope", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiantelope", "region", 3, 3, false, null, 500);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiwizard", "region", 3, 3, false, null, 500);
        // creator.nextSudoku = Creator.get.basic(6, 6, "nonconsecutive", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, ["nonconsecutive", "skyscraper"], "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "consecutive", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "consecutive", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "greaterThanConsecutive", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 5, "greaterThanOrEqual", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "greaterThanOrEqual", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 7, "kropki", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 8, "kropki", "irregular", null, null, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "kropki", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fadedKropki", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "twoThreeKropki", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "doubleKropki", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "kropkiSquared", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, [1, 2, 3, 5, 6, 7, 8, 9, 10], "romanIntersection", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "XV", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "XVIXV", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sum", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "difference", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumOrDifference", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumThenDifference", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "product", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quotient", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "square", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "prime", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "squarePrime", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "makodoku6", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "makodoku6", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "makodoku5", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "makodoku9", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadruple", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadro", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fullOrHalf", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "groupSum", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "clockface", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "palindrome", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "arithmeticSequence", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "geometricSequence", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "consecutiveLine", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometer", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometerUnoriented", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "upAndDown", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheEvenOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheOddOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countDifferentOnes", "region", 3, 3, true, false, 1000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "japaneseArrowDiagonal", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 8, "japaneseArrowAllDirs", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "detection", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countNeighbors", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "plusMinusLine", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fortress", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "differencePyramid", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumOrDifferencePyramid", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumThenDifferencePyramid", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "extraRegion", "irregular", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "clone", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(4, 4, "killer", "none");
        // creator.nextSudoku = Creator.get.basic(6, 5, "killer", "region", 2, 3, false);
        // creator.nextSudoku = Creator.get.basic(6, 6, "killer", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "killerRepeat", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "renban", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "offset", "region", 3, 3, true, null, 2000);


        // creator.nextSudoku = Creator.get.figural.beer10x10();
        // creator.nextSudoku = Creator.get.figural.mario16x12();

        // creator.nextSudoku = Creator.get.testing._44region22();

        // creator.nextSudoku = Creator.get.samurai._66666region23_32();
        // creator.nextSudoku = Creator.get.samurai._99699();
        // creator.nextSudoku = Creator.get.samurai._99999();
        // creator.nextSudoku = Creator.get.samurai.stretched6666();
        // creator.nextSudoku = Creator.get.samurai.stretched9999();
        // creator.nextSudoku = Creator.get.samurai.skyscraperMiddleRecursion9999region33();

        // creator.nextSudoku = Creator.get.mashup.ultimate16_9_6_4();
        // creator.nextSudoku = Creator.get.mashup.clones6_s();
        // creator.nextSudoku = Creator.get.mashup.killer6_s();
        // creator.nextSudoku = Creator.get.mashup.differentBinary6_4();
        // creator.nextSudoku = Creator.get.mashup.sizes99to11();

        // creator.nextSudoku = Creator.get.skyscraper.double(5, 1);
        // creator.nextSudoku = Creator.get.skyscraper.nonconsecutiveHints66region23();
        // creator.nextSudoku = Creator.get.skyscraper.recursionTopLeft66region23();
        // creator.nextSudoku = Creator.get.skyscraper.recursion99region33();
        // creator.nextSudoku = Creator.get.skyscraper.recursion66region23();
        // creator.nextSudoku = Creator.get.skyscraper.recursion44region22();
        // creator.nextSudoku = Creator.get.skyscraper.renbanRegionsInHintsRecursion66region23();

        // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues77IrregularRegionDiagonalBruteforce();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.topLeft66region23();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues66IrregularRegion();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues66region23Diagonal();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues55();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues55Diagonal();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues44region22();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues44();
        // creator.nextSudoku = Creator.get.xSkyscraperVisible.quadrupleSkyscraperRecursionQuadruple66region23();

        // creator.nextSudoku = Creator.get.killer.noClues99IrregularRegion();
        // creator.nextSudoku = Creator.get.killer.noClues99region33();
        // creator.nextSudoku = Creator.get.killer.customDonut99region33();
        // creator.nextSudoku = Creator.get.killer.customHoles99region33();

        // creator.nextSudoku = Creator.get.renban.custom66region23();

        // creator.nextSudoku = Creator.get.palindrome.longestTry66region23();
        // creator.nextSudoku = Creator.get.palindrome.longLong66region23();
        // creator.nextSudoku = Creator.get.palindrome.long66region23();
        // creator.nextSudoku = Creator.get.palindrome.long99region33();

        // creator.nextSudoku = Creator.get.nonconsecutive.rows99region33();
        // creator.nextSudoku = Creator.get.nonconsecutive.regions66region23();
        // creator.nextSudoku = Creator.get.nonconsecutive.diagonally99();
        // creator.nextSudoku = Creator.get.nonconsecutive.diagonally66();
        // creator.nextSudoku = Creator.get.nonconsecutive.diagonallyDownRight99region33();
        // creator.nextSudoku = Creator.get.nonconsecutive.diagonallyDownRight66region23();
        // creator.nextSudoku = Creator.get.nonconsecutive.knight66region23();
        // creator.nextSudoku = Creator.get.nonconsecutive.camel99();

        // creator.nextSudoku = Creator.get.consecutive.line66region23();
        // creator.nextSudoku = Creator.get.consecutive.line99region33();

        // creator.printOnce(true, true);
        creator.printInBatches(1, false, true);

        // this.testing();



        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}

// usage of fullBinary that has 1 << 31 bit is not fully supported for every rule
