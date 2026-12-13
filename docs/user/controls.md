# Controls

Everything the keyboard and the mouse do, by where it works. The names of the parts of the page (top bar, mode bar,
solve bar, …) are in [the editor at a glance](README.md#the-editor-at-a-glance).

The keys act on the board, also after a click on a button in a panel. Only typing into a text or number field, and the
Help panel when it has the focus, keep them away from it.

## Everywhere

| key or mouse | what it does                                                                                    |
|--------------|-------------------------------------------------------------------------------------------------|
| F1           | opens the help at the page of the current mode                                                  |
| Esc          | closes the help, when it is open                                                                |
| Tab          | Board mode ↔ Clues mode (in those two modes; elsewhere Tab moves the focus as usual)            |
| Shift+Tab    | Editing: Rules → Builder → Task → Rules (in Board and Clues mode, not while a build is previewed) |

In the Help panel, ← goes back, **Contents** opens the list of pages, ⇤ / ⇥ moves the panel to the left or the right
side (the browser remembers it) and × closes it.

## The board (Board and Clues mode)

### Selecting cells

| key or mouse                   | what it does                                                                    |
|--------------------------------|---------------------------------------------------------------------------------|
| click, drag                    | select those cells instead of what was selected                                 |
| Shift + click, drag            | add the cells; or remove them, if the first cell pressed was selected           |
| click on the only selected cell| unselect it                                                                     |
| click where nothing can be selected | unselect everything                                                        |
| arrows                         | move the selection to the next cell                                             |
| Shift + arrows                 | add the next cell                                                               |
| Esc                            | clear the selection                                                             |
| Ctrl+A                         | select every place the tool can select (the Cells tool: also places without a cell) |

The order the cells were selected in is kept, and shown by small blue numbers: clues use it (where a line starts, which
cell an outside clue starts from).

### Undo and moving around

| key or mouse                   | what it does                                                       |
|--------------------------------|--------------------------------------------------------------------|
| Ctrl+Z; Ctrl+Y or Ctrl+Shift+Z | undo; redo (also **Undo** and **Redo** in the top bar)             |
| wheel                          | zoom around the pointer                                            |
| Ctrl + middle button, dragged  | zoom (up: in, down: out)                                           |
| middle button, dragged         | move the board                                                     |
| **Fit** (under the board)      | the whole board in view again                                      |
| inner edge of a panel, dragged | make the left or right panel wider or narrower (double click: the usual width) |

## Board mode

### Typing numbers

With the Numbers, Solution and Givens tools:

| key                    | what it does                                                                          |
|------------------------|---------------------------------------------------------------------------------------|
| a digit                | set that number (the tool's way: see [Board mode](board.md)); the same digit again undoes it |
| Shift + digit          | add or remove that one number                                                         |
| two digits, quickly    | a two-digit number, when the numbers go above 9 (the second digit within a second, and only if the number isn't above the highest one) |
| Delete, Backspace      | clear what the tool sets on the selected cells                                        |

The digits are those of the number row and, with Num Lock on, of the number pad; Shift works with both. With Num Lock
off, the number pad's keys are arrows and move the selection. The number buttons in the left panel do the same as the
digits (Shift + click adds or removes). In the Numbers tool, whose numbers go up to 31, type two numbers in a row slowly
(or use Shift + click), or 2 and then 3 becomes 23.

### The other tools

| key                    | what it does                                                                 |
|------------------------|------------------------------------------------------------------------------|
| Delete, Backspace      | Cells tool: remove the cells                                                 |
| Enter, Insert          | Cells tool: add cells                                                        |
| G, H                   | Task tool: the task must show the cell's number, must hide it (also **Must be given**, **Must be hidden**) |
| Delete, Backspace      | Task tool: building decides again (also **Either**)                          |

## Clues mode

### Placing and changing clues

| key or mouse      | what it does                                                                      |
|-------------------|-----------------------------------------------------------------------------------|
| Enter             | place the picked clue type (or set, or variant) on the selected cells (also **Place on selection**) |
| click on the picked type | unpick it                                                                  |
| Delete, Backspace | remove the selected clue (editing the rules)                                      |
| Esc               | unselect the clue (when no cells are selected)                                    |
| Enter, Esc        | while changing a clue's cells: apply, cancel (also **Apply**, **Cancel**)         |
| R                 | editing the rules: numbers may repeat in the selected clue, or not (**Numbers can't repeat in its cells**) |
| F, G              | editing what guides the builder: the selected clue is forced, guides the builder, or not (**Forced**, **Guides the builder**) |

The selected clue's label on the board shows these as letters after its name: R when numbers may repeat in it, and,
editing what guides the builder, F when it is forced and G when it guides the builder ("Killer: R F G").

### Selecting clues on the board

Select a clue in the clue list (the right panel), or right-click it on the board. A click on the selected clue (or
group) in the list unselects it. Right clicks don't change the selected cells, and neither does a click in the list.

Right-clicks on the same place go through what is there, then to nothing (unselected), and around again:

1. what is drawn at that point (a clue's line, a dot between two cells, …);
2. the clues on the cell, the smallest first;
3. the drawings (displays without a rule) on the cell, the largest first; the border of the grid is one of them;
4. the number displays on the cell, the largest first.

| mouse                                | what it does                                                          |
|--------------------------------------|-----------------------------------------------------------------------|
| right click                          | the next thing there (see above)                                      |
| Shift + right click, Ctrl + right click | the same, the other way (the smallest number display or drawing first) |
| right click where there is no clue, or beside the board | unselect                                           |

Editing the task or what guides the builder, right clicks go through the clues alone: the drawings and number displays
belong to the rules.

## Generate mode

Click a result in the right panel to show it on the board. The board zooms and moves as in Board mode.

## Pages mode

| key or mouse                               | what it does                                                         |
|--------------------------------------------|----------------------------------------------------------------------|
| drag from the list onto an empty page, or between two rows | start a new row with it                              |
| drag from the list next to something placed | put it into that row                                                |
| drag something placed                      | move it, also to another row or page                                 |
| drag the bottom edge of a row              | make the row lower                                                   |
| double click on the bottom edge of a row   | give the row its full height back (also **Auto**)                    |
| click on something placed                  | select it                                                            |
| double click on something placed          | select it and put the cursor into its title                          |
| Delete, Backspace, or the red ×            | take the selected one off its page (it stays in the list)            |
| Esc                                        | unselect it, or stop dragging                                        |
| Ctrl+V                                     | add the image on the clipboard to the list                           |
| files dropped onto the list                | add them                                                             |

## Files and pictures

- A puzzle file dropped on the page (in Board or Clues mode) opens it, as **Open** does.
- In the preview of **Export image**, the wheel zooms around the pointer and dragging moves it; **Fit** shows all of it,
  **100%** puts one pixel of the picture on one pixel of the screen.
