class Main {

    public static print = {
        important(sudoku: Sudoku, renderSolution: boolean = false, renderName: boolean = false, nameSize: number = Style.DEFAULT_NAME_FONT_SIZE): void {
            // Renderer.render(sudoku.solutionWithTaskClues);
            // Renderer.render(sudoku.solutionWithTaskClues, 21*9);
            // Renderer.render(sudoku.solutionWithTaskClues, 20*9);
            // Renderer.render(sudoku.solutionWithTaskClues, 19*9);
            // Renderer.render(sudoku.solutionWithTaskClues, 15*9);
            // Renderer.render(sudoku.solutionWithTaskClues, 14*9);
            // Renderer.render(sudoku.solutionWithTaskClues, 50);
            // Renderer.render(sudoku.solutionWithTaskClues, 700);
            // Renderer.render(sudoku.task, 700);
            // Renderer.render(sudoku.solutionWithTaskClues, 300, 299);
            // Renderer.render(sudoku.solutionWithTaskClues, 299, 300);
            // Renderer.render(sudoku.solutionWithTaskClues, 300, 200);
            // Renderer.render(sudoku.solutionWithTaskClues, 300, 100);
            // Renderer.render(sudoku.task, 271, 300);
            // Renderer.render(sudoku.task, 269, 300);
            // Renderer.render(sudoku.task, 200, 300);
            // Renderer.render(sudoku.task, 100, 300);


            renderName = true;
            renderSolution = true;
            console.log("");
            console.log("NEXT");
            if (renderSolution) {
                Main.print.state(sudoku.solutionWithTaskClues, renderName, nameSize, null, null);
            }
            Main.print.state(sudoku.task, renderName, nameSize, null, null)

            // // Console rendering
            // console.log("--SOLUTION");
            // console.log(sudoku.solution.board);
            // console.log("--TASK");
            // console.log(sudoku.task.board);
            //
            // console.log("--CLUES HINTS")
            // for (let i = 0; i < sudoku.task.clues.length; i++) {
            //     let clue = sudoku.task.clues[i];
            //     if (clue.hasHint) {
            //         console.log("  ---value:", clue.getHintValues(sudoku.task.board));
            //         console.log("     region", clue.region);
            //         console.log("");
            //     }
            // }
        },
        
        state(state: State, renderName: boolean = false, nameSize: number = Style.DEFAULT_NAME_FONT_SIZE, height: number | null = null, width: number | null = null): void {
            if (height !== null || width !== null) {
                Renderer.render(state, height, width, renderName, nameSize);
                return;
            }
            let sudokuHeight = state.sudoku.height;
            let sudokuWidth = state.sudoku.width;
            if (sudokuHeight < 6 && sudokuWidth < 6) {
                height = 150;
            } else if (sudokuHeight < 8 && sudokuWidth < 8) {
                height = 200;
            } else if (sudokuHeight < 12 && sudokuWidth < 12) {
                height = 300;
            } else if (
                sudokuHeight * Style.DEFAULT_CELL_SIZE > Renderer.MAX_PX_HEIGHT ||
                sudokuWidth * Style.DEFAULT_CELL_SIZE > Renderer.MAX_PX_WIDTH
            ) {
                if (sudokuHeight / sudokuWidth > 1.414) {
                    height = Renderer.MAX_PX_HEIGHT;
                } else {
                    width = Renderer.MAX_PX_WIDTH;
                }
            }
            Renderer.render(state, height, width, renderName, nameSize);
        },
        
        withSolutionsForMorePeople(
            sudokus: Sudoku[], copyCount: number, renderName: boolean = false, nameSize: number | null = null,
            heights: (number | null)[] | (number | null) = null, widths: (number | null)[] | (number | null) = null
        ): void {
            if (nameSize === null) {
                nameSize = Style.DEFAULT_NAME_FONT_SIZE;
            }
            for (let i = 0; i < sudokus.length; i++) {
                if ( !sudokus[i].hasTask) {
                    continue;
                }
                let height = Array.isArray(heights) ? heights[i] : heights;
                let width = Array.isArray(widths) ? widths[i] : widths;
                Main.print.state(sudokus[i].solutionWithTaskClues, renderName, nameSize, height, width);
            }
            for (let j = 0; j < copyCount; j++) {
                Renderer.addPageBreak();
                for (let i = 0; i < sudokus.length; i++) {
                    if ( !sudokus[i].hasTask) {
                        continue;
                    }
                    let height = Array.isArray(heights) ? heights[i] : heights;
                    let width = Array.isArray(widths) ? widths[i] : widths;
                    Main.print.state(sudokus[i].task, renderName, nameSize, height, width);
                }
            }
        },
    }

    public static custom = {
        getBasic(
            size: number,
            binarySize: number,
            rules: BasicRuleType[] | BasicRuleType | null,
            regionType: NormalRegionType,
            subHeight: number | null = null,
            subWidth: number | null = null,
            noTaskBinariesInClues: boolean = false,
            solutionTries: number | null = null,
        ): Sudoku {
            let additionalSize = 0;
            if (rules !== null) {
                if ( !Array.isArray(rules)) {
                    rules = [rules];
                }
                for (let i = 0; i < rules.length; i++) {
                    // @ts-ignore
                    if (Rule.OUTSIDE_RULES.indexOf(rules[i]) !== -1) {
                        additionalSize = 2;
                        break;
                    }
                }
            }
            let sudoku = new Sudoku(size + additionalSize, size + additionalSize);
            sudoku.name = "";
            let from = (additionalSize / 2) * (sudoku.width + 1);
            let area = RegionUtils.getRectangle(from, sudoku.width, size, size);
            let fullBinary = 2**binarySize - 1;
            let digitsRepeat = binarySize < size;
            if (size !== binarySize) {
                sudoku.name += `1-${binarySize} `;
            }

            let normalRegions = SudokuUtils.addNormalRegions(sudoku, from, fullBinary, size, size, regionType, subHeight, subWidth, size);

            if (rules !== null) {
                for (let i = 0; i < rules.length; i++) {
                    if (Rule.INSIDE_RULES.indexOf(rules[i]) !== -1) {
                        let rule: any = rules[i];
                        sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, size, size, normalRegions, rule, digitsRepeat, noTaskBinariesInClues);
                    } else if (Rule.OUTSIDE_RULES.indexOf(rules[i]) !== -1) {
                        let rule: any = rules[i];
                        SudokuUtils.addBasicOutsideRule(sudoku, area, size, size, rule, digitsRepeat, false, RegionUtils.ALL_DIRS_4);
                        if (noTaskBinariesInClues) {
                            sudoku.updateBoardPreset("task", area, 0);
                        }
                    } else {
                        throw "UnknownRuleType: It is neither INSIDE or OUTSIDE rule: " + rules[i];
                    }
                    if (i !== 0) {
                        sudoku.name += ", ";
                    }
                    sudoku.name += Rule.getCzechName(rules[i]);
                }
            }

            if (solutionTries === null) {
                solutionTries = 200;
            }
            sudoku.updateBuilderTries(solutionTries, 2, 2 * solutionTries);
            if (sudoku.name === "") {
                sudoku.name = null;
            }

            Builder.build(sudoku);
            return sudoku;
        },
        
