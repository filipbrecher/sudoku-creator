// A small Markdown to HTML converter for the documentation in docs/ (shown in the editor's Help panel). It knows what
// the docs use, much as GitHub shows it:
//   - headings (# to ######, or a line of === or --- under a paragraph), with GitHub's anchors as ids
//   - paragraphs, hard line breaks (two spaces or a \ at the end of a line)
//   - *emphasis*, **strong**, ***both***, ~~struck~~, `code`, \-escapes
//   - [links](href "title"), ![images](src "title"), <https://autolinks>
//   - ``` or ~~~ fenced code blocks, > quotes, - * + and 1. 1) lists (nested, tight or loose), --- rules
//   - tables: | a | b | with a |---|:-:| line under the head
// HTML in the text is shown as text. Reference links, indented code blocks and HTML blocks aren't known.

export type Heading = {level: number, text: string, id: string};

export type MarkdownOptions = {
    // the href of a link or the src of an image as it goes in the page
    link?(href: string): string;
    image?(src: string): string;
    // what goes in a heading instead of its text (HTML), and what goes after it
    heading?(heading: Heading): {html?: string, after?: string} | undefined;
};

export type Converted = {html: string, headings: Heading[]};

export function markdown(text: string, options: MarkdownOptions = {}): Converted {
    const converter = new Converter(options);
    const html = converter.blocks(text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"), false);
    return {html, headings: converter.headings};
}

// GitHub's anchor for a heading: lower case, without punctuation, spaces as dashes
export function slug(text: string): string {
    return text.trim().toLowerCase().replace(/[^\w\- \u0080-￿]/g, "").replace(/ /g, "-");
}

export function escapeHtml(text: string): string {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^`\s]*)[^`]*$/;
const ATX = /^ {0,3}(#{1,6})(?:[ ]+(.*?))?(?:[ ]+#+)?[ ]*$/;
const RULE = /^ {0,3}([-*_])(?:[ ]*\1){2,}[ ]*$/;
const SETEXT = /^ {0,3}(=+|-+)[ ]*$/;
const QUOTE = /^ {0,3}> ?/;
const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])( +|$)/;
const TABLE_LINE = /^ {0,3}\|?(?:\s*:?-+:?\s*\|)*\s*:?-+:?\s*\|?\s*$/;
const PUNCTUATION = /[!-\/:-@\[-`{-~]/;

class Converter {
    readonly headings: Heading[] = [];
    private readonly ids = new Map<string, number>();

    constructor(private readonly options: MarkdownOptions) {
    }

    // block level ----------------------------------------------------------------------------------------------------

    // tight: in a tight list item, where paragraphs aren't wrapped in <p>
    blocks(lines: string[], tight: boolean): string {
        const out: string[] = [];
        let i = 0;
        while (i < lines.length) {
            const line = lines[i];
            if (line.trim() === "") {
                i++;
                continue;
            }
            let match: RegExpMatchArray | null;
            if ((match = line.match(FENCE)) !== null) {
                const fence = match[1];
                const indent = leadingSpaces(line);
                const code: string[] = [];
                i++;
                while (i < lines.length && !isClosingFence(lines[i], fence)) {
                    code.push(stripIndent(lines[i], indent));
                    i++;
                }
                i++; // the closing fence (or the end)
                const language = match[2] === "" ? "" : ` class="language-${escapeHtml(match[2])}"`;
                out.push(`<pre><code${language}>${escapeHtml(code.join("\n") + (code.length > 0 ? "\n" : ""))}</code></pre>`);
            } else if ((match = line.match(ATX)) !== null) {
                out.push(this.heading(match[1].length, match[2] ?? ""));
                i++;
            } else if (RULE.test(line)) {
                out.push("<hr>");
                i++;
            } else if (QUOTE.test(line)) {
                const quoted: string[] = [];
                while (i < lines.length && lines[i].trim() !== "" &&
                (QUOTE.test(lines[i]) || (quoted.length > 0 && !startsBlock(lines[i])))) {
                    quoted.push(lines[i].replace(QUOTE, ""));
                    i++;
                }
                out.push(`<blockquote>\n${this.blocks(quoted, false)}</blockquote>`);
            } else if (ITEM.test(line)) {
                i = this.list(lines, i, out);
            } else if (i + 1 < lines.length && line.includes("|") && TABLE_LINE.test(lines[i + 1]) &&
                lines[i + 1].includes("-") && cells(line).length === cells(lines[i + 1]).length) {
                i = this.table(lines, i, out);
            } else {
                const paragraph: string[] = [];
                let level = 0;
                while (i < lines.length && lines[i].trim() !== "") {
                    if (paragraph.length > 0) {
                        const setext = lines[i].match(SETEXT);
                        if (setext !== null) {
                            level = setext[1][0] === "=" ? 1 : 2;
                            i++;
                            break;
                        }
                        if (startsBlock(lines[i])) {
                            break;
                        }
                    }
                    paragraph.push(lines[i].replace(/^\s+/, ""));
                    i++;
                }
                const text = paragraph.join("\n").replace(/\s+$/, "");
                if (level > 0) {
                    out.push(this.heading(level, text));
                } else {
                    const inline = this.inline(text);
                    out.push(tight ? inline : `<p>${inline}</p>`);
                }
            }
        }
        return out.map(block => block + "\n").join("");
    }

    private heading(level: number, text: string): string {
        text = text.trim();
        const plain = this.plain(text);
        let id = slug(plain);
        const seen = this.ids.get(id);
        this.ids.set(id, seen === undefined ? 1 : seen + 1);
        if (seen !== undefined) {
            id = `${id}-${seen}`;
        }
        const heading = {level, text: plain, id};
        this.headings.push(heading);
        const custom = this.options.heading?.(heading);
        const html = custom?.html ?? this.inline(text);
        return `<h${level} id="${escapeHtml(id)}">${html}</h${level}>${custom?.after ?? ""}`;
    }

    private list(lines: string[], i: number, out: string[]): number {
        const first = lines[i].match(ITEM)!;
        const ordered = /\d/.test(first[2]);
        const marker = ordered ? first[2].slice(-1) : first[2];
        const items: string[][] = [];
        let loose = false;
        while (i < lines.length) {
            const match = lines[i].match(ITEM);
            if (match === null || (ordered ? match[2].slice(-1) !== marker || !/\d/.test(match[2]) : match[2] !== marker)) {
                break;
            }
            // the item's text starts after the marker and one to four spaces (more mean code, kept as one space)
            const spaces = match[3].length;
            const indent = match[1].length + match[2].length + (spaces === 0 || spaces > 4 ? 1 : spaces);
            const item = [lines[i].slice(match[0].length - (spaces > 4 ? spaces - 1 : 0))];
            i++;
            let blank = false;
            while (i < lines.length) {
                const line = lines[i];
                if (line.trim() === "") {
                    blank = true;
                    item.push("");
                } else if (leadingSpaces(line) >= indent) {
                    if (blank && item.some(text => text.trim() !== "")) {
                        loose = loose || !isNestedListStart(item, line, indent);
                    }
                    blank = false;
                    item.push(line.slice(indent));
                } else if ( !blank && !startsBlock(line) && !ITEM.test(line)) {
                    item.push(line.replace(/^\s+/, "")); // a lazy continuation of the paragraph
                } else {
                    break;
                }
                i++;
            }
            while (item.length > 0 && item[item.length - 1].trim() === "") {
                item.pop();
            }
            items.push(item);
            // a blank line between two items makes the list loose
            if (blank && i < lines.length) {
                const next = lines[i].match(ITEM);
                if (next !== null && (ordered ? next[2].slice(-1) === marker : next[2] === marker)) {
                    loose = true;
                }
            }
        }
        const start = ordered ? parseInt(first[2], 10) : 1;
        const tag = ordered ? "ol" : "ul";
        const open = ordered && start !== 1 ? `<ol start="${start}">` : `<${tag}>`;
        const html = items.map(item => {
            const inner = this.blocks(item, !loose);
            return loose ? `<li>\n${inner}</li>` : `<li>${inner.replace(/\n$/, "")}</li>`;
        });
        out.push(`${open}\n${html.join("\n")}\n</${tag}>`);
        return i;
    }

    private table(lines: string[], i: number, out: string[]): number {
        const head = cells(lines[i]);
        const aligns = cells(lines[i + 1]).map(cell => {
            const left = cell.startsWith(":");
            const right = cell.endsWith(":");
            return left && right ? "center" : right ? "right" : left ? "left" : "";
        });
        const row = (texts: string[], tag: string) => "<tr>" + aligns.map((align, column) => {
            const style = align === "" ? "" : ` style="text-align:${align}"`;
            return `<${tag}${style}>${this.inline(texts[column] ?? "")}</${tag}>`;
        }).join("") + "</tr>";
        const body: string[] = [];
        i += 2;
        while (i < lines.length && lines[i].trim() !== "" && !startsBlock(lines[i])) {
            body.push(row(cells(lines[i]), "td"));
            i++;
        }
        out.push(`<table>\n<thead>\n${row(head, "th")}\n</thead>` +
            (body.length > 0 ? `\n<tbody>\n${body.join("\n")}\n</tbody>` : "") + "\n</table>");
        return i;
    }

    // inline level ---------------------------------------------------------------------------------------------------

    inline(text: string): string {
        let out = "";
        let i = 0;
        while (i < text.length) {
            const c = text[i];
            if (c === "\\" && i + 1 < text.length) {
                if (text[i + 1] === "\n") {
                    out += "<br>\n";
                    i += 2;
                    continue;
                }
                if (PUNCTUATION.test(text[i + 1])) {
                    out += escapeHtml(text[i + 1]);
                    i += 2;
                    continue;
                }
            }
            if (c === "`") {
                const span = codeSpan(text, i);
                if (span !== null) {
                    out += `<code>${escapeHtml(span.code)}</code>`;
                    i = span.end;
                    continue;
                }
                const run = runLength(text, i);
                out += text.slice(i, i + run);
                i += run;
                continue;
            }
            if (c === "!" && text[i + 1] === "[") {
                const link = parseLink(text, i + 1);
                if (link !== null) {
                    const src = safeUrl(this.options.image ? this.options.image(link.href) : link.href);
                    const title = link.title === null ? "" : ` title="${escapeHtml(link.title)}"`;
                    out += `<img src="${escapeHtml(src)}" alt="${escapeHtml(this.plain(link.label))}"${title}>`;
                    i = link.end;
                    continue;
                }
            }
            if (c === "[") {
                const link = parseLink(text, i);
                if (link !== null) {
                    const href = safeUrl(this.options.link ? this.options.link(link.href) : link.href);
                    const title = link.title === null ? "" : ` title="${escapeHtml(link.title)}"`;
                    out += `<a href="${escapeHtml(href)}"${title}>${this.inline(link.label)}</a>`;
                    i = link.end;
                    continue;
                }
            }
            if (c === "<") {
                const auto = text.slice(i).match(/^<([a-zA-Z][a-zA-Z0-9+.\-]{1,31}:[^\s<>]*|[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>/);
                if (auto !== null) {
                    const target = auto[1];
                    const href = /^[^:]+@/.test(target) && !target.includes(":") ? `mailto:${target}` : target;
                    out += `<a href="${escapeHtml(safeUrl(href))}">${escapeHtml(target)}</a>`;
                    i += auto[0].length;
                    continue;
                }
            }
            if (c === "*" || c === "_" || (c === "~" && text[i + 1] === "~")) {
                const emphasis = this.emphasis(text, i);
                if (emphasis !== null) {
                    out += emphasis.html;
                    i = emphasis.end;
                    continue;
                }
                const run = runLength(text, i);
                out += text.slice(i, i + run);
                i += run;
                continue;
            }
            if (c === "\n") {
                // two spaces at the end of a line break it
                out = out.endsWith("  ") ? out.replace(/ +$/, "") + "<br>\n" : out.replace(/ +$/, "") + "\n";
                i++;
                continue;
            }
            out += escapeHtml(c);
            i++;
        }
        return out;
    }

    // *a*, **a**, ***a***, _a_, __a__, ~~a~~ starting at i
    private emphasis(text: string, i: number): {html: string, end: number} | null {
        const c = text[i];
        const run = runLength(text, i);
        if ((c === "~" && run !== 2) || run > 3) {
            return null;
        }
        const n = run;
        const before = i === 0 ? " " : text[i - 1];
        const after = text[i + run] ?? " ";
        if (/\s/.test(after) || (c === "_" && /\w/.test(before))) {
            return null; // can't open
        }
        let j = i + run;
        while (j < text.length) {
            const d = text[j];
            if (d === "\\") {
                j += 2;
                continue;
            }
            if (d === "`") {
                const span = codeSpan(text, j);
                j = span === null ? j + runLength(text, j) : span.end;
                continue;
            }
            if (d === "[" && c !== "~") {
                const link = parseLink(text, j);
                if (link !== null) {
                    j = link.end;
                    continue;
                }
            }
            if (d === c) {
                const closing = runLength(text, j);
                const prev = text[j - 1];
                const next = text[j + closing] ?? " ";
                const canClose = !/\s/.test(prev) && !(c === "_" && /\w/.test(next));
                if (canClose && closing === n) {
                    const inner = this.inline(text.slice(i + n, j));
                    const html = c === "~" ? `<del>${inner}</del>` :
                        n === 1 ? `<em>${inner}</em>` : n === 2 ? `<strong>${inner}</strong>` :
                            `<em><strong>${inner}</strong></em>`;
                    return {html, end: j + n};
                }
                j += closing;
                continue;
            }
            j++;
        }
        return null;
    }

    // the text without its markup (for ids and alt texts)
    private plain(text: string): string {
        const div = this.inline(text).replace(/<[^>]*>/g, "");
        return div.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&amp;/g, "&");
    }
}

