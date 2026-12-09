// Markdown test: converts small pieces of Markdown with src/docs/markdown.ts and compares them with the HTML they
// should give (as GitHub shows them), then converts every file in docs/ and checks that its links between the docs
// lead to files and headings that exist.
//
//   npm run test:markdown
import fs from "fs";
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const {markdown, slug} = await import(pathToFileURL(path.join(ROOT, "build", "docs", "markdown.js")).href);

let failed = 0;
function check(name, problem) {
    if (typeof problem === "string") {
        failed++;
        console.log(`FAIL  ${name}: ${problem}`);
    } else {
        console.log(`ok    ${name}`);
    }
}
function same(name, text, expected, options) {
    const html = markdown(text, options).html.trim();
    check(name, html === expected.trim() ? true : `\n--- got\n${html}\n--- expected\n${expected.trim()}`);
}

same("headings", "# One\n## Two *a*  ##\n###### Six\n####### seven", `
<h1 id="one">One</h1>
<h2 id="two-a">Two <em>a</em></h2>
<h6 id="six">Six</h6>
<p>####### seven</p>`);
same("setext headings", "One\n===\nTwo\n---", `<h1 id="one">One</h1>\n<h2 id="two">Two</h2>`);
same("heading ids repeat with numbers", "## Rules\n## Rules\n## The `a.b` rule!", `
<h2 id="rules">Rules</h2>
<h2 id="rules-1">Rules</h2>
<h2 id="the-ab-rule">The <code>a.b</code> rule!</h2>`);
check("slug", slug("Clues: pair & line (2)") === "clues-pair--line-2" ? true : slug("Clues: pair & line (2)"));
same("paragraphs and breaks", "one\ntwo  \nthree\\\nfour\n\nfive", `
<p>one
two<br>
three<br>
four</p>
<p>five</p>`);
same("emphasis", "*a* **b** ***c*** _d_ __e__ ~~f~~ snake_case_name 2 * 3 * 4 **a *b* c**", `
<p><em>a</em> <strong>b</strong> <em><strong>c</strong></em> <em>d</em> <strong>e</strong> <del>f</del> snake_case_name 2 * 3 * 4 <strong>a <em>b</em> c</strong></p>`);
same("code spans and escapes", "`a < b` `` a`b `` \\*not\\* <b>x</b> & `*no*`", `
<p><code>a &lt; b</code> <code>a\`b</code> *not* &lt;b&gt;x&lt;/b&gt; &amp; <code>*no*</code></p>`);
same("links and images", "[a *b*](x.md#y \"T\") ![pic](p.png) <https://x.org> [no] [js](javascript:alert(1))", `
<p><a href="x.md#y" title="T">a <em>b</em></a> <img src="p.png" alt="pic"> <a href="https://x.org">https://x.org</a> [no] <a href="#">js</a></p>`);
same("links can be rewritten", "[a](rules/pair.md#kropki) ![b](c.png)", `
<p><a href="#help:rules/pair.md#kropki">a</a> <img src="docs/c.png" alt="b"></p>`, {link: href => `#help:${href}`, image: src => `docs/${src}`});
same("fenced code", "```js\nlet a = 1 < 2;\n\n  b\n```\n~~~\n```\n~~~", `
<pre><code class="language-js">let a = 1 &lt; 2;

  b
</code></pre>
<pre><code>\`\`\`
</code></pre>`);
same("rules", "---\n* * *\n___", "<hr>\n<hr>\n<hr>");
same("tight list", "- a\n- b\n  c\n- d", `
<ul>
<li>a</li>
<li>b
c</li>
<li>d</li>
</ul>`);
same("loose list", "1. a\n\n2. b\n\n   more", `
<ol>
<li>
<p>a</p>
</li>
<li>
<p>b</p>
<p>more</p>
</li>
</ol>`);
same("nested lists", "- a\n  1. b\n  2. c\n- d\n\n  - e", `
<ul>
<li>a
<ol>
<li>b</li>
<li>c</li>
</ol></li>
<li>d
<ul>
<li>e</li>
</ul></li>
</ul>`);
same("ordered list start and a new list", "3) a\n4) b\n- c\n+ d", `
<ol start="3">
<li>a</li>
<li>b</li>
</ol>
<ul>
<li>c</li>
</ul>
<ul>
<li>d</li>
</ul>`);
same("a list interrupts a paragraph, but not with 2.", "text\n- a\n\nb\n2. c", `
<p>text</p>
<ul>
<li>a</li>
</ul>
<p>b
2. c</p>`);
same("quotes", "> a\nb\n> - c\n\n> d", `
<blockquote>
<p>a
b</p>
<ul>
<li>c</li>
</ul>
</blockquote>
<blockquote>
<p>d</p>
</blockquote>`);
same("tables", "| a | b | c |\n|:--|:-:|--:|\n| `x|y` | 2 \\| 3 |\n4 | *5* | 6", `
<table>
<thead>
<tr><th style="text-align:left">a</th><th style="text-align:center">b</th><th style="text-align:right">c</th></tr>
</thead>
<tbody>
<tr><td style="text-align:left"><code>x|y</code></td><td style="text-align:center">2 | 3</td><td style="text-align:right"></td></tr>
<tr><td style="text-align:left">4</td><td style="text-align:center"><em>5</em></td><td style="text-align:right">6</td></tr>
</tbody>
</table>`);
same("not a table", "a | b\n- c", `<p>a | b</p>\n<ul>\n<li>c</li>\n</ul>`);
same("headings can be changed", "## kropki\ntext", `
<h2 id="kropki"><b>Kropki</b></h2><div>facts</div>
<p>text</p>`, {heading: h => h.level === 2 ? {html: "<b>Kropki</b>", after: "<div>facts</div>"} : undefined});
check("headings are listed", (() => {
    const {headings} = markdown("# A\ntext\n## B *c*\n### D");
    const got = headings.map(h => `${h.level} ${h.text} ${h.id}`).join(", ");
    return got === "1 A a, 2 B c b-c, 3 D d" ? true : got;
})());

// the docs: every link to another doc leads to a file, and every #anchor to a heading in it
const DOCS = path.join(ROOT, "docs");
const files = [];
(function walk(dir) {
    if ( !fs.existsSync(dir)) {
        return;
    }
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walk(file);
        } else if (entry.name.endsWith(".md")) {
            files.push(file);
        }
    }
})(DOCS);
files.push(path.join(ROOT, "README.md"));
const ids = new Map(files.map(file => [file, new Set(markdown(fs.readFileSync(file, "utf8")).headings.map(h => h.id))]));
let links = 0;
for (const file of files) {
    const bad = [];
    markdown(fs.readFileSync(file, "utf8"), {
        link: href => {
            if ( !/^[a-z]+:/i.test(href)) {
                links++;
                const [target, anchor] = href.split("#");
                const linked = target === "" ? file : path.resolve(path.dirname(file), target);
                if ( !fs.existsSync(linked)) {
                    bad.push(`${href} (no such file)`);
                } else if (anchor !== undefined && linked.endsWith(".md") && !ids.get(linked)?.has(anchor)) {
                    bad.push(`${href} (no such heading)`);
                }
            }
            return href;
        },
    });
    check(`links in ${path.relative(ROOT, file)}`, bad.length === 0 ? true : bad.join(", "));
}
console.log(`${files.length} docs, ${links} links between them`);

console.log(failed === 0 ? "All passed." : `${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
