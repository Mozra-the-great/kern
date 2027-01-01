# Theme tokens

Every component reads only `--k-*` variables. `src/lib/themes/base.css` defines all of them
with neutral values; a brand file under `src/lib/themes/brands/` overrides what its design
differs in. Derived tokens (`--k-accent-mark`, `--k-line-strong`, `--k-surface-*`, ...) point at
another token by default, so a theme only sets them when its design has its own value.

## stuffcloud variables and their kern tokens (theme `code`)

Reference (to orient on, not binding since #181): stuffcloud's `docs/design/prototypes/stuff.css` and mockups, the
app's `web/apps/web/src/styles/theme.css` (named literals of the mockups) and, for light, paper and contrast, the
stuffcloud design system artifact (`tokens.json`). kern owns the theme `code` (called `stuffcloud` until #85; the old
`data-theme` values stay as aliases until 1.0); this table shows which reference variable each kern token was drawn
from (#37, #111) and what its value is today. Values are for `data-theme="code"` (= `code-dark`). The complete,
machine-readable list, with the place each value was oriented on, is `src/lib/themes/code.tokens.json` (next section).

| stuffcloud | value | kern token | kern value | note |
| --- | --- | --- | --- | --- |
| `--bg` / surface | `#101012` | `--k-bg` | `#101012` | |
| surface-raised | `#17171a` | `--k-bg-raised` | `#17171a` | |
| surface-code | `#0c0c0e` | `--k-bg-code`, `--k-bg-sunken` | `#0c0c0e` | |
| ink / `--fg` | `#f4f4f0` | `--k-fg`, `--k-primary`, `--k-focus` | `#f4f4f0` | |
| ink-muted | `#a2a2ab` | `--k-fg-muted` | `#a2a2ab` | |
| `--fg-soft` | `#d8d8de` | `--k-fg-soft` | `#d8d8de` | long copy; no component reads it |
| `--fg-hint` | `#c7c7cf` | `--k-fg-hint` | `#c7c7cf` | the app's drop-zone hint (Code draws no FileDrop icon; the other themes colour it with this token) |
| `--fg-code` | `#e8e8ee` | `--k-fg-code` | `#e8e8ee` | Code |
| `--fg-disabled` | `#6a6a74` | `--k-fg-disabled` | `#6a6a74` | disabled menu items and options |
| line | `#26262b` | `--k-line` | `#26262b` | dividers |
| `--line2` | `#3a3a42` | `--k-line-strong` | `#3a3a42` | Card, Modal, Drawer, Toast, Popover, menus |
| `--field-border` | `#6c6c76` | `--k-border` | `#6c6c76` | the design-system artifact's border-control is `#6e6e78`; kern keeps the `#6c6c76` of docs/design (#37) |
| `--line-drop` | `#6b5a8f` | `--k-line-dashed` | `#6b5a8f` | FileDrop edge |
| accent | `#ff79b0` | `--k-accent`, `--k-accent-mark`, `--k-accent-text`, `--k-primary-hover` | `#ff79b0` | |
| on-accent | `#101012` | `--k-on-accent`, `--k-on-primary` | `#101012` | |
| link | `#c78bff` | `--k-link`, `--k-info` | `#c78bff` | |
| ok / warn / danger | `#3ddc84` / `#ffb000` / `#ff4f8b` | `--k-ok` / `--k-warn` / `--k-danger` | same | |
| `--bg-error` | `#2a0f1a` | `--k-surface-danger` | `#2a0f1a` | Alert, error Toast |
| `--bg-warn` | `#2a200a` | `--k-surface-warn` | `#2a200a` | Alert, warning Toast |
| `--bg-selected` | `#1a1220` | `--k-surface-selected` | `#1a1220` | drop zone while dragging, selected Tag, TreeView row, Navbar current page |
| `--violet` / panel | `#8b5cf6` | `--k-bg-stage` | `#8b5cf6` | the panel behind a mascot or sticker scene (#188, section "Stage"); the artifact's `panel` is the same `#8b5cf6` in every variant |
| `--gray` | `#5a5a64` | not used | | |
| shadow-pixel | `8px 8px 0 rgba(16,16,18,.6)` | `--k-shadow-overlay` | same | dialogs, popovers |
| delete-site dialog scrim | `rgba(16,16,18,.55)` | `--k-backdrop` | same | was `rgba(0,0,0,.6)`, no design source (#37) |
| `--sans` / `--mono` / `--pix` | `'Inter',system-ui,sans-serif` / `'JetBrains Mono',ui-monospace,monospace` / `'Silkscreen',monospace` | `--k-font-sans` / `--k-font-mono` / `--k-font-display` | same | the artifact's longer fallback stacks gave way to those of docs/design (#37) |
| `body` (no `line-height`) | `normal` | `--k-leading-body` | `normal` | text without a line height of its own; the other themes keep `1.5` (#145, section "Line height") |
| shadow-pixel-sm / toast `--shadow` | `4px 4px 0 rgba(0,0,0,.4)` | `--k-shadow-sm` | same | Toast |
| target-min | 44px | `--k-tap-min`, `--k-tap-target`, `--k-control-h-sm` | 44px | every pointer |
| target-icon | 48px | `--k-tap-icon` | 48px | IconButton, CopyButton, dialog close |
| target-field / `--control-h` | 52px (56px below 760px) | `--k-control-h` | 52px / 56px | Button, Input, Select, ... |
| spacing 4 … 56 | | `--k-space-1` … `--k-space-9` | same | |
| spacing 10 / 14 / 28 | | `--k-space-2-5` / `--k-space-3-5` / `--k-space-6-5` | same | |

**`--k-ok` as text (#173, #193).** `StatusMessage tone="ok"` draws a result line in `--k-ok` itself; there is no separate
text token because `--k-ok` passes 4.5:1 as text on `--k-bg`, `--k-bg-raised` and `--k-bg-sunken` in every variant of
every theme (`tests/tokens/contrast.test.ts`, the "ok text" pairs; Code dark `#3ddc84` is 10.65:1 on `--k-bg`). The test
fails when a theme changes `--k-ok` below that. Only an alert keeps `--k-danger`: `tone` does nothing with
`kind="alert"`. Pop light and Line light used to miss the sunken pair (4.34:1 and 4.32:1); #193 darkens their `--k-ok`
(section "Choices for Flower and Pop" and the Line table), so an `ok` line may sit on a sunken surface as well.

The light, paper and contrast variants exist only in the design system; it has no tinted
state surfaces, code/hint colours or drop line for them, so they keep the base defaults.
`--k-line-strong` there is derived (30 % from `line` toward `border`, the ratio of the dark pair).

**The extra variants** (`code-light`, `code-paper`, `code-contrast`) are **not part of stuffcloud's
design**: docs/design is dark only (stuffcloud ADR 0008, "the UI is dark only"). kern keeps them for
other consumers, with the values of the design-system artifact (also a reference); stuffcloud uses `code` (= `code-dark`).

## Stage: the panel behind a mascot (#188)

`--k-bg-stage` is the flat panel a mascot or sticker scene stands on: stuffcloud's violet panel on the home page and
in the gallery. A consumer paints it itself (`background: var(--k-bg-stage)` on the box that holds a scene), or gives a
single `Mascot` or `Sticker` the prop `stage` (#194, section "Stage outline" below), which paints it behind that piece
of art together with the theme's outline. It is decoration only: **no text and no control sits on it** (the design
systems say so too), so it has no text pair in the contrast contract.

**Name.** `--k-bg-*` is the family of grounds (`--k-bg`, `--k-bg-raised`, `--k-bg-sunken`, `--k-bg-code`), and a ground
meant for one purpose already has this shape (`--k-bg-code` for code). `--k-surface-*` is reserved for the ground of a
state region (Alert, Toast, selected item), and `--k-stage` would sit outside both families.

**Default.** `base.css` sets `--k-bg-stage: var(--k-bg-sunken)`, so a theme that does not define it still has a quiet
panel that follows its colours. Only a design that has a stage of its own sets it. Values come from the designs and
nowhere else:

| Theme | `--k-bg-stage` | Source |
| --- | --- | --- |
| `code`, `code-dark` (and `stuffcloud*`) | `#8b5cf6` | `design:stuff.css`, `:root{--violet}` ("Violet panel" in docs/design/README.md) |
| `code-light`, `code-paper`, `code-contrast` | `#8b5cf6` | design-system artifact "Stuffcloud - Designsystem", token `panel`: `#8b5cf6` in all four variants (`ds:panel@light` ...) |
| `pop`, `pop-light`, `pop-dark` | `#10a916` | Pop-Designsystem, component Stage ("the green stage", the `green` token, the same in both themes; "a mascot stands bottom right") |
| `flower`, `flower-creme`, `flower-wald` | `#f6f0e0` | Flower-Designs, token `cream` (a fixed colour for fields that always stay light); Card, Sheet and Hero keep this ground in wald too because the motifs are drawn for it |
| `line`, `line-dark`, `line-light` | default (`--k-bg-sunken`) | none: the Line-Designsystem has no stage. Its Poster takes one of five colours (`lav`, `sun`, `green`, `sky`, `pink`) per use and names no default |

The artifact's `panel-grid` (`rgba(16,16,18,0.18)` lines of a 64 px grid) and Pop's dot grid are decoration on top of the
colour; kern defines no token for them.

**Readability of the art (WCAG 1.4.11).** The art has fixed colours and is drawn for a dark panel, so it is measured,
not assumed: `tests/tokens/stage-art.test.ts` reads the shipped SVG files and checks, for every theme that sets the
stage itself, that the colours on the art's silhouette (the pixels that touch the stage) reach 3:1 against it.

- **Pop:** the ink outline `#151714` of every mascot is 5.76:1 on `#10a916`. Passes.
- **Flower:** the motifs are filled shapes without any outline, drawn for the cream the stage is. There is nothing to
  measure; the test fails if an outline is ever added.
- **Code on `#8b5cf6`:** on the bare stage this **fails for all of the art**. Each of the 9 mascots and 42 stickers has a
  silhouette colour below 3:1 (the pink of Stuffy 2.32:1 and its red tufts 1.36:1, the blue edge of many stickers 1.32:1,
  the lilac hem of the white ghost 2.52:1): the art is drawn for the dark page. The colour was not changed for this. The
  design reference solves it on the consumer side: stickers on the panel get a 2px white outline
  (`pixel-art-and-mascots.md`; white on `#8b5cf6` is 4.23:1), which the art files do not contain. The test records the
  pieces and fails in both directions: a new piece that fails, or one that starts to pass, changes the list on purpose.
  The list is about the bare stage; with `stage` on (below) all 51 pass.

### Stage outline (#194)

`stage` on `Mascot` and `Sticker` (attribute `stage` on `<k-mascot>` and `<k-sticker>`, default off) makes the component
its own stage: it paints `--k-bg-stage` behind the art with `--k-stage-pad` of room (default `--k-space-3`; a mascot also
keeps the bob height free above it, `--k-mascot-bob-offset`), corners from `--k-radius-card`, and draws the theme's
outline around the art's silhouette. On a mascot the outline goes around the art and its season accessory together
(one art box), so it never runs between hat and head.

| Token | Default (`base.css`) | Code (every variant, `stuffcloud*`) | Pop, Flower, Line |
| --- | --- | --- | --- |
| `--k-stage-outline` | `transparent` | `#ffffff` | default |
| `--k-stage-outline-w` | `0px` (off) | `2px` | default |

**Values.** Code takes the reference: stickers on the violet panel get a 2px white border (stuff.css `.st`: four
`drop-shadow(±2px … #fff)`, the design system's `pixel-art-and-mascots.md`), the same in the light, paper and contrast
variants because the stage is the same violet there. kern's snapshot of the reference holds only its tokens, not the
`.st` rule, so both values are `kern:#194` entries with a note in `code.tokens.json`. Pop, Flower and Line define no
border around art on their stage (Pop's mascots carry their own ink outline, Flower's motifs are drawn for the cream,
Line has no stage), so they keep the outline off; a theme that sets one later must keep it at 3:1 against its stage.

**Technique.** CSS only, no inline style (the component sets only a `data-stage` attribute): hard `drop-shadow`s without
blur, each shadowing the result of the one before, grow the art's painted pixels to every side and into the corners, a
square border that follows the silhouette and moves with the bob. The reference's four shadows of the full width copy
the art only at 0 and ±width, which leaves gaps where an art pixel is narrower than the outline (a 2px outline at scale 1);
kern uses two steps per direction, width-1 and 1 (eight shadows), which reach every whole pixel from 0 to the width.
That is exact for whole-pixel widths from 0 to 4, so the width token must be one of those (`stage-art.test.ts`). Whole
pixels in, whole pixels out: the outline stays crisp at every integer scale (tests/mascot checks the pixels: no art
pixel touches the stage, at scale 1 too). A CSS `outline` or `border` would draw a rectangle, not the silhouette, and
an SVG filter would need markup or a `url()` per component.

**Forced colours and print.** Under forced colours the panel is `Canvas` and the outline `CanvasText` (the art keeps its
colours, so a system-colour outline always separates it from the panel). In print the panel and the outline go; the art
prints as it is.

**Readability.** With `stage` on, what touches the stage is the outline wherever a theme draws one, and the art's
silhouette where it does not. `stage-art.test.ts` checks that every one of the 51 Code files then reaches 3:1 in every
Code variant (the outline: white on violet, 4.23:1), that every theme with an outline keeps it opaque and at 3:1
against its stage, and that only Code draws one.

## Code theme source (#37)

**kern owns the Code theme** (option a of #37; since #181 stuffcloud's `docs/design` is no longer the binding
design). The theme was drawn from stuffcloud's design and still orients on it, but a kern change (accessibility,
consistency, a contract shared with the other themes) does not have to be ported back into stuffcloud's design folder.
That folder, its mockups and the design PDF are a **frozen reference**: a source of ideas, not a specification.
The theme has one machine-readable source:

| File | What |
| --- | --- |
| `src/lib/themes/code.tokens.json` | **The source.** Every token of every variant with its value and where it was oriented on (`from`). Shipped as `@mozra-the-great/kern/themes/code.tokens.json`, so stuffcloud can read the kit's values. |
| `src/lib/themes/brands/code.css` | **Generated** from the JSON (`npm run tokens:code`); never edited by hand. |
| `scripts/ci/code-theme-snapshot.json` | **The frozen reference**: the design values the theme was oriented on, read once from a stuffcloud checkout and the artifact, because CI reaches neither. Records the stuffcloud commit and its `docs/design/pdf-source.sha256`. It changes only to correct an extraction error, never for a kern change. |
| `scripts/ci/code-theme.mjs` | Generator and drift check. |

A `from` names the place a value was oriented on:

- `design:stuff.css|.btn{font}` a declaration in `docs/design/prototypes/stuff.css` (`design:stuff.css|@media (max-width:760px)|.btn{min-height}` inside the media rule),
- `design:S.dc.html#<text>` a literal in a mockup (the delete-site dialog has no class, so its style text is the source),
- `app:ui/field.css|.sc-fld__hint{color}` stuffcloud's `web/apps/web/src` where docs/design has no value (the hint and error text of fields, the toast region, the drop zone, Progress, the named colours of `theme.css`),
- `ds:surface@light` a colour of the design-system artifact for a variant, `ds:target-min` another of its tokens,
- `kern:#NNN` kern's own decision with no counterpart in the reference, made in issue or PR #NNN. It needs a `note` with the reason and is not looked up in the snapshot.

`design` records the reference value when the kern value is derived from it (a `font` shorthand split into
family and size, `0 28px` mapped onto `--k-space-6-5`); a token without a source carries a `note` that
says why (`--k-dur`, `--k-ease`, the light backdrops). `unused` lists the reference's root tokens the theme
does not take, with the reason.

**Where the references disagree**, kern decided once and recorded it: `--k-border` is `#6c6c76`
(`--field-border`; the artifact has `#6e6e78`), the font stacks are those of `stuff.css`, the backdrop is
the scrim behind the delete-site dialog (`rgba(16,16,18,.55)`; it was `rgba(0,0,0,.6)` without a source),
and the Modal follows the reference's one dialog (S/T: 520 px, 32 px heading, page background) rather than
the app's `Dialog.svelte` (480 px, 22 px). These are kern's decisions now; the reference is not consulted again.

**The drift check.** `npm run tokens:check` runs in the `checks` job and guards against *accidental* drift
from the frozen reference. It fails when `brands/code.css` is not the generated file, when a recorded value
disagrees with the snapshot, when the snapshot lacks a reference, when a mockup literal is gone, when the
reference has a root token (`stuff.css :root`, the app's `theme.css :root`) that the theme neither uses nor lists in
`unused`, and when a `kern:` or `diverges` entry is malformed (below). A value that differs from the snapshot
without such an entry fails exactly as before; nothing about the check was relaxed in #181.

**Changing the theme on purpose (kern's workflow).** The check is never worked around by editing the
snapshot or by deleting a `from`:

1. Change the token's `value` in `code.tokens.json` (and its component token, the demo and the docs where they name it).
2. Record why, in one of two forms:
   - the token has **no counterpart** in the reference (a new token, a new component token): `"from": "kern:#NNN"` and a `note` with the reason;
   - the token **deviates from a reference value**: keep its design `from`, set `"design"` to the reference value, add `"diverges": "kern:#NNN"` and a `note` with the reason. `tokens:check` still compares `design` with the snapshot, so a drifting reference is still caught, and it fails on a `diverges` without issue, `design` or `note`, or one whose value is the reference value again (a stale entry: drop it).
3. `npm run tokens:code` regenerates `brands/code.css`; `npm test` (contrast: a value the contract forces gets a `note`) and `npm run tokens:check` must pass.
4. Visual change? New baselines (below) and a CHANGELOG entry. Commit the JSON and the CSS together.

An entry in the list "Intentional design decisions" below is the place to explain a deviation that is visible
to a consumer; the `note` in the JSON is the place for the reason of one token.

**The snapshot against stuffcloud itself** (optional; proves that the snapshot still is the reference):

```sh
node scripts/ci/code-theme.mjs --against <stuffcloud checkout>            # docs/design and the app
node scripts/ci/code-theme.mjs --against <stuffcloud> --design-system tokens.json   # plus the artifact
```

It reads every snapshot value again and fails on any change, a new root token or a removed one. stuffcloud's
CI no longer has to run it (the reference is frozen and there is no rebuild duty), and it must not be used to pull a
later stuffcloud change into kern: a change there is, at most, an idea that kern adopts through the workflow above.
`--refresh <stuffcloud>` rewrites the snapshot; use it only when an extraction error made the snapshot disagree with
the reference as it was frozen, and say so in the PR. A token that draws, for the first time, on a reference value the
snapshot does not hold yet (#188: the artifact's `panel` for light, paper and contrast, `ds:panel@...`) gets that
one value added by hand, read from the frozen artifact (its `sha256` in the snapshot is unchanged); no existing value
and no stuffcloud commit is touched, because a refresh would pull stuffcloud's later changes in.

**Instance neutrality.** `npm run neutrality:check` (also in the `checks` job) fails on an e-mail address, a URL,
a domain name or an IPv4 address in `src/lib/themes/**`, the snapshot, `assets/**` and the theme texts
(`src/lib/components/theme-texts.ts`, `theme-texts-de.ts`; contents and file names). Allowed: the SVG namespace, `claude.ai` (the artifacts named in the asset manifests) and the
documentation names of RFC 2606/6761 (`example.com`, `*.test`, ...). The operator's own names and
domains cannot be listed in a public repository: set them as the Actions secret or variable
`KERN_FORBIDDEN_TERMS` (one per line or comma separated, `#` comments); findings name the entry number,
never the term. Without it (forks, Dependabot) only the generic patterns run.

## Component tokens (#38)

A theme draws components through tokens, not through component CSS (custom elements have shadow roots
that page CSS does not reach). Each token's default in `base.css` is exactly what the component read
before, so a theme that sets none of them looks as it did; `npm test` checks that for every variant of
Flower, Pop and Line.

| Component | Tokens | Code value |
| --- | --- | --- |
| Button | `--k-button-font`, `-size`, `-weight`, `-transform`, `-tracking` (default: the label tokens), `-pad-x`, `-gap`, `--k-button-secondary-border`, `-weight`, `-hover-bg`, `--k-button-leading`, `--k-button-press-offset`, `--k-button-danger-hover-as-primary`, `--k-button-danger-hover-filter` | Inter 600 15 px sentence case, 28 px padding, 10 px gap, `line-height: normal`; secondary = the design's ghost button (`line2` edge, 500, no fill on hover); pressed buttons do not move; danger turns pink on hover like every `.btn` |
| Input, Select, Textarea | `--k-field-font` (`initial` = inherit), `--k-field-size`, `--k-field-bg`, `--k-select-bg`, `--k-field-pad-x`, `--k-field-disabled-opacity`, `--k-field-hover-border`, `--k-field-focus-border` (no default: the component falls back to `--k-accent-mark`), `--k-select-appearance`, `--k-select-chevron` (`display`), `--k-select-pad-end`, `--k-textarea-disabled-opacity` (Textarea only; default `1`) | JetBrains Mono 15 px, transparent (select on `--k-bg`), 14 px padding, 0.4; the edge stays `--field-border` on hover and focus (focus is the ring); Select uses the browser's arrow |
| Field, Label | `--k-field-label-color`, `--k-field-hint-font`, `--k-field-hint-size`, `--k-field-hint-color`, `--k-field-error-icon` (`display`) | muted label (mono 12 px caps), hint and error mono 13 px, hint muted, error without icon |
| Checkbox | `--k-check-gap`, `--k-check-checked`, `--k-check-mark`, `--k-check-label-size` (`initial` = inherit), `--k-check-disabled-opacity`, `--k-check-appearance`, `--k-check-tick` (`display`), `--k-check-row-h`, `--k-check-disabled-fg` (`initial` = inherit) | 14 px gap, the browser's checkbox filled pink (`accent-color`), 15 px label, 48 px row; disabled greys the label and leaves the box to the browser |
| Card | `--k-card-bg`, `--k-card-pad` (one length), `--k-card-gap` | transparent, 20 px, 10 px |
| Tabs | `--k-tabs-gap`, `--k-tabs-scrollbar`, `--k-tab-h`, `--k-tab-pad-x`, `--k-tab-font`, `-size`, `-weight`, `-selected-weight`, `-transform`, `-tracking`, `--k-tab-fg`, `-hover-fg`, `-selected-bg`, `--k-tab-divider-w`, `--k-tabs-fade-start`, `--k-tabs-fade-end` (0px = no fade) | a strip of cells (1 px `line` after each tab, `look="line"`), 52 px, Inter 15 px, selected 600 on the raised surface with the 2 px accent underline, pink on hover, no scrollbar; only the end edge fades, only below 760 px |
| Modal | `--k-modal-bg`, `-pad`, `-gap`, `-title-size`, `-title-tracking`, `-title-leading`, `--k-modal-actions-direction`, `--k-modal-action-w`, `--k-modal-width` (`initial` = the `size` width), `-margin`, `-border-w`, `-shadow`, `-enter-dur`, `-close-inset`, `-close-icon` | page background, 36/36/32 px, 24 px gap, 32 px/-0.8 px title, no open animation; below 760 px T's sheet: full width at the bottom, top edge only, no shadow, 28/16/24 px, 28 px title, stacked full-width actions (main action on top); every theme stacks the actions below 520 px, `<k-button>` hosts included |
| Modal, Toaster close | `--k-close-fg`, `--k-close-hover-bg`, `--k-close-border-w` | the app's ghost icon button: `line2` edge (`--k-fg` on hover), ink cross (the sign `close`, `--k-modal-close-icon`, `--k-toast-close-icon`) |
| Progress | `--k-progress-track`, `--k-progress-track-border-w` | `line` track without an edge |
| Toaster | `--k-toaster-width` (includes the offset on both sides), `--k-toast-pad`, `--k-toast-msg-size`, `--k-toast-ok-border`, `--k-toast-warn-border`, `--k-toast-dot` (`display`), `--k-toast-align`, `--k-toast-text-offset`, `--k-toast-close-size`, `--k-toast-close-icon`, `--k-toast-enter-dur` | 420 px of toasts, 8/8/8/16 px, 15 px, green and amber edges, no tone dot, text centred, 48 px dismiss, no entrance animation |
| Icon (#288) | `--k-icon-code`, `-pop`, `-line`, `-flower` (`display`: the drawing of each style, one is on), `--k-icon-xs`, `-sm`, `-md`, `-lg` | the pixel signs on their grid of 20: 20 px for `xs` to `md`, 40 px for `lg` |
| Rating | `--k-rating-star` (the stars somebody picks), `--k-rating-star-readonly` (a rating that is only shown) | the pixel star: 40 px, 20 px |
| Season button of ThemeToggle (#283) | `--k-season-badge-code`, `-pop`, `-line`, `-flower` (`display`: the badge of each style, one is on), `--k-season-badge-size` | the pixel badge, 32 px (16 art pixels, two CSS pixels each) |
| FileDrop | `--k-filedrop-bg`, `--k-filedrop-pad`, `--k-filedrop-prompt-font`, `-size`, `-weight`, `-transform`, `-tracking`, `--k-filedrop-icon` (`display`), `--k-filedrop-drag-ring`, `--k-filedrop-split-gap`, `--k-filedrop-prompt-basis` | transparent, 24/28 px, mono 14 px sentence case, no icon, no inset ring while dragging, 16 px gap, the button wraps as soon as prompt and button do not fit side by side |

**Textarea (#149)** reads the field tokens of Input and Select (background, font, size, horizontal padding, hover and
focus edge), so it is the same field in every theme; the vertical padding stays `--k-space-3` (12 px, what stuffcloud's
`.area` has). Its line height is its own `1.5` (stuffcloud's `TextArea.svelte` sets 1.5 as well, the design mockup has 1.6),
not `--k-leading-body`, so Code's `normal` does not squeeze a block of text. `overflow-wrap: anywhere` is set in every
theme: a JWT, a Base64 blob or a hash breaks at the edge of the box and never widens it or the page at 320 px (the reflow case in `a11y-reflow.spec.ts` guards it). A disabled
Textarea was never dimmed (the browser's own disabled colours are overridden), and Flower, Pop and Line keep that:
`--k-textarea-disabled-opacity` is `1` in `base.css` and `--k-field-disabled-opacity` (0.4) in Code, which makes it
the app's `.sc-field:disabled`. Set the token to `var(--k-field-disabled-opacity)` to dim it like an Input in another theme.

**Phone breakpoint.** A custom property cannot be used in a media query, so a theme switches tokens in
its own `@media` rule at its breakpoint (Code: `max-width: 760px`, the design system's `breakpoint`):
`--k-control-h`, the Modal tokens (the sheet), `--k-tabs-fade-end` and `--k-toaster-offset-mobile` change there.

**Forced colours keep kern's own parts.** Where Code hides a drawn part or leaves it to the browser, the
component brings it back under `@media (forced-colors: active)`, because there it carries state that colour no
longer does: the error icon (hint and error have the same system colour), the toast's tone dot (its shape tells
the tones apart) and kern's checkbox (each state in its system colour, a GrayText edge when disabled).

**Aligned in #111** (history; Code only, through component tokens; every other theme resolves each new token to what the
component drew before, which `tests/unit/code-theme-source.test.ts` checks): pressed buttons no longer move, the
danger button turns pink on hover, button `line-height: normal`; field edges stay `--field-border` on hover and
focus; Select shows the browser's arrow; field errors without an icon; the browser's checkbox with `accent-color`,
a 48 px row, a grey label when disabled; no tab fade on desktop and only the end edge on phones; no Modal open
animation, T's full-width sheet below 760 px with stacked full-width actions (`<k-button>` hosts too), the app's
close button; toasts without the tone dot, text centred, the 48 px ghost dismiss, no entrance animation; FileDrop
without the upload icon and the inset ring, wrapping as the app does; Textarea (#149) as the app's `.sc-field.area` (mono 15 px, transparent, 14 px padding, no hover or focus edge, dimmed when disabled).

### Remaining differences to stuffcloud's components (#111, #181)

stuffcloud's `docs/design` and its components are a **reference to orient on** (#181), not a specification the Code
theme has to match. #111 compared every item side by side (`web/apps/web/src/ui`, `stuff.css` and the mockups,
rendered and in code) and aligned the theme wherever that is possible without breaking WCAG 2.2 AA,
`--k-tap-target`, visible focus, reduced motion, forced colours or an API that is the same in every theme. What is
left falls into two lists: decisions kern made on purpose, and things stuffcloud still needs from kern.

#### Intentional design decisions of the `code` theme

Each is a decision of kern with its reason, and any may be revisited through an issue and the workflow in
"Code theme source".

- **Modal close button.** kern keeps it. The mockup S has none, but `dismissible` (default `true`) means a visible way
  out in every theme (stuffcloud's own `Dialog.svelte` and its accessibility notes require one too). It has the look of the
  reference app's close button (48 px ghost icon button with a `line2` edge, ink cross).
- **Progress label row.** The label sits above the bar. Showing `label` unless `hideLabel` is the component's
  contract in every theme; a bare bar is `hideLabel` (the label stays the accessible name).
- **Toaster position.** The default stays `bottom-right` in every theme (a prop default cannot depend on the theme);
  a consumer that wants the toast region at the bottom left passes `position="bottom-left"`.
- **Tabs edge fade.** The end edge fades only while tabs are hidden behind it. A static mask that fades the last
  36 px on phones even when every tab fits dims a visible label below 4.5:1 (WCAG 1.4.3).
- **FileDrop while dragging.** The edge turns solid as well as pink. Changing only colours (dashed edge, ground)
  would rely on colour alone; the solid line is the cue that does not (WCAG 1.4.1).
- **FileDrop picker button.** It is the secondary button (`size="sm"`); the reference uses the filled primary one
  (`size="compact"`). The variant is the component's markup in every theme: a theme token cannot pick it, and
  changing it would change Flower, Pop and Line.
- **Forced colours.** The error icon, the toast's tone dot and kern's checkbox come back under
  `@media (forced-colors: active)` (see above) because there they carry state that colour no longer does; the
  reference has no forced-colours rule for them.
- **Textarea with `rows="1"`.** The reference's field has `min-height: var(--control-h)`, so a one-row area is as tall
  as an Input (52 px). kern's Textarea has no minimum (a one-row area is 48.5 px in Code; from `rows="2"` on, and with
  the default 4, both are the same height): a `min-height` of `--k-control-h` would make a one-row area taller in Pop
  (56 px) and so change a theme that is not Code.
- **Modal size and look.** The Modal is the reference's S and T (520 px, 32 px heading, the page background; on phones
  T's sheet), not the generic `Dialog.svelte` (480 px, 22 px heading, 20 px padding), which is older than the last
  change to S and T. Where S and T say nothing (the close button), the reference app is the model.
- **Extra variants.** `code-light`, `code-paper` and `code-contrast` exist although the reference is dark only (see above).

#### stuffcloud needs not yet in kern

Open work items. Each is ported into kern generic and theme-driven, not as a copy of stuffcloud's code; stuffcloud
switches over after a kern release and deletes its copy (stuffcloud#199). Everything stuffcloud already uses from kern
is in the mapping tables of the [consumer guide](consumer-guide.md) and of [testing.md](testing.md#stuffcloud-mapping).

| Need | Issue |
| --- | --- |
| ~~Season and special-day sets (the 17 sets with decorations and the theme button behaviour), an optional feature~~ **met**: `setSeason`, `SeasonDecor`, the season button of `ThemeToggle`, the accessory of `Mascot` (see the paragraph below) | [#184](https://github.com/Mozra-the-great/kern/issues/184) |
| ~~Theme texts as a DE/EN catalogue that consumers can override~~ **met**: `setThemeTexts`, `themeTexts()`, `deThemeTexts` (see the paragraph below) | [#185](https://github.com/Mozra-the-great/kern/issues/185) |

**Theme texts (#185, met).** The two short facts the theme button shows for each of the 17 season and special-day sets
are a typed catalogue of their own, not part of `strings.ts`: they are not component defaults (no component reads them),
and `strings.ts` keeps what a component shows when no prop is given. The module follows the same rules
(`src/lib/components/theme-texts.ts`, `theme-texts-de.ts`, `theme-texts.svelte.ts`): typed keys, a complete German bundle
(a missing text does not compile), a runtime override, a reactive read, and one state on
`globalThis[Symbol.for('kern.themeTexts')]`. It reuses the store of the strings (`createStringsStore`) instead of copying it.
The wording of the reference (`THEME-TEXTS.md`, a frozen reference like the rest of `docs/design`) is ported with these changes:
no product, operator, domain or handle, and no claim about the product that shows the text. The privacy lines of Halloween and
Christmas, the "runs in your browser" line of Earth Day, the "clear out old files and sites" of New Year and the product name in
Pride became neutral sentences (an app that wants such a claim sets it with `setThemeTexts`); the Advent line "3 of 4 candles"
became the template `Today: {lit} of {total} candles.`. No text lets a mascot speak (mascots never speak, no filler copy).
The theme button that reads them and the set names came with the season sets (#184, below).
The two catalogue files are in the scope of `neutrality:check`, and a unit test scans the texts for the product name and the
same patterns.

**Season and special-day sets (#184, met).** The reference (`stuff.css`, `s-*` classes on `<html>`, the `deco-*.svg`
sprites, pages `BQ` and `BW`) is ported as an optional feature that does nothing until the consumer calls
`setSeason('auto' | 'off' | <set>, { base, badges, date, timeZone, persist })`. The 52 `deco-*.svg` of
`assets/code/seasonal/` have the reference's names; since #283 they are drawn anew, like the badges and costumes of all 17 sets in
every style. What kern does differently, and why:

- **Pure date rules on calendar dates.** `seasonOn`, `easterSunday`, `carnival`, `adventSunday`, `harvestSunday`,
  `seasonWindows` take a `{ year, month, day }` (or `YYYY-MM-DD`), never an instant, so a rule cannot shift by a time
  zone; a `Date` is read in a given IANA zone first. The windows are the reference's; three gaps it left open are closed:
  winter runs to the end of February (February 29 too), harvest festival is the week Monday to Sunday that ends on the
  first Sunday in October, and among overlapping special days the shorter one wins (Women's Day over a Carnival that
  reaches into March, Valentine's Day over Carnival). Advent starts with its first Sunday (as early as November 27) and
  wins over Christmas, which is left with December 24 to 26.
- **One state per page** (`globalThis[Symbol.for('kern.season')]`, like the strings), not classes: the Svelte package and
  the elements bundle share it, and a component cannot read a class on `<html>` through a shadow root.
- **Strips in the flow.** The reference draws the strip as a pseudo-element under the header (`top: 100%`), on top of
  whatever comes next. `SeasonDecor edge="top"` / `edge="bottom"` takes its own height in the flow, so it never covers
  text or controls.
- **Backdrop behind the content:** `position: fixed; z-index: -1; pointer-events: none`, the particles moved with
  `transform` (the reference animates `background-position`, which repaints the page every frame); the larger particle
  layer is 480 px (6 CSS px per art pixel) instead of 530 px, a whole-number scale like all pixel art in kern.
- **Gone under forced colours and in print**, still under reduced motion. The accessory of the mascots goes with it; Stuffy's costume is
  the picture of the mascot itself and stays, like all art.
- **The theme button** is a button next to the light/dark toggle of `ThemeToggle` that opens a non-modal popover (the
  reference uses `<details>` in a fixed corner of the page): a page decides where the toggle sits. The switch is "Show
  decorations" (on by default) instead of a "Hide decorations" checkbox, so the switch is on while the art shows.
  Since #228 `themeControl={false}` shows this button alone (no switch, no menu), `size="sm"` matches small buttons, and its accessible name is "{name} (season)" (starts with the visible set name, WCAG 2.5.3).
- **The season button comes with `setSeason`** (#257), not with `ThemeToggle`: `setSeason` registers the component in its
  own kern copy, so an app that never calls it does not load the date rules, the art table, the facts, `Popover` and `Switch`, and an app
  that does has the button in the same render (server and hydration too). Only a season set by another kern copy makes
  the toggle load it as a chunk. The price: an app with `setSeason` and no `ThemeToggle` carries the button as well.
- **Stuffy has costumes** (#283), the reference has only hats: `outfits/stuffy-<set>` is a picture of its own, up to 24 × 21 art pixels,
  with Stuffy in the middle of its lower edge. `Mascot` shows it in place of the plain one and its box grows with it, so it covers nothing.
- **The accessory** sits on the other eight inside `Mascot`, pixel on pixel in the middle of the head (`accessoryBox`, #283; the reference
  shrinks a hat to 0.45 to 0.8 of its size, which makes its pixels smaller than those of the head), and the space above the head that a
  hat needs is reserved, so it covers nothing above the mascot.
- The decoration keeps its fixed colours in every theme (it is drawn for the violet stage of `code`). Flower's season plants
  (`assets/flower/seasonal/`) are pictures for a page to place itself, `SeasonDecor` does not use them.
- **The season button shows the badge of the active style** (#283) when `badges` says where the four sets are served; without it the
  pixel art stands in every theme. It renders one lazy `<img>` per style and the theme turns on its own by token
  (`--k-season-badge-<style>`), so the right one is there on the server, in a nested theme and in a shadow root, no script has to know the
  theme, and the hidden ones are never loaded. A theme of your own shows Code's until it sets the tokens. Code's picture takes at least
  32 px wherever it stands (two CSS pixels for each of its 16), the others `--k-season-badge-size`.

Both are parts of [#181](https://github.com/Mozra-the-great/kern/issues/181), the issue that made kern the
design source. A token that stuffcloud still defines locally and kern lacks is not on the list: stuffcloud#199 files
each one as a kern issue first, and it gets a row here when it does. (The reference's `--gray` status dot is in `unused`
of `code.tokens.json`: no kern component draws it.)

**Met:** the panel behind the mascot (stuffcloud's `--sc-stage`, [#188](https://github.com/Mozra-the-great/kern/issues/188)) is
`--k-bg-stage`, see "Stage" above. stuffcloud can delete `--sc-stage` after a kern bump. The 2px white border of its
stickers on that panel (`.st`) is `stage` on `Mascot`/`Sticker` with `--k-stage-outline` ([#194](https://github.com/Mozra-the-great/kern/issues/194)).

### Visual regression

`tests/elements/visual.spec.ts` (part of `npm run test:elements`, so of the
`elements` job) screenshots Button, Input, Select, Textarea (empty, a long unbroken string, invalid, disabled), Checkbox, Card, Tabs, Progress, FileDrop, Modal and the
toasts in `code` and `code-light` at 1280, 375 and 320 px on `tests/elements/pages/visual.html`, with
the real fonts (`tests/elements/pages/fonts`, OFL), reduced motion and frozen animations. `stuffcloud`
and `stuffcloud-light` render against the same baselines. Baselines are per platform in
`tests/elements/visual.spec.ts-snapshots/` (`-chromium-linux.png` for CI, `-chromium-win32.png` for
local runs on Windows); fonts rasterise differently on the two, so each has its own. A missing
baseline is written, but in CI the test still fails (nothing to compare is never a pass), and the file
is never retried. New baselines after an intended change:

1. Windows: `npm run build`, then
   `npx playwright test -c tests/elements/playwright.config.ts visual.spec.ts --update-snapshots`.
2. Linux: push; the failed `elements` job uploads the artifact `visual-results-1` or `-2` (the actual screenshots of
   changed baselines and the files it wrote for missing ones). `gh run download <run id> -p 'visual-results-*' -D <dir>`,
   then `node scripts/ci/visual-baselines.mjs <dir>` copies each to its Linux baseline (and reports an
   alias that rendered differently from `code`).
3. Look at every changed image before committing it.

The same spec also takes the forced-colors shots (`fc-<shot>-<dark|light>-<width>`, #27): Button, Input, Checkbox,
Tabs, Progress, FileDrop, a controls board (Switch, RadioGroup, Slider, SegmentedControl, Rating), a status board
(Alert, Badge, Tag, Pagination, Stepper), Modal and the toasts, under `forcedColors: 'active'` in the dark palette
(`code`) and the light palette (`code-light`) at 1280 and 375 px. They are refreshed the same way.

## Forced colors (#27)

Under `@media (forced-colors: active)` the browser paints every colour from the user's system palette and drops
box-shadows, so a theme cannot decide colour there, and must not try. What a theme can still break is covered by
the block at the end of `base.css`: it sets the edge tokens (`--k-border`, `--k-line`, `--k-line-strong`,
`--k-line-dashed`), the focus ring and accent (`--k-focus`, `--k-accent-mark`) to system colours, the dimming of
disabled parts (`--k-disabled-opacity`, `--k-field-disabled-opacity`, `--k-textarea-disabled-opacity`, `--k-check-disabled-opacity`) to 1,
`--k-fg-disabled` to `GrayText`, the shadows to `none` and the Progress track to `Canvas`, all with `!important`
(a theme's own `[data-theme^=…]` rule has the same specificity and loads later). The rest is per component
(`@media (forced-colors: active)` in each `.svelte` file); `tests/unit/forced-colors.test.ts` fails for a component with
styles but neither such a rule nor an entry in its exemption list, and `tests/elements/forced-colors.spec.ts` for a
custom element without an entry in its table. A theme needs no forced-colors rules; a component token that paints a
shape with a *background* (a fill, a stripe, a dot) must have a forced-colors counterpart in the component.

## Choices for Flower and Pop

- `--k-accent-mark`: Flower creme `#d06557` (coral-600 with 6 % less lightness), Flower wald
  coral-500 `#dd887a`, Pop light `#0e9413` (Pop's `green-hover` of the dark theme); Pop dark keeps
  `green`. Their accents reach only 2.5–2.9:1 as marks on the page.
- `--k-ok` light (#193): Pop `#0b7a12` to `#04770d`, Line `#2b7a1c` to `#287718`. Rule: keep hue and chroma of the design
  value in OKLCH (Pop h 143.1, C 0.163; Line h 140.8, C 0.149) and lower only the lightness (L 0.504 to 0.494 and 0.512 to
  0.502, searched in steps of 0.001) to the first value whose hex colour reaches 4.5:1 on `--k-bg-sunken`. Contrast of the new
  value on bg / raised / sunken / `--k-ok-soft`: Pop 5.21 / 5.75 / 4.52 / 5.05 (before 5.00 / 5.52 / 4.34 / 4.84), Line
  5.02 / 5.61 / 4.51 / 4.91 (before 4.81 / 5.38 / 4.32 / 4.70). A darker colour on a light ground only raises every other
  pair of the token (marks and fills at 3:1, badge and alert text on the soft tints), and no text sits on a `--k-ok` fill.
  Pop's `--k-accent-text` and `--k-link` keep `#0b7a12` (their own pairs already pass); the dark variants are unchanged.
- Pop `--k-danger-soft` light: `#ffe5ef` (pink-tint a touch lighter, so `pink-lo` on it reaches 4.5:1).
- Flower wald `--k-warn`: `#e4b76a` (ochre-500 a touch lighter, 4.5:1 on the raised surface).
- Pop sizes: `tap-s` 44px for every pointer (`--k-tap-target`), `tap-m` 48px for icon buttons.
  Pop's `drop-line` (about 1.4:1) is not used; the drop zone keeps the 3:1 `mut` border.
- `--k-bg-stage` (#188): Pop `#10a916` (`green`, its Stage), Flower `#f6f0e0` (`cream`, the ground its motifs are drawn for);
  Line has none and keeps the default (section "Stage"). None of the three draws a `--k-stage-outline` (#194).
- Every other derived token keeps its base default in both brands (their designs have no
  separate value), so their look does not change.

## Line variables and their kern tokens

Source: the Line-Designsystem (`tokens.json`, README). `line` (= `line-dark`) is the first theme
and the fallback, `line-light` a full second theme. Values are dark / light.

| Line | value (dark / light) | kern token | kern value (dark / light) | note |
| --- | --- | --- | --- | --- |
| `bg` | `#19191c` / `#f2f2f3` | `--k-bg` | same | |
| `surface` | `#232327` / `#ffffff` | `--k-bg-raised` | same | |
| `bg2` | `#121214` / `#e6e6e9` | `--k-bg-sunken` | same | |
| `surface2` | `#2d2d32` / `#f0f0f2` | `--k-selected` | same | hover and active items |
| `ink` | `#ffffff` / `#18181a` | `--k-fg` | same | |
| `ink2` | `#d6d6dc` / `#3a3a41` | `--k-fg-soft` | same | |
| `mut` | `#a4a4af` / `#5f5f69` | `--k-fg-muted` (= `--k-fg-hint`) | same | |
| `line` | `#3b3b42` / `#d4d4da` | `--k-line` (= `--k-line-strong`) | same | dividers, panel edges |
| `line2` | `#5a5a63` / `#9c9ca6` | `--k-border` | `#70707a` / `#7e7e88` | **deviation**: `line2` is 2.3-2.7:1 (dark) and 2.2-2.7:1 (light); moved towards `mut` to reach 3:1 on bg, raised and sunken (3.2:1 worst case) |
| `solid` / `on-solid` / `solid-h` | `#f2f2f3` `#18181a` `#ffffff` / `#18181a` `#ffffff` `#000000` | `--k-primary` / `--k-on-primary` / `--k-primary-hover` | same | |
| `sun` / `art` | `#ffb81c` / `#18181a` | `--k-accent` / `--k-on-accent` | same | |
| `sun` as mark | `#ffb81c` | `--k-accent-mark` | `#ffb81c` / `#a67812` | **deviation** in light: `sun` is 1.4-1.7:1 on a light ground; `sun` at 65 % brightness reaches 3.2:1 on bg-sunken |
| `sun` / `warn` as text | | `--k-accent-text` | `#ffb81c` / `#8a5a00` | light `sun` text would be 1.5:1 |
| `link` | `#c5bdff` / `#4b3bd1` | `--k-link`, `--k-info` | same | |
| `focus` | `#ffb81c` / `#4b3bd1` | `--k-focus` | same | 2.5px, offset 3px |
| `sel-bg` | `#232327` / `#fff1c9` | `--k-surface-selected`; light `--k-accent-soft` | same | |
| `sel` | `#ffb81c` / `#18181a` | not a token | | kern draws selection with the accent mark and focus |
| `ok` | `#8fd86b` / `#2b7a1c` | `--k-ok` | `#8fd86b` / `#287718` | **deviation** in light (#193): `ok` is 4.32:1 as text on `bg2`; same hue and chroma in OKLCH, lightness 0.512 to 0.502, 4.51:1 on bg-sunken and 5.02:1 on bg |
| `warn` | `#ffb81c` / `#8a5a00` | `--k-warn` | same | |
| `danger` / `danger-bg` | `#ff8a7a` `#c9372c` / `#b92f26` `#c9372c` | `--k-danger` / `--k-on-danger` | `#ff8a7a` + `#18181a` / `#b92f26` + `#ffffff` | **deviation**: one kern token is both error text and destructive fill; dark takes the text value with `art` text (7.7:1), as `danger-bg` is 3.4:1 as text on bg; light takes the text value (`paper` on it 6.0:1; `danger-bg` would be 4.2:1 as text on bg-sunken) |
| (none) | | `--k-ok-soft`, `--k-warn-soft`, `--k-danger-soft`, `--k-info-soft`, dark `--k-accent-soft` | dark `#30392f` `#3d3526` `#3d2f31` `#363541`; light `#eaf2e8` `#f3efe6` `#f8eae9` `#edebfa` | derived: status colour at 12 % over raised (dark) / 10 % over white (light); status text keeps >= 4.7:1 |
| `term` / `term-ink` | `#101012` / `#ededf0` | `--k-bg-code` / `--k-fg-code` | dark same; light `#e6e6e9` / `#18181a` | **deviation** in light: kern sets `--k-fg-muted` on bg-code and light `mut` is 2.8:1 on `term` |
| `stroke-ui` | 1.5px | `--k-border-w` | 1.5px | |
| `stroke-focus` / focus offset | 2.5px / 3px | `--k-focus-w` / `--k-focus-offset` | same | |
| `radius-pill` | 999px | `--k-radius-control`, `--k-radius-badge`, `--k-radius-avatar` | same | |
| `radius-lg` | 22px | `--k-radius-card`, `--k-radius-overlay` | same | |
| `size-field` pill | 54px | `--k-radius-field` | 27px | exactly a pill at 54px; a 999px radius would turn Alert, FileDrop and Collapsible into ovals (the design's drop zone is 26px) |
| `size-touch` | 44px | `--k-tap-min`, `--k-tap-target`, `--k-tap-icon`, `--k-control-h-sm` | 44px | every pointer |
| `size-button` / `size-field` | 52px / 54px | `--k-control-h` / `--k-control-h-lg` | 52px / 54px | Button, Input and Select use `--k-control-h` (52px); `--k-control-h-lg` (54px) is the large Button and Accordion; fields are 52px, not 54px, as kern has no separate field height |
| `display` / `sans` / `mono` | Outfit / Inter / JetBrains Mono | `--k-font-display` / `--k-font-sans` / `--k-font-mono` | same | weights 600 / 600 / 500 |
| text styles | 14 / 15 / 17 / 20 / 30 / 68px | `--k-text-xs` ... `--k-text-2xl` | same; 26px and 44px for xl and 2xl up to 760px | |
| no shadows | | `--k-shadow-raised`, `--k-shadow-overlay`, `--k-shadow-sm` | `none` | |
| motion | 0.15s | `--k-dur` | 150ms | |

Not used: `lav`, `green`, `orange`, `sky`, `pink`, `peach`, `teal`, `fog`, `alert`, `hot`,
`term-mut`, `term-str` (illustration and tile colours), the hand font, `danger-h`, `sun-h`. Line has no stage:
`--k-bg-stage` keeps the default (`--k-bg-sunken`), because the Poster's colour is a choice per use, not a default.
Inter's contextual alternates are switched off in the design; kern has no token for font
features, so that is left to the page (`font-feature-settings: 'calt' 0`).

## Base font size (#144)

`[data-theme]` sets background, colour, font family and line height on every themed element. The base size
`--k-text-md` is set as px on theme boxes in the page (`<div data-theme>`, `<body data-theme>`) but **not on the
document root**: `<html data-theme>` takes `calc(var(--k-root-scale) * 1rem)`, and the root's `1rem` is the reader's
default font size (browser setting, 16px unless changed). A px size there replaced the setting and froze every `rem`.

- `--k-root-scale` is `--k-text-md` / 16px as a plain number: `1` in `base.css` (Code, Flower, Pop), `1.0625` in Line
  (`--k-text-md` 17px = 17 / 16). A theme whose `--k-text-md` is not 16px sets both. At the default 16px the root is
  exactly `--k-text-md` (nothing changes, no baseline), at 20px it is 20px (Line 21.25px).
- The specificity of the root rule is 0 (`:where()`), so a page's own `html { font-size }` wins; the rule for boxes keeps
  the specificity of `[data-theme]` (`[data-theme]:where(:not(:root))`).
- `--k-text-*` stay px (Code's values were taken from the stuffcloud reference and are kern's own now, guarded by `tokens:check`), so component text and heights do not
  follow the setting; text without a size of its own, `rem` and `em` lengths do. The table is in
  [docs/consumer-guide.md](consumer-guide.md#schriftgröße).
- `tests/elements/root-font-size.spec.ts` sets the browser's default font size with the CDP command `Page.setFontSizes`
  (the value of Chrome's Settings > Appearance > Font size) to 16 and 20px and checks every variant.

## Line height (#145)

`[data-theme]` sets `line-height: var(--k-leading-body)`, on `<html data-theme>` and on a theme box alike, and all text
without a line height of its own inherits it. The token is `1.5` in `base.css` (Flower, Pop and Line draw exactly what they
did) and `normal` in Code, all its variants and the `stuffcloud*` aliases: the reference's `stuff.css` sets no `line-height` on
`body` (source `design:stuff.css|body{line-height}`, recorded as `null` in the snapshot), so the browser's `normal` applies.
The design sets its own where it wants one (titles 1.05 to 1.1, textarea 1.6, the toast 1.5, the offline banner 1.5).

- The token is declared on `:root` and on `[data-theme]`: a theme box nested in another theme takes its own theme's value
  (a Flower box in a Code page is 1.5, a Code box in a Flower page is `normal`), not the one it inherits.
- To keep the old look in Code, set `--k-leading-body: 1.5` on the themed element (`html[data-theme] { --k-leading-body: 1.5 }`).
- Components that set their own line height (Prose `--k-prose-leading`, Code, Terminal, Button, Modal title, Badge, Label, Textarea,
  Timeline, ...) do not follow the token. Three take a fixed `1.5` of their own so Code does not move them: Alert (the icon's
  offset is set against a 1.5 line), Toast (the dot and `--k-toast-text-offset` are; stuffcloud's toast sets 1.5 as well) and the
  sort buttons of Table's header (the row is 12px padding plus the button, so a shorter button leaves less than the 44px
  target `tests/targets` demands inside the table box; DataTable has a `min-height` for it). The line that connects the steps of
  a Stepper no longer takes clicks (`pointer-events: none`): a shorter link had moved it into the middle of the link.
  Everything else has `normal` leading in Code, as the stuffcloud reference does.
- `tests/elements/leading-body.spec.ts` checks the computed `line-height` of the root, a theme box and plain text in every
  variant (Code `normal`, the others 1.5), nesting in both directions, the migration override, Alert and Toast.

## Layout widths (#250)

Three tokens for how wide a block of the page may get. They are for the app: **no component reads them**, so a kern
component still fills the box it is put in. `base.css` sets them for every theme; the values are the widths stuffcloud's
pages use. A theme or an app may override them.

| Token | Value | For |
| --- | --- | --- |
| `--k-width-form` | `420px` | one column of fields: sign-in, account, a short dialog-like page |
| `--k-width-content` | `760px` | a form with text beside it, settings, a tool, an article with its controls |
| `--k-width-page` | `1240px` | the page frame: navigation, tile grids, tables |

```css
.login {
	box-sizing: border-box; /* the padding counts */
	max-inline-size: var(--k-width-form);
	margin-inline: auto;
	padding-inline: var(--k-space-4);
}
```

- **Use them as a maximum**, never as `width` or `min-width`: a block then shrinks with the viewport and causes no
  horizontal scroll bar at 320 px (WCAG 1.4.10).
- **Running text and short texts use `--k-prose-measure`** (`68ch`), which `Prose` sets itself. It is a line length and
  follows the font; the widths here are layout. A text inside a `--k-width-content` block still takes the measure.
- They are `px`, like the control heights and the spacing scale, so they do not depend on the root font size of the app.
- Custom properties do not work in a `@media` condition; a breakpoint stays a number.

## Contract

`npm test` checks, for every `data-theme` value a theme file names:

- text 4.5:1: fg, fg-muted, fg-hint, fg-soft on bg / raised / sunken; fg-code on bg-code and
  bg-sunken; on-primary, on-accent, on-danger on their fills; link, accent-text, danger, ok,
  warn, info on bg, raised and their `-soft` and `surface-*`; fg and fg-muted on every `surface-*`.
- stage (#188): `--k-bg-stage` resolves to an opaque colour in every variant; where a theme sets it, the silhouette
  colours of the mascot and sticker art reach 3:1 against it, except the recorded pieces of Code (section "Stage").
  With `stage` on (#194) all of them do: the outline is whole pixels from 0 to 4, only Code draws one, and it is opaque
  and at 3:1 against the stage.
- non-text 3:1: border on bg / raised / sunken, line-dashed on bg / sunken, focus on bg / raised /
  sunken, accent-mark on bg / raised / sunken, primary on bg / raised, danger on raised.

## Eigene Akzentfarbe

Eine App, deren Betreiber eine eigene Farbe wählt (nagellacke: `branding.accentColor` vom Server),
setzt **nur diese Farbe auf ein Standard-Theme**. kern baut dafür **kein Theme pro Marke**: es gibt kein
`nagellacke`- oder `nailvault`-Theme, und nichts davon bildet das Aussehen einer App nach (Entscheidung
vom Maintainer, #41). nagellacke und nailvault.de nutzen das Standard-Theme `flower`; die Instanz-Presets
setzen darauf nur den Akzent. Die Akzent-API (`@mozra-the-great/kern`, im Browser `window.kern.accent`)
ist die allgemeine Funktion dafür und gilt für `code`, `flower`, `pop` und `line`, hell und dunkel.

### Welche Tokens ein Akzent setzt

Aus einer Farbe (`#rgb` oder `#rrggbb`) entstehen zehn Tokens in drei Gruppen (`roles`, Standard: alle):

| Gruppe    | Token                  | Wert                                                                                                              | Garantie                                           |
| --------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `accent`  | `--k-accent`           | die Farbe selbst (Füllung von Accent-Button, Badge, TabBadge)                                                     | wird nie verschoben                                |
|           | `--k-on-accent`        | Schrift auf der Füllung: Tinte des Themes (`--k-fg` oder `--k-bg`), sonst Schwarz oder Weiß                       | 4,5:1 auf `--k-accent`                             |
|           | `--k-accent-soft`      | Farbe zu 14 % über `--k-bg-raised` (schwächer, wenn `--k-fg` darauf sonst unter 4,5:1 fiele)                      | `--k-fg` darauf 4,5:1                              |
|           | `--k-accent-mark`      | Marker ohne Text: Fortschritt, aktiver Tab, gewählter Rand                                                        | 3:1 auf bg, raised, sunken                         |
|           | `--k-accent-text`      | Text in Akzentfarbe (Badge, Tabs, Links im Akzent)                                                                | 4,5:1 auf bg, raised, sunken und `--k-accent-soft` |
| `primary` | `--k-primary`          | Haupt-Button, gesetzte Checkbox, Switch, Radio, aktiver Tab (auch als Text)                                       | 4,5:1 auf bg, raised, sunken                       |
|           | `--k-on-primary`       | Schrift auf `--k-primary`                                                                                         | 4,5:1                                              |
|           | `--k-primary-hover`    | eine Stufe weiter von der Seite weg (hell: dunkler, dunkel: heller; am Ende der Skala die andere Richtung)        | 4,5:1 auf bg, raised, sunken                       |
|           | `--k-on-primary-hover` | Schrift auf dem Hover                                                                                             | 4,5:1                                              |
| `focus`   | `--k-focus`            | Fokusring                                                                                                         | 3:1 auf bg, raised, sunken                         |

Nicht angefasst werden `--k-link`, `--k-info`, `--k-danger`, `--k-ok`, `--k-warn`, die Linien und die
Flächen: Status und Links behalten ihre Bedeutung. Wer nur den Fokusring oder nur die Füllung will, nennt die
Gruppen: `{ roles: ['focus'] }`. Die Füllung `--k-accent` ist die Markenfarbe und wird nie verschoben. Steht sie
auf einem Grund, auf dem sie selbst kaum zu sehen ist (dunkles Blau auf einem dunklen Theme), trägt der Button
seine Beschriftung trotzdem mit 4,5:1; wer eine Fläche braucht, die sich vom Grund abhebt, nimmt `--k-primary`.

### Wie angepasst wird

Besteht eine Farbe ihre Prüfung nicht, bleiben Farbton und Sättigung (OKLCH) und nur die Helligkeit wandert: auf
hellem Grund nach dunkel, auf dunklem nach hell, so weit wie nötig und nicht weiter (binäre Suche auf den
fertigen 8-Bit-Hex-Werten, gemessen wie in WCAG 2.2). Besteht sie, bleibt sie unverändert. Reicht selbst Schwarz
oder Weiß nicht (Mittelgrau als eigener Grund), nimmt sie das Ende mit dem besseren Wert und sagt es in
`guaranteed`. **Jedes Ergebnis berichtet, was geschehen ist:**

```ts
const r = accentTokens('#ffc8e6', { theme: 'flower' });
if (r.ok) {
	r.tokens; // { '--k-accent': '#ffc8e6', '--k-primary': '#8a5b76', '--k-focus': '#aa7794', … }
	r.adjustments; // [{ token: '--k-primary', from: '#ffc8e6', to: '#8a5b76', kind: 'text', message: '…' }, …]
	r.checks; // [{ token: '--k-primary', on: '#f6f0e0', ratio: 4.81, min: 4.5, pass: true }, …]
	r.guaranteed; // true: jedes Paar in checks besteht
	r.style; // '--k-accent:#ffc8e6;--k-on-accent:#2c4f38;…' als style-Attribut
} else {
	r.error; // { code: 'invalid-color' | 'unknown-theme' | 'invalid-ground' | 'invalid-selector' | 'invalid-element' | 'no-dom', message }
}
```

Worauf geprüft wird, bestimmt der Aufruf: `theme: 'flower-wald'` prüft auf die Flächen genau dieses Themes (bg,
raised, sunken aus `ACCENT_GROUNDS`); `scheme: 'dark'` ohne Theme prüft auf **alle** Standard-Themes des
Schemas zugleich (etwas vorsichtiger, gilt auf jedem); `surfaces: { bg, raised, sunken, fg }` gilt für ein eigenes
Theme; ohne alles gilt der neutrale Grund von `base.css`. `npm test` hält die Tabelle `ACCENT_GROUNDS`
(`src/lib/components/accent-themes.ts`) gegen die Theme-CSS und misst die Ergebnisse mit der Kontrastfunktion des
Theme-Tests auf den echten Flächen: harte Fälle (sehr hell, sehr dunkel, gesättigtes Gelb, reines Grau,
Fast-Weiß, Fast-Schwarz, reines Weiß und Schwarz, Blau, Rot, Grün) in jedem Theme, hell und dunkel.

### Die Funktionen

| Funktion                                                          | Zweck                                                                      |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `accentTokens(hex, options)`                                      | die Token-Tabelle für ein Theme oder Schema (rein, ohne DOM)               |
| `accentCss(hex, { selector, roles })`                             | ein Stylesheet mit einer Regel je Standard-Theme (rein, SSR-sicher)        |
| `installAccent(hex, { storageKey, themeColor, nonce, roles, selector })` | setzt den Akzent seitenweit: `<style id="kern-accent">` im `<head>`        |
| `removeAccent({ storageKey })`                                    | nimmt ihn zurück (Style, gespeicherte Kopie, `theme-color`)                |
| `createAccentScript(storageKey, { nonce })`                       | Inline-Script gegen das Aufblitzen (unten)                                 |
| `applyAccent(el, hex, options)` / `clearAccent(el)`               | Inline-Tokens auf einem Element, für das Theme, das es gerade zeigt        |

Ungültige Eingabe (`''`, `'pink'`, `'#12'`, `null`, ein Alpha-Hex, ein unbekanntes Theme ohne `scheme`) liefert
`{ ok: false, error }`, ändert nichts und wirft nie, auch nicht beim Rendern. Auf dem Server gibt es kein DOM:
`installAccent` und `applyAccent` melden `no-dom`; dort rendert man `accentCss(…).css`.

`accentCss` schreibt die Regeln als `:root[data-theme='flower-wald']{…}` (Spezifität 0,2,0, gewinnt gegen die
Theme-Regel in jeder Reihenfolge), eine für jeden `data-theme`-Wert samt Aliasen und eine für
`:root:not([data-theme])`. Ein Wechsel hell/dunkel danach (ThemeToggle) wählt die Regel des neuen Themes: der
Kontrast gilt weiter, ohne dass Code läuft. `applyAccent` setzt dagegen feste Werte für das Theme von jetzt
(Flächen aus den berechneten `--k-bg…` des Elements, also auch für ein eigenes Theme) und folgt einem späteren
Wechsel nicht: für eine Seite mit Theme-Wechsel `installAccent` nehmen, `applyAccent` für eine Vorschau oder einen
Teilbaum mit eigenem `data-theme`.

### Beispiel: Akzent vom Server (nagellacke)

```ts
import { installAccent, removeAccent } from '@mozra-the-great/kern';

// branding.accentColor kann fehlen, null oder kein Hex sein.
function showBranding(accent: string | null): void {
	if (accent === null) return removeAccent({ storageKey: 'kern-accent' });
	const result = installAccent(accent, { storageKey: 'kern-accent', themeColor: 'accent' });
	if (!result.ok) removeAccent({ storageKey: 'kern-accent' }); // ungültig: das Standard-Theme bleibt
}
```

Das ersetzt das Setzen von `--md-primary` und `theme-color` per Hand: ein Aufruf, Kontrast für `flower` und
`flower-wald` inbegriffen, und ein späterer Theme-Wechsel bricht ihn nicht.

### Kein Aufblitzen vor dem ersten Frame

Wer den Akzent erst nach dem Laden setzt, zeigt bis dahin das Theme. Zwei Wege davor:

1. **Der Server kennt die Farbe** (Hostname, Cookie): `accentCss(hex)` beim Rendern, als
   `<style id="kern-accent">…</style>` in den `<head>` hinter das Theme-Stylesheet. `installAccent` ersetzt später
   genau diesen Style.
2. **Nur der Client kennt sie** (ab dem zweiten Besuch): `installAccent(hex, { storageKey })` legt das Stylesheet
   in `localStorage`, `createAccentScript(key)` liefert das Inline-Script, das es beim nächsten Laden vor dem ersten
   Frame wieder einsetzt. Das Script prüft den gespeicherten Text gegen die Grammatik von `accentCss` und nimmt **nur
   diese** Form an: Regeln, deren Selektor aus einfachen Selektorzeichen besteht (keine `{ } < @ \ /`, kein Zeilenumbruch) und
   deren Block ausschließlich `--k-…: #rrggbb`-Zeilen der Akzent-Tokens enthält, höchstens 20 000 Zeichen. Alles andere
   (`url()`, `image-set()`, `content`, `display`, `@`-Regeln, Kommentare, fremde Properties) wird verworfen. Ein
   Schreibzugriff auf `localStorage` kann den Akzent also umfärben, aber nichts laden, ausblenden oder hinzufügen. Pro
   Instanz (Origin) der App gilt **ein** Storage-Schlüssel.

```html
<head>
	<meta charset="utf-8" />
	<link rel="stylesheet" href="/kern/themes.css" />
	<script>/* createThemeScript('kern-theme', { followSystem: true }): setzt data-theme */</script>
	<script>/* createAccentScript('kern-accent'): setzt den Akzent */</script>
</head>
```

Beide Scripts erzeugt man beim Build oder auf dem Server und fügt sie als Text ein. Ohne `localStorage` (privater
Modus, gesperrt) tut das Script nichts, und die Seite zeigt das Theme, bis der Code läuft.

**Strenge CSP.** Das Inline-Script braucht ein Nonce oder einen Hash (`script-src`). Der `<style>`, den Script und
`installAccent` anlegen, braucht das Nonce der Seite in `style-src`: `createAccentScript(key, { nonce })` und
`installAccent(hex, { nonce })` setzen es auf das Element (nur base64-artige Werte werden angenommen), und ein
serverseitig gerendertes `<style id="kern-accent" nonce="…">` trägt das Nonce der Seite selbst. `applyAccent` /
`clearAccent` setzen Inline-Tokens über das CSSOM (`style.setProperty`), das `style-src` nicht blockiert: dort ist
kein Nonce nötig.

### `theme-color`

Die Browserleiste sollte normalerweise zur **Seite** passen, nicht zum Akzent: statische Metas mit `media` und den
Flächen des Themes (`ACCENT_GROUNDS['flower'].bg`, `ACCENT_GROUNDS['flower-wald'].bg`, wie `docs/index.html` von
nagellacke es heute tut). Soll die Leiste in der Akzentfarbe stehen, setzt `installAccent(hex, { themeColor: 'accent' })`
den Wert **jeder** vorhandenen `<meta name="theme-color">` (auch mit `media`; gibt es keine, wird eine angelegt), und
`removeAccent` oder ein späteres `installAccent` ohne die Option stellt die alten Werte wieder her. Die Schrift der
Leiste wählt der Browser selbst, hier ist kein Kontrast zu garantieren.

### Nur CSS, ohne JavaScript

`@mozra-the-great/kern/themes/accent.css` (nicht Teil von `themes.css`) setzt mit relativen Farben nur die
**Füllung**: `--k-accent` und `--k-on-accent` (Schwarz oder Weiß, mindestens 4,58:1 für jede sRGB-Farbe; im Browser
über einen Raster des Farbwürfels geprüft):

```html
<html data-theme="flower" data-k-accent style="--k-accent-color: #e91e8c"></html>
```

Mehr ist in CSS allein nicht sicher: `--k-primary`, `--k-accent-text`, `--k-accent-mark`, `--k-accent-soft` und
`--k-focus` brauchen 4,5:1 oder 3:1 auf einem Grund, den ein Stylesheet nicht messen kann (die Helligkeit muss
gesucht werden, je nach Theme in die andere Richtung). Dafür gilt `accentCss` / `installAccent`. Die Datei braucht
`color(from …)` und `round()` (Chrome 125, Safari 16.4, Firefox 128); ohne sie bleibt der Akzent des Themes.
`data-k-accent` nur zusammen mit `--k-accent-color` setzen. Kommt der Wert vom Server oder aus Eingaben, vor dem
Schreiben in ein `style`-Attribut prüfen (`accentTokens(value).ok`, nur dann `value` verwenden): sonst landet fremder Text
im Attribut.

### Custom Elements

`kern-elements.js` und jeder Einstieg, der `window.kern` setzt, bringen `window.kern.accent` mit (`tokens`, `css`,
`install`, `remove`, `apply`, `clear`, `script`, `grounds`, `tokenNames`: dieselben Funktionen und Typen). Ohne
Bundler genügt `import '@mozra-the-great/kern/elements/accent'`: es registriert kein Tag, setzt `window.kern.accent`
und exportiert die Funktionen.
