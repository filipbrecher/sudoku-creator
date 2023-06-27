class SudokuUtils {

    // BASIC SUDOKU

    public static addNonRegionSudoku(
        sudoku: Sudoku,
        fullBinary: number,
        from: number | [y: number, x: number],
        height: number,
        width: number,
    ): number[][] {
        let area = RegionUtils.getRectangle(from, sudoku.width, height, width);
        sudoku.updateBoardPreset("fullBinary", area, fullBinary);
        sudoku.addCustomDisplay(Display.border.displayArea, area);
        let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
        sudoku.addSameCluesDiffRegions(
            Rule.solve.region.normal.solve,
            Solver.flags.NORMAL_TRIPLE,
            Display.none,
            true,
            true,
            gridlines
        )

        return gridlines;
    }

    public static addRegionSudoku(
        sudoku: Sudoku,
        fullBinary: number,
        from: number | [y: number, x: number],
        height: number,
        width: number,
        subHeight: number,
        subWidth: number
    ): number[][] {
        let gridlines = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width);

        let area = RegionUtils.getRectangle(from, sudoku.width, height, width);
        let regions = RegionUtils.getRegionsForRectangle(area, subHeight, subWidth);
        sudoku.addSameCluesDiffRegions(
            Rule.solve.region.normal.solve,
            Solver.flags.NORMAL_TRIPLE,
            Display.region.normal.display,
            true,
            true,
            regions
        )

        return regions.concat(gridlines);
    }

    // IRREGULAR REGIONS

    public static getPossibleIrregularRegionClues(
        sudoku: Sudoku,
        regionCreator: RegionCreator,
        tries: number,

        solves: ClueRuleSolve[] | ClueRuleSolve,
        flagss: (number | null)[] | (number | null),
        displays: (RegionHintDisplay | null)[] | RegionHintDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultObjectHints: (number[] | null)[] | (number[] | null) = null
    ): Clue[] | null {
        let regionTriesSoFar = 0;

        while (regionTriesSoFar < tries) {
            let newSudoku = sudoku.deepcopy();
            regionCreator.createNewBoard();
            if ( !regionCreator.hasBoard) {
                regionTriesSoFar++;
                continue;
            }
            let regions = regionCreator.regions;

            newSudoku.addClues(
                regions.length,
                solves,
                flagss,
                displays,
                areDefault,
                areForced,
                regions,
                haveHint,
                hintPoss,
                defaultObjectHints
            );

            Builder.buildOnlySolution(newSudoku);

            if (newSudoku.hasSolution) {
                let cluesCount = newSudoku.clues.length;
                return newSudoku.clues.slice(cluesCount - regions.length, cluesCount);
            }
            regionTriesSoFar++;
        }
        return null;
    }

    public static buildSudokuSolutionWithIrregularRegions(
        sudoku: Sudoku,
        regionCreator: RegionCreator,
        tries: number,

        solves: ClueRuleSolve[] | ClueRuleSolve,
        flagss: (number | null)[] | (number | null),
        displays: (RegionHintDisplay | null)[] | RegionHintDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultObjectHints: (number[] | null)[] | (number[] | null) = null
    ): Sudoku {
        let triesSoFar = 0;

        while (triesSoFar < tries) {
            let newSudoku = sudoku.deepcopy();
            regionCreator.createNewBoard();
            if ( !regionCreator.hasBoard) {
                triesSoFar++;
                continue;
            }
            let regions = regionCreator.regions;

            newSudoku.addClues(
                regions.length,
                solves,
                flagss,
                displays,
                areDefault,
                areForced,
                regions,
                haveHint,
                hintPoss,
                defaultObjectHints
            );

            Builder.buildOnlySolution(newSudoku);

            if (newSudoku.hasSolution) {
                return newSudoku;
            }
            triesSoFar++;
        }
        return sudoku;
    }

    // RULE WITH SOLVE AND SOLVE_DIGITS_REPEAT

    // if we want to add clues with a rule that has two variants where in one the digits do repeat and in the other one
    // they do not, but we want to add clues that can be in two different normal regions.
    // So if we want a rule that solves for repeating digits, we want to add solve where digits do not repeat in
    // cases where the region is a subregion of a normal region. And the other way around - if we want to add a rule
    // where the digits can't repeat(and it is not default), we must also add custom clues with a normal rule with
    // the same region set to isDefault = true;
    // This is mainly useful for: diagonal_orthogonal, killer
    public static addOptimisedCluesWithRepeatableDigits(
        sudoku: Sudoku,
        normalRegions: number[][], // regions where there is Rule.solve.region.normal.solve
        digitsRepeat: boolean,
        solve: ClueRuleSolve,
        solveDigitsRepeat: ClueRuleSolve,

        flagss: (number | null)[] | (number | null),
        displays: (RegionHintDisplay | null)[] | RegionHintDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        regions: number[][],
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultObjectHints: (number[] | null)[] | (number[] | null) = null
    ): Sudoku {
        let solves: ClueRuleSolve[] = [];
        for (let i = 0; i < regions.length; i++) {
            let region = regions[i];

            let isSubRegion = false;
            for (let j = 0; j < normalRegions.length; j++) {
                if (region.length > normalRegions[j].length) {
                    continue;
                }
                isSubRegion = true;
                for (let k = 0; k < region.length; k++) {
                    if (normalRegions[j].indexOf(region[k]) === -1) {
                        isSubRegion = false;
                        break;
                    }
                }
                if (isSubRegion) {
                    break;
                }
            }
            solves.push((digitsRepeat && !isSubRegion) ? solveDigitsRepeat : solve);
            let isDefault = Array.isArray(areDefault) ? areDefault[i] : areDefault;
            if ( !digitsRepeat && !isSubRegion && !isDefault) {
                sudoku.addClue(
                    Rule.solve.region.normal.solve,
                    null,
                    null,
                    true,
                    true,
                    region
                );
            }
        }
        sudoku.addClues(
            regions.length,
            solves,
            flagss,
            displays,
            areDefault,
            areForced,
            regions,
            haveHint,
            hintPoss,
            defaultObjectHints
        );
        return sudoku;
    }

}