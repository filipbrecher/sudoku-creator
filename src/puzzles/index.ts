import { basic } from "./basic.js";
import { ConsecutivePuzzles } from "./consecutive.js";
import { FiguralPuzzles } from "./figural.js";
import { FourConnectedPuzzles } from "./fourConnected/index.js";
import { KillerPuzzles } from "./killer.js";
import { MashupPuzzles } from "./mashup.js";
import { NonconsecutivePuzzles } from "./nonconsecutive.js";
import { NonstandardPuzzles } from "./nonstandard/index.js";
import { NormalPuzzles } from "./normal.js";
import { PalindromePuzzles } from "./palindrome.js";
import { RenbanPuzzles } from "./renban.js";
import { SamuraiPuzzles } from "./samurai.js";
import { SkyscraperPuzzles } from "./skyscraper.js";
import { TestingPuzzles } from "./testing.js";
import { XLoopLengthsPuzzles } from "./xLoopLengths.js";
import { XSkyscraperVisiblePuzzles } from "./xSkyscraperVisible.js";

// All puzzle factories (was Creator.get). The puzzle files import each other directly, not this file.
export const Puzzles = {
    testing: TestingPuzzles,
    basic,
    normal: NormalPuzzles,
    samurai: SamuraiPuzzles,
    mashup: MashupPuzzles,
    fourConnected: FourConnectedPuzzles,
    nonstandard: NonstandardPuzzles,
    figural: FiguralPuzzles,
    skyscraper: SkyscraperPuzzles,
    xSkyscraperVisible: XSkyscraperVisiblePuzzles,
    xLoopLengths: XLoopLengthsPuzzles,
    nonconsecutive: NonconsecutivePuzzles,
    consecutive: ConsecutivePuzzles,
    palindrome: PalindromePuzzles,
    killer: KillerPuzzles,
    renban: RenbanPuzzles,
};
