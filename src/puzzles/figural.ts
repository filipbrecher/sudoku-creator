import { Anti } from "../constraints/pair/anti.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { Pairs } from "../regions/pairs.js";
import { Display } from "../rendering/display.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

// Figural sudokus, whose shape makes a picture: the fish (its shape is random). The other figural sudokus are puzzle
// files in data/puzzles/figural/.
export const FiguralPuzzles = {
    fish12x12(): Sudoku {
        let sudoku = new Sudoku(12, 12);
        sudoku.name = "(𒌶 𒉏 𒆩 𒋦 𒀝) antifish(1-1, 2-2)";

        let area = ArrayUtils.createArray1dFromSections([
            [8, 9], [20, 22], [27, 28], [31, 35], [39, 47], [51, 57], [62, 68], [74, 79],
            [85, 91], [97, 102], [108, 113], [120, 123], [133, 134]
        ]);
        let areaOut = ArrayUtils.sortedArray1dDifference(ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), area);
        const pairs1 = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS.ferz);
        const pairs2 = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS.elephant);
        const pairs = pairs1.concat(pairs2);

        let regionCreator = new RegionCreator(ArrayUtils.createArray1dFromSections([
            [8, 9], [20, 22], [27, 28], [31, 35], [39, 47], [51, 57], [62, 68], [74, 79],
            [85, 91], [97, 102], [108, 108], [110, 113], [120, 123], [133, 134]
        ]), sudoku.width);
        regionCreator.setRegionConditions(1, null, null, 5, 5, 5);
        regionCreator.createNewRegionSizes();
        regionCreator.mode = "blob";
        while ( !regionCreator.hasBoard) {
            regionCreator.createNewBoard();
        }
        let regions = regionCreator.regions;

        sudoku.updateBoardPreset("fullBinary", area, (1 << 5) - 1);
        sudoku.addClues(regions, {
            solve: Normal.solve,
            levels: {normal: "doubles"},
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });
        sudoku.addClues(pairs, {
            solve: Anti.solve,
            display: Display.none,
            isDefault: true,
            isForced: true,
        });
        sudoku.addCustomDisplay(Display.border.displayArea, area);
        sudoku.addCustomDisplay(Normal.displayGreyBackground, areaOut);
        sudoku.addBinaryDisplay(
            Display.binary.default.displayMapped,
            ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
            ["𒌶", "𒉏", "𒆩", "𒋦", "𒀝"]
        );

        sudoku.updateBoardPreset("task", [109], 0);
        sudoku.updateBuilderTries(100, 30, 3000);
        sudoku.updateRequire([{normal: "doubles"}]);
        Builder.build(sudoku);
        return sudoku;
    },
};
