import { disjointGroups } from "./disjointGroups.js";
import { doubleSkyscraper } from "./doubleSkyscraper.js";
import { duodoku } from "./duodoku.js";
import { halvedSquares } from "./halvedSquares.js";
import { inAndOut } from "./inAndOut.js";
import { japaneseArrows } from "./japaneseArrows.js";
import { lowerUpperEstimate } from "./lowerUpperEstimate.js";
import { mokunarabe } from "./mokunarabe.js";
import { multidimensional } from "./multidimensional.js";
import { nonconsecutiveSpiral } from "./nonconsecutiveSpiral.js";
import { parquet, parquetOther66 } from "./parquet.js";
import { shifted } from "./shifted.js";
import { splitSquares, splitSquaresEverywhere } from "./splitSquares.js";
import { suguru } from "./suguru.js";

// Puzzles that aren't (only) sudokus: other grid shapes, other genres and mixes (was NonstandardPuzzles).
export const NonstandardPuzzles = {
    duodoku,
    multidimensional,
    shifted,
    inAndOut,
    parquet,
    parquetOther66,
    halvedSquares,
    splitSquares,
    splitSquaresEverywhere,
    lowerUpperEstimate,
    disjointGroups,
    nonconsecutiveSpiral,
    doubleSkyscraper,
    suguru,
    mokunarabe,
    japaneseArrows,
};
