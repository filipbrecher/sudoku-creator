class Main {

    public static create = {
        simonSlitherlink(): void {
            let height = 4;
            let width = 5;

            let sudoku = LoopClue.createSlitherlink(height, width);
            sudoku.setRenderScope({ from: { y: 0, x: 0 }, to: { y: 4 * height + 3, x: width + 1 } });
            Builder.build(sudoku);
            Renderer.render(sudoku.solution, 800);
            Renderer.render(sudoku.task, 800);
        },

        testRule(rule: BasicRuleType, noGivens: boolean, maxSolutionTries: number): void {
            console.log("TEST RULE: " + rule, ", noGivens: " + noGivens, ", maxSolutionTries: " + maxSolutionTries);

            let failed = false;
            let error = false;

            let parameters: {size: number, binarySize: number[] | number, regionType: NormalRegionType, subHeight: (number | null), subWidth: (number | null)}[] = [
                // sizes 1-9
                {size: 1, binarySize: 1, regionType: "none", subHeight: null, subWidth: null},
                {size: 2, binarySize: 2, regionType: "none", subHeight: null, subWidth: null},
                {size: 3, binarySize: 3, regionType: "none", subHeight: null, subWidth: null},
                {size: 4, binarySize: 4, regionType: "region", subHeight: 2, subWidth: 2},
                {size: 5, binarySize: 5, regionType: "none", subHeight: null, subWidth: null},
                {size: 6, binarySize: 6, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 7, binarySize: 7, regionType: "none", subHeight: null, subWidth: null},
                {size: 8, binarySize: 8, regionType: "region", subHeight: 2, subWidth: 4},
                {size: 9, binarySize: 9, regionType: "region", subHeight: 3, subWidth: 3},
                // test with irregular and scattered 6x6
                {size: 6, binarySize: 6, regionType: "irregular", subHeight: null, subWidth: null},
                {size: 6, binarySize: 6, regionType: "scattered", subHeight: null, subWidth: null},
                {size: 9, binarySize: 9, regionType: "irregular", subHeight: null, subWidth: null},
                {size: 9, binarySize: 9, regionType: "scattered", subHeight: null, subWidth: null},
                // starting from bigger value with some values skipped
                {size: 6, binarySize: [2, 3, 4, 9, 10, 11], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [2, 3, 4, 9, 10, 11, 15, 16, 17], regionType: "region", subHeight: 3, subWidth: 3},
                // more even numbers
                {size: 6, binarySize: [2, 4, 6, 8, 10, 12], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 4, 6, 8, 10, 11], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 4, 6, 8, 9, 11], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 16, 18], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 16, 17], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 15, 17], regionType: "region", subHeight: 3, subWidth: 3},
                // more odd numbers
                {size: 6, binarySize: [3, 5, 7, 9, 11, 13], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [3, 5, 7, 9, 11, 12] , regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [3, 5, 7, 9, 10, 12], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 17, 19], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 17, 18], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 16, 18], regionType: "region", subHeight: 3, subWidth: 3},
                // smaller and bigger binary
                {size: 6, binarySize: 1, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [1, 2], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [1, 3], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 4], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [1, 2, 3], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 3, 4], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: 5, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: 7, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: 10, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: 1, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [1, 2], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [1, 3], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 4], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [1, 2, 3], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 3, 4], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 7, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 8, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 10, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 15, regionType: "region", subHeight: 3, subWidth: 3},
                // with 1 << 30 (1 << 31 is not accounted for)
                {size: 6, binarySize: [25, 26, 27, 28, 29, 30], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [26, 27, 28, 29, 30, 31], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [22, 23, 24, 25, 26, 27, 28, 29, 30], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [23, 24, 25, 26, 27, 28, 29, 30, 31], regionType: "region", subHeight: 3, subWidth: 3},
            ];
            for (let i = 0; i < parameters.length; i++) {
                let parameter = parameters[i];
                let bS = parameter.binarySize;
                let binarySize = GraphicUtils.getNumberListSortedShort(Array.isArray(bS) ? bS : [bS]);
                binarySize = Array.isArray(bS) ? `(${binarySize})` : binarySize;
                let name = `${parameter.size}x${parameter.size} ${parameter.regionType} binary: ${binarySize}`;
                try {
                    let sudoku = Creator.get.basic(parameter.size, parameter.binarySize, rule, parameter.regionType, parameter.subHeight, parameter.subWidth,
                        noGivens, true, null, maxSolutionTries);
                    sudoku.name = name;
                    if ( !sudoku.hasTask) {
                        failed = true;
                    }
                    console.log(`${sudoku.hasTask ? "success" : "FAIL"} - ${name}`);
                } catch (exception) {
                    error = true;
                    console.log(`ERROR - ${exception} - ${name}`);
                }

            }

            console.log("TESTED RULE: " + rule, ", noGivens: " + noGivens, ", maxSolutionTries: " + maxSolutionTries);
            if (error ) {
                console.log("SOMEWHERE ERROR");
            }
            if (failed) {
                console.log("SOMEWHERE FAILED");
            }
            if ( !error && !failed) {
                console.log("EVERYTHING seems OK");
            }
        },

        xLoopLengthHints(size: number, getSingle: boolean = false, getDouble: boolean = true, tryInitial: boolean = false, printAll: boolean = false): void {
            let maxWidth = 220;
            if (size > 7) {
                maxWidth = 330;
            }
            maxWidth = 330;
            let sudokus = Creator.get.xLoopLengths.getHintCombinations(size, getSingle, getDouble, tryInitial, printAll);
            for (let i = 0; i < sudokus.length; i++) {
                Renderer.render(sudokus[i].solution, null, maxWidth);
            }
        },

        themed: {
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
                creator.nextSudoku = Creator.get.basic(9, 9, "anticamel", "region", 3, 3, false, null, null, 2000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antielephant", "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "antikangaroo", "region", 3, 3, false, null, null, 1000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antigiraffe", "region", 3, 3, false, null, null, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antizebra", "region", 3, 3, false, null, null, 1000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antibison", "region", 3, 3, false, null, null, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiantelope", "region", 3, 3, false, null, null, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiwizard", "region", 3, 3, false, null, null, 500);
                creator.setLastDimensions(12, 290, null);

                creator.printInBatches(copyCount, true, true);
            },

            smallXLoopLengths(): void {
                let creator = new Creator();

                for (let i = 0; i < 4; i++) {
                    creator.nextSudoku = Creator.get.basic(4, 4, "xLoopLengths", "region", 2, 2, true, false, null, null, null, null, Solver.flags.BRUTEFORCE);
                }
                creator.setLastDimensions(4, 160, null);
                for (let i = 0; i < 3; i++) {
                    let sudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, false, 10000, null, null, Solver.flags.CHILD_STRATEGY);
                    sudoku.name += " - lehké";
                    creator.nextSudoku = sudoku;
                }
                for (let i = 0; i < 3; i++) {
                    let sudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, false, 10000);
                    sudoku.name += " - středně těžké";
                    creator.nextSudoku = sudoku;
                }
                for (let i = 0; i < 3; i++) {
                    let sudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
                    sudoku.name += " - nejtěžší";
                    creator.nextSudoku = sudoku;
                }
                creator.setLastDimensions(9, 220, null);

                creator.printInBatches(1, true, true);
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
                //     let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][0]) !== -1;
                //     for (let j = 0; j < 6; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, two[i][0], "region", 2, 3, noGivens, 1000);
                //     }
                //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][1]) !== -1;
                //     for (let j = 0; j < 6; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, two[i][1], "region", 2, 3, noGivens, 1000);
                //     }
                //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][0]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, two[i][0], "region", 3, 3, noGivens, 20000);
                //     }
                //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][1]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, two[i][1], "region", 3, 3, noGivens, 20000);
                //     }
                // }

                // // kropki, XV, killer
                // let one: BasicRuleType[] = ["kropki", "XV", "killer"];
                // for (let i = 2; i < 3; i++) {
                //     let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(one[i]) !== -1;
                //     for (let j = 0; j < 12; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, one[i], "region", 2, 3, noGivens, 1000);
                //     }
                //     for (let j = 0; j < 6; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, one[i], "region", 3, 3, noGivens, 2000);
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
                //     let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][0]) !== -1;
                //     if (twoExtra[i][0] === "outsideSumOfThree") {
                //         noGivens = false;
                //     }
                //     for (let j = 0; j < count; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, twoExtra[i][0], "region", 2, 3, noGivens, 1000);
                //     }
                //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][1]) !== -1;
                //     if (twoExtra[i][1] === "outsideSumOfThree") {
                //         noGivens = false;
                //     }
                //     for (let j = 0; j < count; j++) {
                //         creator.nextSudoku = Creator.get.basic(6, 6, twoExtra[i][1], "region", 2, 3, noGivens, 1000);
                //     }
                //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][0]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, twoExtra[i][0], "region", 3, 3, noGivens, 20000);
                //     }
                //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][1]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         creator.nextSudoku = Creator.get.basic(9, 9, twoExtra[i][1], "region", 3, 3, noGivens, 20000);
                //     }
                // }

                creator.printOnce(false, true, true);
            },

            forMisa(): void {
                let creator = new Creator();
                let sudokus = [
                    /*
                    // 4x4
                    Creator.get.basic(4,4, null, "region", 2, 2),
                    Creator.get.basic(4,4, null, "region", 2, 2),
                    Creator.get.basic(4,4, "diagonal", "region", 2, 2, null, null, null, null, 3),
                    Creator.get.basic(4,4, "evenOrOdd", "region", 2, 2),
                    Creator.get.basic(4,4, "greaterThanConsecutive", "region", 2, 2, true),
                    Creator.get.basic(4,4, "sum", "region", 2, 2, true),
                    Creator.get.basic(4,4, "product", "region", 2, 2, true),
                    Creator.get.basic(4,4, "quotient", "region", 2, 2, true),
                    Creator.get.basic(4,4, "quadruple", "region", 2, 2, true),
                    Creator.get.basic(4,4, "clone", "region", 2, 2, true),
                    Creator.get.basic(4,4, "killer", "region", 2, 2, true),
                    Creator.get.basic(4,4, "thermometer", "region", 2, 2, true),
                    Creator.get.basic(4,4, "skyscraper", "region", 2, 2, true, false),
                    Creator.get.basic(4,4, "outsideSumOfTwo", "region", 2, 2, true, false),
                    Creator.get.basic(4,4, "outside", "region", 2, 2, true, false),
                    Creator.get.basic(4,4, "starProduct", "region", 2, 2, true),
                    Creator.get.basic(4,4, "neighbors", "region", 2, 2, true, false),
                    Creator.get.basic(4,4, "childSudoku", "region", 2, 2, true, false),
                    */

                    /*
                    // 6x6 1st paper
                    Creator.get.basic(6, 6, null, "region", 2, 3),
                    Creator.get.basic(6, 6, null, "region", 2, 3),
                    Creator.get.basic(6, 6, null, "region", 2, 3),
                    Creator.get.basic(6, 6, "diagonal", "region", 2, 3),
                    Creator.get.basic(6, 6, "diagonal", "region", 2, 3),
                    Creator.get.basic(6, 6, "diagonal", "region", 2, 3),
                    Creator.get.basic(6, 6, "evenOrOdd", "region", 2, 3),
                    Creator.get.basic(6, 6, "evenOrOdd", "region", 2, 3),
                    Creator.get.basic(6, 6, "even", "region", 2, 3),
                    Creator.get.basic(6, 6, "even", "region", 2, 3),
                    Creator.get.basic(6, 6, "antiking", "region", 2, 3),
                    Creator.get.basic(6, 6, "antiking", "region", 2, 3),
                    Creator.get.basic(6, 6, "antiknight", "region", 2, 3),
                    Creator.get.basic(6, 6, "antiknight", "region", 2, 3),
                    Creator.get.basic(6, 6, "nonconsecutive", "region", 2, 3),
                    Creator.get.basic(6, 6, "consecutive", "region", 2, 3),
                    Creator.get.basic(6, 6, "greaterThanOrEqual", "region", 2, 3),
                    Creator.get.basic(6, 6, "kropki", "region", 2, 3),
                    Creator.get.basic(6, 6, "kropki", "region", 2, 3),
                    Creator.get.basic(6, 6, "XV", "region", 2, 3),
                    Creator.get.basic(6, 6, "XV", "region", 2, 3),
                    Creator.get.basic(6, 6, "sum", "region", 2, 3),
                    Creator.get.basic(6, 6, "sum", "region", 2, 3),
                    Creator.get.basic(6, 6, "difference", "region", 2, 3),
                    */

                    /*
                    // 6x6 2nd paper
                    Creator.get.basic(6, 6, "difference", "region", 2, 3),
                    Creator.get.basic(6, 6, "product", "region", 2, 3),
                    Creator.get.basic(6, 6, "product", "region", 2, 3),
                    Creator.get.basic(6, 6, "quotient", "region", 2, 3),
                    Creator.get.basic(6, 6, "quotient", "region", 2, 3),
                    Creator.get.basic(6, 6, "plusMinusLine", "region", 2, 3),
                    Creator.get.basic(6, 6, "quadruple", "region", 2, 3),
                    Creator.get.basic(6, 6, "quadruple", "region", 2, 3),
                    Creator.get.basic(6, 6, "fullOrHalf", "region", 2, 3),
                    Creator.get.basic(6, 6, "groupSum", "region", 2, 3),
                    Creator.get.basic(6, 6, "quadSum", "region", 2, 3),
                    Creator.get.basic(6, 6, "palindrome", "region", 2, 3),
                    Creator.get.basic(6, 6, "palindrome", "region", 2, 3),
                    Creator.get.basic(6, 6, "thermometer", "region", 2, 3),
                    Creator.get.basic(6, 6, "thermometer", "region", 2, 3),
                    Creator.get.basic(6, 6, "sumArrow", "region", 2, 3),
                    Creator.get.basic(6, 6, "japaneseArrowDiagonal", "region", 2, 3),
                    Creator.get.basic(6, 6, "japaneseArrowDiagonal", "region", 2, 3),
                    Creator.get.basic(6, 6, "detection", "region", 2, 3),
                    Creator.get.basic(6, 6, "detection", "region", 2, 3),
                    Creator.get.basic(6, 6, "pointToSmallest", "region", 2, 3),
                    Creator.get.basic(6, 6, "pointToBiggest", "region", 2, 3),
                    Creator.get.basic(6, 6, "mines", "region", 2, 3),
                    Creator.get.basic(6, 6, "mines", "region", 2, 3),
                    */

                    /*
                    // 6x6 3rd paper
                    Creator.get.basic(6, 6, "fortress", "region", 2, 3),
                    Creator.get.basic(6, 6, "fortress", "region", 2, 3),
                    Creator.get.basic(6, 6, "extraRegion", "region", 2, 3),
                    Creator.get.basic(6, 6, "extraRegion", "region", 2, 3),
                    Creator.get.basic(6, 6, "clone", "region", 2, 3),
                    Creator.get.basic(6, 6, "clone", "region", 2, 3),
                    Creator.get.basic(6, 6, "killer", "region", 2, 3),
                    Creator.get.basic(6, 6, "killer", "region", 2, 3),
                    Creator.get.basic(6, 6, "killer", "region", 2, 3),
                    Creator.get.basic(6, 6, "renban", "region", 2, 3),
                    Creator.get.basic(6, 6, "renban", "region", 2, 3),
                    Creator.get.variations.disjointGroups(6),
                    Creator.get.variations.parquet(6),
                    Creator.get.variations.nonconsecutiveSpiral(6),
                    Creator.get.variations.shifted(6),
                    Creator.get.variations.shifted(6),
                    Creator.get.variations.splitSquares(4),
                    Creator.get.variations.splitSquares(4),
                    Creator.get.variations.halvedSquares(4),
                    Creator.get.variations.halvedSquares(4),
                    Creator.get.variations.duodoku(4, true, 2, 2),
                    Creator.get.variations.duodoku(6, true, 2, 3),
                    Creator.get.variations.duodoku(6, true, 2, 3),
                    Creator.get.variations.duodoku(6, true, 2, 3),
                    */

                    /*
                    // 6x6 4th paper
                    Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "outsideSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "outsideSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "xSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "xSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "sandwich", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "sandwich", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "littleKiller", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "littleKiller", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "starProduct", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "starProduct", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "nextToSmallest", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "nextToSmallest", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "outside", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "outside", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "firstSeenEven", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                    Creator.get.basic(6, 6, "firstSeenOdd", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                    Creator.get.basic(6, 6, "childSudoku", "region", 2, 3, true, true, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                    Creator.get.basic(6, 6, "childSudoku", "region", 2, 3, true, true, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                    Creator.get.basic(6, 6, "neighbors", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "neighbors2", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "neighbors3", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    Creator.get.basic(6, 6, "neighbors4", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                    */

                    // other
                    Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                    Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                    Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                    Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                    Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                    Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                    Creator.get.variations.japaneseArrows(4, 4, 5000, 2, 3),
                    Creator.get.variations.japaneseArrows(4, 4, 5000, 2, 3),
                    Creator.get.variations.japaneseArrows(5, 5, 5000, 5, 4),
                    Creator.get.variations.japaneseArrows(5, 5, 5000, 5, 4),
                    Creator.get.variations.japaneseArrows(5, 10, 5000, 10, 4),
                ];

                let id = 1;
                for (let i = 0; i < sudokus.length; i++, id++) {
                    let sudoku = sudokus[i];
                    if (sudoku.name == null) {
                        sudoku.name = "normální";
                    }
                    sudoku.name = `${id}) ` + sudoku.name;
                    creator.nextSudoku = sudokus[i];
                    // creator.setLastDimensions(1, 210, 210);
                    creator.setLastDimensions(1, id > 6 ? 300 : 280, id > 6 ? 600 : 280);
                }

                creator.printInBatches(1, true, true);
            },

            all(size: 6 | 9, sudokuCount: number, doSingles: boolean, doDoubles: boolean, includeAnnoying: boolean = false, shuffle: boolean = true, doChildStrategy: boolean = false): void {
                let creator = new Creator();
                let subHeight = size === 6 ? 2 : 3;
                let subWidth = 3;
                let solverFlags = doChildStrategy ? Solver.flags.CHILD_STRATEGY : Solver.flags.NO_FLAG;

                let rules: BasicRuleType[][] = [];

                let rulesToExclude: BasicRuleType[] = includeAnnoying ? [] : [
                    "xLoopLengths", "secondSeenEven", "secondSeenOdd", "secondSeenEvenOrSecondOdd",
                    "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenOrSecondOdd", "secondSeenOtherParity",
                    "antiferz", "anticamel", "antignu", "antielephant",
                    "antikangaroo", "antigiraffe", "antizebra", "antibison", "antiantelope", "antiwizard",
                    "greaterThanOrEqual", "antikropki", "fadedKropki", "sumOrDifference", "clockface", "upAndDown",
                    "skyscraperArrow", "countNeighbors", "sumOrDifferencePyramid", "sumThenDifferencePyramid"
                ];

                let sudokus: Sudoku[] = [];
                if (doSingles) {
                    for (let i = 0; i < Rule.BASIC_RULES.length; i++) {
                        let rule = Rule.BASIC_RULES[i];
                        if (rulesToExclude.indexOf(rule) !== -1) {
                            continue;
                        }
                        rules.push([rule]);
                    }
                }

                if (doDoubles) {
                    let data = Creator.get.fourConnected.functions.getData();
                    for (let i = 0; i < Rule.BASIC_RULES.length; i++) {
                        let firstRule = Rule.BASIC_RULES[i];
                        if (rulesToExclude.indexOf(firstRule) !== -1) {
                            continue;
                        }
                        for (let j = i + 1; j < Rule.BASIC_RULES.length; j++) {
                            let secondRule = Rule.BASIC_RULES[j];
                            if (rulesToExclude.indexOf(secondRule) !== -1) {
                                continue;
                            }
                            let areCompatible = true;
                            for (let k = 0; k < data.incompatibleRules.length; k++) {
                                let nextSet = data.incompatibleRules[k];
                                if (nextSet.indexOf(firstRule) !== -1 && nextSet.indexOf(secondRule) !== -1) {
                                    areCompatible = false;
                                    break;
                                }
                            }
                            if ( !areCompatible) {
                                continue;
                            }
                            rules.push([firstRule, secondRule]);
                        }
                    }
                }

                if (shuffle) {
                    ArrayUtils.shuffle(rules);
                }
                while (sudokus.length < sudokuCount && rules.length > 0) {
                    let nextRules = <BasicRuleType[]>rules.pop();
                    let noGivens = false;
                    for (let i = 0; i < nextRules.length; i++) {
                        if (Rule.CAN_HAVE_NO_GIVENS.indexOf(nextRules[i]) !== -1) {
                            noGivens = true;
                            break;
                        }
                    }
                    let sudoku = Creator.get.basic(size, size, nextRules, "region", subHeight, subWidth, noGivens, false, null, 1000, null, null, solverFlags);
                    if (sudoku.hasTask) {
                        sudokus.push(sudoku);
                    }
                }

                for (let i = 0; i < sudokus.length; i++) {
                    creator.nextSudoku = sudokus[i];
                }
                let printSize = size === 6 ? 200 : 290;
                creator.setLastDimensions(sudokus.length, printSize, printSize);
                creator.printOnce(false, true, true);
            },

            variants(copyCount: number): void {
                let creator = new Creator();

                creator.nextSudoku = Creator.get.variations.doubleSkyscraper(3);
                creator.nextSudoku = Creator.get.variations.doubleSkyscraper(4);
                creator.nextSudoku = Creator.get.variations.doubleSkyscraper(5);
                creator.nextSudoku = Creator.get.variations.doubleSkyscraper(6, 5);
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
        },

        turnaj: {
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
                    sudokus.push(Creator.get.basic(9, 9, null, "region", 3, 3, null, null, null, null, Rule.flags.NORMAL_TRIPLE, null, Builder. flags.TASK_REQUIRE));
                    points.push(13);
                    sudokus.push(Creator.get.basic(9, 9, "clone", "region", 3, 3, true, null, null, null, Rule.flags.NO_FLAG));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "geometricSequence", "irregular", 3, 3, true, null, null, null, Rule.flags.NO_FLAG));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "xPositionValue", "region", 3, 3, false, true, null, null, Rule.flags.NO_FLAG));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "nextToBiggest", "region", 3, 3, false, null, null, null, Rule.flags.NO_FLAG));
                    points.push(31);
                    sudokus.push(Creator.get.basic(9, 9, "countDifferentOnes", "region", 3, 3, false, null, null, null, Rule.flags.NO_FLAG));
                    points.push(31);

                    for (let i = 0; i < sudokus.length; i++) {
                        let sudoku = sudokus[i];
                        sudoku.name = Main.create.themed.getNameWithPoints(i + 1, sudoku.name, points[i]);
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
                        sudoku.name = Main.create.themed.getNameWithPoints(i + 1, sudoku.name, points[i]);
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
                        sudoku.name = Main.create.themed.getNameWithPoints(i + 1, sudoku.name, points[i]);
                        creator.nextSudoku = sudokus[i];
                        creator.setLastDimensions(1, heights[i], null);

                    }

                    creator.printInBatches(copyCount, true);
                },

                // 30 minutes
                roundFour(copyCount: number): void {
                    let creator = new Creator();

                    let sudoku = Creator.get.mashup.clump19x19();
                    sudoku.name = Main.create.themed.getNameWithPoints(1, sudoku.name, "45+15");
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
            },

            turnaj2: {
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
                        sudoku.name = Main.create.themed.getNameWithPoints(i + 1, sudoku.name, points[i]);
                        creator.nextSudoku = sudokus[i];
                        if (i < 6) {
                            creator.setLastDimensions(1, 230, 230);
                        } else if (i < 8) {
                            creator.setLastDimensions(1, 340, 340);
                        } else if (i < 14) {
                            if (i == 13) {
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
                        sudoku.name = Main.create.themed.getNameWithPoints(i + 1, name, points[i]);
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
                        sudoku.name = Main.create.themed.getNameWithPoints(i + taskDefaults.length + 1, sudoku.name, points[i + taskDefaults.length]);
                        creator.nextSudoku = sudoku;
                        creator.setLastDimensions(1, heights[i + taskDefaults.length], null);
                    }

                    creator.printInBatches(copyCount, true);
                },

                // 45 minutes - four variant and clump
                roundThree(copyCount: number): void {
                    let creator = new Creator();

                    // let sudoku = Creator.get.mashup.clump25x19();
                    // sudoku.name = Main.create.themed.getNameWithPoints(1, sudoku.name, "70+10");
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
                        sudoku.name = Main.create.themed.getNameWithPoints(i + 1, sudoku.name, points[i]);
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
            }
        }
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

        // todo - write basicRule and sudokuVariation descriptions/rules to README - based on Creator.get.basic and Creator.get.variations and SudokuUtils.addOutside/InsideRule

        // return;
        // this.create.testRule("evenPlusOddSum", false, 1000);

        // this.create.simonSlitherlink();
        // this.create.smallXLoopLengths();

        // this.create.themed.fourConnected(1, 1, true);
        // this.create.themed.small66(2);
        // this.create.themed.regionAndLineSmall66(2);
        // this.create.themed.antiVariants(2);
        // this.create.themed.forSimon();
        // this.create.themed.forMisa();
        // this.create.themed.all(9, 12, true, false, false, true, true);
        // this.create.themed.variants(2);
        // this.create.themed.japaneseArrows(2);

        // this.create.xLoopLengthHints(6, false, true, true, true);

        // return;
        let creator = new Creator();

        // creator.nextSudoku = Creator.get.normal._99region33BruteforceTest();
        // creator.nextSudoku = Creator.get.normal._99region33removePrioritiesTest();


        // creator.nextSudoku = Creator.get.variations.duodoku(9, true, 3, 3);
        // creator.nextSudoku = Creator.get.variations.multidimensional(5, 3, true);
        // creator.nextSudoku = Creator.get.variations.shifted(9);
        // creator.nextSudoku = Creator.get.variations.inAndOut();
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
        // creator.nextSudoku = Creator.get.variations.lowerUpperEstimate(9, "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.variations.lowerUpperEstimate(9, "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.variations.disjointGroups(6);
        // creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(9);
        // creator.nextSudoku = Creator.get.variations.doubleSkyscraper(5, 1);
        // creator.nextSudoku = Creator.get.variations.suguru(10, 15, 2, 6, 50);
        // creator.nextSudoku = Creator.get.variations.suguru(15, 15, 3, 5, 500);
        // creator.nextSudoku = Creator.get.variations.suguru(20, 20, 3, 6, 500);
        // creator.nextSudoku = Creator.get.variations.suguru(25, 25, 6, 8, 100, true);
        // creator.nextSudoku = Creator.get.variations.suguru(30, 30, 6, 8, 100, true);
        // creator.nextSudoku = Creator.get.variations.suguru(50, 50, 6, 8, 100, true);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(8, 8, "sanmoku", true, false);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(8, 8, "sanmoku", true, true, 7);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(10, 10, "yonmoku", true, true);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(10, 10, "gomoku", true, true);
        // creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 5, 5000, 5, 4);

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
        // creator.nextSudoku = Creator.get.basic(6, 6, "outsideSum", "irregular", 2, 3, true, false, null, 100);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfTwo", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfThree", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xSum", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenOddSum", "region", 3, 3, true, false, null, 1000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenPlusOddSum", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstPairOfSameParitySum", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sandwich", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "littleKiller", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "starProduct", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "rossini", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xPositionValue", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, null, null, null, Rule.flags.EASY_STRATEGY_INPUT);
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
        // creator.nextSudoku = Creator.get.basic(9, 9, "childSudoku", "region", 3, 3, true, true, null, null, Rule.flags.EASY_STRATEGY_OUTPUT);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors2", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors3", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors4", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors5", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenOrOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenAndOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "even", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "odd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "upperEstimate", "region", 3, 3, false, null, null, 10000, 5);
        // creator.nextSudoku = Creator.get.basic(9, 9, "lowerEstimate", "region", 3, 3, false, null, null, 10000, 5);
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
        // creator.nextSudoku = Creator.get.basic(6, 6, "disparity", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "disparity", "irregular", null, null, null, null, 50);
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
        // creator.nextSudoku = Creator.get.basic(9, 9, "antikropki", "region", 3, 3);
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
        // creator.nextSudoku = Creator.get.basic(6, 6, "makodoku", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "makodoku", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadruple", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadro", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fullOrHalf", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "groupSum", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadSum", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "clockface", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "productInASquare", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "palindrome", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "arithmeticSequence", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "geometricSequence", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "consecutiveLine", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometer", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometerUnoriented", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "upAndDown", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "meanArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheEvenOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheOddOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countDifferentOnes", "region", 3, 3, true, false, 1000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "japaneseArrowDiagonal", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 8, "japaneseArrowAllDirs", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "detection", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "pointToSmallest", "region", 3, 3, true, null, 10000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "pointToBiggest", "region", 3, 3, true, null, 10000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countNeighbors", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "mines", "region", 3, 3);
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
        // creator.nextSudoku = Creator.get.testing.onlyOutline(11);

        {
            // creator.nextSudoku = Creator.get.samurai.custom(4, 3);
            // creator.nextSudoku = Creator.get.samurai._66666region23_32();
            // creator.nextSudoku = Creator.get.samurai._99699();
            // creator.nextSudoku = Creator.get.samurai._99999();
            // creator.nextSudoku = Creator.get.samurai._6666Circle();
            // creator.nextSudoku = Creator.get.samurai._66444Circle();
            // creator.nextSudoku = Creator.get.samurai.stretched6666();
            // creator.nextSudoku = Creator.get.samurai.stretched9999();
            // creator.nextSudoku = Creator.get.samurai.skyscraperMiddleRecursion9999region33();

            // creator.nextSudoku = Creator.get.mashup.ultimate16_9_6_4();
            // creator.nextSudoku = Creator.get.mashup.clones6_s();
            // creator.nextSudoku = Creator.get.mashup.killer6_s();
            // creator.nextSudoku = Creator.get.mashup.differentBinary6_4();
            // creator.nextSudoku = Creator.get.mashup.sizes99to11();
            // creator.nextSudoku = Creator.get.mashup.sizes99to11n2();
            // creator.nextSudoku = Creator.get.mashup.fiveConnectedSimon();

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

        }


        // creator.printOnce(true, true);
        creator.printInBatches(1, true, true);


        // this.testing();


        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}

// usage of fullBinary that has 1 << 31 bit is not fully supported for every rule
