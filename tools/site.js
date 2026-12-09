// npm run site: compiles the project and puts the website into site/ (what GitHub Pages serves, see
// .github/workflows/pages.yml): the editor as index.html, and the files it loads, by their paths from the project's
// root (as npm start serves them), and the docs for the Help panel.
import fs from "fs";
import path from "path";
import {spawnSync} from "child_process";
import {createRequire} from "module";
import {fileURLToPath} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "site");

// compile with the project's own tsc (node_modules/typescript)
const tscPackage = createRequire(import.meta.url).resolve("typescript/package.json");
const tsc = spawnSync(process.execPath, [path.join(path.dirname(tscPackage), "bin", "tsc")], {cwd: ROOT, stdio: "inherit"});
if (tsc.status !== 0) {
    console.error("tsc failed: no site written.");
    process.exit(1);
}

fs.rmSync(SITE, {recursive: true, force: true});
fs.mkdirSync(SITE);
fs.copyFileSync(path.join(ROOT, "src", "editor", "editor.html"), path.join(SITE, "index.html"));

// a folder, with only the files filter takes (by their path)
function copy(folder, filter = () => true) {
    const from = path.join(ROOT, folder);
    let count = 0;
    for (const entry of fs.readdirSync(from, {withFileTypes: true, recursive: true})) {
        const source = path.join(entry.parentPath ?? entry.path, entry.name);
        if ( !entry.isFile() || !filter(source)) {
            continue;
        }
        const target = path.join(SITE, path.relative(ROOT, source));
        fs.mkdirSync(path.dirname(target), {recursive: true});
        fs.copyFileSync(source, target);
        count++;
    }
    return count;
}

const counts = {
    // the compiled files of the sources there are (not ones left from removed sources)
    build: copy("build", file => file.endsWith(".js")
        && fs.existsSync(path.join(ROOT, "src", path.relative(path.join(ROOT, "build"), file)).replace(/\.js$/, ".ts"))),
    css: copy("css"),
    fonts: copy("fonts"),
    data: copy("data"),
    images: copy("images"),
    docs: copy("docs", file => file.endsWith(".md")), // the Help panel shows them
};
console.log(`Wrote site/: index.html, ${Object.keys(counts).map(folder => `${folder}/ (${counts[folder]} files)`).join(", ")}.`);