function leadingSpaces(line: string): number {
    return line.length - line.replace(/^\s+/, "").length;
}

function stripIndent(line: string, indent: number): string {
    return line.slice(Math.min(indent, leadingSpaces(line)));
}

function isClosingFence(line: string, fence: string): boolean {
    const trimmed = line.trim();
    return leadingSpaces(line) < 4 && trimmed.length >= fence.length && trimmed === fence[0].repeat(trimmed.length);
}

// whether a line ends a paragraph by starting another block
function startsBlock(line: string): boolean {
    if (FENCE.test(line) || ATX.test(line) || RULE.test(line) || QUOTE.test(line)) {
        return true;
    }
    // a list interrupts a paragraph only with a bullet or 1. and some text
    const item = line.match(/^ {0,3}([-*+]|1[.)]) +\S/);
    return item !== null;
}

// whether the blank line before this line in an item only comes before a nested list (which keeps the list tight)
function isNestedListStart(item: string[], line: string, indent: number): boolean {
    return ITEM.test(line.slice(indent)) && item.filter(text => text.trim() !== "").every(text => !ITEM.test(text));
}

// the cells of a table row, without the outer pipes; \| and pipes in code spans stay in the cell
function cells(line: string): string[] {
    let text = line.trim();
    if (text.startsWith("|")) {
        text = text.slice(1);
    }
    if (text.endsWith("|") && !text.endsWith("\\|")) {
        text = text.slice(0, -1);
    }
    const result: string[] = [];
    let cell = "";
    let i = 0;
    while (i < text.length) {
        const c = text[i];
        if (c === "\\" && text[i + 1] === "|") {
            cell += "|";
            i += 2;
        } else if (c === "`") {
            const span = codeSpan(text, i);
            const end = span === null ? i + runLength(text, i) : span.end;
            cell += text.slice(i, end);
            i = end;
        } else if (c === "|") {
            result.push(cell.trim());
            cell = "";
            i++;
        } else {
            cell += c;
            i++;
        }
    }
    result.push(cell.trim());
    return result;
}

