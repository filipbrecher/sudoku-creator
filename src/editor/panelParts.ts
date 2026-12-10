// Small DOM helpers for the editor's panels (fields, buttons, help and warning texts) and downloads.

export const $ = <T extends HTMLElement>(id: string) => <T>document.getElementById(id);

export function option(value: string, text: string): HTMLOptionElement {
    const element = document.createElement("option");
    element.value = value;
    element.textContent = text;
    return element;
}

export function group(text: string, options: HTMLOptionElement[]): HTMLOptGroupElement {
    const element = document.createElement("optgroup");
    element.label = text;
    element.append(...options);
    return element;
}

export function select(text: string, options: (HTMLOptionElement | HTMLOptGroupElement)[], value: string, onChange: (value: string) => void): HTMLElement {
    const wrap = document.createElement("label");
    wrap.className = "f";
    const element = document.createElement("select");
    element.append(...options);
    element.value = value;
    element.onchange = () => onChange(element.value);
    wrap.append(text, element);
    return wrap;
}

export function check(text: string, value: boolean, onChange: (value: boolean) => void, title: string = ""): HTMLElement {
    const wrap = document.createElement("label");
    wrap.className = "chk";
    wrap.title = title;
    const element = document.createElement("input");
    element.type = "checkbox";
    element.checked = value;
    element.onchange = () => onChange(element.checked);
    wrap.append(element, text);
    return wrap;
}

export function numberField(text: string, value: number, min: number, onChange: (value: number) => void): HTMLElement {
    const wrap = document.createElement("label");
    wrap.className = "f";
    const element = document.createElement("input");
    element.type = "number";
    element.step = "1";
    element.min = String(min);
    element.value = String(value);
    element.onchange = () => {
        const number = Math.round(Number(element.value));
        if (Number.isFinite(number) && number >= min) {
            onChange(number);
        }
    };
    wrap.append(text, element);
    return wrap;
}

export function button(text: string, onClick: () => void, className: string = "ghost"): HTMLButtonElement {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = text;
    element.onclick = onClick;
    return element;
}

export function buttonRow(...buttons: HTMLButtonElement[]): HTMLElement {
    const row = document.createElement("div");
    row.className = "btns";
    row.append(...buttons);
    return row;
}

export function heading(panel: HTMLElement, text: string): void {
    const element = document.createElement("h3");
    element.textContent = text;
    panel.append(element);
}

export function help(text: string): HTMLElement {
    const element = document.createElement("p");
    element.className = "help";
    element.textContent = text;
    return element;
}

// the mark of something with a warning (in the list): a red triangle with rounded corners and a white exclamation mark
export function bang(): HTMLElement {
    const element = document.createElement("span");
    element.className = "bang";
    element.title = "It has a warning (see its properties)";
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", "warning");
    element.innerHTML = '<svg viewBox="0 0 16 14" aria-hidden="true"><path d="M8 1.6 15 12.6H1Z" fill="currentColor" stroke="currentColor"'
        + ' stroke-width="2.4" stroke-linejoin="round"/><text x="8" y="11.9" text-anchor="middle" font-size="9.5" font-weight="700"'
        + ' font-family="system-ui, sans-serif" fill="#fff">!</text></svg>';
    return element;
}

export function warning(text: string): HTMLElement {
    const element = document.createElement("p");
    element.className = "warn";
    element.textContent = text;
    return element;
}

// saves a file (a download from the page)
export function download(blob: Blob, name: string): void {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
