// PDF test: writes a PDF with puzzles (drawn as scenes) and text in every font, and checks what it can without a
// viewer: the fonts' metrics and subsets, and the file's structure. With an output path, the PDF is kept to look at.
//
//   npm run test:pdf [-- out.pdf]
import fs from "fs";
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = async file => import(pathToFileURL(path.join(ROOT, "build", file)).href);
const {Engine} = await load("engine/engine.js");
const {Log} = await load("log.js");
const {FontSet, PdfDocument} = await load("pdf/pdf.js");
const {TrueTypeFont} = await load("pdf/trueType.js");
Log.echo = null;

let failed = 0;
function check(name, problem) {
    if (typeof problem === "string") {
        failed++;
        console.log(`FAIL  ${name}: ${problem}`);
    } else {
        console.log(`ok    ${name}`);
    }
}
const fonts = await FontSet.load(async file => new Uint8Array(fs.readFileSync(path.join(ROOT, "fonts", file))));

check("letters missing from Liberation come from the fallback", (() => {
    const runs = fonts.runs("A☒✓ř", "mono", false);
    return runs.length === 3 && runs[1].font === fonts.fallback && runs[1].chars.join("") === "☒✓" && runs[2].font === fonts.mono.regular
        ? true : JSON.stringify(runs.map(run => run.chars));
})());
check("Liberation Sans has Helvetica's widths", (() => {
    // Helvetica: H 722, e 556, l 222, v 500, e 556, t 278, i 222, c 500, a 556
    const width = fonts.width("Helvetica", "sans", false, 1000);
    return Math.abs(width - 4112) < 2 ? true : `${width}`;
})());
check("a subset keeps the glyphs of composite letters", (() => {
    const font = fonts.sans.regular;
    const subset = TrueTypeFont.parse(font.subset([font.glyph("ř".codePointAt(0))]));
    return subset.glyphCount === font.glyphCount && subset.advance(font.glyph("ř".codePointAt(0))) === font.advance(font.glyph("ř".codePointAt(0))) ? true : "changed";
})());

// a PDF: two puzzles per page, a title and Czech letters
const files = ["test/files/thermometer-6x6.json", "data/puzzles/samurai/_99699.json", "data/puzzles/figural/beer10x10.json",
    "data/puzzles/nonconsecutive/knight66region23.json", "data/puzzles/skyscraper/" + fs.readdirSync(path.join(ROOT, "data/puzzles/skyscraper"))[0]];
const document = new PdfDocument(fonts);
const MM = 72 / 25.4;
let page = null;
files.forEach((file, i) => {
    const text = fs.readFileSync(path.join(ROOT, file), "utf8");
    let puzzle = Engine.handle({id: i, type: "read", text}).result.file;
    // (building can give up now and then, as it can in the editor: try again a few times)
    for (let tries = 0; !puzzle.task && tries < 10; tries++) {
        const built = Engine.handle({id: i, type: "build", file: puzzle}).result;
        puzzle = built.built ? built.file : puzzle;
    }
    for (const state of ["task", "solutionWithTaskClues"]) {
        const scene = Engine.handle({id: i, type: "draw", file: puzzle, state, cellSize: 30}).result.scene;
        if (page === null || page.count === 2) {
            page = {pdf: document.addPage(210 * MM, 297 * MM), count: 0};
            page.pdf.text(`Stránka ${document["pages"].length}: teploměry, šipky ☒ ✓`, 15 * MM, 20 * MM, 14, {family: "sans", bold: true});
        }
        const top = (30 + 130 * page.count) * MM;
        const scale = Math.min(180 * MM / scene.width, 120 * MM / scene.height);
        page.pdf.text(`${file} (${state})`, 15 * MM, top - 2 * MM, 9, {family: "sans"});
        page.pdf.scene(scene, 15 * MM, top, scale);
        page.count++;
    }
});
const bytes = await document.toBytes("Test – puzzles");
const out = process.argv[2] ?? null;
check("the PDF is written", bytes.length > 1000 && new TextDecoder().decode(bytes.slice(0, 8)) === "%PDF-1.7" ? true : `${bytes.length} bytes`);
// the thermometers are groups (a bulb and a line laid on the page as one): forms that are transparency groups
const fileText = new TextDecoder("latin1").decode(bytes);
check("groups are transparency groups", /\/Subtype \/Form \/BBox \[[^\]]*\] \/Group << \/S \/Transparency >>/.test(fileText)
    ? true : "no transparency group form");
if (out !== null) {
    fs.writeFileSync(out, bytes);
    console.log(`wrote ${out} (${Math.round(bytes.length / 1024)} KB)`);
}
console.log(failed === 0 ? "All passed." : `${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
