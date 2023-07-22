class Main {

    public static create = {
        turnaj: {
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
                creator.setLastDimensions(2, 415, 415);

                creator.printInBatches(copyCount, true);
            },

            regionAndLineSmall66(copyCount: number): void {
                let creator = new Creator();

                creator.nextSudoku = Creator.get.basic(6, 6, null, "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
                creator.nextSudoku = Creator.get.basic(6, 6, "renban", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "killer", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "palindrome", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "sequence", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, "sumArrow", "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["palindrome", "sumArrow"], "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["palindrome", "sequence"], "region", 2, 3, true);
                creator.nextSudoku = Creator.get.basic(6, 6, ["renban", "sequence"], "region", 2, 3, true);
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
                creator.nextSudoku = Creator.get.basic(9, 9, "anticamel", "region", 3, 3, false, 2000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antielephant", "region", 3, 3);
                creator.nextSudoku = Creator.get.basic(9, 9, "antikangaroo", "region", 3, 3, false, 1000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antigiraffe", "region", 3, 3, false, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antizebra", "region", 3, 3, false, 1000);
                creator.nextSudoku = Creator.get.basic(9, 9, "antibison", "region", 3, 3, false, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiantelope", "region", 3, 3, false, 500);
                creator.nextSudoku = Creator.get.basic(9, 9, "antiwizard", "region", 3, 3, false, 500);
                creator.setLastDimensions(12, 290, null);

                creator.printInBatches(copyCount, true, true);
            },

            forSimon(): void {
                let creator = new Creator();

                // // (evenOrOdd, fortress), (antiking, antiknight), (nonconsecutive, consecutive)
                // // (greaterThanConsecutive, greaterThanOrEqual),  (sum, difference), (product, quotient), (quadro, fullOrHalf)
                // // (palindrome, thermometer), (sequence, consecutiveLine), (sumArrow, renban)
                // let two: [BasicRuleType, BasicRuleType][] = [["evenOrOdd", "fortress"], ["antiking", "antiknight"], ["nonconsecutive", "consecutive"],
                //     ["greaterThanConsecutive", "greaterThanOrEqual"], ["sum", "difference"], ["product", "quotient"], ["quadro", "fullOrHalf"],
                //     ["palindrome", "thermometer"], ["sequence", "consecutiveLine"], ["sumArrow", "renban"]];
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

            fourConnected(copyCount: number, sudokuCount: number): void {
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
                creator.setLastDimensions(sudokuCount, 415, 415);

                creator.printInBatches(copyCount, true, true, 13);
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
            Rule.line.sequence.solve(deep);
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
        // this.create.turnaj.fourConnected(2, 1);
        // this.create.turnaj.small66(2);
        // this.create.turnaj.regionAndLineSmall66(2);
        // this.create.turnaj.antiVariants(2);
        // this.create.turnaj.forSimon();
        // this.create.turnaj.variants(2);
        // this.create.turnaj.japaneseArrows(2);

        // return;
        let creator = new Creator();

        // creator.nextSudoku = Creator.get.normal._99region33BruteforceTest();
        // creator.nextSudoku = Creator.get.variations.shifted(9);
        // creator.nextSudoku = Creator.get.variations.disjointGroups(6);
        // creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(9);
        // creator.nextSudoku = Creator.get.variations.suguru(10, 15, 2, 6, 50);
        // creator.nextSudoku = Creator.get.variations.suguru(15, 20, 4, 6, 500);
        // creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 5, 1000, 1);

        // creator.nextSudoku = Creator.get.basic(4, 4, null, "region", 2, 2);
        // creator.nextSudoku = Creator.get.basic(4, 4, "diagonal", "region", 2, 2);
        // creator.nextSudoku = Creator.get.basic(6, 6, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(16, 16, null, "region", 4, 4);
        // creator.nextSudoku = Creator.get.basic(16, 16, null, "region", 2, 8);
        // creator.nextSudoku = Creator.get.basic(4, 4, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(6, 6, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(7, 7, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(8, 8, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(10, 10, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(11, 11, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "scattered");
        // creator.nextSudoku = Creator.get.basic(6, 4, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 7, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 8, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraper", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(16, 16, "skyscraper", "region", 4, 4);
        // creator.nextSudoku = Creator.get.basic(6, 5, "skyscraperVisible", "region", 2, 3, false, 1000, null, 8, 20);
        // creator.nextSudoku = Creator.get.basic(6, 6, "skyscraperVisible", "region", 2, 3, true, 2000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperVisible", "region", 3, 3, false, 1000, null, 12, 30);
        // creator.nextSudoku = Creator.get.basic(7, 7, "xSkyscraperVisible", "irregular");
        // creator.nextSudoku = Creator.get.basic(6, 6, "xSkyscraperVisible", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "outsideSumOfTwo", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfTwo", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "outsideSumOfThree", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfThree", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "xSum", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xSum", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "littleKiller", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "littleKiller", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "rossini", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "rossini", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEven", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEven", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenOrFirstOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenOrSecondOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenFirstOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenSecondOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenFirstOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenSecondOdd", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenSameParity", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenOtherParity", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenOtherParity", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "xPositionValue", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xPositionValue", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "outside", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outside", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "evenOrOdd", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenOrOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "evenAndOdd", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenAndOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "even", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "even", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "odd", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "odd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "antiferz", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "antiking", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiking", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiking", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiknight", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "anticamel", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "anticamel", "region", 3, 3, false, 1000);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antignu", "none");
        // creator.nextSudoku = Creator.get.basic(10, 10, "antignu", "none");
        // creator.nextSudoku = Creator.get.basic(6, 6, "antielephant", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antielephant", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(8, 8, "antikangaroo", "none");
        // creator.nextSudoku = Creator.get.basic(9, 9, "antikangaroo", "region", 3, 3, false, 1000);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antigiraffe", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antigiraffe", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antizebra", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antizebra", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antibison", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antibison", "region", 3, 3, false, 500);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiantelope", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiantelope", "region", 3, 3, false, 500);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiwizard", "region", 3, 3, false, 500);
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
        // creator.nextSudoku = Creator.get.basic(9, 9, "XVIXV", "region", 3, 3);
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
        // creator.nextSudoku = Creator.get.basic(6, 6, "quadro", "none");
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadro", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fullOrHalf", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "groupSum", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "clockface", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "palindrome", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "sequence", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sequence", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "consecutiveLine", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "consecutiveLine", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometer", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometerUnoriented", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheEvenOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheOddOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countDifferentOnes", "region", 3, 3, true, 1000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "japaneseArrowDiagonal", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 8, "japaneseArrowAllDirs", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "detection", "region", 2, 3);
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
        // creator.nextSudoku = Creator.get.basic(6, 7, "killer", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "renban", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "renban", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "offset", "region", 2, 3, null, 2000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "offset", "region", 3, 3, null, 2000);


        // creator.nextSudoku = Creator.get.testing._44region22();

        // creator.nextSudoku = Creator.get.samurai._66666region23_32();
        // creator.nextSudoku = Creator.get.samurai._99699();
        // creator.nextSudoku = Creator.get.samurai._99999();
        // creator.nextSudoku = Creator.get.samurai.stretched6666();
        // creator.nextSudoku = Creator.get.samurai.stretched9999();
        // creator.nextSudoku = Creator.get.samurai.skyscraperMiddleRecursion9999region33();

        // creator.nextSudoku = Creator.get.mashup.ultimate16_9_6_4();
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
        creator.printInBatches(1, true);

        // this.testing();


        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}

// usage of fullBinary that has 1 << 31 bit is not fully supported for every rule
