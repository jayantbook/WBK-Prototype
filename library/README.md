# WBK component library

Live page: http://localhost:5192/library/ (served by the shared dev server, nothing else to start).

## How it works
- `index.html` loads the prototype's real stylesheets (`../css/styles.css`, `../css/ds3.css`, `../css/upgrades.css`, `../css/wallet.css`) and the real icon files.
- `lib.js` opens the real prototype (`../index.html`) in a hidden same-origin iframe and borrows its live renderers: `SCREENS`, `SHEETS`, `hdr()`, `card()`, `logRow()`, `rbar()`, `ic()`, `sar()` and so on. Samples are produced by that code, so they change when the prototype changes. Nothing is pasted HTML.
- `registry.js` is the only file that lists components (`window.LIB_REGISTRY`). The page, the sidebar index, search, counts and the DS3 audit all come from it.
- `library.css` styles the page chrome only (DS3 tokens, class names start with `lib-`).
- The DS3 audit line on each card scans the real CSS rules behind the entry's `classes` for hex / rgb() / rgba() values in colour properties. It is read-only and informational.

Frames in samples use `id="screen"` / `id="sheet-wrap"` (repeated on the page) so the prototype's `#screen ...` selectors apply. Do not add scripts that rely on those ids being unique.

## Atomic design structure
The library follows Brad Frost's Atomic Design. Levels, in page order: **Foundations** (tokens), **Atoms**, **Molecules**, **Organisms**, **Templates**, **Pages**. The level of every entry is set in `window.LIB_LEVEL_OF` at the bottom of `registry.js` (or by a `level:` field on the entry, which wins). `category` is the family inside a level. Level rules and tests live in `window.LIB_LEVEL_INFO`. `composedOf: [ids]` lists the parts an entry is built from (Templates and Pages: in the entry or in `window.LIB_TEMPLATE_PARTS`); the page shows "Built from" and a reverse "Used in".
Checks (`LIB.renderAll().structure` must be `[]`; `build-json.mjs` also fails on them): every entry has a valid level; `composedOf` ids exist; Templates and Pages list `composedOf`; parts sit at a lower level than what is built from them (an organism may use organisms, a template may use templates).
Choosing a level: Atom cannot be split and stay the same thing. Molecule is a few atoms with one job. Organism is a region of a screen (repeated molecules make one). Template still makes sense with placeholder text. Page has real content.

