import type { Catalog } from "../catalog/catalog.js";
import type { ClueShape, ClueType } from "../catalog/clueTypes.js";
import { escapeHtml, markdown, slug } from "../docs/markdown.js";
import { describeFormat } from "./clues.js";

// The Help panel: shows the user manual (docs/user, Markdown) over the right (or left: ⇤/⇥, remembered) side of the
// editor. Links between the docs open in the panel (Back goes back), links to other sites in a new tab. Two pages get
// the catalog's facts:
//   - rules/<shape>.md: every "## <clue type's name>" heading shows the type's label, and its cells, hint, drawings
//     and repeats under it (the rule itself is the text under the heading)
//   - generate.md: "## The generators" gets every generator with its arguments
//   - variants.md: every "### <variant's name>" heading shows the variant's label and where it goes
// The pages are fetched when first shown (by their paths from the site's root, as npm start and npm run site serve
// them).

const ROOT = "docs/";
export const HELP_HOME = "user/README.md";

const SHAPES: Record<ClueShape, string> = {
    cell: "one cell",
    pair: "two cells",
    quad: "a 2×2 square of cells",
    line: "a line of cells, in order",
    outside: "a line of cells from outside the grid, in order from the edge",
    region: "any cells",
};

const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

// where a clue type's rule is: its page and its heading
export function ruleTarget(type: {name: string, shape: ClueShape}): string {
    return `user/rules/${type.shape}.md#${slug(type.name)}`;
}

export function generatorTarget(name: string): string {
    return `user/generate.md#${slug(name)}`;
}

export function variantTarget(name: string): string {
    return `user/variants.md#${slug(name)}`;
}

const SIDE_KEY = "sudokuEditorHelpSide";

export class Help {
    private catalog: Catalog | null = null;
    private page: string | null = null; // shown, from docs/
    private readonly back: {page: string, scroll: number}[] = [];
    private readonly texts = new Map<string, Promise<string>>();
    private showing = 0;
    private side: "left" | "right" = "right"; // where the panel is (over that side of the editor)

    constructor() {
        $("helpButton").onclick = () => this.isOpen ? this.close() : this.open();
        $("helpClose").onclick = () => this.close();
        $("helpHome").onclick = () => this.open(HELP_HOME);
        $("helpBack").onclick = () => this.goBack();
        $("helpSide").onclick = () => this.setSide(this.side === "right" ? "left" : "right", true);
        let side: string | null = null;
        try {
            side = localStorage.getItem(SIDE_KEY);
        } catch (error) {
            // (the usual side)
        }
        this.setSide(side === "left" ? "left" : "right", false);
        $("helpBody").addEventListener("click", event => this.click(event));
        $("help").addEventListener("keydown", event => {
            if (event.key === "Escape") {
                event.preventDefault();
                this.close();
            }
            event.stopPropagation(); // the keys in the panel aren't the board's
        });
    }

    public setCatalog(catalog: Catalog): void {
        this.catalog = catalog;
        if (this.page !== null && (this.page.startsWith("user/rules/") || this.page.startsWith("user/generate.md") || this.page.startsWith("user/variants.md"))) {
            void this.show(this.page, false); // now with the catalog's facts
        }
    }

    public get isOpen(): boolean {
        return !$("help").hidden;
    }

    // opens the panel at a page (with an optional #heading), or where it was (or at fallback if it showed nothing yet)
    public open(target: string | null = null, fallback: string = HELP_HOME): void {
        $("help").hidden = false;
        $("helpButton").setAttribute("aria-pressed", "true");
        target = target ?? this.page ?? fallback;
        if (target !== this.page) {
            void this.show(target, this.page !== null);
        }
    }

    // puts the panel over the left or the right side of the editor (save: remember it for the next visit)
    private setSide(side: "left" | "right", save: boolean): void {
        this.side = side;
        $("help").classList.toggle("left", side === "left");
        const button = $("helpSide");
        button.textContent = side === "right" ? "⇤" : "⇥";
        button.title = `Show the help on the ${side === "right" ? "left" : "right"} side`;
        if (save) {
            try {
                localStorage.setItem(SIDE_KEY, side);
            } catch (error) {
                // (not remembered)
            }
        }
    }

    public close(): void {
        if ( !this.isOpen) {
            return;
        }
        $("help").hidden = true;
        $("helpButton").setAttribute("aria-pressed", "false");
    }

    private goBack(): void {
        const last = this.back.pop();
        if (last !== undefined) {
            void this.show(last.page, false, last.scroll);
        }
    }