        createBasic(
            size: number,
            binarySize: number,
            rules: BasicRuleType[] | BasicRuleType | null,
            regionType: NormalRegionType,
            subHeight: number | null = null,
            subWidth: number | null = null,
            noTaskBinariesInClues: boolean = false,
            solutionTries: number | null = null,
        ): void {
            let sudoku = Main.custom.getBasic(size, binarySize, rules, regionType, subHeight, subWidth, noTaskBinariesInClues, solutionTries);

            Main.print.important(sudoku);
        },
    }

    public static get = {
        variations: {
            shifted(size: 4 | 6 | 8 | 9): Sudoku {
                let subHeight: number = 0;
                let subWidth: number = 0;
                switch (size) {
                    case 4: subHeight = 2; subWidth = 2; break;
                    case 6: subHeight = 2; subWidth = 3; break;
                    case 8: subHeight = 2; subWidth = 4; break;
                    case 9: subHeight = 3; subWidth = 3; break;
                }
                let sudoku = new Sudoku(size + subHeight - 1, size + subWidth - 1);
                sudoku.name = "posunuté";

                let corners: [number, number][] = [];
                for (let i = 0; i < subWidth; i++) {
                    for (let j = 0; j < subHeight; j++) {
                        let y = i * subHeight + j;
                        let x = j * subWidth + subWidth - 1 - i;
                        corners.push([y, x]);
                    }
                }
                let area: number[] = [];
                for (let i = 0; i < corners.length; i++) {
                    let region = RegionUtils.getRectangle(corners[i], sudoku.width, subHeight, subWidth);
                    sudoku.addClue(
                        Rule.solve.region.normal.solve,
                        Solver.flags.NORMAL_TRIPLE,
                        Display.region.normal.display,
                        true,
                        true,
                        region
                    );
                    area = area.concat(region);
                }
                let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    null,
                    true,
                    true,
                    gridlines
                )
                sudoku.updateBoardPreset("fullBinary", area, (1 << size) - 1);
                sudoku.addCustomDisplay(Display.border.displayArea, area);

                Builder.build(sudoku);
                return sudoku;
            },

            disjointGroups(size: 4 | 6 | 8 | 9): Sudoku {
                let sudoku = new Sudoku(size, size);
                sudoku.name = "duhové";
                let fullBinary = (1 << size) - 1;

                let subHeight = 2;
                let subWidth = 2;
                if (size === 9) {
                    subHeight = 3;
                }
                if (size === 6 || size === 9) {
                    subWidth = 3;
                } else if (size === 8) {
                    subWidth = 4;
                }
                SudokuUtils.addRegionSudoku(sudoku, fullBinary, 0, size, size, subHeight, subWidth);

                let disjointRegions = [];
                for (let i = 0; i < subHeight; i++) {
                    for (let j = 0; j < subWidth; j++) {
                        disjointRegions.push(RegionUtils.getRectangleStretched([i, j], sudoku.width, subWidth!, subHeight!, subHeight, subWidth));
                    }
                }
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    null,
                    null,
                    true,
                    true,
                    disjointRegions
                )

                Builder.build(sudoku);
                return sudoku;
            },

            nonconsecutiveSpiral(size: number): Sudoku {
                let sudoku = new Sudoku(size, size);
                sudoku.name = "nesousledná spirála";

                SudokuUtils.addNonRegionSudoku(sudoku, (1 << size) - 1, 0, size, size);

                let area = RegionUtils.getRectangle(0, sudoku.width, size, size);
                let displayGrey: boolean[] = [];
                let subHeight: number | null = null;
                let subWidth: number | null = null;
                switch (size) {
                    case 6: displayGrey = [false, true, true, false, false, true]; subHeight = 2; subWidth = 3; break;
                    case 8: displayGrey = [false, true, true, false, false, true, true, false]; subHeight = 2; subWidth = 4; break;
                    case 9: displayGrey = [false, true, false, true, false, true, false, true, false]; subHeight = 3; subWidth = 3; break;
                    case 10: displayGrey = [false, true, true, false, false, true, true, false, false, true]; subHeight = 2; subWidth = 5; break;
                    case 12: displayGrey = [false, true, false, true, false, true, false, true, false, true, false, true]; subHeight = 3; subWidth = 4; break;
                    case 16:
                        displayGrey = [false, true, false, true, true, false, true, false, false, true, false, true, true, false, true, false];
                        subHeight = 4; subWidth = 4; break;
                }
                if (subHeight !== null && subWidth !== null) {
                    let regions = RegionUtils.getRegionsForRectangle(area, subHeight, subWidth);
                    let displays: (RegionHintDisplay | null)[] = [];
                    for (let i = 0; i < displayGrey.length; i++) {
                        displays.push(displayGrey[i] ? Display.region.normal.displayGreyBackground : null);
                    }
                    sudoku.addClues(
                        regions.length,
                        Rule.solve.region.normal.solve,
                        Solver.flags.NORMAL_TRIPLE,
                        displays,
                        true,
                        true,
                        regions
                    );
                }

                let spiral = RegionUtils.getSpiralForRectangle(0, sudoku.width, size, size);
                for (let i = 0; i < spiral.length - 1; i++) {
                    sudoku.addClue(
                        Rule.solve.pair.nonconsecutive.solve,
                        null,
                        null,
                        true,
                        true,
                        [spiral[i], spiral[i + 1]]
                    );
                }
                sudoku.addCustomDisplay(Display.border.displaySpiral, spiral);

                Builder.build(sudoku);
                return sudoku;
            },

            suguru(height: number, width: number, minSize: number, maxSize: number, tries: number): Sudoku {
                let sudoku = new Sudoku(height, width);

                let area = RegionUtils.getRectangle(0, sudoku.width, height, width);
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                SudokuUtils.addBasicInsideRule(sudoku, area, height, width, [], "antiking", true, false);

                let regionCreator = new RegionCreator(area, sudoku.width);
                regionCreator.setRegionConditions(0.8, 1, true, maxSize, minSize, maxSize);
                regionCreator.maxOneTime = 1;
                regionCreator.maxTime = 10;
                regionCreator.maxTries = 10;

                sudoku.updateBuilderTries(40, 1, 40);
                let triesLeft = tries;
                let copy = sudoku.deepcopy();
                while (triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    regionCreator.createNewRegionSizes();
                    regionCreator.createNewBoard();
                    if ( !regionCreator.hasBoard) {
                        continue;
                    }
                    let regions = regionCreator.regions;

                    sudoku.addSameCluesDiffRegions(
                        Rule.solve.region.normal.solve,
                        null,
                        Display.region.normal.display,
                        true,
                        true,
                        regions
                    );
                    for (let i = 0; i < regions.length; i++) {
                        sudoku.updateBoardPreset("fullBinary", regions[i], (1 << regions[i].length) - 1);
                    }

                    Builder.buildOnlySolution(sudoku);

                    if (sudoku.hasSolution) {
                        break;
                    }
                }

                sudoku.updateBuilderTries(1000, 1, 1000);
                Builder.build(sudoku);
                return sudoku;
            },
        },

        skyscraper: {
            double(size: number, maxHints: number = 1): Sudoku {
                if (size < 1 || size > 15) {
                    throw "Size must be between 1 and 15.";
                }
                let sudoku = new Sudoku(size + 2, (size + 2) * 3);
                sudoku.name = "dvojité mrakodrapy";
                let fullBinary = (1 << size) - 1;

                let gridlines: number[][][] = [];
                let hintPoss: number[][] = [];
                let areas: number[][] = [];
                for (let i = 0; i < 3; i++) {
                    let from: [number, number] = [1, 1 + (size + 2) * i];
                    areas.push(RegionUtils.getRectangle(from, sudoku.width, size, size));
                    gridlines.push(RegionUtils.getGridlinesForArea(areas[i], sudoku.width, RegionUtils.ALL_DIRS_4));
                    hintPoss.push(RegionUtils.getHintPosForDirectionalRegions(gridlines[i]));
                    if (i !== 1) {
                        sudoku.addCustomDisplay(Display.border.displayArea, areas[i]);
                        sudoku.updateBoardPreset("fullBinary", areas[i], fullBinary);
                        sudoku.updateBoardPreset("fullBinary", hintPoss[i], fullBinary);
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.region.normal.solve,
                            Solver.flags.NORMAL_TRIPLE,
                            null,
                            true,
                            true,
                            gridlines[i]
                        );
                        sudoku.addClues(
                            gridlines[i].length,
                            Rule.solve.clue.skyscraper.solve,
                            null,
                            Display.clue.skyscraper.display,
                            true,
                            true,
                            gridlines[i],
                            true,
                            hintPoss[i]
                        );
                    } else {
                        sudoku.addCustomDisplay(Display.region.normal.display, areas[i]);
                        let sumFullBinary = (1 << (2 * fullBinary)) - 1 & ~0b11;
                        sudoku.updateBoardPreset("fullBinary", hintPoss[i], sumFullBinary);
                    }
                }
                let sumPairs: [number, number][] = [];
                for (let i = 0; i < hintPoss[0].length; i++) {
                    sumPairs.push([hintPoss[0][i], hintPoss[2][i]]);
                }
                sudoku.addClues(
                    gridlines[1].length,
                    Rule.solve.pair.sum.solveDigitsRepeat,
                    null,
                    Display.pair.displayWithHintPos,
                    true,
                    true,
                    sumPairs,
                    true,
                    hintPoss[1]
                );
                sudoku.updateBoardPreset("task", hintPoss[1], 1);
                // sudoku.updateBoardPreset("task", hintPoss[0], 0);
                // sudoku.updateBoardPreset("task", hintPoss[2], 0);
                sudoku.updateBoardPreset("task", areas[0], 0);
                sudoku.updateBoardPreset("task", areas[2], 0);

                sudoku.updateSolverFlags(Solver.flags.BABY_STRATEGY);
                sudoku.updateGivens("binaries", 1, maxHints);
                sudoku.updateBuilderTries(1000, 1, 1000);
                Builder.build(sudoku);

                return sudoku;
            },
        },
    }

    public static create = {
        testing: {
            _44region22(): void {
                let sudoku = new Sudoku(6, 6);

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);
                SudokuUtils.addBasicInsideRule(sudoku, area, 4, 4, normalRegions, "sum", false, true);
                // SudokuUtils.addBasicOutsideRule(sudoku, area, 4, 4, "firstSeenEvenOdd", false, false, null, true);

                sudoku.addCustomDisplay(Display.custom.testDisplayLine, [7]);
                sudoku.updateBoardPreset("task", [7], 0);
                sudoku.updateSolverFlags(Solver.flags.CHILD_STRATEGY);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },
        },

        turnaj: {
            small66(copyCount: number): void {
                let sudokus: Sudoku[] = [];
                let heights: (number | null)[] = [];
                let width: (number | null)[] = [];
                sudokus.push(Main.custom.getBasic(6, 6, null, "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, null, "none"));
                sudokus.push(Main.custom.getBasic(6, 6, "diagonal", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, null, "irregular"));
                sudokus.push(Main.custom.getBasic(6, 6, "killer", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antiking", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antiknight", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "nonconsecutive", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "consecutive", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "skyscraper", "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, "XV", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "quotient", "region", 2, 3, true));
                for (let i = 0; i < 12; i++) {
                    heights.push(200);
                    width.push(null);
                }
                let left = 2;
                while (left > 0) {
                    let sudoku = Main.create.fourConnected.random6666()
                    console.log("SUDOKU", sudoku === null ? "null" : "NOT NULL");
                    if (sudoku !== null) {
                        sudokus.push(sudoku);
                        heights.push(415);
                        width.push(415);
                        left--;
                    }
                }

                Main.print.withSolutionsForMorePeople(sudokus, copyCount, true, null, heights, width);
            },

            regionAndLineSmall66(copyCount: number): void {
                let sudokus: Sudoku[] = [];
                let heights: (number | null)[] = [];
                let width: (number | null)[] = [];
                sudokus.push(Main.custom.getBasic(6, 6, null, "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "diagonal", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "renban", "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, "killer", "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, "palindrome", "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, "sequence", "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, "sumArrow", "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, ["palindrome", "sumArrow"], "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, ["palindrome", "sequence"], "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, ["renban", "sequence"], "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, ["renban", "palindrome"], "region", 2, 3, true));
                sudokus.push(Main.custom.getBasic(6, 6, ["renban", "sumArrow"], "region", 2, 3, true));
                for (let i = 0; i < 12; i++) {
                    heights.push(200);
                    width.push(null);
                }

                Main.print.withSolutionsForMorePeople(sudokus, copyCount, true, null, heights, width);
            },

            antiVariants(copyCount: number): void {
                let sudokus: Sudoku[] = [];
                let heights: (number | null)[] = [];
                let widths: (number | null)[] = [];
                sudokus.push(Main.custom.getBasic(6, 6, "diagonal", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 5, "antiferz", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 5, "antiking", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antiking", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antiknight", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "anticamel", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antignu", "none"));
                sudokus.push(Main.custom.getBasic(6, 6, "antielephant", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antigiraffe", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antizebra", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antibison", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(6, 6, "antiantelope", "region", 2, 3));
                sudokus.push(Main.custom.getBasic(9, 9, null, "region", 3, 3));
                sudokus.push(Main.custom.getBasic(9, 9, "diagonal", "region", 3, 3));
                sudokus.push(Main.custom.getBasic(9, 9, "antiking", "region", 3, 3));
                sudokus.push(Main.custom.getBasic(9, 9, "antiknight", "region", 3, 3));
                sudokus.push(Main.custom.getBasic(9, 9, "anticamel", "region", 3, 3, false, 2000));
                sudokus.push(Main.custom.getBasic(9, 9, "antielephant", "region", 3, 3));
                sudokus.push(Main.custom.getBasic(9, 9, "antikangaroo", "region", 3, 3, false, 1000));
                sudokus.push(Main.custom.getBasic(9, 9, "antigiraffe", "region", 3, 3, false, 500));
                sudokus.push(Main.custom.getBasic(9, 9, "antizebra", "region", 3, 3, false, 1000));
                sudokus.push(Main.custom.getBasic(9, 9, "antibison", "region", 3, 3, false, 500));
                sudokus.push(Main.custom.getBasic(9, 9, "antiantelope", "region", 3, 3, false, 500));
                sudokus.push(Main.custom.getBasic(9, 9, "antiwizard", "region", 3, 3, false, 500));
                for (let i = 0; i < 12; i++) {
                    heights.push(200);
                    widths.push(null);
                }
                for (let i = 0; i < 11; i++) {
                    heights.push(290);
                    widths.push(null);
                }

                Main.print.withSolutionsForMorePeople(sudokus, copyCount, true, null, heights, widths);
            },

            forSimon(): void {
                // // (evenOrOdd, fortress), (antiking, antiknight), (nonconsecutive, consecutive)
                // // (greaterThanConsecutive, greaterThanOrEqual),  (sum, difference), (product, quotient), (quadro, fullOrHalf)
                // // (palindrome, thermometer), (sequence, consecutiveLine), (sumArrow, renban)
                // let two: [BasicRuleType, BasicRuleType][] = [["evenOrOdd", "fortress"], ["antiking", "antiknight"], ["nonconsecutive", "consecutive"],
                //     ["greaterThanConsecutive", "greaterThanOrEqual"], ["sum", "difference"], ["product", "quotient"], ["quadro", "fullOrHalf"],
                //     ["palindrome", "thermometer"], ["sequence", "consecutiveLine"], ["sumArrow", "renban"]];
                // for (let i = 0; i < two.length; i++) {
                //     let noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(two[i][0]) !== -1;
                //     for (let j = 0; j < 6; j++) {
                //         Main.custom.createBasic(6, 6, two[i][0], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(two[i][1]) !== -1;
                //     for (let j = 0; j < 6; j++) {
                //         Main.custom.createBasic(6, 6, two[i][1], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(two[i][0]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         Main.custom.createBasic(9, 9, two[i][0], "region", 3, 3, noTaskBins, 20000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(two[i][1]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         Main.custom.createBasic(9, 9, two[i][1], "region", 3, 3, noTaskBins, 20000);
                //     }
                // }

                // // kropki, XV, killer
                // let one: BasicRuleType[] = ["kropki", "XV", "killer"];
                // for (let i = 2; i < 3; i++) {
                //     let noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(one[i]) !== -1;
                //     for (let j = 0; j < 12; j++) {
                //         Main.custom.createBasic(6, 6, one[i], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     for (let j = 0; j < 6; j++) {
                //         Main.custom.createBasic(9, 9, one[i], "region", 3, 3, noTaskBins, 2000);
                //     }
                // }

                // // one paper - 1st side nonconsecutive + evenOrOdd(jen 9x9), 2nd side nonconsecutive, no region (7x7)
                // for (let i = 0; i < 12; i++) {
                //     Main.custom.createBasic(7, 7, "nonconsecutive", "none", null, null, false, 500);
                // }
                // for (let i = 0; i < 6; i++) {
                //     Main.custom.createBasic(9, 9, ["nonconsecutive", "evenOrOdd"], "region", 3, 3, false, 20000);
                // }

                // // (disjoint groups, diagonal, irregular)
                // for (let i = 0; i < 4; i++) {
                //     Main.create.normal.disjointGroups(6);
                // }
                // for (let i = 0; i < 4; i++) {
                //     Main.custom.createBasic(6, 6, "diagonal", "region", 2, 3);
                // }
                // for (let i = 0; i < 4; i++) {
                //     Main.custom.createBasic(6, 6, null, "irregular");
                // }
                // for (let i = 0; i < 2; i++) {
                //     Main.create.normal.disjointGroups(9);
                // }
                // for (let i = 0; i < 2; i++) {
                //     Main.custom.createBasic(9, 9, "diagonal", "region", 3, 3);
                // }
                // for (let i = 0; i < 2; i++) {
                //     Main.custom.createBasic(9, 9, null, "irregular", null, null, false, 1000);
                // }

                // extra
                // for (let i = 0; i < 12; i++) {
                //     Main.custom.createBasic(6, 6, null, "scattered", 2, 3);
                // }
                // for (let i = 0; i < 6; i++) {
                //     Main.custom.createBasic(9, 9, null, "scattered", 3, 3);
                // }
                // let twoExtra: [BasicRuleType, BasicRuleType][] = [["even", "odd"], ["groupSum", "squarePrime"],
                //     ["thermometerUnoriented", "thermometerUnoriented"], ["skyscraper", "xSkyscraperVisible"], ["outsideSumOfTwo", "outsideSumOfThree"],
                //     ["xSum", "xPositionValue"], ["rossini", "rossini"], ["firstSeenEvenOdd", "firstSeenOtherParity"]];
                // for (let i = 3; i < 8; i++) {
                // // for (let i = 0; i < twoExtra.length; i++) {
                //     let count = i < 3 ? 6 : 3;
                //     let noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(twoExtra[i][0]) !== -1;
                //     if (twoExtra[i][0] === "outsideSumOfThree") {
                //         noTaskBins = false;
                //     }
                //     for (let j = 0; j < count; j++) {
                //         Main.custom.createBasic(6, 6, twoExtra[i][0], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(twoExtra[i][1]) !== -1;
                //     if (twoExtra[i][1] === "outsideSumOfThree") {
                //         noTaskBins = false;
                //     }
                //     for (let j = 0; j < count; j++) {
                //         Main.custom.createBasic(6, 6, twoExtra[i][1], "region", 2, 3, noTaskBins, 1000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(twoExtra[i][0]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         Main.custom.createBasic(9, 9, twoExtra[i][0], "region", 3, 3, noTaskBins, 20000);
                //     }
                //     noTaskBins = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(twoExtra[i][1]) !== -1;
                //     for (let j = 0; j < 3; j++) {
                //         Main.custom.createBasic(9, 9, twoExtra[i][1], "region", 3, 3, noTaskBins, 20000);
                //     }
                // }
            },

            variants(copyCount: number): void {
                let sudokus: Sudoku[] = [];
                let heights: (number | null)[] = [];
                let widths: (number | null)[] = [];

                sudokus.push(Main.get.skyscraper.double(3));
                sudokus.push(Main.get.skyscraper.double(4));
                sudokus.push(Main.get.skyscraper.double(5));
                sudokus.push(Main.get.skyscraper.double(6, 5));
                for (let i = 0; i < 4; i++) {
                    heights.push(null);
                    widths.push(650);
                }
                sudokus.push(Main.get.variations.suguru(5, 5, 1, 4, 1000));
                sudokus.push(Main.get.variations.suguru(5, 10, 2, 5, 1000));
                sudokus.push(Main.get.variations.suguru(10, 10, 3, 6, 1000));
                sudokus.push(Main.get.variations.suguru(10, 15, 3, 6, 1000));
                heights.push(180);
                widths.push(180);
                heights.push(180);
                widths.push(360);
                heights.push(360);
                widths.push(360);
                heights.push(360);
                widths.push(540);
                sudokus.push(Main.get.variations.shifted(4));
                sudokus.push(Main.get.variations.shifted(6));
                sudokus.push(Main.get.variations.shifted(9));
                sudokus.push(Main.get.variations.nonconsecutiveSpiral(5));
                sudokus.push(Main.get.variations.nonconsecutiveSpiral(6));
                sudokus.push(Main.get.variations.nonconsecutiveSpiral(9));
                for (let i = 0; i < 6; i++) {
                    heights.push(280);
                    widths.push(280);
                }

                Main.print.withSolutionsForMorePeople(sudokus, copyCount, true, null, heights, widths);
            },
        },

        variations: {
            shifted(size: 4 | 6 | 8 | 9): void {
                let sudoku = Main.get.variations.shifted(size);
                Main.print.important(sudoku);
            },

            disjointGroups(size: 4 | 6 | 8 | 9): void {
                let sudoku = Main.get.variations.disjointGroups(size);
                Main.print.important(sudoku);
            },

            nonconsecutiveSpiral(size: number): void {
                let sudoku = Main.get.variations.nonconsecutiveSpiral(size);
                Main.print.important(sudoku);
            },

            suguru(height: number, width: number, minSize: number, maxSize: number, tries: number): void {
                let sudoku = Main.get.variations.suguru(height, width, minSize, maxSize, tries);
                Main.print.important(sudoku);
            },
        },
        
        normal: {

            _99region33BruteforceTest(): void {
                let sudoku = new Sudoku(9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                sudoku.updateBoardPreset("solution", area, BinaryUtils.numbersToBinaries32([
                    8, 1, 2, 7, 5, 3, 6, 4, 9,
                    9, 4, 3, 6, 8, 2, 1, 7, 5,
                    6, 7, 5, 4, 9, 1, 2, 8, 3,
                    1, 5, 4, 2, 3, 7, 8, 9, 6,
                    3, 6, 9, 8, 4, 5, 7, 2, 1,
                    2, 8, 7, 1, 6, 9, 5, 3, 4,
                    5, 2, 1, 9, 7, 4, 3, 6, 8,
                    4, 3, 8, 5, 2, 6, 9, 1, 7,
                    7, 9, 6, 3, 1, 8, 4, 5, 2,
                ]))

                sudoku.updateBoardPreset("task", area, [
                    1, 0, 0, 0, 0, 0, 0, 0, 0,
                    0, 0, 1, 1, 0, 0, 0, 0, 0,
                    0, 1, 0, 0, 1, 0, 1, 0, 0,
                    0, 1, 0, 0, 0, 1, 0, 0, 0,
                    0, 0, 0, 0, 1, 1, 1, 0, 0,
                    0, 0, 0, 1, 0, 0, 0, 1, 0,
                    0, 0, 1, 0, 0, 0, 0, 1, 1,
                    0, 0, 1, 1, 0, 0, 0, 1, 0,
                    0, 1, 0, 0, 0, 0, 1, 0, 0,
                ])

                sudoku.updateSolverFlags(Solver.flags.BRUTEFORCE);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },
        },

        samurai: {
            _66666region23_32(): void {
                let sudoku = new Sudoku(14, 14);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 8], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [4, 4], 6, 6, 3, 2);
                SudokuUtils.addRegionSudoku(sudoku, 63, [8, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [8, 8], 6, 6, 2, 3);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            _99699(): void {
                let sudoku = new Sudoku(20, 20);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 11], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [11, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [11, 11], 9, 9, 3, 3);

                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

                sudoku.updateGivens("binaries", null, 85);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            _99999(): void {
                let sudoku = new Sudoku(21, 21);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 12], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [6, 6], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [12, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [12, 12], 9, 9, 3, 3);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            stretched9999(): void {
                let sudoku = new Sudoku(19, 19);
                sudoku.name = "šedá políčka jsou další sudoku 9x9 s regiony 3x3";

                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 10], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3);

                let stretchedArea = RegionUtils.getRectangleStretched([1, 1], sudoku.width, 9, 9, 2, 2);
                sudoku.updateBoardPreset("fullBinary", stretchedArea, 511);
                let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 3, 3);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    Solver.flags.BASIC_STRATEGY,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    stretchedRegions
                )

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            skyscraperMiddleRecursion9999region33(): void {
                let sudoku = new Sudoku(19, 19);
                sudoku.name = "rekurzivní mrakodrapy uprostřed";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 10], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3);

                let areas = {
                    first: RegionUtils.getRectangle(0, sudoku.width, 9, 9),
                    second: RegionUtils.getRectangle([0, 10], sudoku.width, 9, 9),
                    third: RegionUtils.getRectangle([10, 0], sudoku.width, 9, 9),
                    fourth: RegionUtils.getRectangle([10, 10], sudoku.width, 9, 9),
                }

                let skyscraperRegs = {
                    first: RegionUtils.getGridlinesForArea(areas.first, sudoku.width, RegionUtils.LEFT | RegionUtils.UP),
                    second: RegionUtils.getGridlinesForArea(areas.second, sudoku.width, RegionUtils.UP | RegionUtils.RIGHT),
                    third: RegionUtils.getGridlinesForArea(areas.third, sudoku.width, RegionUtils.DOWN | RegionUtils.LEFT),
                    fourth: RegionUtils.getGridlinesForArea(areas.fourth, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN),
                }
                let allSkyscraperRegs = skyscraperRegs.first.concat(skyscraperRegs.second, skyscraperRegs.third, skyscraperRegs.fourth);
                let hintPoss = RegionUtils.getHintPosForDirectionalRegions(allSkyscraperRegs);
                sudoku.addClues(
                    allSkyscraperRegs.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    allSkyscraperRegs,
                    true,
                    hintPoss,
                    null
                );

                let secondSkyRegs = [
                    [161, 142, 123, 104, 85, 66, 47, 28, 9],
                    [181, 182, 183, 184, 185, 186, 187, 188, 189],
                    [179, 178, 177, 176, 175, 174, 173, 172, 171],
                    [199, 218, 237, 256, 275, 294, 313, 332, 351]
                ];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
                    true,
                    true,
                    secondSkyRegs,
                    true,
                    180,
                    null
                );

                sudoku.updateBoardPreset("fullBinary", [
                    161, 142, 123, 104, 85, 66, 47, 28, 9,
                    181, 182, 183, 184, 185, 186, 187, 188, 189,
                    179, 178, 177, 176, 175, 174, 173, 172, 171,
                    199, 218, 237, 256, 275, 294, 313, 332, 351
                ], 63);
                sudoku.updateBoardPreset("fullBinary", [180], 30);
                // sudoku.updateGivens("binaries", 85, null);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            stretched6666(): void {
                let sudoku = new Sudoku(13, 13);
                sudoku.name = "šedá políčka jsou další sudoku 6x6 se stejnými regiony 2x3";

                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 7], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

                let stretchedArea = RegionUtils.getRectangleStretched([1, 1], sudoku.width, 6, 6, 2, 2);
                sudoku.updateBoardPreset("fullBinary", stretchedArea, 63);
                let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 2, 3);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    Solver.flags.BASIC_STRATEGY,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    stretchedRegions
                )
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [14, 16, 18, 40, 42, 44]);
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [72, 74, 76, 98, 100, 102]);
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [118, 120, 122, 144, 146, 148]);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },
        },

        fourConnected: {
            functions : {
                getData(): FourConnectDataType {
                    let data: FourConnectDataType = {
                        glues: ["stretched", "skyscraper", "outsideSumOfTwo", "outsideSumOfThree",
                            "firstSeenOtherParity", "xSum", "xPositionValue",
                            "nonconsecutive", "consecutive", "greaterThanConsecutive", "greaterThanOrEqual",
                            "kropki", "kropkiSquared", "XV", "sum", "difference", "product", "quotient",
                            "square", "prime", "squarePrime", "makodoku6"],
                        glueWeights: [4, 1, 3, 3,
                            3, 3, 3,
                            4, 4, 4, 4,
                            4, 1, 4, 4, 4, 4, 4,
                            1, 1, 1, 1],
                        glue: "",
                        glueableNames: ["roztáhlým sudoku", "mrakodrapy", "vnějšími dvojsoučty", "vnějšími trojsoučty",
                            "prvním opačné parity", "X sumami", "hodnotami na pozici X",
                            "nesousledně", "sousledně", "souslednými zobáčky", "rovnostmi/nerovnostmi",
                            "kropkami", "kropkami na druhou", "XV", "součty", "rozdíly", "součiny", "podíly",
                            "druhými mocninami", "prvočísly", "druhými mocninami a prvočísly", "makodoku6"],
                        checkForConnectionGlues: ["greaterThanOrEqual", "sum", "difference", "product", "quotient"], // basically isForced === false && hintPos === null
                        regionType: ["none", "wide", "tall", "irregular", "scattered"], // wide is 2x3, tall is 3x2
                        regionTypeWeights: [2, 15, 10, 3, 2],
                        ruleCounts: [0, 1, 2],
                        ruleCountChance: [3, 14, 1], // how many without rules, with 1 rule and with 2 rules proportionately
                        similarRuleTolerance: 0.3, // 1 means we don't care if rules repeat, 0 means that there must be no same rules, 0.3 by default
                        rules: [
                            "skyscraper", "xSkyscraperVisible", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "rossini",
                            "firstSeenEvenOdd", "firstSeenOtherParity", "xPositionValue",
                            "evenOrOdd", "evenAndOdd", "even", "odd", "antiking", "antiknight",
                            "nonconsecutive", "consecutive", "greaterThanConsecutive", "greaterThanOrEqual", "kropki", "kropkiSquared",
                            "XV", "sum", "difference", "product", "quotient", "square", "prime", "squarePrime", "makodoku6",
                            "quadro", "fullOrHalf", "groupSum",
                            "diagonal", "palindrome", "sequence", "consecutiveLine", "thermometer", "thermometerUnoriented",
                            "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes",
                            "fortress", "killer", "renban",
                            ],
                        ruleWeights: [
                            3, 3, 3, 3, 3, 3,
                            3, 3, 3,
                            3, 1, 1, 1, 3, 3,
                            3, 3, 3, 3, 3, 1,
                            3, 3, 3, 3, 3, 1, 1, 1, 1,
                            1, 2, 2,
                            3, 3, 3, 3, 3, 3,
                            3, 3, 3, 3,
                            3, 4, 3,
                        ],
                        noRulesName: "normální",
                        incompatibleRules: [
                            ["skyscraper", "xSkyscraperVisible", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "rossini",
                                "firstSeenEvenOdd", "xPositionValue"],
                            ["nonconsecutive", "consecutive", "greaterThanConsecutive", "greaterThanOrEqual", "kropki", "kropkiSquared",
                                "XV", "sum", "difference", "product", "quotient", "square", "prime", "squarePrime", "makodoku6"],
                            ["quadro", "fullOrHalf", "groupSum"],
                            ["diagonal", "antiking", "antiknight"],
                            ["killer", "sumArrow"],
                            ["skyscraper", "skyscraperArrow"],
                            ["evenOrOdd", "evenAndOdd", "even", "odd"],
                            ["greaterThanOrEqual", "thermometer", "thermometerUnoriented"],
                            ["consecutive", "consecutiveLine"],
                            ["sequence", "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes", "consecutiveLine"], // have similar line width
                            ["palindrome", "thermometer", "thermometerUnoriented"], // have similar line width
                            ["renban", "fortress", "evenOrOdd", "evenAndOdd", "even", "odd"], // have grey background
                        ],
                        sizeIncrease: [],
                        areas: [],
                        glueOrthogonals: [],
                    }
                    return data!;
                },

                getSudokus(data: FourConnectDataType): FourConnectSudokuType[] {
                    let sudokus: FourConnectSudokuType[] = []; // first is top-left, then top-right, bottom-right, bottom-left,
                    for (let i = 0; i < 4; i++) {
                        sudokus.push({
                            regionType: ArrayUtils.getRandomElementWithWeights(data.regionType, data.regionTypeWeights),
                            rules: [],
                            y: 0,
                            x: 0,
                        });
                    }
                    Main.create.fourConnected.functions.setRulesAndSizeIncrease(sudokus, data);

                    sudokus[0].y = data.sizeIncrease[0];
                    sudokus[0].x = data.sizeIncrease[3];
                    sudokus[1].y = data.sizeIncrease[0];
                    sudokus[1].x = data.sizeIncrease[3] + 7;
                    sudokus[2].y = data.sizeIncrease[0] + 7;
                    sudokus[2].x = data.sizeIncrease[3] + 7;
                    sudokus[3].y = data.sizeIncrease[0] + 7;
                    sudokus[3].x = data.sizeIncrease[3];

                    return sudokus;
                },

                setRulesAndSizeIncrease(sudokus: FourConnectSudokuType[], data: FourConnectDataType): void {
                    let tooSame = true;
                    let rulesToAdd: string[][] = [[], [], [], []];
                    while (tooSame) {
                        data.sizeIncrease = [0, 0, 0, 0];
                        for (let i = 0; i < sudokus.length; i++) {
                            let ruleCount = ArrayUtils.getRandomElementWithWeights(data.ruleCounts, data.ruleCountChance);
                            let areRulesCompatible: boolean[] = ArrayUtils.createArray1d(data.rules.length, true);
                            rulesToAdd[i] = [];
                            while (ruleCount > 0) {
                                let possibleRules: string[] = [];
                                let possibleWeights: number[] = [];
                                for (let j = 0; j < data.rules.length; j++) {
                                    if (areRulesCompatible[j]) {
                                        possibleRules.push(data.rules[j]);
                                        possibleWeights.push(data.ruleWeights[j]);
                                    }
                                }
                                if (possibleRules.length === 0) {
                                    break;
                                }
                                let nextRule = ArrayUtils.getRandomElementWithWeights(possibleRules, possibleWeights);
                                areRulesCompatible[data.rules.indexOf(nextRule)] = false;
                                for (let j = 0; j < data.rules.length; j++) {
                                    if (areRulesCompatible[j]) {
                                        for (let k = 0; k < data.incompatibleRules.length; k++) {
                                            if (data.incompatibleRules[k].indexOf(nextRule) !== -1 && data.incompatibleRules[k].indexOf(data.rules[j]) !== -1) {
                                                areRulesCompatible[j] = false;
                                                break;
                                            }
                                        }
                                    }
                                }

                                rulesToAdd[i].push(nextRule);
                                if (Rule.OUTSIDE_RULES.indexOf(nextRule) !== -1) {
                                    data.sizeIncrease[i] = 1;
                                    data.sizeIncrease[(i + 3) % 4] = 1;
                                }
                                ruleCount--;
                            }
                        }

                        let used = [];
                        let repeatedCount = 0;
                        for (let i = 0; i < sudokus.length; i++) {
                            for (let j = 0; j < rulesToAdd[i].length; j++) {
                                if (used.indexOf(rulesToAdd[i][j]) === -1) {
                                    used.push(rulesToAdd[i][j]);
                                } else {
                                    repeatedCount++;
                                }
                            }
                        }
                        if (Math.random() < data.similarRuleTolerance**repeatedCount) {
                            tooSame = false;
                        }
                    }
                    for (let i = 0; i < sudokus.length; i++) {
                        sudokus[i].rules = rulesToAdd[i];
                    }
                },

                setSudokuName(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): void {
                    let sudokuName = "";
                    let arrows = ["↖ ", "↗ ", "↘ ", "↙ "];
                    for (let i = 0; i < sudokus.length; i++) {
                        sudokuName += arrows[i];
                        if (sudokus[i].rules.length === 0) {
                            sudokuName += data.noRulesName;
                        }
                        for (let j = 0; j < sudokus[i].rules.length; j++) {
                            if (j !== 0) {
                                sudokuName += " + ";
                            }
                            sudokuName += Rule.getCzechName(sudokus[i].rules[j]);
                        }
                        sudokuName += " ・ ";
                    }
                    sudokuName += `spojené ${data.glueableNames[data.glues.indexOf(data.glue)]}`;
                    sudoku.name = sudokuName;
                    console.log("4 - sudoku.name:", sudoku.name, "dimensions:", sudoku.height, sudoku.width);
                },

                getGlueOrthogonals(sudoku: Sudoku, sizeIncrease: number[]): [number, number][] {
                    let glueOrthogonalsXY: [number, number][][] = [
                        [[0, 5], [0, 7]], [[1, 5], [1, 7]], [[2, 5], [2, 7]], [[3, 5], [3, 7]], [[4, 5], [4, 7]], [[5, 5], [5, 7]], // top
                        [[5, 7], [7, 7]], [[5, 8], [7, 8]], [[5, 9], [7, 9]],[[5, 10], [7, 10]], [[5, 11], [7, 11]], [[5, 12], [7, 12]], // right
                        [[7, 5], [7, 7]], [[8, 5], [8, 7]], [[9, 5], [9, 7]], [[10, 5], [10, 7]], [[11, 5], [11, 7]], [[12, 5], [12, 7]], // down
                        [[5, 0], [7, 0]], [[5, 1], [7, 1]], [[5, 2], [7, 2]],[[5, 3], [7, 3]], [[5, 4], [7, 4]], [[5, 5], [7, 5]], // left
                    ];
                    let glueOrthogonals: [number, number][] = [];
                    for (let i = 0; i < glueOrthogonalsXY.length; i++) {
                        let next: [number, number] = [0, 0];
                        next[0] = (glueOrthogonalsXY[i][0][0] + sizeIncrease[0]) * sudoku.width + (glueOrthogonalsXY[i][0][1] + sizeIncrease[3]);
                        next[1] = (glueOrthogonalsXY[i][1][0] + sizeIncrease[0]) * sudoku.width + (glueOrthogonalsXY[i][1][1] + sizeIncrease[3]);
                        glueOrthogonals.push(next);
                    }
                    return glueOrthogonals;
                },

                tryBuildEachSudoku(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): [Sudoku, boolean] {
                    for (let i = 0; i < sudokus.length; i++) {
                        let oneSudoku = sudokus[i];
                        let area = data.areas[i];

                        let subHeight = oneSudoku.regionType === "wide" ? 2 : 3;
                        let subWidth = oneSudoku.regionType === "wide" ? 3 : 2;
                        let regionType: NormalRegionType;
                        if (oneSudoku.regionType === "wide" || oneSudoku.regionType === "tall") {
                            regionType = "region";
                        } else {
                            regionType = oneSudoku.regionType;
                        }
                        let normalRegions = SudokuUtils.addNormalRegions(sudoku, [oneSudoku.y, oneSudoku.x], 63, 6, 6, regionType, subHeight, subWidth);
                        if ((regionType === "irregular" || regionType === "scattered") && !sudoku.hasSolution) {
                            return [sudoku, false];
                        }

                        for (let j = 0; j < oneSudoku.rules.length; j++) {
                            let nextRule: any = oneSudoku.rules[j];
                            let regs: number[][];
                            let noTaskBinariesInClues = Rule.HAVE_NO_TASK_IN_BINARIES_CLUES.indexOf(nextRule) !== -1;
                            if (Rule.OUTSIDE_RULES.indexOf(nextRule) !== -1) {
                                let skyscraperDirs = [RegionUtils.DOWN, RegionUtils.LEFT, RegionUtils.UP, RegionUtils.RIGHT];
                                let isForced: boolean;
                                if (nextRule === "skyscraper") {
                                    isForced = true!;
                                } else {
                                    isForced = false;
                                }
                                let dirs = skyscraperDirs[i] | skyscraperDirs[(i + 3) % 4];
                                SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, nextRule, false, false, dirs, noTaskBinariesInClues);
                            } else {
                                if (Rule.INSIDE_RULES.indexOf(nextRule) === -1) {
                                    throw "Invalid rule type:" + nextRule;
                                }
                                sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, 6, 6, normalRegions, nextRule, false, noTaskBinariesInClues);
                                if ( !sudoku.hasSolution && SudokuUtils.REQUIRE_HAS_SOLUTION_RULES.indexOf(nextRule) !== -1) {
                                    return [sudoku, false];
                                }
                                if ( !sudoku.hasTask && SudokuUtils.REQUIRE_HAS_TASK_RULES.indexOf(nextRule) !== -1) {
                                    return [sudoku, false];
                                }
                            }
                        }
                    }
                    return [sudoku, true];
                },

                checkForGlueConnection(sudoku: Sudoku, data: FourConnectDataType): boolean {
                    if (data.checkForConnectionGlues.indexOf(data.glue) === -1) {
                        return true;
                    }
                    let isInDirection = [false, false, false, false];
                    for (let i = 0; i < sudoku.task.clues.length; i++) {
                        let clue = sudoku.task.clues[i];
                        if (clue.region.length === 2) {
                            let index = ArrayUtils.indexOfDoubleArrayNotSorted(data.glueOrthogonals, clue.region);
                            if (index !== -1) {
                                isInDirection[Math.floor(index / 6)] = true;
                            }
                        }
                    }
                    for (let i = 0; i < isInDirection.length; i++) {
                        if ( !isInDirection[i]) {
                            return false;
                        }
                    }
                    return true;
                },

                tryBuildGlue(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): Sudoku {
                    let glueOrthogonals = data.glueOrthogonals
                    let isConnected = false;
                    let triesLeft = 20;
                    let solve: ClueRuleSolve;
                    let copy = sudoku.deepcopy();
                    while ( !isConnected && triesLeft > 0) {
                        sudoku = copy.deepcopy();
                        switch (data.glue) {
                            case "stretched":
                                let stretchedArea = RegionUtils.getRectangleStretched([sudokus[0].y + 1, sudokus[0].x + 1], sudoku.width, 6, 6, 2, 2);
                                sudoku.updateBoardPreset("fullBinary", stretchedArea, 63);
                                let onlyRegions = RegionUtils.getRegionsForRectangle(stretchedArea, 2, 3);
                                let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 2, 3);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.region.normal.solve,
                                    Solver.flags.BASIC_STRATEGY,
                                    null,
                                    true,
                                    true,
                                    stretchedRegions
                                )
                                sudoku.addCustomDisplay(Display.custom.displayOctagonSquareOutline, onlyRegions[0]);
                                sudoku.addCustomDisplay(Display.custom.displayOctagonSquareOutline, onlyRegions[3]);
                                sudoku.addCustomDisplay(Display.custom.displayOctagonSquareOutline, onlyRegions[4]);
                                sudoku.addCustomDisplay(Display.custom.displaySquareOutline, onlyRegions[1]);
                                sudoku.addCustomDisplay(Display.custom.displaySquareOutline, onlyRegions[2]);
                                sudoku.addCustomDisplay(Display.custom.displaySquareOutline, onlyRegions[5]);
                                break;
                            case "skyscraper":
                            case "outsideSumOfTwo":
                            case "outsideSumOfThree":
                            case "firstSeenOtherParity":
                            case "xSum":
                            case "xPositionValue":
                                let regions = [
                                    RegionUtils.getGridlinesForArea(data.areas[0], sudoku.width, RegionUtils.UP | RegionUtils.LEFT),
                                    RegionUtils.getGridlinesForArea(data.areas[1], sudoku.width, RegionUtils.UP | RegionUtils.RIGHT),
                                    RegionUtils.getGridlinesForArea(data.areas[2], sudoku.width, RegionUtils.DOWN | RegionUtils.RIGHT),
                                    RegionUtils.getGridlinesForArea(data.areas[3], sudoku.width, RegionUtils.DOWN | RegionUtils.LEFT)
                                ];

                                let hints = [
                                    RegionUtils.getHintPosForDirectionalRegions(regions[0]),
                                    RegionUtils.getHintPosForDirectionalRegions(regions[1]),
                                    RegionUtils.getHintPosForDirectionalRegions(regions[2]),
                                    RegionUtils.getHintPosForDirectionalRegions(regions[3]),
                                ];

                                let allRegs = regions[0].concat(regions[1], regions[2], regions[3]);
                                let allHints = hints[0].concat(hints[1], hints[2], hints[3]);
                                if (data.glue === "skyscraper") {
                                    sudoku.updateBoardPreset("fullBinary", allHints, 63);
                                    for (let i = 0; i < 4; i++) {
                                        if (sudokus[i].rules.indexOf("nonconsecutive") !== -1) {
                                            sudoku.updateBoardPreset("fullBinary", hints[i], 15);
                                        }
                                    }
                                    solve = Rule.solve.clue.skyscraper.solve;
                                } else if (data.glue === "xSum") {
                                    sudoku.updateBoardPreset("fullBinary", allHints, (1 << 21) - 1);
                                    solve = Rule.solve.clue.xSum.solve;
                                } else if (data.glue === "xPositionValue") {
                                    sudoku.updateBoardPreset("fullBinary", allHints, (1 << 6) - 1);
                                    solve = Rule.solve.clue.xPositionValue.solve;
                                } else if (data.glue === "firstSeenOtherParity") {
                                    sudoku.updateBoardPreset("fullBinary", allHints, (1 << 6) - 1);
                                    solve = Rule.solve.clue.firstSeenOtherParity.solve;
                                } else { // data.glue === "outsideSumOfTwo" || data.glue === "outsideSumOfThree"
                                    sudoku.updateBoardPreset("fullBinary", allHints, (1 << 15) - 1 - 3);
                                    let regionLength = data.glue === "outsideSumOfTwo" ? 2 : 3;
                                    let outsideSumRegs: number[][] = [];
                                    for (let i = 0; i < allRegs.length; i++) {
                                        outsideSumRegs.push(allRegs[i].slice(0, regionLength));
                                    }
                                    allRegs = outsideSumRegs;
                                    solve = Rule.solve.clue.outsideSum.solve;
                                }
                                sudoku.addClues(
                                    allRegs.length,
                                    solve,
                                    null,
                                    null,
                                    true,
                                    true,
                                    allRegs,
                                    true,
                                    allHints
                                )
                                sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, allHints);
                                break;
                            case "nonconsecutive":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.nonconsecutive.solveDigitsRepeat,
                                    null,
                                    null,
                                    true,
                                    true,
                                    glueOrthogonals
                                );
                                break;
                            case "consecutive":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.consecutive.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.consecutive.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "greaterThanConsecutive":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.greaterThanConsecutive.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.greaterThanConsecutive.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "greaterThanOrEqual":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.greaterThanOrEqual.solve,
                                    null,
                                    Display.orthogonal.greaterThanOrEqual.displayInOneCellGap,
                                    false,
                                    false,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "kropki":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.kropki.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.kropki.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "kropkiSquared":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.kropkiSquared.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.kropkiSquared.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "XV":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.XV.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.XV.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "sum":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.sum.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.sum.displayInOneCellGap,
                                    false,
                                    false,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "difference":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.difference.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.difference.displayInOneCellGap,
                                    false,
                                    false,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "product":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.product.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.product.displayInOneCellGap,
                                    false,
                                    false,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "quotient":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.quotient.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.quotient.displayInOneCellGap,
                                    false,
                                    false,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "square":
                            case "prime":
                            case "squarePrime":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair[data.glue].solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.squarePrime.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "makodoku6":
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.pair.makodoku6.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.makodoku.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            default:
                                throw "Invalid glue type: " + data.glue;
                        }

                        console.log("4 - TRY BUILD");
                        Builder.build(sudoku);
                        if (sudoku.hasTask) {
                            isConnected = Main.create.fourConnected.functions.checkForGlueConnection(sudoku, data);
                            triesLeft--;
                        } else {
                            triesLeft = 0;
                        }
                    }
                    if ( !isConnected) {
                        sudoku.hasTask = false;
                    }
                    return sudoku;
                },
            },

            random6666(): Sudoku | null {
                let _this = Main.create.fourConnected.functions;

                let data = _this.getData();

                data.glue = ArrayUtils.getRandomElementWithWeights(data.glues, data.glueWeights);

                let sudokus = _this.getSudokus(data);

                let sudoku = new Sudoku(13 + data.sizeIncrease[0] + data.sizeIncrease[2], 13 + data.sizeIncrease[1] + data.sizeIncrease[3]);
                _this.setSudokuName(sudoku, sudokus, data);

                data.areas = [
                    RegionUtils.getRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6)
                ];

                data.glueOrthogonals = _this.getGlueOrthogonals(sudoku, data.sizeIncrease);

                let successful: boolean;
                console.log("4 - FOR EACH");
                [sudoku, successful] = _this.tryBuildEachSudoku(sudoku, sudokus, data);
                if ( !successful) { return null; }

                sudoku.updateSolverFlags(Solver.flags.BABY_STRATEGY);
                sudoku.updateBuilderTries(100, 10, 1000);

                console.log("4 - GLUE");
                sudoku = _this.tryBuildGlue(sudoku, sudokus, data);

                if (sudoku.hasTask) {
                    return sudoku;
                }
                return null;
            },

            turnaj(copyCount: number, sudokuCount: number): void {
                let random: Sudoku[] = [];
                let i = 1;
                while (random.length < sudokuCount) {
                    let sudoku = Main.create.fourConnected.random6666()
                    if (sudoku !== null) {
                        sudoku.name = `${i}. ${sudoku.name}`;
                        random.push(sudoku);
                        i++;
                    }
                }
                Main.print.withSolutionsForMorePeople(random, copyCount, true, 13, 415, 415);
            },
        },

        mashup: {
            ultimate16_9_6_4(): void {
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

                sudoku.updateSolverFlags(Solver.flags.BASIC_STRATEGY);
                sudoku.updateBuilderTries(50000, null, null);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            differentBinary6_4(): void {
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

                Main.print.important(sudoku);
            },

            sizes99to11(): void {
                let sudoku = new Sudoku(50, 40);

                let ninePos: [number, number][] = [
                    [9, 11], [11, 31], [27, 15], [18, 0], [41, 16]
                ];
                for (let i = 0; i < ninePos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let eightPos: [number, number][] = [
                    [3, 16], [21, 10], [19, 24], [34, 32]
                ];
                let eightOtherDir: boolean[] = [
                    false, true, false, true
                ];
                for (let i = 0; i < eightPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 255, eightPos[i], 8, 8, eightOtherDir[i] ? 4 : 2, eightOtherDir[i] ? 2 : 4);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let sevenPos: [number, number][] = [
                    [1, 0], [26, 26], [34, 8], [43, 0]
                ];
                for (let i = 0; i < sevenPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 127, sevenPos[i], 7, 7);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let sixPos: [number, number][] = [
                    [9, 22], [16, 7], [0, 29], [30, 10], [39, 4], [43, 27]
                ];
                let sixOtherDir: boolean[] = [
                    true, false, false, true, false, false
                ];
                for (let i = 0; i < sixPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, sixOtherDir[i] ? 3 : 2, sixOtherDir[i] ? 2 : 3);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let fivePos: [number, number][] = [
                    [12, 5], [3, 26], [0, 5], [7, 32], [12, 27], [22, 31], [32, 23], [28, 6], [45, 32], [39, 28], [23, 34]
                ];
                for (let i = 0; i < fivePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 31, fivePos[i], 5, 5);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let fourPos: [number, number][] = [
                    [2, 13], [4, 10], [9, 6], [14, 21], [16, 18], [19, 17], [6, 23], [0, 24], [10, 0], [7, 1], [19, 35],
                    [24, 21], [29, 1], [38, 13], [41, 13], [36, 1], [43, 9], [32, 30], [29, 36]
                ];
                for (let i = 0; i < fourPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let threePos: [number, number][] = [
                    [7, 9], [1, 19], [2, 9], [13, 3], [5, 33], [17, 23], [31, 4], [36, 25], [39, 22], [32, 0],
                    [41, 0], [46, 7], [44, 25], [44, 35], [41, 37], [27, 36]
                ];
                for (let i = 0; i < threePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 7, threePos[i], 3, 3);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let twoPos: [number, number][] = [
                    [0, 23], [0, 22], [0, 21], [0, 2], [17, 1], [26, 2], [23, 5], [27, 2], [28, 2],
                    [33, 4], [34, 5], [35, 6], [35, 7], [38, 24], [34, 0], [35, 0], [43, 12],
                    [47, 6], [46, 24], [43, 37], [33, 35], [32, 36]
                ];
                for (let i = 0; i < twoPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 3, twoPos[i], 2, 2);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let onePos: [number, number][] = [
                    [31, 31]
                ];
                for (let i = 0; i < onePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 1, onePos[i], 1, 1);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                sudoku.updateSolverFlags(Solver.flags.BASIC_STRATEGY);
                sudoku.updateBuilderTries(2000, null, null);

                Builder.build(sudoku);

                Main. print.important(sudoku);
            },
        },

        skyscraper: {
            double(size: number, maxHints: number = 1): void {
                let sudoku = Main.get.skyscraper.double(size, maxHints);
                Main.print.important(sudoku);
            },

            nonconsecutiveHints66region23(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "mrakodrapy s nesouslednými nápovědami";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height - 1, 1, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );

                let nonconsecRegs = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 14], [14, 21], [21, 28], [28, 35], [35, 42]];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.pair.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    nonconsecRegs
                );

                sudoku.updateBoardPreset("solution", [0], 14);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            recursionTopLeft66region23(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "rekurzivní mrakodrapy nahoře vlevo";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [[1, 2, 3, 4, 5, 6], [7, 14, 21, 28, 35, 42]];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    0,
                    null
                );

                sudoku.updateBoardPreset("solution", [0], 14);
                // sudoku.updateBoardPreset("task", [0, 1, 2, 3, 4, 5, 6, 7, 14, 21, 28, 35, 42], 0);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            recursion99region33(): void {
                let sudoku = new Sudoku(11, 11);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 511);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, [1, 1], 9, 9, 3, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [
                    [11, 22, 33, 44, 55, 66, 77, 88, 99], [1, 2, 3, 4, 5, 6, 7, 8, 9],
                    [9, 8, 7, 6, 5, 4, 3, 2, 1], [21, 32, 43, 54, 65, 76, 87, 98, 109],
                    [109, 98, 87, 76, 65, 54, 43, 32, 21], [119, 118, 117, 116, 115, 114, 113, 112, 111],
                    [111, 112, 113, 114, 115, 116, 117, 118, 119], [99, 88, 77, 66, 55, 44, 33, 22, 11]
                ];
                sudoku.addClues(
                    8,
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 10, 10, 120, 120, 110, 110],
                    null
                );
                sudoku.updateBoardPreset("solution", skyscraperHintPoss, 127);
                sudoku.updateBoardPreset("solution", [0, 10, 110, 120], 126);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            recursion66region23(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
                    [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
                sudoku.addClues(
                    8,
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 7, 7, 63, 63, 56, 56],
                    null
                );
                // sudoku.updateBoardPreset("solution", [0, 7, 56, 63], 14);
                // sudoku.updateGivens("binaries", null, 4);
                // sudoku.updateBoardPreset("task", [0, 1, 2, 3, 4, 5, 6, 7, 14, 21, 28, 35, 42], 0);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            recursion44region22(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 15);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);

                SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [[6, 12, 18, 24], [1, 2, 3, 4], [4, 3, 2, 1], [11, 17, 23, 29],
                    [29, 23, 17, 11], [34, 33, 32, 31], [31, 32, 33, 34], [24, 18, 12, 6]];
                sudoku.addClues(
                    8,
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 5, 5, 35, 35, 30, 30],
                    null
                );
                // sudoku.updateBoardPreset("solution", [0, 7, 56, 63], 14);
                sudoku.updateGivens("binaries", null, 2);

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            renbanRegionsInHintsRecursion66region23(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "renban rekurzivní mrakodrapy";

                let allArea = RegionUtils.getRectangle(0, sudoku.width, 8, 8);
                sudoku.updateBoardPreset("fullBinary", allArea, 63);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, "skyscraper", false, true);

                let skyscraperRegs = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
                    [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
                sudoku.addClues(
                    8,
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 7, 7, 63, 63, 56, 56],
                    null
                );

                sudoku.updateBuilderTries(5, 1, 10);
                let triesLeft = 1000;
                sudoku.hasTask = false;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let renbanRegions = RegionUtils.getRenbanRegionsForArea(allArea, sudoku.width, 4, 6, 3, false);
                    if (renbanRegions !== null) {
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.region.renban.solve,
                            null,
                            Display.region.renban.displayGreyBackground,
                            true,
                            true,
                            renbanRegions
                        );
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasTask) {
                    console.log("  renban region creation was unsuccessful");
                    return;
                }

                Main.print.important(sudoku);
            },
        },

        xSkyscraperVisible: {
            noClues77IrregularRegionDiagonalBruteforce(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 7, 7);

                SudokuUtils.addNonRegionSudoku(sudoku, 127, [1, 1], 7, 7);

                let diagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.diagonal.display,
                    true,
                    true,
                    diagonals
                );

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let allDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7, RegionUtils.ALL_DIRS_DIAGONAL);
                xSkyscraperRegs = xSkyscraperRegs.concat(allDiagonals);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(5, 1, 50);
                sudoku.updateSolverFlags(Solver.flags.BRUTEFORCE);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 7, 7, 7);
                regCreator.createNewRegionSizes();
                SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 1000,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                sudoku.updateBuilderTries(100, 2, 200);
                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            topLeft66region23(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, "xSkyscraperVisible", false, false, RegionUtils.DOWN | RegionUtils.RIGHT);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            noClues66IrregularRegion(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                SudokuUtils.addNonRegionSudoku(sudoku, 63, [1, 1], 6, 6);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(2000, 1, 2000);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 6, 6, 6);
                regCreator.createNewRegionSizes();
                SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 200,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            noClues66region23Diagonal(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                SudokuUtils.addBasicInsideRule(sudoku, area, 6, 6, normalRegions, "diagonal", false, true);
                SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_8);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(3000, 1, 3000);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            noClues55(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);
                SudokuUtils.addBasicOutsideRule(sudoku, area, 5, 5, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(1000, 1, 1000);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            noClues55Diagonal(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);
                SudokuUtils.addBasicInsideRule(sudoku, area, 5, 5, normalRegions, "diagonal", false, true);
                SudokuUtils.addBasicOutsideRule(sudoku, area, 5, 5, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_8);

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            noClues44region22(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";
;
                SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4)
                SudokuUtils.addBasicOutsideRule(sudoku, area, 4, 4, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            noClues44(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";

                SudokuUtils.addNonRegionSudoku(sudoku, 15, [1, 1], 4, 4);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);
                SudokuUtils.addBasicOutsideRule(sudoku, area, 4, 4, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            quadrupleSkyscraperRecursionQuadruple66region23(): void {
                let sudoku = new Sudoku(10, 10);
                sudoku.name = "X viditelné mrakodrapy platící i na rekurzivní mrakodrapy";

                let sudokuArea = RegionUtils.getRectangle([2, 2], sudoku.width, 6, 6);
                let hintArea = RegionUtils.getRectangle([1, 1], sudoku.width, 8, 8);
                sudoku.updateBoardPreset("fullBinary", hintArea, 63);

                sudoku.updateGivens("binaries", null, 5);
                // sudoku.updateBoardPreset("task", hintArea, 0);

                SudokuUtils.addRegionSudoku(sudoku, 63, [2, 2], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(sudokuArea, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [
                    RegionUtils.getLineByDirection([1, 2], sudoku.width, 6, RegionUtils.RIGHT),
                    RegionUtils.getLineByDirection([1, 7], sudoku.width, 6, RegionUtils.LEFT),
                    RegionUtils.getLineByDirection([2, 8], sudoku.width, 6, RegionUtils.DOWN),
                    RegionUtils.getLineByDirection([7, 8], sudoku.width, 6, RegionUtils.UP),
                    RegionUtils.getLineByDirection([8, 2], sudoku.width, 6, RegionUtils.RIGHT),
                    RegionUtils.getLineByDirection([8, 7], sudoku.width, 6, RegionUtils.LEFT),
                    RegionUtils.getLineByDirection([2, 1], sudoku.width, 6, RegionUtils.DOWN),
                    RegionUtils.getLineByDirection([7, 1], sudoku.width, 6, RegionUtils.UP),
                ];
                skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperRegs.length,
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );

                let xRegs = RegionUtils.getGridlinesForArea(hintArea, sudoku.width, RegionUtils.ALL_DIRS_4);
                let xDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 8, 8, RegionUtils.ALL_DIRS_DIAGONAL);
                xRegs = xRegs.concat(xDiagonals);
                sudoku.addClues(
                    xRegs.length,
                    Rule.solve.clue.xSkyscraperVisible.solveDigitsRepeat,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xRegs,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },
        },

        killer: {
            noClues99IrregularRegion(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addNormalRegions(sudoku, 0, 511, 9, 9, "irregular");

                sudoku.updateBoardPreset("task", area, 0);

                let triesLeft = 1000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 2, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, false, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudoku);
                    triesLeft--;
                }

                Main.print.important(sudoku);
            },

            noClues99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(50, 1, 50);

                let triesLeft = 100;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 2, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, false, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudoku);
                    triesLeft--;
                }

                Main.print.important(sudoku);
            },

            customDonut99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let killerArea = [12, 13, 14, 20, 21, 22, 23, 24, 28, 29, 33, 34, 37, 38, 42, 43, 46, 47, 51, 52, 56, 57, 58, 59, 60, 66, 67, 68, 30, 32, 48, 50];
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBoardPreset("task", killerArea.concat([31, 39, 40, 41, 49]), 0);
                sudoku.updateBuilderTries(50, 1, 50);

                let triesLeft = 100;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(killerArea, sudoku.width, 2, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, false, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.buildOnlySolution(sudoku);
                    triesLeft--;
                }

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            customHoles99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBuilderTries(50, 10, 500);
                sudoku.updateGivens("binaries", null, 10)

                let triesLeft = 100;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let regionsBefore = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 1, 5, 0.3);
                    if (regionsBefore !== null) {
                        let killerRegions: number[][] = [];
                        for (let i = 0; i < regionsBefore.length; i++) {
                            if (regionsBefore[i].length > 1) {
                                killerRegions.push(regionsBefore[i]);
                            }
                        }
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, false, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            false,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.buildOnlySolution(sudoku);
                    triesLeft--;
                }

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },
        },

        renban: {
            custom66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "renban";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let noRenbanCopy = sudoku.deepcopy();

                let renbanRegions = [[0, 1, 6], [29, 34, 35], [4, 5, 11], [24, 30, 31]];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.renban.solve,
                    null,
                    Display.region.renban.displayGreyBackground,
                    true,
                    true,
                    renbanRegions
                );
                let renbanCells = renbanRegions[0].concat(renbanRegions[1], renbanRegions[2], renbanRegions[3]);
                sudoku.updateBoardPreset("task", renbanCells, 0);
                sudoku.updateGivens("binaries", null, 4);
                sudoku.updateBuilderTries(100, 10, 1000);

                SudokuUtils.getTaskWithForcedClueUsage(sudoku, noRenbanCopy, 10);
                Main.print.important(sudoku);
            },
        },

        palindrome: {
            longestTry66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "palindrom";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(1, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 1000000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 36;
                    let palindromeCurve = RegionUtils.getPalindromeCurveForArea(area, sudoku.width, normalRegions, length);
                    if (palindromeCurve.length === length) {
                        sudoku.addClue(
                            Rule.solve.region.palindrome.solve,
                            null,
                            Display.region.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeCurve
                        );
                        Builder.buildOnlySolution(sudoku);
                    }
                    triesLeft--;
                }

                sudoku.updateBuilderTries(100, 1, 100);
                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            longLong66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "palindrom";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(1, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 1000000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 35;
                    let palindromeCurve = RegionUtils.getPalindromeCurveForArea(area, sudoku.width, normalRegions, length);
                    if (palindromeCurve.length === length) {
                        sudoku.addClue(
                            Rule.solve.region.palindrome.solve,
                            null,
                            Display.region.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeCurve
                        );
                        Builder.buildOnlySolution(sudoku);
                    }
                    triesLeft--;
                }

                sudoku.updateBuilderTries(100, 1, 100);
                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            long66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "palindrom";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(1, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 100000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 31;
                    let palindromeCurve = RegionUtils.getPalindromeCurveForArea(area, sudoku.width, normalRegions, length);
                    if (palindromeCurve.length === length) {
                        sudoku.addClue(
                            Rule.solve.region.palindrome.solve,
                            null,
                            Display.region.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeCurve
                        );
                        Builder.buildOnlySolution(sudoku);
                    }
                    triesLeft--;
                }

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            long99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "palindrom";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                sudoku.updateBuilderTries(5, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 5000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 46;
                    let palindromeCurve = RegionUtils.getPalindromeCurveForArea(area, sudoku.width, normalRegions, length);
                    if (palindromeCurve.length === length) {
                        sudoku.addClue(
                            Rule.solve.region.palindrome.solve,
                            null,
                            Display.region.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeCurve
                        );
                        Builder.buildOnlySolution(sudoku);
                    }
                    triesLeft--;
                }

                sudoku.updateBuilderTries(100, 1, 100);
                Builder.build(sudoku);
                Main.print.important(sudoku);
            },
        },

        nonconsecutive: {
            rows99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "nesousledné řádky";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let orthogonalRegs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.RIGHT);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.pair.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    orthogonalRegs
                );

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            regions66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "nesousledné pouze uvnitř regionů";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let sudokuRegions = RegionUtils.getRegionsForRectangle(area, 2, 3);
                let orthogonalRegs = RegionUtils.getNeighborPairsForRegions(sudokuRegions, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.pair.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    orthogonalRegs
                );

                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            diagonally99(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "diagonálně nesousledné";

                let regions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT | RegionUtils.DOWN_LEFT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, false, true,
                    Rule.solve.pair.nonconsecutive.solve,
                    Rule.solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                sudoku.updateBuilderTries(500, null, null);
                Builder.build(sudoku);

                Main.print.important(sudoku);
            },

            diagonally66(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "diagonálně nesousledné";

                let regions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT | RegionUtils.DOWN_LEFT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, false, true,
                    Rule.solve.pair.nonconsecutive.solve,
                    Rule.solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            diagonallyDownRight99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "diagonálně nesousledné směrem ╲";

                let regions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, false, true,
                    Rule.solve.pair.nonconsecutive.solve,
                    Rule.solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            diagonallyDownRight66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "diagonálně nesousledné směrem ╲";

                let regions =SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, false, true,
                    Rule.solve.pair.nonconsecutive.solve,
                    Rule.solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },

            knight66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "nesousledný velbloud (3,1)";
                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let pairs = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS.camel);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    pairs
                );

                sudoku.updateBuilderTries(1000, 1, 1000);

                Builder.build(sudoku);
                Main.print.important(sudoku, false, true, 12);
            },

            camel99(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "nesousledný velbloud (3, 1)";
                SudokuUtils.addNonRegionSudoku(sudoku, 511, 0, 9, 9);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let pairs = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS.camel);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    pairs
                );

                sudoku.updateBuilderTries(10000, 1, 10000);

                Builder.build(sudoku);
                Main.print.important(sudoku);
            },
        },

        consecutive: {
            line66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "sousledné na čáře";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(10, 10, 100);
                let snakes: number[][] = [];
                let copy = sudoku.deepcopy();
                let triesLeft = 10000;
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    snakes = RegionUtils.getCurvesForArea(area, sudoku.width, RegionUtils.TURNABILITY._0 | RegionUtils.TURNABILITY._45, 15, 25, 1);
                    if (snakes[0].length < 15) {
                        continue;
                    }
                    let pairs = [];
                    for (let i = 0; i < snakes.length; i++) {
                        for (let j = 0; j < snakes[i].length - 1; j++) {
                            pairs.push([snakes[i][j], snakes[i][j + 1]]);
                        }
                    }
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, false, true,
                        Rule.solve.pair.consecutive.solve,
                        Rule.solve.pair.consecutive.solveDigitsRepeat,
                        null,
                        null,
                        true,
                        true,
                        pairs,
                        true,
                        null,
                        [1]
                    );
                    for (let i = 0; i < snakes.length; i++) {
                        sudoku.addCustomDisplay(Display.region.sequence.display, snakes[i]);
                        sudoku.updateBoardPreset("task", snakes[i], 0);
                    }
                    sudoku.updateGivens("binaries", null, 3);
                    Builder.build(sudoku);
                }

                Main.print.important(sudoku);
            },

            line99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "sousledné na čáře";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                sudoku.updateBuilderTries(5, 1, 5);
                let snakes: number[][] = [];
                let copy = sudoku.deepcopy();
                let triesLeft = 10000;
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    snakes = RegionUtils.getCurvesForArea(area, sudoku.width, RegionUtils.TURNABILITY._0 | RegionUtils.TURNABILITY._45, 15, 20, 2);
                    if ((snakes[0].length < 15 || snakes[1].length < 15) ) {
                        continue;
                    }
                    let pairs = [];
                    for (let i = 0; i < snakes.length; i++) {
                        for (let j = 0; j < snakes[i].length - 1; j++) {
                            pairs.push([snakes[i][j], snakes[i][j + 1]]);
                        }
                    }
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, false, true,
                        Rule.solve.pair.consecutive.solve,
                        Rule.solve.pair.consecutive.solveDigitsRepeat,
                        null,
                        null,
                        true,
                        true,
                        pairs,
                        true,
                        null,
                        [1]
                    );
                    for (let i = 0; i < snakes.length; i++) {
                        sudoku.addCustomDisplay(Display.region.sequence.display, snakes[i]);
                        sudoku.updateBoardPreset("task", snakes[i], 0);
                    }
                    Builder.build(sudoku);
                }

                Main.print.important(sudoku);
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
            Rule.region.sequence.solve(deep);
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
        this.create.fourConnected.turnaj(2, 1);
        // this.create.turnaj.small66(2);
        // this.create.turnaj.regionAndLineSmall66(2);
        // this.create.turnaj.antiVariants(2);
        // this.create.turnaj.forSimon();
        // this.create.turnaj.variants(2);

        // this.create.normal._99region33BruteforceTest();
        // this.create.variations.shifted(9);
        // this.create.variations.disjointGroups(6);
        // this.create.variations.nonconsecutiveSpiral(9);
        // this.create.variations.suguru(10, 15, 2, 6, 50);
        // this.create.variations.suguru(15, 20, 4, 6, 500);

        // this.custom.createBasic(4, 4, null, "region", 2, 2);
        // this.custom.createBasic(4, 4, "diagonal", "region", 2, 2);
        // this.custom.createBasic(6, 6, null, "region", 2, 3);
        // this.custom.createBasic(9, 9, null, "region", 3, 3);
        // this.custom.createBasic(16, 16, null, "region", 4, 4);
        // this.custom.createBasic(16, 16, null, "region", 2, 8);
        // this.custom.createBasic(4, 4, null, "irregular");
        // this.custom.createBasic(6, 6, null, "irregular");
        // this.custom.createBasic(7, 7, null, "irregular");
        // this.custom.createBasic(8, 8, null, "irregular");
        // this.custom.createBasic(9, 9, null, "irregular");
        // this.custom.createBasic(10, 10, null, "irregular");
        // this.custom.createBasic(11, 11, null, "irregular");
        // this.custom.createBasic(9, 9, null, "scattered");
        // this.custom.createBasic(6, 4, null, "region", 2, 3);
        // this.custom.createBasic(6, 5, null, "region", 2, 3);
        // this.custom.createBasic(6, 7, null, "region", 2, 3);
        // this.custom.createBasic(6, 8, null, "region", 2, 3);
        // this.custom.createBasic(6, 6, "skyscraper", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "skyscraper", "region", 3, 3);
        // this.custom.createBasic(16, 16, "skyscraper", "region", 4, 4);
        // this.custom.createBasic(7, 7, "xSkyscraperVisible", "irregular");
        // this.custom.createBasic(6, 6, "xSkyscraperVisible", "region", 2, 3);
        // this.custom.createBasic(6, 6, "outsideSumOfTwo", "region", 2, 3);
        // this.custom.createBasic(9, 9, "outsideSumOfTwo", "region", 3, 3);
        // this.custom.createBasic(6, 6, "outsideSumOfThree", "region", 2, 3);
        // this.custom.createBasic(9, 9, "outsideSumOfThree", "region", 3, 3);
        // this.custom.createBasic(6, 6, "xSum", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "xSum", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "rossini", "region", 2, 3);
        // this.custom.createBasic(9, 9, "rossini", "region", 3, 3);
        // this.custom.createBasic(6, 6, "firstSeenEvenOdd", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "firstSeenEvenOdd", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "firstSeenOtherParity", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "firstSeenOtherParity", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "xPositionValue", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "xPositionValue", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "evenOrOdd", "region", 2, 3);
        // this.custom.createBasic(9, 9, "evenOrOdd", "region", 3, 3);
        // this.custom.createBasic(6, 6, "evenAndOdd", "region", 2, 3);
        // this.custom.createBasic(9, 9, "evenAndOdd", "region", 3, 3);
        // this.custom.createBasic(6, 6, "even", "region", 2, 3);
        // this.custom.createBasic(9, 9, "even", "region", 3, 3);
        // this.custom.createBasic(6, 6, "odd", "region", 2, 3);
        // this.custom.createBasic(9, 9, "odd", "region", 3, 3);
        // this.custom.createBasic(6, 5, "antiferz", "region", 2, 3);
        // this.custom.createBasic(6, 5, "antiking", "region", 2, 3);
        // this.custom.createBasic(6, 6, "antiking", "region", 2, 3);
        // this.custom.createBasic(9, 9, "antiking", "region", 3, 3);
        // this.custom.createBasic(6, 6, "antiknight", "region", 2, 3);
        // this.custom.createBasic(9, 9, "antiknight", "region", 3, 3);
        // this.custom.createBasic(6, 6, "anticamel", "region", 2, 3);
        // this.custom.createBasic(9, 9, "anticamel", "region", 3, 3, false, 1000);
        // this.custom.createBasic(6, 6, "antignu", "none");
        // this.custom.createBasic(10, 10, "antignu", "none");
        // this.custom.createBasic(6, 6, "antielephant", "region", 2, 3);
        // this.custom.createBasic(9, 9, "antielephant", "region", 3, 3);
        // this.custom.createBasic(8, 8, "antikangaroo", "none");
        // this.custom.createBasic(9, 9, "antikangaroo", "region", 3, 3, false, 1000);
        // this.custom.createBasic(6, 6, "antigiraffe", "region", 2, 3);
        // this.custom.createBasic(9, 9, "antigiraffe", "region", 3, 3);
        // this.custom.createBasic(6, 6, "antizebra", "region", 2, 3);
        // this.custom.createBasic(9, 9, "antizebra", "region", 3, 3);
        // this.custom.createBasic(6, 6, "antibison", "region", 2, 3);
        // this.custom.createBasic(9, 9, "antibison", "region", 3, 3, false, 500);
        // this.custom.createBasic(6, 6, "antiantelope", "region", 2, 3);
        // this.custom.createBasic(9, 9, "antiantelope", "region", 3, 3, false, 500);
        // this.custom.createBasic(9, 9, "antiwizard", "region", 3, 3, false, 500);
        // this.custom.createBasic(6, 6, "nonconsecutive", "region", 2, 3);
        // this.custom.createBasic(6, 6, ["nonconsecutive", "skyscraper"], "region", 2, 3);
        // this.custom.createBasic(6, 6, "consecutive", "region", 2, 3);
        // this.custom.createBasic(6, 5, "consecutive", "region", 2, 3);
        // this.custom.createBasic(6, 6, "greaterThanConsecutive", "region", 2, 3, true);
        // this.custom.createBasic(6, 6, "greaterThanConsecutive", "region", 2, 3, true);
        // this.custom.createBasic(6, 5, "greaterThanOrEqual", "region", 2, 3);
        // this.custom.createBasic(9, 9, "greaterThanOrEqual", "region", 3, 3);
        // this.custom.createBasic(6, 6, "kropki", "region", 2, 3, true);
        // this.custom.createBasic(6, 7, "kropki", "region", 2, 3, true);
        // this.custom.createBasic(6, 8, "kropki", "irregular", null, null, true);
        // this.custom.createBasic(9, 9, "kropki", "region", 3, 3, true);
        // this.custom.createBasic(6, 5, "kropkiSquared", "region", 2, 3, true);
        // this.custom.createBasic(6, 6, "kropkiSquared", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "kropkiSquared", "region", 3, 3, true);
        // this.custom.createBasic(9, 8, "kropkiSquared", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "XV", "region", 2, 3);
        // this.custom.createBasic(6, 5, "XV", "region", 2, 3);
        // this.custom.createBasic(9, 9, "XV", "region", 3, 3);
        // this.custom.createBasic(6, 6, "sum", "region", 2, 3, true);
        // this.custom.createBasic(6, 5, "sum", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "sum", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "difference", "region", 2, 3);
        // this.custom.createBasic(6, 5, "difference", "region", 2, 3);
        // this.custom.createBasic(9, 9, "difference", "region", 3, 3);
        // this.custom.createBasic(6, 6, "product", "region", 2, 3, true);
        // this.custom.createBasic(6, 5, "product", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "product", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "quotient", "region", 2, 3, true);
        // this.custom.createBasic(6, 5, "quotient", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "quotient", "region", 3, 3, true);
        // this.custom.createBasic(9, 9, "square", "region", 3, 3);
        // this.custom.createBasic(9, 9, "prime", "region", 3, 3);
        // this.custom.createBasic(9, 9, "squarePrime", "region", 3, 3);
        // this.custom.createBasic(6, 6, "makodoku6", "region", 2, 3);
        // this.custom.createBasic(6, 5, "makodoku6", "region", 2, 3);
        // this.custom.createBasic(6, 5, "makodoku5", "region", 2, 3);
        // this.custom.createBasic(9, 9, "makodoku9", "region", 3, 3);
        // this.custom.createBasic(6, 6, "quadro", "none");
        // this.custom.createBasic(6, 6, "quadro", "region", 2, 3);
        // this.custom.createBasic(9, 9, "quadro", "region", 3, 3);
        // this.custom.createBasic(6, 6, "fullOrHalf", "region", 2, 3);
        // this.custom.createBasic(9, 9, "fullOrHalf", "region", 3, 3);
        // this.custom.createBasic(6, 6, "groupSum", "region", 2, 3, true);
        // this.custom.createBasic(6, 6, "palindrome", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "palindrome", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "sequence", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "sequence", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "consecutiveLine", "region", 2, 3);
        // this.custom.createBasic(6, 5, "consecutiveLine", "region", 2, 3);
        // this.custom.createBasic(6, 6, "thermometer", "region", 2, 3, true);
        // this.custom.createBasic(6, 6, "thermometerUnoriented", "region", 2, 3, true);
        // this.custom.createBasic(6, 6, "sumArrow", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "sumArrow", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "skyscraperArrow", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "skyscraperArrow", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "countTheEvenOnes", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "countTheEvenOnes", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "countTheOddOnes", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "countTheOddOnes", "region", 3, 3, true);
        // this.custom.createBasic(6, 6, "fortress", "region", 2, 3);
        // this.custom.createBasic(9, 9, "fortress", "region", 3, 3);
        // this.custom.createBasic(6, 6, "fortress", "region", 2, 3);
        // this.custom.createBasic(9, 9, "fortress", "region", 3, 3);
        // this.custom.createBasic(4, 4, "killer", "none");
        // this.custom.createBasic(6, 5, "killer", "region", 2, 3, false);
        // this.custom.createBasic(6, 6, "killer", "region", 2, 3, true);
        // this.custom.createBasic(6, 7, "killer", "region", 2, 3);
        // this.custom.createBasic(6, 6, "renban", "region", 2, 3, true);
        // this.custom.createBasic(9, 9, "renban", "region", 3, 3, true);

        // this.create.testing._44region22();

        // this.create.samurai._66666region23_32();
        // this.create.samurai._99699();
        // this.create.samurai._99999();
        // this.create.samurai.inception9999();
        // this.create.samurai.skyscraperMiddleRecursion9999region33();
        // this.create.samurai.inception6666();

        // this.create.mashup.ultimate16_9_6_4();
        // this.create.mashup.differentBinary6_4();
        // this.create.mashup.sizes99to11();

        // this.create.skyscraper.double(5, 1);
        // this.create.skyscraper.nonconsecutiveHints66region23();
        // this.create.skyscraper.recursionTopLeft66region23();
        // this.create.skyscraper.recursion99region33();
        // this.create.skyscraper.recursion66region23();
        // this.create.skyscraper.recursion44region22();
        // this.create.skyscraper.renbanRegionsInHintsRecursion66region23();

        // this.create.xSkyscraperVisible.noClues77IrregularRegionDiagonalBruteforce();
        // this.create.xSkyscraperVisible.topLeft66region23();
        // this.create.xSkyscraperVisible.noClues66IrregularRegion();
        // this.create.xSkyscraperVisible.noClues66region23Diagonal();
        // this.create.xSkyscraperVisible.noClues55()
        // this.create.xSkyscraperVisible.noClues55Diagonal();
        // this.create.xSkyscraperVisible.noClues44region22();
        // this.create.xSkyscraperVisible.noClues44();
        // this.create.xSkyscraperVisible.quadrupleSkyscraperRecursionQuadruple66region23();

        // this.create.killer.noClues99IrregularRegion();
        // this.create.killer.noClues99region33();
        // this.create.killer.customDonut99region33();
        // this.create.killer.customHoles99region33();

        // this.create.renban._66region23();

        // this.create.palindrome.longestTry66region23();
        // this.create.palindrome.longLong66region23();
        // this.create.palindrome.long66region23();
        // this.create.palindrome.long99region33();

        // this.create.nonconsecutive.rows99region33();
        // this.create.nonconsecutive.regions66region23();
        // this.create.nonconsecutive.diagonally99();
        // this.create.nonconsecutive.diagonally66();
        // this.create.nonconsecutive.diagonallyDownRight99region33();
        // this.create.nonconsecutive.diagonallyDownRight66region23()
        // this.create.nonconsecutive.knight66region23();
        // this.create.nonconsecutive.camel99();


        // this.create.consecutive.line66region23();
        // this.create.consecutive.line99region33();


        // this.testing();

        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}