Text fields (anatomy, do, don't, notes) are inserted as HTML: write a literal < as &lt; (a stray <i> italicises the rest of the page; LIB.renderAll().markup must be []).

## Reading an entry
Description, when to use, live variants (390 px frames, scroll sideways), source (file + function / selector), classes, props, states, DS3 tokens, who added it and when, notes, DS3 audit.

## Writing samples (`renders`)
`renders: X => [ V('Label', html, {state, note, frame, cls, bg}) ]`

| Helper | Use |
|---|---|
| `X.call('fn', args...)` | call a real prototype function: `X.call('hdr', {lead:'back', title:'x'})`, `X.call('logRow', row, true)` |
| `X.g('NAME')` | read a prototype global: `X.g('EVENTS')`, `X.state().cards[0]` |
| `X.pick('sc:screen' / 'sh:sheet', selector, n)` | outerHTML of a real node from a real screen or sheet (best option: always current) |
| `X.src('sc:..' / 'sh:..')` | the whole screen or sheet (use with `frame:'sheet'` and `bg: X.src('sc:..')`) |
| `X.mod(html, el => ...)` | make a variant (add `.on`, `disabled`, change text) |
| `X.ic(name, px)`, `X.lu(name, px)`, `X.sar(n)` | icons and price |
| `X.dom(selector)` | a node of the live prototype page (sidebar) |

Frames: `comp` (default, 390 px card), `screen`, `sheet`, `free` (full width). `cls: 'lib-dock'` un-fixes docks and tab bars, `cls: 'lib-hdr'` gives headers room.

## Intake protocol (new component)
A child session sends the librarian (via the parent):
1. **Name** and one-line description.
2. **Category**: Foundations, Buttons, Selection, Navigation and headers, Sheets, Lists and rows, Cards, Badges and feedback, Media and icons.
3. **Where it lives**: file and function or selector.
4. **Variants and states**: default, pressed, selected, disabled, loading, error (only those that apply).
5. **DS3 tokens** used.
6. **Screenshot** at 390 px of each variant and state.
7. **Reuse**: which existing components it is built from, and why none was enough.

### Checklist the librarian applies
- [ ] DS3 tokens only: no hex / rgb() / rgba() for text, background, border or shadow colour. A missing token goes to the parent; nobody edits `:root` or `css/ds3.css` alone.
- [ ] Reuses existing parts (sheets, headers, buttons, chips, rows, toasts); a near-duplicate is merged or rejected.
- [ ] Naming: area prefix for area-only classes (`w-` wallet, `u-` bookings), no clash with a global class, lowercase-hyphen.
- [ ] State coverage: all applicable states shown as variants; gaps written in `notes`.
- [ ] Sample comes from a real function / screen / sheet.
- [ ] Works at 390 px, respects safe areas and tap size.
- [ ] Status chosen: `core`, `area:cashless`, `area:bookings`, `area:wallet`, or `new`.

When accepted the librarian adds the entry to `registry.js`, checks it renders (`LIB.renderAll()` in the console must report no `problems`), and reports what was added.

### Template
Copy from the page (Copy template) or `NEW-COMPONENT-TEMPLATE` below.

```js
{
  id: 'my-component',                 // kebab-case, unique, stable
  name: 'My component',
  level: 'Molecules',                 // Foundations | Atoms | Molecules | Organisms | Templates | Pages
  category: 'Cards',                  // family inside the level, one of LIB_CATEGORIES
  composedOf: ['button', 'avatar'],   // ids of the parts it is built from (required for Templates and Pages)
  status: 'new',                      // core | area:cashless | area:bookings | area:wallet | new
  description: 'What it is, one or two sentences.',
  whenToUse: 'When to pick it, and when not to.',
  classes: ['.my-comp', '.my-comp.on'],
  source: ['js/wallet.js myRow(row)', 'css/wallet.css .my-comp'],
  props: ['title', 'sub', 'trailing'],
  states: ['default', 'pressed', 'selected', 'disabled', 'loading', 'error'],   // only those that apply
  dsTokens: ['--content-primary', '--bg-transparent-5', '--border-tertiary', '--r-m'],
  renders: X => [
    V('Default', X.call('myRow', { title: 'A' })),
    V('Selected', X.mod(X.call('myRow', {}), el => el.classList.add('on')), { state: 'selected' }),
    V('From a real screen', X.pick('sc:wwal', '.my-comp'))
  ],
  addedBy: 'wbk-wallet', dateAdded: '2026-11-24',
  notes: 'Anything the next person must know.'
}
```

## Checks
Open the page, then in the console: `LIB.renderAll()` (renders every entry, returns counts and problems), `LIB.audit()` (DS3 colour literals per entry).

## Machine-readable export (for AI agents)
- `components.json`, `INDEX.md` are generated, do not edit by hand. `AI-GUIDE.md` and `CHANGELOG.md` are written by the librarian.
- Regenerate after every registry change (dev server on 5192 must be running):

```powershell
node WBK-Features/library/build-json.mjs
```

It starts Chrome or Edge headless with a throw-away profile (no window, no second dev server), opens `index.html?export=1`, validates the JSON, cross-checks every id in `registry.js` against `components.json` and `INDEX.md`, and exits 1 with a list if anything is off. Options: `--url <library index url>`, `--browser <path to chrome/msedge>`.
- `snippet-check.html` pastes every snippet into a blank page that loads only the prototype CSS: open `/library/snippet-check.html` and read the summary line.
- Registry fields added for export and the page: `dateUpdated` (shows in "Recently added / updated") and optional `related: ['id', ...]` (otherwise derived from shared classes).