    // shows a page (path from docs/, maybe with #heading); push: Back comes back to the page shown now
    private async show(target: string, push: boolean, scroll: number | null = null): Promise<void> {
        const [file, anchor] = target.split("#");
        const body = $("helpBody");
        if (push && this.page !== null) {
            this.back.push({page: this.page, scroll: body.scrollTop});
        }
        $<HTMLButtonElement>("helpBack").disabled = this.back.length === 0;
        this.page = target;
        const showing = ++this.showing;
        let text: string;
        try {
            text = await this.text(file);
        } catch (error) {
            if (showing === this.showing) {
                body.innerHTML = `<p class="warn">This page can't be loaded: ${escapeHtml(file)}</p>`;
            }
            return;
        }
        if (showing !== this.showing) {
            return; // another page was asked for meanwhile
        }
        const dir = file.slice(0, file.lastIndexOf("/") + 1);
        const converted = markdown(text, {
            link: href => /^[a-z][a-z0-9+.\-]*:/i.test(href) || href.startsWith("#") ? href : resolve(dir, href),
            image: src => /^[a-z][a-z0-9+.\-]*:/i.test(src) ? src : ROOT + resolve(dir, src),
            heading: heading => this.heading(file, heading.level, heading.text),
        });
        body.innerHTML = converted.html;
        $("helpWhere").textContent = converted.headings[0]?.text ?? file;
        const element = anchor === undefined ? null : document.getElementById(anchor);
        if (element !== null && body.contains(element)) {
            element.scrollIntoView({block: "start"});
            element.classList.add("target");
        } else {
            body.scrollTop = scroll ?? 0;
        }
    }

    private text(file: string): Promise<string> {
        let text = this.texts.get(file);
        if (text === undefined) {
            // (no-cache: asks the server whether the page changed, so a new version of the site shows at once, not after
            // the browser's cached copy expires; Ctrl+Shift+R doesn't reach fetches made after the page loaded)
            text = fetch(ROOT + file, {cache: "no-cache"}).then(response => {
                if ( !response.ok) {
                    throw new Error(`${response.status}`);
                }
                return response.text();
            });
            text.catch(() => this.texts.delete(file));
            this.texts.set(file, text);
        }
        return text;
    }

    // the catalog's facts for the rules and the generators
    private heading(file: string, level: number, text: string): {html?: string, after?: string} | undefined {
        if (this.catalog === null) {
            return undefined;
        }
        if (file === "user/variants.md" && level === 3) {
            const variant = this.catalog.variants.find(variant => variant.name === text);
            return variant === undefined ? undefined : {
                html: `${escapeHtml(variant.label)} <code class="name">${escapeHtml(variant.name)}</code>`,
                after: `<p class="args">${variant.placement === "inside" ? "Inside the grid" : "Outside the grid"}</p>`,
            };
        }
        if (level !== 2) {
            return undefined;
        }
        if (file.startsWith("user/rules/")) {
            const type = this.catalog.clueTypes.find(type => type.name === text);
            return type === undefined ? undefined : {
                html: `${escapeHtml(type.label)} <code class="name">${escapeHtml(type.name)}</code>`,
                after: typeFacts(type),
            };
        }
        if (file === "user/generate.md" && text === "The generators") {
            return {after: generatorList(this.catalog)};
        }
        return undefined;
    }

    private click(event: MouseEvent): void {
        const link = (<Element>event.target).closest("a");
        const href = link?.getAttribute("href");
        if (link === null || href === null || href === undefined || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }
        event.preventDefault();
        if (href.startsWith("#")) {
            void this.show(`${this.page!.split("#")[0]}${href}`, true);
        } else if (/^[a-z][a-z0-9+.\-]*:/i.test(href)) {
            window.open(href, "_blank", "noopener");
        } else if (/\.md(#|$)/.test(href)) {
            void this.show(href, true);
        } else {
            window.open(ROOT + href, "_blank", "noopener");
        }
    }
}

// a path from docs/ for a link on a page in dir
function resolve(dir: string, href: string): string {
    const parts = (dir + href).split("/");
    const out: string[] = [];
    for (const part of parts) {
        if (part === "..") {
            out.pop();
        } else if (part !== ".") {
            out.push(part);
        }
    }
    return out.join("/");
}

function typeFacts(type: ClueType): string {
    const displays = type.displays.filter(display => display.name !== "none").map(display => display.name);
    const facts: [string, string][] = [
        ["Cells", SHAPES[type.shape]],
        ["Hint", describeFormat(type.hint)],
        ["Drawn as", displays.length === 0 ? "nothing (only its rule)" : displays.join(", ")],
    ];
    const repeats: string[] = [];
    if (type.forbidsRepeats) {
        repeats.push("its rule can keep numbers from repeating in its cells");
    }
    if (type.hasGeneralSolve) {
        repeats.push("it also works where numbers repeat in its cells");
    }
    if (repeats.length > 0) {
        facts.push(["Repeats", repeats.join("; ")]);
    }
    if (type.patterns.length > 0) {
        facts.push(["Groups", "can be placed as a group (a clue on every place of a pattern)"]);
    }
    return `<dl class="facts">${facts.map(([term, text]) => `<dt>${term}</dt><dd>${escapeHtml(text)}</dd>`).join("")}</dl>`;
}

function generatorList(catalog: Catalog): string {
    return catalog.generators.map(generator => {
        const params = generator.params.map(param => param.type === "object"
            ? `${param.name} {${param.fields.map(field => field.name + (field.optional ? "?" : "")).join(", ")}}`
            : param.name + (param.optional ? "?" : ""));
        return `<h3 id="${escapeHtml(slug(generator.name))}">${escapeHtml(generator.label)} <code class="name">${escapeHtml(generator.name)}</code></h3>` +
            `<p class="args">${params.length === 0 ? "No arguments." : `Arguments: ${escapeHtml(params.join(", "))}`}</p>`;
    }).join("\n");
}