function runLength(text: string, i: number): number {
    let j = i;
    while (j < text.length && text[j] === text[i]) {
        j++;
    }
    return j - i;
}

// a code span starting at i: a run of backticks up to the next run as long
function codeSpan(text: string, i: number): {code: string, end: number} | null {
    const n = runLength(text, i);
    let j = i + n;
    while (j < text.length) {
        if (text[j] === "`") {
            const m = runLength(text, j);
            if (m === n) {
                let code = text.slice(i + n, j).replace(/\n/g, " ");
                if (code.length > 2 && code.startsWith(" ") && code.endsWith(" ") && code.trim() !== "") {
                    code = code.slice(1, -1);
                }
                return {code, end: j + n};
            }
            j += m;
        } else {
            j++;
        }
    }
    return null;
}

// [label](href "title") starting at the [ at i
function parseLink(text: string, i: number): {label: string, href: string, title: string | null, end: number} | null {
    let depth = 0;
    let j = i;
    for (; j < text.length; j++) {
        const c = text[j];
        if (c === "\\") {
            j++;
        } else if (c === "`") {
            const span = codeSpan(text, j);
            if (span !== null) {
                j = span.end - 1;
            }
        } else if (c === "[") {
            depth++;
        } else if (c === "]") {
            depth--;
            if (depth === 0) {
                break;
            }
        }
    }
    if (j >= text.length || text[j + 1] !== "(") {
        return null;
    }
    const label = text.slice(i + 1, j);
    const rest = text.slice(j + 2);
    const match = rest.match(/^\s*(?:<([^<>\n]*)>|((?:[^\s()\\]|\\.|\((?:[^\s()\\]|\\.)*\))*))(?:\s+("[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/);
    if (match === null) {
        return null;
    }
    const href = (match[1] ?? match[2] ?? "").replace(/\\([!-\/:-@\[-`{-~])/g, "$1");
    const title = match[3] === undefined ? null : match[3].slice(1, -1);
    return {label, href, title, end: j + 2 + match[0].length};
}

// no javascript: (or similar) links
function safeUrl(url: string): string {
    return /^\s*(javascript|vbscript|data):/i.test(url) && !/^\s*data:image\//i.test(url) ? "#" : url;
}
