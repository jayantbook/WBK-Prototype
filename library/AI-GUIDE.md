# AI guide: using the WBK component library

For Claude sessions that build screens in `WBK-Features/`. Read this file, then `INDEX.md`. Do not read the visual page.

## How the library is organised (atomic design)
Based on Brad Frost's Atomic Design (https://atomicdesign.bradfrost.com/chapter-2/). Every component has one `level`, in this order:
1. **Foundations**: design tokens (colour, spacing, radius, type, elevation, motion, icon size). Values, not UI. Read these first.
2. **Atoms**: the smallest UI that works alone (button, icon, badge, avatar, flag, price).
3. **Molecules**: a few atoms with one job (segmented control, search input, tier tile, toast, option row).
4. **Organisms**: a distinct region of a screen built from molecules and atoms (header, dock, cards, history list).
5. **Templates**: layouts with no real content (phone frame, sheet shells, result layout).
6. **Pages**: templates with real content, the screens and sheets you can open in the prototype.
`category` stays as the family inside a level (Buttons, Selection, Cards, Sheets...). Entries list `composedOf` (what they are built from) and `usedIn` (what uses them); Templates and Pages must list `composedOf`.

**Build bottom-up.** To make a screen: pick tokens, then reuse atoms, molecules and organisms, then place them in a template. Look at the closest Page (`page-*`) first and copy its `composedOf` list. Only create something new when no existing part fits, and then give it the lowest level that is true: if it is only styling, it is an atom; if it groups atoms, a molecule; if it is a screen region, an organism.

**Level tests:** Atom = cannot be split and stay the same thing. Molecule = one job, small enough to repeat in a row. Organism = a region you can point at (header, dock, card, list); repeated molecules make an organism. Template = still makes sense with placeholder text. Page = real content, real screen.

## Files
- `INDEX.md`: one line per component, grouped by level then family: id, name, family, owner, classes, source (and `built from` for Templates and Pages). Read it all (small).
- `components.json`: full detail per component (description, whenToUse, classes, source, props, states, dsTokens, dos, donts, related, requiresCss, HTML snippets). Search it, do not read it whole (about 600 KB).
- `registry.js`: the source of truth. Only the librarian edits it.
- `CHANGELOG.md`: what changed and when.

## Find a component
1. Read `INDEX.md`. Match by name, level, family, or class.
2. Open the entry in `components.json`: search for `"id": "<id>"`, or search a class name in quotes, e.g. `"\.v2-t"`.
   - Node one-liner (project root): `node -e "const d=require('./WBK-Features/library/components.json');const c=d.components.find(x=>x.id==='tier-tile');console.log(JSON.stringify(c,null,1))"`
   - By class: `node -e "const d=require('./WBK-Features/library/components.json');console.log(d.components.filter(x=>x.classes.includes('.btn')).map(x=>x.id))"`
3. Read `whenToUse`, `dos`, `donts` and `related` before using it.

## Reuse it
1. Prefer calling the function named in `source` (for example `hdr({...})`, `card(c)`, `logRow(r)`, `rbar(l,t)`, `sar(n)`, `field(...)`). That keeps your screen in sync with the component.
2. If there is no function, copy the markup from `snippets[i].html` (pick the variant and state you need) and keep the classes unchanged.
3. Load the files in `requiresCss`. Order is always `css/styles.css`, `css/ds3.css`, `css/upgrades.css`, then `css/wallet.css` for wallet components. JS helpers come from `js/icons.js` (`ic`, `sar`), `js/lucide.js` (`LUCIDE`, used by `lu`), `js/app.js`, and the area script that owns the component.
4. Snippet `frame` tells where it goes: `comp` = inside a screen (`.screen#screen`), `screen` = a whole screen, `sheet` = a sheet (inside `#sheet-wrap`).
5. Asset paths (`assets/...`) are relative to the `WBK-Features` folder.
6. Reuse states exactly: selected = `.on` plus `aria-selected` or `aria-checked`; disabled = the `disabled` attribute; error = `.err`.

## Where files go (folder structure)
- New scripts go in `WBK-Features/js/`, new stylesheets in `WBK-Features/css/`. Do not add .js or .css files to the `WBK-Features/` root.
- Inside a stylesheet, point to assets with `url(../assets/...)` (relative to the css folder). In HTML and JS strings keep `assets/...` (relative to `WBK-Features/`).
- Link new files in `index.html` as `css/<name>.css` and `js/<name>.js`, and tell the librarian so the library page loads them too.

## DS3 token rules
- Text, background and border colours come only from tokens: `--content-*`, `--bg-*`, `--border-*`, `--bg-transparent-*`, `--surface-*`, `--overlayer`.
- Tints: `color-mix(in srgb, var(--token) N%, transparent)`.
- Radius `--r-*`, spacing `--sp-*` (4 / 8 / 12 / 16 / 20 / 24), weights `--fw-*`, easing `--ds3-ease`.
- Font weights are 400, 600, 700 and 900 (display) only: `--fw-regular` and `--fw-medium` are both 400, `--fw-semibold` 600, `--fw-bold` 700.
- Borders: `--border-tertiary` 10%, `--border-dimmed` 5% (the `--u3-border-*` aliases equal them). Sheet scrim: `var(--overlayer)` (black 70%). Tab bar veil: 90%.
- If a token is missing, stop and ask the parent. Never add or edit `:root` or `css/ds3.css` yourself.

## Forbidden
- Hex, `rgb()`, `rgba()`, `hsl()` for text, background, border, outline, fill, stroke or shadow colour. (Brand images and the Apple Pay button are exempt.)
- Writing "SAR" as letters next to an amount: use `sar()` / `sarn()` (or `wsar()` / `wmoney()` in wallet).
- Near-duplicates: do not create a second button, chip, sheet, row or card that differs by a few pixels. Reuse the entry, or ask for a variant.
- Restyling a shared component inside your area with `!important` overrides. Scope changes to your own class.
- Editing another area's files or renaming a class, function or id that appears in the index.
- Editing anything in `library/` (only the librarian does).

## Naming new components
- Prefix by area: `.w-` / `.w2-` wallet, `.u-` Bookings and upgrades, `.v` venue, `.f` family and sharing, `.ev-` events. Cashless core keeps its existing short names.
- Lowercase, hyphens, no clash with a global class (search `INDEX.md` and `css/styles.css`).
- State classes are `.on`, `.err`, `.dis`, `.open`, `.done`.
- Put new code in your own block or file (`js/wallet.js` / `css/wallet.css`), not in `css/styles.css`.

## Request a new or changed component
Message the parent session (`cashless-dev`). It forwards to the librarian. Send:
1. Name and one-line description.
2. Category: Foundations, Layout shells, Sheets, Buttons, Selection, Inputs and forms, Lists and rows, Cards, Badges and feedback, Media and icons.
3. Where it lives: file and function or selector.
4. Variants and states (default, pressed, selected, disabled, loading, error: those that apply).
5. DS3 tokens used, and a grep result showing no colour literals in your CSS.
6. 390 px screenshot of each variant and state.
7. Which existing components you reuse and why none was enough. For a change: id of the entry and what differs.

The librarian answers with the entry id, or a rejection with the reason (token missing, duplicate of an existing entry, literals found). Do not start using the component as "library approved" before you get the id.

## Refresh
After the registry changes the librarian runs `node WBK-Features/library/build-json.mjs` (needs the dev server on 5192; starts a headless Chrome or Edge, no new server). If `components.json` looks older than `CHANGELOG.md`, tell the parent.
