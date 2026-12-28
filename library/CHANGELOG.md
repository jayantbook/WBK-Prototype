# Component library changelog

Newest first. The librarian adds an entry for every registry change.

## 2026-12-28
- QR block: a real, scannable code with solid squares and no animation, drawn by `js/qr-code.js` in both designs. The dots, the reveal, the scan line (.qr-sweep) and the Live QR setting are gone.

## 2026-12-07
- Token docs updated (Developer, shared changes): weights are 400 / 600 / 700 / 900 only (--fw-regular and --fw-medium 400, --fw-semibold 600, --fw-bold 700); --u3-border-tertiary / -dimmed equal --border-tertiary 10% / --border-dimmed 5%; sheet scrim is --overlayer 70%; tab bar veil 90% on touch screens. Entries: Colour tokens, Type scale, Elevation, Bottom tab bar; AI-GUIDE token rules.

## 2026-11-26
- WBK-Features files moved: scripts are in `js/`, stylesheets in `css/`. Sources, notes, requiresCss, loadOrder and the docs now use those paths; AI-GUIDE has the folder rule. The DS3 audit now also scans physical.css, cashhelp.css and sheet.css.

## 2026-11-25
- Cashless (Tap & Play Card): added Sheet template (shared, Templates level; sheet.css + sheet.js) with live samples of the blur rules; Sheet: Where can I use my cash?, Sheet: Payment didn’t work?, Help link (.ch-l), Card scan viewfinder, Number pad, Card number field, Physical card summary, Pages: Physical card number and Physical card. sheet-info, sheet-full and sheet-confirm are now built on the shared template. Library page loads physical.css, cashhelp.css and sheet.css; sheet samples get the template classes the same way sheet.js does. New helper X.drive() runs real taps in the prototype to reach a state (number pad open).
- Fix: a raw <i> in two anatomy texts (Progressive blur header, Glow balance card) made the rest of the page italic; escaped, and LIB.renderAll() now reports markup problems.

## 2026-11-24
- Guidance filled in (anatomy, do, don't) for 18 widely used components: wallet flag, avatar, checklist, Tap & Play card, country chip, search input, sticky nav, order tile, pill button, status pill, stepper, radio row, info row, summary dock, payment method, result status, package card, receipt. Sizes were measured from the live samples. Source: `window.LIB_GUIDE` in registry.js (an entry's own fields win).
- Design pass for people: shorter page top (title, one line, level cards first), each entry now reads description, "when to use", samples, then guidance (anatomy, do / don't, notes) beside an "At a glance" card (built from, used in, variants, states), then live measurements; source, classes, tokens and CSS audit moved into a collapsed "Developer details". Sidebar: one filter row, level accordions with the current level open, families indented. The intake guide and the changelog list are collapsed by default.
- Button sizes (user request): one scale L 52 / M 46 / S 32 via --ds3-control-l/m/s, all in ds3.css. Button: default (L), .md, .sm. Pill: default (S 32), .md, .lg. Icon button: .lg 52, .md 46, default 40, .s 32. Apple Pay and text link have no size scale. Live-measured on the page.
- Restructured by atomic design (Brad Frost): Foundations, Atoms (16), Molecules (21), Organisms (29), Templates (6), Pages (14). New fields `level`, `composedOf`, `usedIn` (shown as "Built from" / "Used in"); page, INDEX.md and components.json are grouped by level, then family. Added 9 Pages (Home, Profile, Venue QR landing, Add cash, Checkout, Payment result, Wallet home, Discover, All cards). Library now has 95 entries. Structure check added (`LIB.renderAll().structure`, and build-json.mjs).
- Updated (Tap & Play Card): Segmented control (selected = --bg-secondary fill, no white border) and Amount / bonus tier tile (one design: transparent default, selected = --border-primary + --bg-secondary + check circle; green and lime tints removed).
- Navigation: persistent index with collapsible categories and scroll-spy highlight, Most used block, live search (name, class, token, source file; / to focus), area chips, category quick-jump row, previous/next and sticky entry header with source, back to top, drawer at phone width, keyboard keys. INDEX.md is grouped by category and uses the same ids as the page anchors (#id).
- Fix: the page could not be scrolled with the mouse wheel (styles.css sets html,body overflow:hidden for the phone shell); library.css now restores normal scrolling.
- Added machine-readable export `components.json`, `INDEX.md`, `AI-GUIDE.md`, `build-json.mjs`; page got per-entry Copy link / Copy HTML and this changelog strip.
- Wallet: updated Round flag (Morocco flag is now the five-pointed `flag-ma.svg`), Status pill note (wallet-scope token override), Glow balance card (auto tint, currency-aware, blurred circles), Sidebar controls (Card circles).
- Wallet: added Wallet selector pill, Wallets sheet, Text field with floating label, Big amount input, Code input boxes (OTP), Detail rows card, Status timeline, Bank picker row with fee, Round flag. New category: Inputs and forms.
- Wallet: added Glow balance card, Floating blur header, Eligibility check list, Balance breakdown list, History list, Empty state, History tall sheet, Sidebar controls, Status pill.
- Foundations and Layout shells now lead the page: colour tokens, spacing, radii, type, elevation, icon sizes, motion, undefined tokens, colour literals; phone frame, headers, sticky bars, tab bar, docks, safe area. Anatomy, live measurements and do/don't on the main components.
- First version: 58 components from an audit of the code (buttons, selection, sheets, lists, cards, badges, media).
