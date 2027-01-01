# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## Versioning and release rules

- Below 1.0 the minor number carries breaking changes: `0.2.x` to `0.3.0` may break,
  `0.2.0` to `0.2.1` never does. Patch releases contain fixes and backwards-compatible
  additions.
- Breaking means: removed or renamed component, prop, event, slot, export or CSS
  variable (`--k-*`), a changed default that alters behaviour, a raised minimum of
  Svelte or Node, a changed package name or entry point. Each breaking change gets a
  `### Changed` or `### Removed` entry that starts with **BREAKING:** and says how to migrate.
- Every change that is visible to consumers goes into `[Unreleased]` in the PR that
  makes it. A release moves `[Unreleased]` into a dated `[X.Y.Z] - YYYY-MM-DD` section,
  leaves an empty `[Unreleased]`, and bumps `version` in `package.json`.
- A release is the tag `vX.Y.Z` on `main`. The `release` workflow then builds the
  tarball and attaches it, with its checksums, to the GitHub release. The release
  notes are this file's section for that version.

## [Unreleased]

### Added
- `Icon`, `<k-icon>` and `@mozra-the-great/kern/icons` (#288): 116 signs in one colour for buttons, menus and fields (a house, a magnifying
  glass, a bin, a bell …), each drawn in all four styles. The theme shows its own drawing by CSS alone, in the colour of the text around it,
  right on the server and in a part of the page with another theme. In Svelte you import the signs you use (`iconSearch` from `kern/icons` or
  `kern/icons/search`), so no other lands in the bundle; `<k-icon name="search">` loads each one from `dist-elements/chunks/` when it first
  shows. `size` is `xs`, `sm`, `md`, `lg` or a number, `label` only where no text stands beside it, and signs that point somewhere are mirrored
  where text runs from right to left. `ICON_NAMES`, `ICON_GROUPS`, `ICON_LOADERS` and `isIconName` are for a name that is known at run time only;
  types `IconName`, `IconGroup`, `IconArt`, `IconPart`. [docs/icons.md](docs/icons.md) says what each sign is for.
- Theme tokens for the signs (#288): `--k-icon-code`, `-pop`, `-line`, `-flower` (`display`, one of them is on; a theme of your own shows Line's until
  it sets them), `--k-icon-xs`, `-sm`, `-md`, `-lg` (sizes; in Code 20 px and, for `lg`, 40 px, because its signs are
  pixels on a grid of 20), `--k-rating-star` (the stars somebody picks) and `--k-rating-star-readonly` (a rating that is only shown).
- `assets/<style>/icons/` (#288): the same signs as SVG files in `currentColor`.
- `EmptyState` takes a large picture (#288): the snippet `picture`, in `<k-empty-state>` the slot `picture`, shows an illustration in its own size and
  without the small frame of `icon`. It is decoration, hidden from assistive technology like the icon.
- 40 Flower motifs (#283): 13 blossoms (wild rose, hibiscus, garden rose, magnolia, cherry, camellia, chestnut, hydrangea, lily of the
  valley, cosmos, knapweed, iris, bleeding heart), 13 leaves, twigs and grasses, eight trees (cherry in bloom, Japanese maple, weeping
  willow, birch, lemon tree, linden, oak, stone pine), the banner `banners/garden-bed.svg` and, new, `flower/ornaments/` with pieces for whole
  pages: `wreath`, `corner`, `divider`, `meadow` (repeats sideways without a seam) and `jug`.
- Flower's first season art (#283), `flower/seasonal/` with 26 files, at least one for each of the 17 sets: `clover-pot` (New Year), `snowdrops`,
  `winter-tree`, `heart-wreath` (Valentine), `carnival-posy`, `mimosa` (Women's Day), `nest` and `daffodils` (Easter), `seedling` (Earth Day),
  `star-ring` (Europe Day), `many-flowers` (Pride), `conker-twig`, `toadstools`, `harvest`, `two-trunks` (German Unity Day), `pumpkin-lantern`
  (Halloween), `advent-wreath-1` to `-4`, `nicholas-boot`, `olive-twig` (Human Rights Day), `fir-twig`, `christmas-tree` and the garlands
  `garland-autumn` and `garland-christmas` (repeat sideways without a seam). With the small pictures below `assets/flower/` now has 190
  files; the 47 earlier ones are unchanged.
- `docs/artwork.md` (#283): how the art of the four styles is drawn (rules, colours, frames), what each outfit shows, and on which grounds a
  Flower motif is weak. `scripts/line-rim.mjs` writes the white rim of a Line figure.
- `setSeason('auto', { base, badges })` (#283): `badges` says where the `assets/` folder is served (a URL, or a function from
  `pop/seasonal/badge-easter` to a URL), and the season button of `ThemeToggle` shows the badge of the active style instead of Code's pixel art in
  every theme. It follows a theme change by CSS alone, is right in the server markup, and only the visible badge is loaded. Without `badges`
  nothing changes. `seasonBadgePath(day, style)` names the file (Advent with one more candle each Sunday), `SeasonBadgeSource` is the type,
  `getSeason().badges` the current source, `seasonVectorArt()` has `lineBadge` and `flowerBadge` too. New theme tokens:
  `--k-season-badge-code`, `-pop`, `-line`, `-flower` (`display`) and `--k-season-badge-size`; a theme of your own shows Code's until it sets them.
- `toolIconPath(name, style)` and `areaIconPath(area, style)` (#283) name the picture of a tool or an area in each style (`ART_STYLES`, `TOOL_AREAS`), so an
  app that follows the theme needs no table of its own: `toolIconPath('img-crop', 'pop')` is `pop/tool-icons/images-crop`.
- Stuffy's costumes in Code (#283): `code/outfits/stuffy-<set>.svg`, one for each of the 17 sets, up to 24 × 21 art pixels. With an active
  set `Mascot` and `<k-mascot>` show Stuffy in his costume instead of the plain figure with a hat (`data-outfit` names the file); the other
  eight keep the hats. `SEASON_ART[set].outfit` is the path.
- The same 77 small pictures in every style (#283): 42 tools, nine areas, six marks (`build`, `tmpl`, `dice`, `folder`, `mail`, `lock`), 17 season
  badges and `badge-advent-1` to `-3` for the first three Sundays of Advent. New are Line's and Flower's tool icons and badges, 11 of Pop's tool icons,
  the area pictures of Pop, Flower and Code (`code/marks/pdf`, `images`, `convert` …) and Line's `time`, the marks outside Code and Code's
  pixel badges.
- `scripts/pixel-art.mjs` (#283) turns a pixel picture of `assets/code/` into rows of characters and back, so it can be edited as text.
- `docs/small-pictures.md` (#283): what each of the 77 small pictures stands for, how a new one is tested on people who do not know it, and how
  each style draws them.

### Changed
- **BREAKING:** the signs in kern's own components (close, angles, ticks, search, calendar, arrows, sun and moon, the stars of `Rating` …) are those
  of `Icon` (#288), so each theme shows its own; before, every theme had the same thin outlines. Nothing to change in the markup of an
  app. Check style rules and tests that reach into a component: there is an `<svg class="k-icon">` with the drawings of four styles now,
  one of them visible, and the size comes from `--k-icon-*`. Screenshots change in every theme.
- **BREAKING:** the token `--k-close-stroke` is gone (#288), the cross is a sign like the others. The size of the cross in `Modal` and `Toaster` is
  still `--k-modal-close-icon` and `--k-toast-close-icon`.
- **BREAKING:** the 42 tool stickers of Code are 16 × 16 art pixels each (#283; before 7 to 12 wide and 4 to 12 high, each with a size of its own).
  The default `scale` of `Sticker` and `<k-sticker>` is 3 instead of 4, so a sticker is 48 px, about as large as before; with a `scale` of your own
  it grows, take one step less. `stickerGrid(name)` still gives the size.
- **BREAKING:** Stuffy in season takes more room (#283): the box of `Mascot` has the size of the costume (up to 24 × 21 instead of 18 × 12 art
  pixels, before up to 16 × 15 with a hat). Check the places where he stands at a fixed size, use a smaller `scale` there, or keep the plain
  figure with `seasonal={false}`.
- **BREAKING:** the hats of the other eight have the pixels of the figure (#283; before 0.45 to 0.8 of it), so they are larger and lie on the
  same grid at every scale. `SeasonAccessory` has `sink` (how many rows of the head the piece covers) and `on` (another `sink` for single
  mascots) instead of `lift`, `MASCOT_HEADS` has all nine with `top` and `middle` instead of `top` and `scale`. `accessoryBox()` is the same
  call and returns whole numbers.
- **BREAKING:** the season button shows the badge of the set (`seasonal/badge-<set>`, in Advent `badge-advent-1` to `-3`, then
  `badge-advent`) instead of the hat (#283): `seasonArtOf(day).icon` and `SEASON_ART[set].icon` have the new paths. A `base` folder needs the
  new files of `assets/code/`; a `base` function has to return their URLs, and those of `outfits/`, otherwise the button has no picture and
  Stuffy wears the hat.
- The 52 season decorations of Code are drawn anew (#283), larger and easier to recognise. The strips of `SeasonDecor` are 45 px high (before
  25 to 40; the two lines of Pride and Unity Day stay at 12) and repeat after 240 to 480 px (before 80 to 180), so there is more to look at.
  43 of the `seasonal/deco-*` files have another grid: a page that places one itself takes `cols` and `rows` from `CODE_ART` instead of fixed
  numbers.
- Halloween's spider hangs from the upper edge of the page on the end side (#283; before at the start side, 64 px down, where it hid behind
  a mascot). `SeasonCorner.hangs` marks a piece that does. Behind a page every other corner piece starts below the strip under the header
  of its set, so the wreath of Advent does not touch the lights of the garland; in a `contained` box nothing moves.
- **BREAKING:** the marks of Code are 16 × 16 art pixels each (#283; before 7 to 12 wide and 7 to 11 high: `build`, `conv`, `dice`, `doc`, `folder`,
  `globe`, `letter`, `lock`, `mtn`, `tmpl`; `qr` keeps its 25 × 25). `<Mascot name="marks/folder" scale={4}>` is 64 × 64 px now, before 40 × 28: take
  a smaller `scale`. An `<img>` with `width` and `height` needs two equal sides.
- Code's stickers and marks and Line's area tiles are drawn anew (#283). The file names are the same.
  `line/tool-icons/dev-extras` is the older name of `dev`, `code/marks/doc`, `mtn`, `conv`, `globe` and `letter` those of `pdf`, `images`,
  `convert`, `network` and `text`; `code/marks/qr` now scans.
- **BREAKING:** the mascots of Code are refined (#283): the same nine figures in the same poses, drawn with more care. They need a little more
  room, so the box of `Mascot` is one or two art pixels larger at the same `scale` (Stuffy is 18 × 12 instead of 16 × 11). Only Bun and Boo are
  narrower (10 instead of 12 columns): they are drawn as wide as before, but the empty column on each side is gone. If you set a width instead
  of a `scale`, take the columns from `MASCOT_SOURCES`.
- Pop's art is drawn with more care (#283). The nine mascots are the same figures in the same poses; Stuffy waves a little lower, so that all
  three gills of that side sit on the head, above the arm. Stuffy's 18 outfits, the five accessories, the 31 tool icons, the 17 badges, the
  Advent wreaths and the small tree are drawn anew. File names are the same, and so are the frames of the mascots, outfits, accessories and
  tool icons. The badges are 40 × 40 (before 20 × 20, same shape). **New ratio:** the wreaths are 160 × 120 (before 84 × 58) and the tree is
  120 × 160 (before 52 × 78): if you set `width` and `height`, take them from the `viewBox` again. Check an `alt` text that describes a picture.
- `scripts/ci/assets-drift.mjs` (#283) has no `--against <dir>` any more: Code's art is drawn in kern, so there is no other folder it has to match.
- The nine Line mascots, Stuffy's 17 Line outfits and the six Line illustrations are drawn anew (#283): every figure is one box with a
  species mark, everybody looks at you, and in the illustrations each figure has a job (Cumulo carries the website, Bun is a block of the
  page). File names, `aria-label`s and the frames of the outfits and the illustrations are the same, so `seasonVectorArt()` needs no change.
  Check an `alt` text that describes a picture (`docs/artwork.md` says what each one shows). The frames of the mascots other than
  Stuffy are new (cut to the drawing, all at one scale): if you set `width` and `height`, take the ratio from the `viewBox` again (Cumulo
  was 400 × 300 and is 323 × 271).
- Line's four Advent wreaths and its two header garlands are drawn anew too (#283): a green ring with a bow, whose candles are shorter the
  longer they have burned, and strings with things to look at instead of plain shapes. File names and frames are the same (160 × 120 and
  1200 × 88).

### Fixed
- Season pictures after hydration (#283): the hats of the mascots, the corner piece of `SeasonDecor` and the badge of the season button are
  those of the browser's season. Svelte keeps the `src` of the server, so a page that was rendered on another day (prerendered, or from a cache)
  kept the picture of that day.
- `Mascot`: a picture of your own under the name of a mascot (`src` with `cols` or `rows` that are not those of the shipped one) is left alone
  when a season is active (#283); it got a hat that is placed for the shipped figure.
- The hats of the mascots are gone in print, like the rest of the season decoration (#283).

## [0.21.0] - 2026-12-30

### Added
- `ToggleGroup` and `<k-toggle-group>` (#274): several choices from a short list as chips that wrap, native checkboxes in a named group.
  `options` (`{ value, label, disabled?, src? }`, type `ToggleOption`; in Svelte an `icon` snippet instead of `src`), `value` as a
  `string[]` in the order of the options, one form entry per chosen value, `min` and `required` with a message from the catalogue
  (`toggleGroup.minOneText` and `minText`, prop `minText`, attribute `min-text`) that shows once the user leaves the group after a change or
  a submit was blocked. `label`, `hint`, `error` and `announce` work as in `SegmentedControl`. A chosen option that is disabled stays in
  `value` but is not submitted, and `min` never asks for more than can be chosen. Without a `hint`, a minimum above 1 is written below the
  chips. The values of `options` must be unique: the first of two equal ones counts.
- `FileDrop` and `<k-file-drop>`: `folders` takes whole folders (#273), by drop, with all subfolders, and with a second button
  (`folderLabel`, `folder-label`) that opens the folder dialog where the browser has one. `onentries` (event `entries`) reports
  `{ file, path }[]` right after `onfiles`, `onreaderror` (event `read-error`) what could not be read as `{ path, error }[]`. While
  a dropped folder is read the zone says so and has a cancel button, takes nothing else, and the form cannot be submitted. The paths come from the user's disk: a
  server must not use them as file paths unchecked. Hidden files such as `.DS_Store` are included. New texts, props and
  attributes: `folderLabel`, `readingLabel`, `cancelLabel`, `cancelledLabel`, `pendingError`, `unreadableError`, `unnamedLabel`, `moreErrors`; new types `FileDropEntry` and
  `FileDropReadError`. Without `folders` nothing changes.

### Changed
- `<k-file-drop>`: thousands of files no longer block the page for seconds after every change (#273). The inner native input keeps
  no copy of the files any more; `el.files`, the form value and the validity are as before.
- CI: the element tests run on two runners next to the other checks (jobs `elements` and `checks`), because one job came close to
  its limit of 25 minutes. `build` stays the required check and passes only when all of them did. No test was dropped.

### Fixed
- `FileDrop` as a Svelte component in a native form (#276): `form.reset()` empties the list and `files` like the native input (it
  kept showing files that were not sent any more; `onfiles` is not called), and `new FormData(form)` inside `onfiles` has the new files.
- `FileDrop`: control and direction characters in file names are shown as U+FFFD in the list, the button names and the messages, so
  `gpj.exe` behind a U+202E no longer reads like a picture (#273). `file.name` and the events keep the real name.
- Hints and errors of all fields: a long file name or path without a break wraps instead of widening the page (#273).

## [0.20.0] - 2026-12-24

### Added
- `RadioGroup` and `<k-radio-group>`: `disabled` turns the whole group off (#253). Until now the attribute on the element only took
  it out of the form, the options stayed usable.
- `NumberInput` and `<k-number-input>`: `invalidText`, `minText` and `maxText` (`invalid-text`, `min-text`, `max-text`; catalogue
  `numberInput`), the browser's messages for text that is not a number or a number out of range (#252).

### Changed
- **BREAKING:** `DatePicker`, `ColorPicker`, `NumberInput` and their elements: text that is not a date in range, a colour or a number makes
  the field invalid, like the native `badInput` (#252). The form is no longer submitted with it, by the button, Enter or
  `requestSubmit()`, also when the field is optional; before, the button sent an empty date or colour. This holds in a native `<form>`
  and for the elements (`validity.badInput`), from the first key on. To submit anyway, use `novalidate`. A value from the app that
  `ColorPicker` shows and that is no colour (`value="red"`) counts too.
- `NumberInput`: a number that is replaced when it is committed (clamped to `min`/`max`, or the last number after invalid text) is shown
  before it is submitted (#252). Enter shows it and the next Enter submits; a click on the submit button does the same.
- `DatePicker` and `ColorPicker`: typed text that is not committed yet when the form is submitted (`requestSubmit()` without leaving the
  field) is taken over first, with `onchange` (`change`) before `submit`. The old value was sent before. If the handler rejects it,
  the browser checks the form again.
- `PinInput`, `CodeField`, `<k-pin-input>` and `<k-code-field>`: a code that `onchange` (`change`) rewrites is no longer reported by
  `oncomplete` (`complete`), see Fixed. An app that normalises the value there (e.g. to upper case) and waits for `oncomplete` handles
  the full code in `onchange` instead.
- `ThemeToggle` no longer brings the season code (#257): an app that never imports `setSeason` does not load the date rules, the art
  table, the facts, `Popover` and `Switch` for it (toggle alone 33.8 to 27.7 kB gzip with the Svelte runtime; a page that uses `Popover`
  anyway saves about 3 kB). They come with `setSeason` now, so the season button is still there in the same render, on the server and at
  hydration too; nothing changes in the API or the markup. `elements/theme-toggle` shrinks as well (53 to 39 kB), `elements/season` brings
  the button (51 to 62 kB). An app with `setSeason` and no `ThemeToggle` grows by the button (2.5 kB in an app that uses other overlays, up to
  10 kB in a minimal one). If another kern copy sets the season (`window.kern.season.set` next to the Svelte package), the toggle loads the button as a
  chunk, so it shows one request later and not in a server render; call `setSeason` from the package the toggle comes from to avoid that.
- `Mascot`, `SeasonDecor` and `seasons.ts` no longer bring the English theme texts (#257).

### Fixed
- `Table`, `DataTable` and their elements: in a stacked card the label next to a long value no longer breaks inside a word when the page
  sets `overflow-wrap: anywhere`; the value takes the wrapping (#261). Only a word wider than three quarters of the line still breaks.
- `NumberInput` and `<k-number-input>`: text is read as the number it shows, or as none, never as another one (#260). With an English
  locale `1,5` was read as 15; a single "," is now the decimal point there unless exactly three digits follow it (`1,000` stays 1000),
  as "." already was in German. Group separators in impossible places (`1,00,5`, in German `1.00.5` and `0.123`) are not a number. The
  groups of India, spaces and both Swiss apostrophes are read, and so is pasted text in the `format` of the field (`1.234,50 €`,
  `12.5%`) and in other digits. Text with invisible direction characters that can turn its digits around on screen is not a number. A
  small number shown with an exponent (`1.5e-7`) was read wrongly in German.
- `NumberInput` and `<k-number-input>`: a value the app sets while the field is edited is shown at once and replaces the typed text; the
  field kept showing the typed number, submitted the other one and overwrote it on blur (#260). Writing back the value the field just
  reported still changes neither the text nor the caret.
- `NumberInput` and `<k-number-input>`: `readonly` set during an edit shows the value, without `onchange` (`change`), instead of the
  typed text (#260). Leaving a read-only field no longer changes a value out of range.
- `DatePicker`, `ColorPicker` and `NumberInput` after `form.reset()`: a Svelte component in a native form shows its bound value again (the
  field looked empty while the value was still submitted), an element drops typed text also when its value did not change (#252).
- `DatePicker` and `ColorPicker`: retyping the text from before the edit after an error takes the value over on blur and clears the error;
  the browser fires no `change` there, so the value stayed empty (#252).
- `<k-date-picker>` and `<k-color-picker>` that are removed and inserted again keep typed text that is not in the value (#252).
- A `<fieldset disabled>` disables the inner controls of every form element and of `<k-button>`, as with native controls (#253): on
  the first render, after a move, in nested fieldsets, not in the first `<legend>`. The element's own `disabled` stays as the page set
  it and applies again once the fieldset is enabled. A `<k-button href>` is a link and stays usable there, like a native one.
- `DatePicker` and `ColorPicker` (and their elements) close an open popup when they become disabled; it stayed usable before.
  `Combobox` and `TagInput` close their list then without relying on the `blur` of the field. The drag highlight of `FileDrop` and the hover preview of `Rating` end as well.
- `oncomplete` of `PinInput` and `CodeField` (elements: `complete`) fires only if the value is still the entered code after `onchange`
  (`change`); it reported the old code when the handler had cleared or replaced the value (#254).
- `Select` and `<k-select>`: a disabled field is dimmed with `--k-field-disabled-opacity` like `Input`. It had only the browser's own
  look, which in Firefox was none.
- `PinInput`, `Combobox`, `DatePicker`, `NumberInput`, `TagInput` and `ColorPicker` with `name` no longer submit their value while
  `disabled`: the hidden input that carries it is disabled as well.
- `ColorPicker` disabled during a drag ends the drag and keeps the value reached, which `bind:value` already holds; `onchange` reports it
  with the next change.
- `PinInput`: the last typed character no longer stays in its box when `onchange` clears the value at once. Boxes that a password
  manager filled and that are still to be reported keep their content when `onchange` rewrites the value.

## [0.19.0] - 2026-12-23

### Added
- `CodeField` and `<k-code-field>` (#246): a one-time code in **one** real input, drawn as `length` cells (default 6) with optional
  `groups` (`[3, 3]` shows `000-000`, element `groups="3-3"`; the separator is decoration). One label, one tab stop, one value; paste,
  undo, selection and caret are the browser's own and the cells follow them. `value` and the submitted value are digits only: spaces,
  hyphens and letters of typed or pasted text are dropped, full-width digits count, a pasted whole code replaces what is there.
  `inputmode="numeric"` and `autocomplete="one-time-code"` are defaults that can be overridden; `label`, `hint`, `error`, `announce`,
  `keepHint` and further input attributes work as in `Input`. A partly filled code is invalid for the browser (a `pattern` for
  exactly `length` digits), an empty one with `required`. `onchange` and `oncomplete` (element: `change` and `complete`) for user input
  only; form value and validity are current by then, so a listener can submit the form. `<k-code-field>` deliberately
  does not reflect `value` to its attribute: a one-time code does not belong there. `PinInput` is unchanged and stays the choice for
  letters, hidden characters or a field per character.
- Width tokens for the layout of an app (#250): `--k-width-form` (420px), `--k-width-content` (760px) and `--k-width-page` (1240px),
  in every theme, to be used as `max-width`. No component reads them, so nothing changes its look. Texts keep `--k-prose-measure`
  (`docs/themes.md`, "Layout widths").

### Changed
- **BREAKING:** `<k-input>` and `<k-pin-input>` no longer reflect `value` to the attribute, so typed text such as a password does not
  end up in the markup (native fields do not reflect typing either). Setting the attribute still sets the value, and a form reset still
  restores the initial one. Migration: read the property `el.value` or the event detail instead of the attribute, and use no CSS
  selectors on `[value]` for these elements.
- **BREAKING:** Enter in a one-line text field of a custom element now submits the form (#249, see Fixed). Migration: remove a handler
  of your own that submits on Enter, or call `preventDefault()` in it for `keydown`; the same call keeps Enter from submitting.
  An app that calls `requestSubmit()` in its own `change` handler now submits twice on Enter, as with native fields: submit in one
  place only.
- The form elements no longer hand their value to the browser as form state for the session history, so a password or code is not
  stored there. Nothing is lost: kern never restored that state.
- `DatePicker` and `ColorPicker`: Enter with text that is not a date in range or not a colour shows the error and no longer submits
  the form (the value is cleared, so the form would have been sent without it). `NumberInput`: Enter with text that is not a number
  puts the last number back and does not submit. This also holds for the Svelte components in a native form.
- The elements bundles contain svelte 5.60.2 (was 5.59.2). The Svelte minimum for the components stays `^5.20.0`.

### Fixed
- Enter in a one-line text field of a custom element submits the form, by the rules of a native field (#249): it clicks the
  first submit button of the form (`<k-button type="submit">` counts, a disabled or loading one blocks), without one it submits only a
  form with a single text field; validation and `submitter` work as with a click, and the `change` of a pending edit comes first. This
  covers `<k-input>`, `<k-pin-input>`, `<k-code-field>`, `<k-number-input>`, `<k-date-picker>` and `<k-color-picker>`, and
  `<k-combobox>` and `<k-tag-input>` when Enter has nothing to choose or add there. Not during an IME composition and not when the
  `keydown` was cancelled. Stricter than a native field: the key repeat of a held Enter submits nothing, so the press that chooses an
  option or adds a tag does not go on to submit.
- Form elements keep what the user entered when they are removed from the page and inserted again later, also `value` of
  `<k-input>`, `<k-pin-input>`, `<k-code-field>` and `<k-tag-input>` and the files of `<k-file-drop>`; a form reset afterwards restores
  the initial value of the first insertion, not the entered one.
- `form.reset()` followed by `requestSubmit()` in the same task sends the initial values of the form elements.
- Form elements: in `change`, `input`, `complete` and `files` the form value and the validity are current, so a listener can read
  `FormData` or call `requestSubmit()` (#248). `<k-pin-input>`, `<k-number-input>`, `<k-date-picker>`, `<k-color-picker>`,
  `<k-combobox>`, `<k-tag-input>`, `<k-segmented-control>`, `<k-rating>` and `<k-file-drop>` were a step behind on every user input,
  the others (except the new `<k-code-field>`) only when a script or a password manager fired `input` and `change` in one task.

## [0.18.0] - 2026-12-09

### Added
- `SelectionFrame` and `<k-selection-frame>` (#233): a rectangle over a picture that the user moves (drag inside) and resizes
  (drag a corner; the opposite corner stays, dragging past it turns the frame over), e.g. a crop box. `rect` (bindable) is in
  pixels of the picture (`frameWidth` x `frameHeight`), optional `ratio`, `editable`, `onchange` while dragging and `ondone` at
  the end (element: `input` and `change`). Keyboard route (WCAG 2.5.7): the frame is a focusable group, arrow keys move it by
  `step` (1 px), Shift by `largeStep` (10 px), Alt + arrow keys resize it from the right or bottom edge (keeping the ratio); the
  result describes the group and is announced through the page's `LiveAnnouncer` (else a status region of its own). `decorative`
  drops the keyboard route and hides the frame from assistive technology, for hosts with their own numeric fields. Texts in the
  catalogue (`selectionFrame`, en and de). Shade `--k-backdrop`, two lines `--k-accent` and `--k-bg` for 3:1 on any picture, corner
  handles with a `--k-tap-target` hit area, system colours in forced colours, nothing animated.
- Selection geometry, pure and exported: `clampRect`, `moveRect`, `dragCorner`, `setSide`, `stepSide`, `centredRatioRect`,
  `wholeRect`, `isSelectionRect`, `SELECTION_CORNERS`, `SELECTION_MAX_SIDE` (frame sides are capped at a million pixels) and the types `SelectionRect`, `SelectionRatio`, `SelectionCorner`.

### Security
- Development only: `minimatch` (via `eslint` and `typescript-eslint`) 11.0.9 → 11.0.12 for Dependabot alert #13
  (proto key bypass in the shared matcher cache); not part of the package.

## [0.17.1] - 2026-12-04

### Changed
- `--k-ok` in Pop light (`#0b7a12` to `#04770d`) and Line light (`#2b7a1c` to `#287718`) is a little darker (#193), so
  `--k-ok` text (`StatusMessage tone="ok"`) passes 4.5:1 on `--k-bg-sunken` as well (4.52:1 and 4.51:1;
  it was 4.34:1 and 4.32:1). Same hue and chroma in OKLCH, only the lightness is lower; the other pairs of the token gain
  contrast. The contrast test now covers `--k-ok` on `--k-bg-sunken` in every theme variant. Other themes and variants are unchanged.

## [0.17.0] - 2026-12-04

### Added
- `ThemeToggle` / `<k-theme-toggle>`: a documented way to show only the season button (#228). `themeControl={false}` (attribute `theme-control="false"`,
  default `true`) leaves out the switch and the menu: no `button[aria-pressed]`, no select, whatever `themes` holds. The season button shows
  while `setSeason` made a set active; while no set is active (or with `seasonal={false}`) nothing renders, not even an empty element.
  The component then neither reads nor writes `data-theme`, the `persist` key or `value`, follows no system scheme and never calls `onchange`;
  `themes`, `value`, `target`, `persist`, `followSystem` and `label` have no effect. Chosen over "one entry in `themes`" because that
  would still run the theme handling (start-up, stored choice, writes to `data-theme`) and works only by accident of the list length.
- `ThemeToggle` / `<k-theme-toggle>`: `size?: 'sm' | 'md'` (default `'md'`, attribute `size`), following `Button`. `sm` makes the switch, the menu and the
  season button as high as a `size="sm"` Button (`--k-control-h-sm`, never below `--k-tap-target`), so they sit level with small neighbours
  in a navbar. `md` is unchanged.
- New default text `themeToggle.seasonLabel` (`{name} (season)`, German `{name} (Saison)`): the accessible name of the season button and its card.

### Changed
- The season button is no longer indented by a `margin-inline-start`: the switch (or menu) and the season button now sit in one
  `div.k-theme-group` (`display: inline-flex`, `flex-wrap: wrap`, `gap: var(--k-space-2)`). In a Navbar `actionsInMenu` row
  that wraps on a phone the button starts at the edge instead of being indented; on its own it has no leading space. The wrapper
  is there whatever is shown, so the switch or menu keeps its element (and the focus) when a season set turns on or off; with only
  one part it is `display: contents` and takes no part in the layout (one extra wrapper element around a `ThemeToggle`, no visual change).
  `class` stays on the theme control (on the season button when `themeControl` is `false`); with a season set a layout class on the
  control no longer positions the group, put it on a wrapper of your own.
- The season button wraps a long set name (German "Tag der Deutschen Einheit") inside its container instead of overflowing 320 px, and its
  height is at least `--k-tap-target`.
- The accessible name of the season button (and the name of its card dialog) is now "{name} (season)" instead of the bare set name, so a screen reader says
  what the button is for. The visible text stays the set name and the name starts with it, which satisfies WCAG 2.5.3 (Label in Name); a visible
  label as the start of the name also keeps voice control ("click Christmas") working. Consumers that query it by the exact
  name (tests) use the new name; `setStrings({ themeToggle: { seasonLabel: '{name}' } })` restores the old one.

## [0.16.3] - 2026-12-03

### Changed
- The dev dependency `svelte` is raised from 5.58.0 to 5.59.2 (range `^5.59.2`; the peer range `^5.20.0` is unchanged, the lowest-Svelte CI job still builds against it) and the size budgets are raised accordingly (operator decision KF12, 2026-12-03: "switch to Svelte 5.59+ and raise the size budgets by about 5 kB"; follow-up to #222, Dependabot #219).
  5.60.0 and 5.60.1 were not taken: they are younger than the 7-day Dependabot cooldown, 5.59.2 is the newest older one.
  The bundles of `npm run size` grow because Svelte 5.59.0 ("custom renderer api") makes its runtime bigger, not because of kern code
  (no kern source file changed). Gzip sizes before / after (the new baseline is in `scripts/ci/size-baseline.json`, the budget is +10 % over it):
  `all-in-one` 215.1 / 220.1 kB, `5 elements` 53.3 / 58.3 kB, `1 element` 32.8 / 37.8 kB, `Sticker (bundled)` 12.2 / 16.0 kB;
  `Sticker on top of Mascot` stays at 1.2 kB and keeps its baseline. Only the entries that grew were rewritten
  (`--update "<name>"`), no check was loosened. The Svelte path of the package is unaffected: consumers bring their own Svelte,
  so they get the runtime size of the Svelte they install; only the custom-elements bundles and the bundled `Sticker`
  measured here carry the Svelte runtime.

## [0.16.2] - 2026-12-03

### Changed
- A page that draws a `Sticker` in an app whose shell already has `Mascot` and `CODE_ART` is smaller (#208, follow-up to 0.16.1):
  `isStickerName` (what `Sticker` asks before it draws) now looks the sticker's file up in `CODE_ART`, the one grid table `Mascot`
  shares, instead of searching the 42-name list, so the page's chunk no longer carries `STICKER_NAMES` (a copy of the grids was
  never in it: `stickerGrid` already read `CODE_ART`). The result is the same for every input; `STICKER_NAMES` and every other
  export are unchanged. Measured with Vite 8 on a shell with `Mascot` + `CODE_ART` and lazy pages with `Sticker` (minified, raw /
  gzip bytes): the page's script 1705 / 952 to 1406 / 758 (-194 B gzip), its CSS 1581 / 484 unchanged, so `Sticker` costs
  1.4 kB gzip per page before and 1.2 kB after, which is the component itself. `npm run size` guards this with the new baseline
  entry `Sticker on top of Mascot` (the files of a lazy page with `Sticker`, +10 %, and it fails when the page carries a grid
  key or a sticker name); `Sticker (bundled)` is 12.2 kB gzip (was 12.3). What stays per page is the component (script ~0.7 kB
  gzip) and its stage CSS (~0.5 kB gzip); that is not reduced further here: `Sticker` as a wrapper over `Mascot` would change
  its DOM and look and cost Sticker-only apps +4.2 kB gzip, and a sticker mode inside `Mascot` would add ~0.5 kB gzip for every
  `Mascot` user (not planned, #208).

### Fixed
- `Marquee` (and `<k-marquee>`) now works with Svelte 5.59 or newer, for consumers who bring their own Svelte: there the hidden
  repeats stayed empty, so a marquee showed its content once and then blank space. Behaviour with Svelte 5.58 is unchanged. The repeats took their content from an effect that reads `copies`; Svelte 5.59 (custom renderer rework)
  can run that effect before the `{#each}` has created the repeats, and it never ran again for them. Each repeat now fills itself
  when it is mounted (a `use:` action, so the peer range `^5.20.0` is unchanged); the effect only keeps existing repeats in step
  with the content (also slotted content in the custom element).

## [0.16.1] - 2026-12-02

### Changed
- `Sticker` no longer depends on the sticker catalogue as a whole (#208): the module is split into `sticker-art.ts` (names, path,
  grid and URL, which read only `CODE_ART` and `STICKER_NAMES`; all `Sticker` imports) and `sticker-categories.ts` (the category
  tables); `stickers.ts` stays the barrel, so every export, type and import path is unchanged. A bundle that only draws a sticker
  never carries the category tables, independent of how well a bundler tree-shakes them. With Vite 8 they were already dropped,
  so the measured size is the same (a bundled `Sticker` alone: 12.3 kB gzip, less than `Mascot`); `npm run size` now guards it
  (new baseline entry `Sticker (bundled)`, +10 % over 12.3 kB gzip, and the bundle must not contain the category tables), and
  `size-budget.mjs --update <name>` rewrites only the named baseline entries.

### Fixed
- `Table` / `DataTable` (and `<k-table>` / `<k-data-table>`): a visually hidden column header (`labelHidden`) or caption
  (`captionHidden`) in a table that scrolls sideways (`stack={false}`, or wider than its container) no longer widens the page
  (#209). The hidden text is absolutely positioned and resolved against the initial containing block, so the scrolling box did
  not clip it and a 1 px span at the far end of the table made the page scroll sideways (WCAG 1.4.10 reflow). The scrolling
  box (`.k-table`) is now `position: relative`, so it is the containing block and clips the hidden text; the table still
  scrolls inside its box.
- Development only: `cross-spawn` (via `eslint`) 7.0.6 → 7.1.2 for GHSA-ghv9-86vm-4v8m (#212); not part of the package.

## [0.16.0] - 2026-12-02

### Added
- `ColorPicker` without its own text field (#201, from stuffcloud#202): `field={false}` (`<k-color-picker no-field>`) renders
  only the swatch button and the same panel (area, hue, opacity, swatches). The button is named by `pickerLabel` plus the current
  value, is `--k-control-h` high (and at least `--k-tap-target` wide and high) so it sits next to an `Input`, and carries `id` and
  `class`; there is no `Field` wrapper, label, hint, error or invalid text (the host has them). `value` / `onchange` / `change`
  work as before and carry `#rrggbb` (`#rrggbbaa` with `alpha`); the host sets `value` from its own parser (any notation).
  The chip keeps its border under forced colours. Default stays `true`.
- Season and special-day sets, optional (#184, part of #181): the 17 sets from winter to Christmas with the Code pixel art
  they bring. Nothing shows until `setSeason('auto' | 'off' | <set>, { base, date, timeZone, persist })` is called
  (`window.kern.season.set` for the custom elements, from the all-in-one bundle or the new tagless entry `elements/season`).
  - `SeasonDecor` / `<k-season-decor>`: the backdrop (a few particles and a corner sprite, fixed behind the content,
    `z-index: -1`, no pointer input) or, with `edge="top"`/`"bottom"`, the set's strip in the flow under the header or above
    the footer, so it never covers text or controls. Decorative (`aria-hidden`), still under `prefers-reduced-motion`,
    hidden under `forced-colors` and in print.
  - `ThemeToggle` / `<k-theme-toggle>`: while a set is active, a season button with the set's icon and name opens a card with
    its two theme texts and a "Show decorations" switch (`setSeasonDecorations`, remembered with `persist`); new props
    `seasonal` (default `true`) and `ondecorations` (event `decorations`). New default texts `themeToggle.decorationsLabel` and
    `themeToggle.seasons.*` (the set names) in English and German.
  - `Mascot` / `<k-mascot>`: the nine mascots wear the active set's accessory (Santa hat, bunny ears …) on the head, bobbing
    with them; the space above the head is reserved. New prop `seasonal` (default `true`).
  - Pure, time-zone-safe date rules on calendar dates: `seasonOn`, `resolveSeason`, `easterSunday`, `carnival`,
    `adventSunday`, `adventCandles`, `harvestSunday`, `seasonWindows`, `seasonSetsOn`, `calendarDate`, `toCalendarDate`, with
    the priority special day > holiday > season (`SEASON_PRIORITY`); the art data `SEASON_ART`, `seasonArtOf`, `accessoryBox`,
    `seasonVectorArt` (the pop and line outfits and badges of a set); `getSeason`, `resetSeason`, `season()` (reactive),
    `seasonArtUrl`. `base` takes the URL of `assets/code/` or a function from an art path to a bundled file URL.
  - `window.kern.themeTexts` (all-in-one bundle and `elements/season`): the theme texts for pages without a bundler.
  - No new art: the 52 seasonal Code sprites are byte-identical to the design reference, the pop and line outfits already
    cover all 17 sets; the art stays GPL-3.0-or-later like the code.
- Optional stage for `Mascot` and `Sticker` (#194): the new prop `stage` (attribute `stage` on `<k-mascot>` and `<k-sticker>`,
  default off) paints `--k-bg-stage` behind the art, with room around it (`--k-stage-pad`, default `--k-space-3`; on a mascot
  also the bob height above), and draws the theme's outline around the art's silhouette, a season accessory included. New
  tokens `--k-stage-outline` (colour) and `--k-stage-outline-w` (whole pixels, 0 to 4): off in `base.css` (`transparent`,
  `0px`); Code (every variant and the `stuffcloud*` names) sets 2px `#ffffff`, the white border of the design reference's
  stickers on the violet panel (4.23:1 on `#8b5cf6`, recorded as `kern:#194` in `code.tokens.json`). Pop, Flower and Line
  have no such outline in their designs and keep it off. CSS only: hard `drop-shadow` steps that stay crisp at every integer
  scale, no inline style; under forced colours the panel is `Canvas` and the outline `CanvasText`, in print both go. With
  `stage` on, every one of the 51 Code mascots and stickers reaches 3:1 against the stage (`tests/tokens/stage-art.test.ts`);
  `docs/themes.md`, "Stage".
- `Navbar`: actions can live in the menu on narrow widths (#202, stuffcloud#202). The new prop `actionsInMenu` (attribute
  `actions-in-menu` on `<k-navbar>`, default off) moves the `actions` snippet (slot) into the menu panel below the 720 px
  container breakpoint, under the links, rendered once (on wide widths it stays on the right of the bar as before); the
  menu button then shows even without `items` (still no `<nav>` without links). The `actions` snippet gets an argument
  `{ close }` (type `NavbarActionsContext`) so an action can close the panel; the component instance has `close()` too
  and `<k-navbar>` the method `el.close()`. Below the breakpoint, closing with the focus inside the panel (`close()`, a
  link) moves the focus to the menu button first, so a dialog the action opens returns it there. Escape that an overlay
  inside an action handled (`preventDefault`) does not close the panel as well. Opened by
  keyboard, the focus goes to the first link or, without links, to the first action (also inside a slotted element's
  shadow root). Escape, a link click and a click outside close the panel as before. A stuffcloud-like header (brand,
  "Search tools Ctrl K", "Deutsch", "English", one link) measured at 320 px, Code theme: three rows, 161 px, labels broken
  ("Deuts / ch") without the prop; one row, 80 px, with it.
- `Table` / `DataTable` and `<k-table>` / `<k-data-table>`: three new optional column fields (`Column`, `DataColumn`,
  `TableColumn`), asked for by stuffcloud's result tables (stuffcloud#202):
  - `rowHeader` (#198): the cells of the column are row headers (`<th scope="row">`, role `rowheader`), so a screen reader
    names each row by them. They look like cells with the heading weight in `--k-fg`; in the stacked cards (<= 760 px) the
    row header is the card's title line without a column label, and it stays a row header in the accessibility tree.
  - `labelHidden` (#199): the column header text is for assistive technology only (a column of copy buttons or icons); the
    header cell keeps the text visually hidden, and the stacked cards print no label for its cells. No effect on a `sortable`
    column, whose sort button needs its visible text.
  - `span` (#200): `(row) => number`, how many columns the column's cell covers in that row (`colspan`); the covered cells
    are not rendered. `Infinity` covers the rest of the row (a "this line could not be read" cell), below 1 counts as 1. In
    the stacked cards a spanning cell is one line without a label. The `cell` snippet renders it as usual; `DataTable`'s
    filter still searches every column. For the elements it is set through the `columns` property (a function).
  - The caption of a stacked table now takes the width of the cards instead of wrapping at its longest word.

### Changed

## [0.15.0] - 2026-11-26

### Added
- New token `--k-bg-stage` (#188): the flat panel a mascot or sticker scene stands on (stuffcloud's violet panel, stuffcloud#199).
  Paint it yourself on the box that holds `Mascot` or `Sticker`; no component draws it, and no text or control sits on it.
  `base.css` defaults it to `--k-bg-sunken`, so every theme works without it. Values come only from the design sources: Code
  (all variants, and the `stuffcloud*` names) `#8b5cf6` (`--violet` of the reference, the artifact's `panel`; it leaves `unused`
  in `code.tokens.json`), Pop `#10a916` (its Stage, `green`), Flower `#f6f0e0` (`cream`). Line has no stage in its design system
  and keeps the default. `tests/tokens/stage-art.test.ts` guards which themes set it and measures the silhouette colours of the
  art against it (WCAG 1.4.11): Pop passes, Flower's art has no outline, and 43 of the 51 Code mascots and stickers are below
  3:1 on the violet (recorded in the test; the design reference gives stickers on the panel a 2px white outline, which the art
  files do not contain). `docs/themes.md`, "Stage". stuffcloud can delete `--sc-stage` after a kern bump.
- Theme texts catalogue (#185): the two short facts of each of the 17 season and special-day sets (`winter` to `christmas`, `THEME_TEXT_SETS`) in
  English and, complete and typed, in German (`themeTextsEn`, `deThemeTexts`; a missing German text does not compile). They are not component
  defaults, so they are a catalogue of their own with the rules of the strings: `setThemeTexts(...)`, `resetThemeTexts()`, `getThemeTexts()`,
  `registerThemeTexts()`, `setThemeTextsLocale()`, `fillThemeText()` (the Advent line `Today: {lit} of {total} candles.`), the reactive
  `themeTexts()` / `themeTextsLang()` for Svelte, and the shared store on `globalThis[Symbol.for('kern.themeTexts')]`
  (`createThemeTextsStore`, `sharedThemeTextsStore`; types `ThemeTexts`, `ThemeTextSet`, `ThemeTextsBundle`, `ThemeTextsInput`,
  `ThemeTextsStore`). Ported from the reference `THEME-TEXTS.md` without product names and without claims about the app that shows them; the
  custom elements do not load them yet. `createStringsStore` and `StringsStore` take an optional type parameter for the input (default
  `KernStringsInput`, no change for existing code). `neutrality:check` also scans the two catalogue files.
- Stuffy and the easter-egg cast are complete in the `Mascot` runtime (#183). The nine pixel-art files in `assets/code/mascots/` were
  compared with stuffcloud's current reference and are identical byte for byte, so no art changed; what was missing is the typed
  addressing and the rule. Every mascot has a typed name (`stuffy`, `mochi`, `hop`, `bun`, `bloop`, `waddle`, `ember`, `boo`, `cumulo`)
  and now also aliases that resolve to it: `axo`, `axolotl`, `cat`, `frog`, `bunny`, `jelly`, `jellyfish`, `penguin`, `fox`, `ghost`,
  `cloudy`, `cloud`. `Mascot` and `<k-mascot>` take them as `name`, `data-mascot` reports the canonical name, and the old names and
  paths (`mascots/axo`) work as before. New exports: `MASCOT_ALIASES`, `isMascotAlias`, `resolveMascotName` and the types
  `MascotAlias`, `MascotRole`; `MascotArt` and `artUrl` accept aliases; `MASCOT_SOURCES` entries get a `role` (`main` for Stuffy,
  `easter-egg` for the rest).
- `npm run assets:check` also fails when a file in `assets/code/mascots/` has no name in `MASCOT_SOURCES` (or a name has no file, or
  two names share one).
- Docs: the rule "mascots never speak, no filler copy", the accessibility contract (decorative by default, `label` when the image
  means something) and reduced motion are stated in README, "Mascot", and in `assets/README.md`; the cast table lists name, aliases,
  file, animal and the occasion stuffcloud uses each for. `NOTICE` and `assets/README.md` record the licence of the Code art
  (GPL-3.0-or-later, like the code).
- Tests: every name and alias renders in the DOM suite and loads its SVG in the built `<k-mascot>` (Playwright); aliases, roles and
  the file-to-name mapping in `tests/mascot/mascots.test.ts`.
- `Sticker` and `<k-sticker>`: draws one of the 42 tool stickers of `assets/code/tool-stickers/` by name (`StickerName`), through
  `<img>` at a whole-number scale (`scale`, default 4, `compactScale` under 760 px) with `image-rendering: pixelated`. The art keeps
  its own colours in every theme and never moves. Decorative by default (`alt=""`, `aria-hidden`, never focusable); `label` makes it a
  named image. The URL comes from `src` or `base`, like `Mascot` (same-origin file, no `data:` URI, so `img-src 'self'` is enough) (#182).
- Sticker data: `STICKER_NAMES`, `StickerName`, the neutral tool categories `STICKER_CATEGORIES` / `StickerCategory`
  (`pdf`, `images`, `convert`, `time`, `network`, `text`, `dev`, `hosting`), `STICKER_CATEGORY` (sticker to category),
  `STICKERS_BY_CATEGORY` and `stickersOfCategory()`, plus `stickerPath`, `stickerGrid`, `stickerUrl`, `isStickerName` and
  `isStickerCategory`. A test keeps the names and the shipped files in step (#182).
- `assets/README.md`: the sticker categories and the licence and attribution of the Code pixel art (original work, GPL-3.0-or-later,
  no attribution duty). The 42 sticker files were compared with their design source and are unchanged (#182).

### Changed
- Docs and process, no visual change: kern is the design source of the `code` theme. stuffcloud's `docs/design` (mockups,
  `stuff.css`, the design PDF) is a frozen reference to orient on, no longer binding. `docs/themes.md` splits "Remaining
  differences" into the intentional design decisions of `code` and the stuffcloud needs not yet in kern (with issue links);
  README, consumer guide, testing notes and CLAUDE.md say the same. `npm run tokens:check` keeps guarding against accidental drift
  from the frozen snapshot; an intentional change is recorded in `code.tokens.json` as `"from": "kern:#NNN"` (no counterpart in the
  reference) or `"diverges": "kern:#NNN"` with the reference value in `design` and a `note`, and the check fails on a malformed or
  stale entry. The snapshot is not refreshed for a kern change. Theme CSS values, tokens and baselines are unchanged (#181).

## [0.14.0] - 2026-11-26

### Added
- `StatusMessage` (`tone`) and `<k-status-message>` (attribute `tone`): `tone="ok"` draws a result line ("Copied", "3 matches")
  in the success colour `--k-ok`; `default` (or unset) is unchanged. Only `kind="status"` takes it, an alert keeps its danger
  colour. No new token: `--k-ok` already passes 4.5:1 as text on `--k-bg` and `--k-bg-raised` in every theme variant, and the
  contrast test guards those pairs (#173).
- `TileGrid` and `<k-tile-grid>`: the custom property `--k-tile-grid-left-w` sets the width of the grid's left line (default `--k-border-w`;
  `0` drops it). It is the way to keep the old open look inside a container that already draws the left edge, also for the element, whose
  styles live in a shadow root (#172).

### Changed
- **BREAKING:** `TileGrid` (and `<k-tile-grid>`) now draws a left line, so the ruled sheet is closed on all four sides (before, only the top
  line of the grid and the right and bottom line of each `Tile` were drawn). Themes: all; the line has the width and colour of the other
  edges and is `CanvasText` in forced colors. Migration: a grid that sits flush against a container with its own left border (it would
  now show two lines) sets `--k-tile-grid-left-w: 0` on the grid or on `<k-tile-grid>`; a grid with free space on its left needs nothing.

### Fixed
- A standalone `TileGrid` had no left edge: the first column of tiles was open on the left, which read as a missing line next to a bordered
  `Card` or `Table`. The grid now draws it, joining the top line at the corner, without a double line between tiles (#172, reported in
  wazuh-ai-analyzer#112).
- `SelectGrid` (and `<k-select-grid>`) threw `TypeError: Cannot read properties of null (reading 'getRootNode')` when its last item was
  removed: `bind:this` sets the grid element to `null` when the grid goes away, and the focus helpers only guarded `undefined`. The same
  guard is now `== null` in `SortableList`, `DownloadButton`, `Resizable` and `Mascot`, whose bound elements are `null` after unmount (a
  review of every `bind:this` in the kit found no other `undefined`-only guard), and `PinInput`'s box list is typed for the `null` entries
  `bind:this` leaves when `count` shrinks. A list that is emptied and filled again keeps working, with the focus returning to the Tab
  stop (#175, from stuffcloud#121).

## [0.13.4] - 2026-11-26

### Added
- `Code` (`copyAccessibleLabel`), `CodeBlock` (`copyAccessibleLabel`) and their elements `<k-code>`, `<k-code-block>` (attribute
  `copy-accessible-label`): the accessible name of the copy button when it should say more than `copyLabel`, e.g. "Copy" on screen and
  "Copy install command" for a screen reader on a page with several blocks (#168, follow-up to #166). It is forwarded to the `CopyButton`'s
  `accessibleLabel`, so the same rules apply: it is the button's `aria-label` and wins over `copyLabel` as the name, with the visible copy
  label (`copyShowLabel`; `showCopyLabel`, the default of `CodeBlock`) and without it (icon-only: the name and the tooltip). Empty,
  whitespace-only or `null` counts as not set; the status texts (`copiedLabel`, `copyErrorLabel`) are unchanged. With the visible copy label
  the name must contain it (WCAG 2.5.3 Label in Name); this is documented, not checked. Nothing changes for existing uses.

## [0.13.3] - 2026-11-26

### Added
- `CopyButton` and `DownloadButton` (and `<k-copy-button>`, `<k-download-button>`): optional `accessibleLabel` (attribute `accessible-label`)
  for a short visible `label` with a longer accessible name, e.g. "Copy" for sighted users and "Copy SHA-256" for a screen reader in a list
  of values (#166, from stuffcloud#121). It is the button's `aria-label` and wins over `label` as the name, with `showLabel` (the visible text
  stays `label`) and without it (icon-only: the name and the tooltip). Empty or whitespace-only counts as not set; the status texts
  (`copiedLabel`, `startedLabel`, `errorLabel`) are unchanged. With `showLabel` the name must contain the visible text (WCAG 2.5.3 Label in
  Name); this is documented, not checked. Nothing changes for existing uses.

## [0.13.2] - 2026-11-26

### Fixed
- `Tabs` and `<k-tabs>` with `look="pill"`: a strip with more tabs than fit scrolls sideways inside its container again instead of
  widening the page (#159, from #153). The component's grid had one `auto` column, which grew to the width of the strip, so the strip itself
  never overflowed and, in Firefox, the page did (WCAG 1.4.10 at 320 px). The column is now `minmax(0, 1fr)`. The `line` look and
  `TabLinks` were not affected and are unchanged; the edge fade, the focus ring and the Tab order of #153 stay.

## [0.13.1] - 2026-11-26

### Fixed
- `Textarea` reads the field tokens of `Input` and `Select` (#149, from stuffcloud#121): `--k-field-bg`, `--k-field-font`,
  `--k-field-size`, `--k-field-pad-x`, `--k-field-hover-border`, `--k-field-focus-border` and, new, `--k-textarea-disabled-opacity`.
  Under `code` (and its variants and aliases) a text area now looks like stuffcloud's `.sc-field.area`: transparent, JetBrains Mono
  15 px, 14 px side padding, no hover or focus edge (focus is the ring), dimmed when disabled; its own `1.5` line height stays. Flower,
  Pop and Line are unchanged: every token defaults to what the component drew before (`--k-textarea-disabled-opacity: 1`, so a
  disabled Textarea is still not dimmed there; set it to `var(--k-field-disabled-opacity)` to dim it like an Input). Visible in
  `code` only, except for the wrapping fix below.
- `Textarea` sets `overflow-wrap: anywhere` in every theme, as stuffcloud's `.area` does, so a long unbroken word (a JWT, a Base64
  blob, a hash) breaks at the edge of the box and never has to widen it or the page at 320 px. Covered by a reflow case in the eight
  theme variants (`tests/elements/a11y-reflow.spec.ts`, block, flex and shrink-to-fit boxes, `autosize` too).
- `Modal`, `Drawer` and `Card` (and `<k-modal>`, `<k-drawer>`, `<k-card>`): the title row and the footer are no longer `banner` / `contentinfo`
  landmarks (#154, from stuffcloud#121). A `<header>` / `<footer>` that is not inside `article`, `aside`, `main`, `nav` or `section` maps to
  those roles, and a `<dialog>` is not sectioning content, so every open overlay next to the app's own header added a second banner:
  axe reported `landmark-no-duplicate-banner`, `landmark-no-duplicate-contentinfo` and `landmark-unique`, and screen readers listed an extra
  banner. Both elements now carry `role="none"` (allowed on `header` and `footer`), so the markup, the selectors and the look are unchanged
  and the dialog is still named by its `h2`. A `Card` that is not an `article` (`as="div"`, `as="li"`) had the same problem.
- `Tabs` and `TabLinks`: the tab strip no longer overflows by one pixel vertically, so Firefox no longer makes it an unnamed Tab stop
  before the first tab or link (#153, from stuffcloud#121). In the line look a tab was `--k-tab-h` tall but overlapped the strip's
  `border-bottom` through a negative margin, so `.list` had `scrollHeight` > `clientHeight`; with `overflow-x: auto` that is a scroll
  container, and Firefox adds one to the Tab order (Chromium does not). The tab is now `--k-tab-h` minus the border (with the label
  centred as before and the selected bar unchanged, 2px minus the border), and the strip has `overflow-y: hidden`, so only the
  sideways overflow scrolls. A `TabLinks` strip that really scrolls sideways (many links on a phone) got the same extra stop in
  Firefox and now has `tabindex="-1"` like the `Tabs` strip; the links stay the stops. No visual change in any theme.
  Tested in Chromium and Firefox (`tests/elements/a11y-tab-strip.spec.ts`; CI installs Firefox for it).
- The box of `Checkbox`, the switch of `Switch` and the radio of `RadioGroup` are their own hit target again (#150, from
  stuffcloud#121): the row-wide `label::after` (the tap target, the whole row toggles the control) covered the `<input>`, so
  `elementFromPoint` at the centre of the box returned the label, Playwright's `check()` / `uncheck()` hung waiting for the
  input to receive the click, and a focused box counted as obscured (WCAG 2.4.11 Focus Not Obscured). The row keeps its hit area
  and every click outside the box still toggles; the box now stacks above it (`z-index: 1`, inside a row that is its own stacking
  context, `isolation: isolate`, so nothing leaks to overlays, tooltips or sticky headers around it), in every theme, with the
  browser's own box in Code and with kern's box in forced colors. No visual change. Covered by `tests/elements/hit-target.spec.ts`
  (custom elements, `shadowRoot.elementFromPoint`) and `tests/targets/hit-target.spec.ts` (Svelte demo): the eight theme variants
  and forced colors, a canary that fails without the stacking.

## [0.13.0] - 2026-11-26

### Added
- `announce` (default `true`, so nothing changes unless it is set) on every component that wraps `Field` and shows its error (#148,
  from stuffcloud#121): `Input`, `Select`, `Textarea`, `Combobox`, `NumberInput`, `DatePicker`, `ColorPicker`, `TagInput`,
  `PinInput`, `Rating`, `SegmentedControl`, `Slider` and `FileDrop` forward it to `Field`. `announce={false}` renders the error without
  `role="alert"` for an app that announces the same message in its own live region (a screen reader no longer hears it twice); the
  error stays visible, stays first in `aria-describedby` and the control stays `aria-invalid="true"`. `FileDrop` applies it to the
  `error` prop only; its own messages for refused files were never announced. The elements take the boolean attribute `no-announce`
  (property `noAnnounce`), spelled like `no-reject-messages` because the default is on.

### Changed
- Types only, no runtime change, not breaking (#142, from stuffcloud#121): every list a component or element only reads is now a
  `readonly X[]`, so a consumer that keeps its data `readonly` or `as const` passes it without a copy at the call site
  (`options={[...options]}`). A mutable array is still assignable to a `readonly` one, so existing code compiles unchanged;
  only code that reads such a prop back and mutates it (the element properties, `item.keywords.push(...)` on a value taken from a
  kern type) needs a copy. Props: `Accordion.items`, `Breadcrumb.items`, `Carousel.items`, `ColorPicker.swatches`,
  `Combobox.options`, `CommandPalette.commands`, `ContextMenu.items`, `DataTable.columns` / `rows`, `DropdownMenu.items`,
  `Heatmap.data`, `HistoryBar.items`, `Kbd.keys`, `Navbar.items`, `RadioGroup.options`, `Resizable.panels`,
  `SegmentedControl.options`, `Select.options`, `Sparkline.values`, `Stepper.steps`, `Table.columns` / `rows`,
  `TabLinks.links`, `Tabs.tabs`, `TagInput.suggestions`, `Terminal.lines`, `ThemeToggle.themes`, `Timeline.items`,
  `TreeView.nodes`, `Typewriter.text`. Array fields of item types: `Command.keywords`, `TreeNode.children`,
  `TerminalLine.output`. The same on the custom elements (`src/elements/types.ts`, `kern-elements.d.ts`,
  `custom-elements.json`, `<k-select-grid>` `selected` as well). `SortableList.items` and `SelectGrid.items` /
  `selected` were already readonly. Bindable outputs stay mutable: `FileDrop.files`, `TagInput.value`, `DataTable.selected`,
  `TreeView.expanded`, `Resizable.sizes`, and the arrays of callbacks and events.
- `npm run check:dts` also fails when a published `.d.ts` has a mutable array property that is not a bindable output
  (`scripts/ci/readonly-arrays-dts.mjs`), and the strict consumer and React fixtures pass `readonly` arrays and `as const`
  literals, nested `children` and `keywords` included, to every one of these props.
- **BREAKING:** `Code` theme (all variants and the deprecated `stuffcloud*` names): the themed element now has `line-height: normal`, like stuffcloud's design
  (#145, from stuffcloud#121). `[data-theme]` set a fixed `1.5`; stuffcloud's `stuff.css` sets no line height on `body`, so Code text was
  taller than the design. The line height is the new token `--k-leading-body` (`1.5` in `base.css`, `normal` in Code, source
  `design:stuff.css|body{line-height}` in the drift check): Flower, Pop and Line stay exactly as they were. Visible in Code only: text
  without a line height of its own (Card and Modal body, Field hints, Switch and Checkbox hints, Table cells, Accordion panels, ...) gets
  tighter lines, so blocks of text are a few pixels shorter and the Code baselines changed. `Alert`, `Toast` and the sort buttons in
  `Table`'s header keep an own `1.5` (icon, dot and hit area are set against it; stuffcloud's toast sets 1.5 as well); the line between the
  steps of a `Stepper` no longer takes clicks away from a step's link (`pointer-events: none`). **Migration:** to keep the old Code look set
  `--k-leading-body: 1.5` on the themed element (`html[data-theme] { --k-leading-body: 1.5 }`). A theme box nested in another theme
  takes its own theme's value. Documented in docs/themes.md ("Line height") and docs/consumer-guide.md; tested in
  `tests/elements/leading-body.spec.ts` and the token-default test.

### Fixed
- `data-theme` on `<html>` no longer overrides the reader's default font size (#144, from stuffcloud#121): `base.css` set a px
  `font-size` (`--k-text-md`) on every `[data-theme]` element, so a themed root ignored the browser setting and froze every `rem`
  at 16px (17px in Line). The root now takes `calc(var(--k-root-scale) * 1rem)`, i.e. the reader's default size times a new token
  `--k-root-scale` (`1`; Line `1.0625` = 17 / 16, a theme whose `--k-text-md` is not 16px sets it too). At the default 16px
  nothing changes: the root stays `--k-text-md` (16px, Line 17px), no baseline or contrast value moves; at 20px the root, `rem`,
  `em` and text without a size of its own are 20px (Line 21.25px). A theme box in the page (`<div data-theme>`) still sets
  `--k-text-md` as px, and the px `--k-text-*` tokens stay as they are, so component text and heights do not follow the setting.
  The rule on the root has specificity 0: a page's own `html { font-size }` now wins over the theme. Documented in
  docs/consumer-guide.md (Schriftgröße) and docs/themes.md; tested with a 20px browser default in all variants.

## [0.12.4] - 2026-11-26

### Fixed
- `Resizable`, `Table` and `DataTable` (and `<k-resizable>`, `<k-table>`, `<k-data-table>`): a panel or table wrapper that scrolls and
  holds nothing the keyboard can focus (text only; a table without sortable header, checkbox or link in a cell, wider than its
  container or with `stack={false}`) could not be scrolled with the keyboard (axe `scrollable-region-focusable`, WCAG 2.1.1, #137;
  `DataTable` failed the same way, reproduced). Same approach as #132, with the same `watchScrollRegion`: while the box overflows and
  has no tabbable content it is a tab stop with `role="region"`, a name and a focus ring in `--k-focus` (inset, with a gap to the
  border); otherwise there is no extra stop. Names: a table by its caption (`aria-labelledby`, also a visually hidden one), the
  catalogue text `table.scrollLabel` / `dataTable.scrollLabel` ("Scrollable table", German "Scrollbare Tabelle") without one; a panel by its
  `label` (`data-label` of the element), else `resizable.panelLabel` ("Panel 1 of 2", German "Bereich 1 von 2"). No new props. A box
  whose overflow is `visible` or `hidden` (the stacked rows of a table on a phone) is no scroller and gets no stop. `<k-table>` with `stack` off and columns wider than its container no longer widens the
  page: the host is a grid (as the data table already was), so the table scrolls inside its box.

## [0.12.3] - 2026-11-26

### Fixed
- `Drawer`, `Modal` and `Popover`: a body that scrolls and holds nothing the keyboard can focus (text only, no link or button) could not
  be scrolled with the keyboard (axe `scrollable-region-focusable`, WCAG 2.1.1, #132). While the body overflows and has no
  tabbable content, the drawer body (and, for a `Modal` without a close button or footer, the content wrapper of the
  dialog) is now a tab stop with `role="region"`, named by the title (`aria-labelledby`; the catalogue text `drawer.bodyLabel`
  / `modal.bodyLabel`, English and German, when there is no title) and with a focus ring in `--k-focus`. It follows the
  content and the viewport (resize and mutation observers, also for slotted content of the custom elements) and is gone again
  when the content fits or holds a focusable element, so there is no extra tab stop otherwise. Initial focus, the focus
  trap, Escape and the focus return are unchanged, and nothing fires while it renders. A `Popover` panel that scrolls and
  holds only text is a tab stop (`tabindex="0"` instead of `-1`) in the same way.
- `Navbar` and `<k-navbar>` without items (`items` omitted or empty) no longer render the menu button, the phone panel and an empty
  `<nav>` landmark at any width: only `brand` and `actions` are shown (#131). `items` is now optional
  (`items?: NavbarItem[] | undefined`, a non-breaking widening; the element's `items` attribute and property were already optional).
  A navbar with items is unchanged.

## [0.12.2] - 2026-11-25

### Added
- `themeScriptHash(storageKey, options)` and `scriptHash(source)`: the `'sha256-…'` source for `script-src` that allows
  the inline script of `createThemeScript` (or any other inline script, such as `createAccentScript`) under a CSP
  without `'unsafe-inline'` (#125). Async, Web Crypto; the hash covers the exact text, so put the script in unchanged.
- The Svelte build path is tested under a strict CSP in the required `build` job (`npm run test:csp`, #125): a
  production Vite build that mounts every exported component, served with `default-src 'none'; script-src 'self'
  'sha256-<createThemeScript>'; style-src 'self'; …` (no `'unsafe-inline'`, no `'unsafe-eval'`), opens every overlay
  and picker in all eight theme variants and fails on any `securitypolicyviolation`. A canary build with a static
  `style` attribute in Badge's template proves the check fails. The consumer guide documents the tested policy and
  the hash helper.

## [0.12.1] - 2026-11-25

### Fixed
- `<k-button>` in a stacked `<k-modal>` footer (below 520 px; in the Code theme up to 760 px) fills the row in every
  theme, like the Svelte `Button` (#120): the host and the button inside it. Before, Flower, Pop and Line kept the
  button's own width; since #119 only Code stretched it. `Modal` now sets `--k-modal-action-w: 100%` on its footer
  below 520 px and `KModal` reads the token for the slotted hosts, replacing the width rule on the children, so Code
  and the other themes share one mechanism. The Code theme looks as before; a row footer is unchanged.
- A `Button` label wider than its container no longer overflows it (#121, WCAG 1.4.10 reflow): `white-space: nowrap`
  is gone, the button is never wider than its container (`max-width: 100%`), a long label wraps (centred, `wide`
  keeps it at the start) and a word wider than the container breaks (`overflow-wrap: anywhere`). A label that fits
  stays on one line and every size keeps its height: the vertical padding (`--k-space-1`) stays below each size's
  minimum height, and the screenshots of the Code baselines and of the demo in all eight theme variants did not
  change. Applies to `<k-button>`, and to every component that renders a `Button`.

## [0.12.0] - 2026-11-25

### Changed
- Code theme parity with stuffcloud (#111): every item of the former "Approved differences" list was compared again
  with stuffcloud's `src/ui`, `stuff.css` and the mockups S/T, and aligned where WCAG 2.2 AA, the tap target, focus,
  reduced motion, forced colours and the cross-theme API allow it. Visible in `code` and its variants (and the
  `stuffcloud*` aliases) only: pressed buttons no longer move, the danger button turns pink on hover, button text
  uses `line-height: normal`; Input and Select keep their edge on hover and focus (the focus ring stays); Select
  shows the browser's arrow; a field error has no icon; Checkbox is the browser's checkbox filled pink
  (`accent-color`) in a 48 px row, disabled greys the label; Tabs fade no edge on desktop and only the end edge
  below 760 px; Modal opens without animation and below 760 px is T's sheet (full width at the bottom, top edge,
  no shadow) with full-width stacked actions, `<k-button>` in the footer included; the Modal and toast close
  buttons are the app's 48 px ghost icon button; toasts have no tone dot, centred text and no entrance animation;
  FileDrop has no upload icon and no inset ring while dragging, and its button wraps under the prompt as in the app.
  Under forced colours the error icon, the tone dot and kern's own checkbox stay. The few remaining differences
  and their reasons are in `docs/themes.md` ("Remaining differences"). New component tokens (defaults are exactly
  what the components drew before, so Flower, Pop and Line do not change): `--k-button-leading`,
  `--k-button-press-offset`, `--k-button-danger-hover-as-primary`, `-filter`, `--k-field-hover-border`,
  `--k-field-focus-border`, `--k-field-error-icon`, `--k-select-appearance`, `--k-select-chevron`,
  `--k-select-pad-end`, `--k-check-appearance`, `--k-check-tick`, `--k-check-row-h`, `--k-check-disabled-fg`,
  `--k-tabs-fade-start`, `--k-tabs-fade-end`, `--k-modal-action-w`, `--k-modal-width`, `-margin`, `-border-w`,
  `-shadow`, `-enter-dur`, `-close-inset`, `-close-icon`, `--k-close-fg`, `--k-close-hover-bg`, `--k-close-border-w`,
  `--k-close-stroke`, `--k-toast-dot`, `--k-toast-align`, `--k-toast-text-offset`, `--k-toast-close-size`,
  `--k-toast-close-icon`, `--k-toast-enter-dur`, `--k-filedrop-icon`, `--k-filedrop-drag-ring`,
  `--k-filedrop-split-gap`, `--k-filedrop-prompt-basis`. No prop, default or event changed.
  Migration: nothing to do. An app on `code` that wants a part of the old look back sets the token on its
  `[data-theme^='code']` element, e.g. `--k-check-appearance: none; --k-check-tick: block` for kern's drawn
  checkbox, or `--k-modal-width: initial; --k-modal-margin: auto` (inside its own `@media (max-width: 760px)`)
  for the centred phone dialog.
- Demo: no horizontal scrolling at 320 px in any theme (#116); `tests/targets/reflow.spec.ts` checks both demo pages in all
  eight theme variants at 320 x 640 as part of the required `build` job.

## [0.11.0] - 2026-11-25

### Added
- `Button` and `<k-button>` say that they are loading (#109): while `loading`, a visually hidden polite status text
  ("Loading", German "Lädt") is announced, so the state does not depend on the motion of the spinner mark (which
  keeps turning, slowed, under `prefers-reduced-motion`). The text is the new catalogue entry `button.loadingLabel`
  (`strings.ts`, German in `strings-de.ts`) and is overridable with the new optional prop `loadingLabel`
  (`<k-button loading-label="…">`). It is a live region next to the button or link, empty until loading starts, so it is
  not part of the accessible name (that stays the visible label), nothing is announced while idle, and `aria-busy`
  stays. A button that is given `loading` (true or false) renders one more hidden, out-of-flow `<span role="status">` after the control; one that is never given `loading` (e.g. the buttons inside `SortableList`) does not.
- Consumer documentation (#57), in German like the README and linked from it: `docs/consumer-guide.md` (install from
  the release tarball, check the sha256/sha512 files and the lock file's integrity against the release notes, update
  steps, one theme entry per app, `data-theme` values and their colour scheme, theme before first paint, fonts, accent
  API, forced colours, Vite and asset notes, a Content Security Policy table, the component mapping from stuffcloud's
  `src/ui`), `docs/react.md` (React 19 over the custom elements: setup, properties vs attributes, events, controlled
  fields, forms, moving to Svelte, and which `react-*.spec.ts` proves what), `docs/accessibility.md` (the
  accessibility statement: WCAG 2.2 AA target, what is checked automatically, what the components guarantee, known
  limits such as the slowed spinner under reduced motion, what the app has to provide).
- Generated API reference `docs/api/reference.md`: props (type, default, bindable, catalogue text), callbacks and
  snippets of every Svelte component, attributes, properties, events with their `detail` type, slots and methods of
  every custom element, the component's own `--k-<name>-*` variables and the exported data types. It is built by
  `scripts/api-reference.mjs` from `src/lib/components/*.svelte` (Svelte parser and TypeScript API, no build needed),
  `custom-elements.json` and `src/elements/types.ts`; `npm run docs:api` writes it, `npm run docs:check` fails when the
  committed file is stale and runs in the required `build` job. How to read it: `docs/api/README.md`.
- Flower banner as vector art (#110): `@mozra-the-great/kern/assets/flower/banners/garden-frame.svg`
  (`viewBox="0 0 1536 650"`, 70 kB). The design system's `banner.png` (500 kB raster with a title and account names
  in the picture) was redrawn as a text-free SVG with the same composition and palette: plants from all four edges,
  three flat hills along the lower edge, an empty middle, its own cream ground. Filled paths in the fixed Flower
  colours only, like the other flower motifs. `assets/flower/` now has 47 files; `assets/README.md` documents the new
  `banners/` group and the demo's "Marken-Assets" section shows it at full width.

### Changed
- README: a "Dokumentation" list at the top links the new pages; the accessibility statement moved to
  `docs/accessibility.md` and the README keeps a short summary with the link.
- Component test suite, stage 2 (#24): behaviour tests in jsdom for every component that only had a smoke test
  (Popover, Tooltip, DropdownMenu, ContextMenu, Combobox, TagInput, DatePicker, ColorPicker, PinInput, NumberInput,
  TreeView, CommandPalette, SelectGrid, SortableList, Carousel, Resizable, ScrollArea, Marquee, Terminal, DataTable,
  Table, Heatmap, Sparkline, Stat, Pagination, Timeline, Stepper, Navbar, Breadcrumb, Kbd, SkipLink, Tag, HistoryBar,
  DownloadButton, ThemeToggle, Rating, OnlineStatus, RelativeTime, StatusDot, Typewriter, Skeleton, CountUp, Reveal,
  Scramble, Odometer, Highlight, SegmentedControl, Slider, Prose and the small display components) and for the shared
  modules (`anchor.ts`, `color.ts`, `data-utils.ts`, `theme.ts`, `accent.ts`, `announcer.ts`, `strings.ts`,
  `modal-dialog.ts`, `scroll-lock.ts`, `scroll-fade.ts`, `motion.svelte.ts`). Coverage over `src/lib` went from
  65.49 / 48.35 / 67.4 / 63.76 % to 99.53 / 96.25 / 99.95 / 100 % (statements / branches / functions / lines); the ratchet
  in `vitest.config.ts` is now 99 / 96 / 99 / 100, above the 95 % floor. No source file is excluded.

### Fixed
- `Odometer` and `CountUp` (`makeNumberFormatter`) kept their `format` options when `locale` is invalid: they fell
  back to a bare `Intl.NumberFormat()`, so `minimumIntegerDigits`, currency and similar options were dropped. They now
  fall back to the default locale with the same options, and only to the plain default format when the options are
  invalid too.

## [0.10.0] - 2026-11-20

### Added
- Accessibility suite (#25), part of `npm run test:elements` and so of the required `build` job. Every custom element
  (and so every component) is checked in the eight theme variants `code`, `code-light`, `flower`, `flower-wald`, `pop`,
  `pop-dark`, `line` and `line-light`: axe with serious and critical findings failing, on one page with every element
  and in 15 open states (modal, drawer, palette, popover, menus, pickers, suggestions, toasts, tooltip, invalid
  fields, sorted data table, phone menu); keyboard (tab order with a computed focus ring on every stop and no loop,
  ring after Tab and none after a click, each element operated with the keys of its WAI-ARIA pattern, modal dialogs
  trap Tab and give the focus back on Escape, all other overlays release it); reduced motion (no animation or
  transition longer than a frame on any page, in open states and after hover, focus and operation, no smooth
  scrolling; the slowed spinner is the one documented exception); reflow at 320 x 640 (no horizontal scroll, no
  control cut off). New specs `a11y-matrix`, `a11y-keyboard`, `a11y-keys`, `a11y-overlays`, `a11y-motion` and
  `a11y-reflow` in `tests/elements` with shared parts in `a11y-shared.ts`; `a11y.spec.ts` now runs its pages in all
  eight variants. Coverage tables fail the build when a new element is not covered (the page, `STATES`, `KEYBOARD`),
  and every check has a canary that makes it fail on a deliberate violation. See `docs/testing.md`.
- README: accessibility statement ("Barrierefreiheit: Erklärung und was automatisch geprüft wird") with what is
  checked, the one reduced-motion exception and what is not automated.

### Fixed
- `<k-dropdown-menu>`: a click on the button did not open the menu, and the arrow keys did not move past the first
  item. Inside the element's shadow root the window click listener saw the host instead of the button (it closed the
  menu at once) and `document.activeElement` was the host (so no item was current). Both now look through the
  shadow root (`eventWithin`, `activeElementOf`).
- `DropdownMenu` / `<k-dropdown-menu>` on a narrow screen: a button in the middle of a 320 px screen put the menu's
  right edge past the viewport (the page scrolled sideways and items were cut off). The menu is now shifted sideways
  until it fits and is at most as wide as the viewport; it still hangs from the button and scrolls with the page.
- `Pagination` below 300 px: the previous and next buttons show only their arrow (the text stays as the accessible
  name). With a wide label font the two words and the page counter made the page scroll sideways at 320 px.
- `<k-navbar>` on a narrow screen: after opening the menu with Enter or Space the next Tab left the navbar and
  skipped the panel (it comes before the button in the DOM). The focus now moves to the first link; Escape still
  returns it to the button.
- `<k-tooltip>`: the text never reached assistive technology when the trigger was slotted light DOM or inside another
  element (an id reference cannot cross a shadow root). While the focus is in such a trigger it gets `aria-description`
  with the tooltip text; the `aria-describedby` of the Svelte component is unchanged.
- `Table` with sortable columns at 760 px and below: the header was visually hidden but its sort buttons stayed
  focusable, so keyboard users tabbed into invisible controls and nobody could sort on a phone. The sortable headers
  now show as a row of bordered chips above the stacked rows (a table without sortable columns keeps the hidden header).
- `Field` (so Input, Select, NumberInput, Combobox ... ): a control with a wide intrinsic size, such as the text input
  of `NumberInput`, stretched the field past its container at 320 px and made the page scroll sideways. The field's grid
  column is now `minmax(0, 1fr)`.

## [0.9.0] - 2026-11-20

### Added
- Text for assistive technology only (#100): `VisuallyHidden` (`as`: `span` (default), `div`, `p`, `label`,
  `h2`–`h4`; `focusable` shows the content while it has focus; other attributes go to the element),
  `<k-visually-hidden>` (attribute `focusable`) and the global classes `.k-visually-hidden` and
  `.k-visually-hidden-focusable` in `base.css`, so every theme entry ships them. All use the same rule
  (1 × 1 px, `clip-path: inset(50%)`, no wrapping); the text stays in the accessibility tree.
- Save-as-download helpers (#92): `saveBlob(name, blob)` and `saveText(name, text, type?)` offer data the page holds as
  a file: an object URL on a temporary `<a download>` that is clicked once (its click does not bubble to the
  document) and revoked `REVOKE_DELAY_MS` (1 s) later; nothing is sent anywhere. They never throw and return
  `{ ok: true, name, size, type }` or `{ ok: false, error: { code, message, cause? } }` with `code` `no-dom` (no
  document: server rendering, a worker), `invalid` or `failed`. File names go through `sanitizeFileName` (no path
  separators, control, zero-width or direction-override characters, no characters Windows forbids, reserved names
  prefixed, long names shortened keeping the extension; the catalogue's `downloadButton.fallbackName` when nothing is
  left). `saveText` writes UTF-8 with `text/plain` as the default type (`textMimeType`). Types:
  `DownloadResult`, `DownloadOk`, `DownloadFailure`, `DownloadError`, `DownloadErrorCode`, `SaveOptions`.
- `DownloadButton` / `<k-download-button>` (#92), built like `CopyButton`: icon-only with `label` as the accessible name,
  or `showLabel` / `show-label`. Content from `getContent` (a string or `Blob`, also async, called at click time; a spinner
  and ignored clicks while it runs), `blob` or `text`; `name`, `type`. A polite live message (`startedLabel`) set fresh per
  click, visible with `showStatus`; a failure (`getContent` throws or rejects, no content, the browser refuses) shows
  `errorLabel` as an alert under the button. `ondownload(result)` / `onerror(error)`; element events `download`
  (`{ name, size, type }`) and `download-error` (`{ code, message }`, code `content` for a failing producer), for user input
  only. Attributes `text`, `name`, `type`, `label`, `show-label`, `started-label`, `error-label`, `show-status`, `variant`,
  `size`, `reset-after`, `disabled`; the Blob and the producer are the properties `blob` and `getContent`.
- Catalogue `downloadButton` (`label`, `startedLabel`, `errorLabel`, `fallbackName`) in English and German.
- React 19 bridge tests (#35): a real React 19 app (`tests/fixtures/react-app`, StrictMode, development build, strict
  TypeScript with the shipped element typings) runs in Chromium against the built element entries. The Playwright
  specs `tests/elements/react-*.spec.ts` cover form controls with `FormData`, validity and reset, modal, drawer,
  popover and toasts, tabs, tab links, data table, pagination, sortable list, select grid and file drop, controlled
  values, refs, unmount and remount, two roots on one page and `setStrings(de)`. Every test fails on a `pageerror` or a
  console error or warning. They run in `npm run test:elements` (which builds the app first, `npm run build:react-app`);
  `npm run test:types` also type-checks the app. New devDependencies: `react`, `react-dom`, `@types/react-dom`.
- README: "React 19" section with a tested example and the rules for properties, attributes, events and forms.
- Forced colors (Windows high contrast) in every component (#27): under `@media (forced-colors: active)` each
  control keeps a visible edge (border or outline in `ButtonText`/`CanvasText`), the focus ring is `Highlight`,
  selected, current, checked, pressed, open and invalid states differ in more than colour (inverted
  `Highlight`/`HighlightText`, a shape, a heavier or double edge), disabled parts are `GrayText` at full opacity,
  SVG icons take a system colour, and fills drawn only by `background` or `box-shadow` (Switch, Radio, Slider,
  Progress ring, Heatmap, HistoryBar, Stepper, Timeline, TreeView and DataTable selection, Carousel dots,
  Highlight, Caret, Skeleton, Resizable, Sparkline, Spinner, Terminal, Toaster dots, DownloadButton icon, overlays) are redrawn in system
  colours. `base.css` sets the edge, focus, accent, shadow and disabled tokens to system colours with `!important`
  inside the media query, so a theme cannot defeat them. ColorPicker keeps the colours of its swatches. Normal
  rendering is unchanged (all rules sit inside the media query; the visual-regression baselines are untouched).
- Tests: `tests/elements/forced-colors.spec.ts` (a table with one entry per custom element: edge, focus ring after
  keyboard focus, state differences without the background colour, `GrayText`; opened overlays; no theme colour in
  five themes and both system palettes at 1280 and 375 px; axe without serious or critical violations in Code and
  Flower), forced-colors screenshots in `visual.spec.ts` (`fc-*`, dark and light palette), and
  `tests/unit/forced-colors.test.ts` (a styled component needs a forced-colors rule or a documented exemption).
  The PR template has a checklist item for it. `tests/elements/axe.ts` can leave rules out (`disable`).
- Component behaviour tests (#24, stage 1): a second Vitest project (`dom`, jsdom with
  `@testing-library/svelte` and `user-event`) next to the node tests. A smoke test renders every
  component exported from `src/lib/index.ts` (and fails when a new export has no entry); behaviour suites
  cover Button, IconButton, Link, Card, Tile, Field, Input, Textarea, Select, Checkbox, Switch, RadioGroup,
  Tabs, TabLinks, Modal, Drawer, FileDrop, Progress, ProgressRing, Toaster, Code, CodeBlock, CopyButton and
  Mascot. `docs/testing.md` maps each stuffcloud test file to its kern counterpart.
- `npm run test:coverage`: v8 coverage over `src/lib` (text report, `coverage/lcov.info`), uploaded as a CI
  artifact, with a ratchet at the current numbers rounded down (raised to 95 % in stage 2).

### Changed
- CI review (#102): the tiered `claude-review` runs two more reviewers in parallel, `review-security` (opus, after
  Anthropic's `/security-review`, confidence ≥ 8/10) and `review-docs` (sonnet, documentation the change makes wrong);
  every review agent gets a working-environment note (single `gh pr diff` / `gh pr view` calls only), the validator
  rules for security and docs findings, and security findings are posted as `**Security (<severity>):**`. Files taken
  unchanged from Mozra-the-great/StressMySite `main` (identical in nagellacke and stuffcloud); job name and the
  `claude-code-action` pin (v1.0.283) are unchanged.

### Fixed
- `<k-button type="submit">` and `type="reset"` failed with `TypeError: form.reset is not a function` when a control in
  the form had the id or name `reset` or `submit` (the control shadows the form's method). They now call the
  `HTMLFormElement` methods directly.
- A kern form element whose `name` was set as a property (what React 19 does for `name="…"`) was missing from
  `FormData` and the submit: a form-associated element is named by its `name` attribute. `name` is reflected to the
  attribute now, on every form element.
- `disabled={true}` set as a property (React 19) did not disable the host for the form: the field was still submitted
  and matched `:enabled`. `disabled` is reflected to the attribute, so the host is disabled like a native field.
- `form="id"` on a kern form element threw `Cannot set property form … which has only a getter` in React 19 (it sets
  the property because the element has one) and unmounted the tree. `form` accepts the id now and sets the attribute.
- Under forced colors the checkbox mark, Switch thumb, Radio dot, Slider fill, ProgressRing arc, Spinner arc, Heatmap
  cells, HistoryBar bars, Stepper connectors, tree and table row selection, the current Navbar link and the
  selected segment, day and pagination page were invisible or looked like their unselected neighbour.

## [0.8.0] - 2026-11-19

### Added
- Code theme source of truth (#37): `src/lib/themes/code.tokens.json`, shipped as
  `@mozra-the-great/kern/themes/code.tokens.json`, lists every token of every Code variant with its value and
  where it comes from in stuffcloud's `docs/design` (or the app, or the design-system artifact for light, paper and
  contrast). `brands/code.css` is generated from it (`npm run tokens:code`). `npm run tokens:check` (CI) compares it
  with the checked-in design snapshot `scripts/ci/code-theme-snapshot.json`; `node scripts/ci/code-theme.mjs
  --against <stuffcloud>` compares the snapshot with a stuffcloud checkout (also runnable from stuffcloud's CI) and
  `--refresh` rewrites it (docs/themes.md, "Code theme source").
- Instance-neutrality guard (#37): `npm run neutrality:check` (CI) fails on e-mail addresses, URLs, domains and IPv4
  addresses in the themes, the snapshot and `assets/**`, plus an operator list from the Actions secret or variable
  `KERN_FORBIDDEN_TERMS` (never printed).
- Component tokens (#38): Button (`--k-button-*`), Input and Select (`--k-field-font`, `-size`, `-bg`,
  `--k-select-bg`, `--k-field-pad-x`, `-disabled-opacity`), Field and Label (`--k-field-label-color`, `-hint-font`,
  `-hint-size`, `-hint-color`), Checkbox (`--k-check-*`), Card (`--k-card-bg`, `-pad`, `-gap`), Tabs (`--k-tabs-gap`,
  `-scrollbar`, `--k-tab-*`, including `--k-tab-divider-w` for a strip of cells), Modal (`--k-modal-*`, including
  `--k-modal-actions-direction` for stacked actions at a theme's phone breakpoint), Progress
  (`--k-progress-track`, `-track-border-w`), Toaster (`--k-toaster-width`, `--k-toast-pad`, `-msg-size`, `-ok-border`,
  `-warn-border`) and FileDrop (`--k-filedrop-*`). Every default is the previous look: Flower, Pop and Line do not
  change (`npm test` checks every variant).
- Visual regression of the Code theme (#38): Playwright screenshots of those components in `code` and `code-light`
  at 1280, 375 and 320 px (`tests/elements/visual.spec.ts`, in the `build` job); the `stuffcloud` aliases render
  against the same baselines.
- Accent API (#41, generic part): a custom accent colour on top of any standard theme, with WCAG contrast guaranteed.
  `accentTokens(hex, { theme | scheme | surfaces, roles })` derives `--k-accent`, `--k-on-accent`, `--k-accent-soft`,
  `--k-accent-mark`, `--k-accent-text`, `--k-primary`, `--k-on-primary`, `--k-primary-hover`, `--k-on-primary-hover` and
  `--k-focus` (text 4.5:1, marks and focus 3:1 on bg, raised and sunken, light and dark; a colour that already passes is
  kept, otherwise only its OKLCH lightness moves) and reports `adjustments`, `checks` and `guaranteed`. `accentCss(hex)`
  writes one rule per standard theme (aliases included), so a later light/dark switch keeps the contrast;
  `installAccent` / `removeAccent` put it on the page (`<style id="kern-accent">`, optional `localStorage` copy and
  `theme-color` meta); `createAccentScript(key, { nonce })` is the head snippet that paints a stored accent before the first frame (it accepts only
  the exact shape `accentCss` writes: `--k-…: #rrggbb` declarations of the accent tokens, no `url()`, `content`, `display` or `@` rules);
  `installAccent` takes a CSP `nonce` too;
  `applyAccent(el, hex)` / `clearAccent(el)` set inline tokens on one element (surfaces read from its computed `--k-bg…`,
  so a custom theme works). Invalid input returns `{ ok: false, error }` (typed code), changes nothing and never throws;
  server-side the DOM functions return `no-dom`. Also `ACCENT_GROUNDS` (the surfaces of every `data-theme` value, kept in
  step with the theme CSS by a test), `ACCENT_TOKENS` and the types. `window.kern.accent` and the new entry
  `@mozra-the-great/kern/elements/accent` (no tag) expose the same functions in the elements build, typed.
- `@mozra-the-great/kern/themes/accent.css`: CSS-only accent fill (`data-k-accent` + `--k-accent-color` set `--k-accent` and a
  black or white `--k-on-accent`, at least 4.58:1 for every sRGB colour); text, mark, primary and focus need the JavaScript API.
- Demo section "Eigene Akzentfarbe". kern does not build a theme per brand: an app picks a standard theme and sets only the
  accent (there is no `nagellacke` or `nailvault` theme; docs/themes.md, "Eigene Akzentfarbe").

### Changed
- The **Code** theme reproduces stuffcloud's component look (#38): sentence-case Inter 600 15 px buttons with
  28 px padding and the ghost-style secondary button, JetBrains Mono 15 px fields on a transparent ground with
  muted labels and mono hints, a pink checkbox, transparent cards with 20 px padding, tabs as a strip of cells
  (selected cell raised, 600, accent underline, pink on hover), the design's dialog (page background, 32 px title,
  36/36/32 px padding; 28 px title and stacked actions below 760 px), a `line` progress track, 420 px toasts with
  green and amber edges, and a transparent drop zone with a mono prompt. The remaining differences are listed in
  docs/themes.md for approval.
- Code theme values now follow stuffcloud's `docs/design` where it and the design-system artifact disagreed (#37):
  `--k-border` (dark) `#6e6e78` → `#6c6c76` (`--field-border`), `--k-backdrop` (dark) `rgba(0,0,0,.6)` →
  `rgba(16,16,18,.55)` (the delete-site dialog), and the font stacks of `stuff.css` (`'Inter', system-ui, sans-serif`;
  `'JetBrains Mono', ui-monospace, monospace`; `'Silkscreen', monospace`). Same under the `stuffcloud` aliases.

## [0.7.0] - 2026-11-19

### Added
- `SortableList` and `<k-sortable-list>` (#68): an ordered list whose items have Up, Down and Remove buttons with the
  item name in their accessible name (`Move {name} up`; it contains the visible text, WCAG 2.5.3, English
  and German in the catalogue). The focus stays on the pressed button after a move, moves to its partner when
  that button is disabled at an end of the list, and after a removal goes to the next item. The list never
  reorders itself: `onmove(from, to)` / `onremove(index)` (element: `move` with `{ from, to }`, `remove` with
  `{ index }`, user input only), a host that applies the change later (a framework re-render) keeps the focus
  rules for up to 1.5 s. Props `items`, `key`, `itemLabel`, `label`, `upText`, `downText`, `removeText`,
  `upLabel`, `downLabel`, `removeLabel`, `removable`, `dragDrop` (dragging with the mouse is an extra) and an
  `item` snippet; the element reads `{ id, label, description? }` items. Announcing a move is the host's job
  with `announce()` (README, demo).
- `SelectGrid` and `<k-select-grid>` (#68): pictures as a multi-select `role="listbox"` (`aria-multiselectable`) with
  one Tab stop (roving tabindex), arrow keys by one place and by one row (columns measured from the layout,
  Left and Right swap in `dir="rtl"`), Home, End, PageUp, PageDown, Space and Enter toggle, Shift+arrow and
  Shift+Space extend, Ctrl/Cmd+A selects all, Esc clears, Alt+arrow reorders with `reorderable` (plus
  dragging); the selection shows as a check mark and heavier outline, not by colour alone, and in
  `forced-colors`. `bind:selected` / `onchange` (keys in the order of `items`; element: `selected` and `change`),
  `onmove(from, to)` (element: `move`), `key`, `itemLabel`, `min`, `caption`, `reorderHint`, an `item` snippet
  (picture, with the selected state) and `--k-select-grid-ratio`. The element reads `{ id, label, src?, description? }`.
  The focus returns to the Tab stop when the focused item goes away.
- `moveItem(items, from, to)` and the types `SortableItem`, `SelectGridItem` and `ItemKey`; catalogue entries
  `sortableList` and `selectGrid` with a complete German translation.
- Brand artwork for Pop, Line and Flower (#84), shipped like the Code pixel art under
  `@mozra-the-great/kern/assets/<brand>/…` (covered by the existing `./assets/*` export): `assets/pop/`
  (88 SVGs: logo, 11 mascots with dark twins of the floaters, 18 Stuffy outfits, 5 accessories,
  31 tool icons, 22 seasonal badges, Advent wreaths and a tree), `assets/line/` (48: logo in ink and
  white, 9 mascots, 17 outfits, 8 tool-category tiles, 6 seasonal pieces, 6 illustrations) and
  `assets/flower/` (46: 16 blossoms, 20 leaves and branches, 10 trees). Vector art from the
  design-system artifacts plus the moodboard art they lack; fixed colours, each file with `xmlns` and
  `viewBox`. Use them with `<img alt="">`; `Mascot` stays the pixel-art runtime (README, "Mascot").
  The demo's "Marken-Assets" section shows every brand on its own ground.

### Changed
- `npm run assets:check` guards every brand: each folder has a `manifest.json` (size, sha256, plus
  the pixel grid or the `viewBox`), and the check also fails on unsafe SVG constructs (scripts,
  handlers, `<foreignObject>`, `<image>`, external references, `data:` URIs, `<style>`) and on an
  unknown brand folder. `npm run assets:manifest` rewrites all manifests.
- The **stuffcloud** design is now called **Code** (#85): kern's themes are general standard designs, and
  the stuffcloud app keeps using this one under the new name. The theme (`data-theme="code"`,
  `code-dark`, `code-light`, `code-paper`, `code-contrast`; `themes/brands/code.css`; entry
  `@mozra-the-great/kern/themes/code.css`), the pixel art (`assets/code/`, with its manifest and
  `@mozra-the-great/kern/assets/code/*`) and the art catalogue (`CODE_ART`, `CodeArt`, `isCodeArt`;
  file `code-art.ts`) carry the new name. The demo, `ThemeToggle` and `createThemeScript` fall back
  to `code` (a stored `stuffcloud` theme still works and toggles within the old spelling). Nothing
  looks different. The old names keep working until 1.0, see Deprecated. `Mascot` and `<k-mascot>`
  behave as before (`base` is your own URL); `artUrl` now reports `unknown Code art "…"`.

### Deprecated
- Every old **stuffcloud** name of the rename above (#85) is a deprecated alias, removed in 1.0.
  Nothing has to change to keep working; migrate when convenient:

  | Old (deprecated) | New |
  | --- | --- |
  | `data-theme="stuffcloud"` (= `stuffcloud-dark`) | `data-theme="code"` (= `code-dark`) |
  | `data-theme="stuffcloud-light"` | `data-theme="code-light"` |
  | `data-theme="stuffcloud-paper"` | `data-theme="code-paper"` |
  | `data-theme="stuffcloud-contrast"` | `data-theme="code-contrast"` |
  | `[data-theme^='stuffcloud']` in your own CSS | `[data-theme^='code']` (both are matched by kern's rules) |
  | `import '@mozra-the-great/kern/themes/stuffcloud.css'` | `import '@mozra-the-great/kern/themes/code.css'` |
  | `<link href="…/dist/themes/stuffcloud.css">` | `<link href="…/dist/themes/code.css">` (`dist/themes/stuffcloud.css` stays as a one-line `@import` of `code.css`) |
  | `@mozra-the-great/kern/assets/stuffcloud/*` | `@mozra-the-great/kern/assets/code/*` |
  | `node_modules/@mozra-the-great/kern/assets/stuffcloud/` (a build step that copies the folder) | `node_modules/@mozra-the-great/kern/assets/code/`. This one is **not** aliased: the `exports` alias covers imports only, the folder on disk is gone, so change the path now |
  | `STUFFCLOUD_ART` | `CODE_ART` |
  | `StuffcloudArt` (type) | `CodeArt` |
  | `isStuffcloudArt()` | `isCodeArt()` |
  | `themePair()` / `THEME_FAMILIES.stuffcloud` | `THEME_FAMILIES.code` (both families exist) |

  How the aliases work: every rule of `brands/code.css` names both spellings (`[data-theme^='code'],
  [data-theme^='stuffcloud']`, likewise each variant), so the old values resolve to exactly the same
  tokens, `@media` rules included; `exports` maps `./themes/stuffcloud.css` to `dist/themes/code.css`
  and `./assets/stuffcloud/*` to `assets/code/*` (one copy of the files in the package; the plain file
  `dist/themes/stuffcloud.css` is a one-line `@import` of `code.css`); the old
  TypeScript names are `@deprecated` re-exports of the new ones. A test proves that both
  spellings compute identical tokens in a browser. Not renamed: the stuffcloud app itself (the
  `consumer/stuffcloud` label, "stuffcloud's TS flags" in the strict-consumer fixture, links to its
  repository and the parity notes).

## [0.6.0] - 2026-11-19

### Added
- `CodeBlock` and `<k-code-block>` (#46): stuffcloud's code block on top of `Code` (block mode): text
  copy button when `copyLabel` is set (or `copy`; `showCopyLabel={false}` / `copy-icon` for an
  icon-only one), polite announcement of `copiedLabel` / `copyErrorLabel`, `oncopy(copied, text)` for
  every attempt (element: `copy` with the text, `copy-error`), no visible scrollbar (`hideScrollbar`,
  element `show-scrollbar`), focusable named region while it scrolls. `Code` gains `copyShowLabel`,
  `hideScrollbar`, `oncopyerror` and a forced-colors rule.
- `TabLinks` and `<k-tab-links>` (#47): navigation tabs as links in a named `<nav>`, `aria-current="page"`
  on the current one, same look as `Tabs` (`look`), sideways scroll with a fade on the hidden side and
  the focus ring inside. `onnavigate(link, event)` / cancelable `navigate` for client-side routers.
  Type `TabLinkItem`.
- `Tabs` as an app tab bar (#48): `panel` is optional; without it (element: without children) there is
  no tabpanel and no `aria-controls` unless an item names one with `controls`. `TabItem` gains `badge`,
  `dot`, `badgeLabel`, `badgeTone` (`accent` | `danger`) and `hidden`; the badge is decorative and its
  meaning is part of the tab's name ("More Sync error"). Arrow keys skip hidden and disabled tabs; a
  hidden, disabled or unknown `value` leaves Tab focus on the first usable tab. The strip fades its
  edge while tabs are hidden, and the selected pill draws its focus ring in `--k-on-primary`.
- `Tile` and `TileGrid`, `<k-tile>` and `<k-tile-grid>` (#49): ruled grid of cells (grid draws the top
  line, each tile its right and bottom one), `min` column width (default 280px), whole-cell links with
  `href` (`target`, `rel`), `as` element choice (`ul`/`li`; the elements set `role="list"` /
  `role="listitem"` on themselves), row layout when the grid is narrower than 760px (container query).
- `Drawer` parity with `Modal` (#74): `dismissible`, `initialFocus`, `closeOnBackdrop` and a cancelable
  `oncancel`; the page scroll lock is shared with Modal (one count, nested overlays keep the page
  locked). `<k-drawer>` gets `dismissible`, `initial-focus`, `close-on-backdrop` and the `cancel` event.

### Changed
- **BREAKING:** `<k-modal>` and `<k-drawer>` fire `close`, and `Modal`/`Drawer` call `onclose`, only when
  the user closes them (Escape, close button, backdrop, a `<form method="dialog">` button in Svelte);
  setting `open` to false from code closes silently (#75). Migration: code that relied on `close` after
  `open = false` runs its follow-up where it sets `open` instead. A controlled React wrapper
  (`open={x}` with `onclose={() => setX(false)}`) needs no change and no longer gets a redundant event.
- `Drawer` locks the page scroll while it is open and sends Escape, the close button and the backdrop
  through `oncancel` / `cancel` first, like Modal. Without the new props it still closes the same way.

- Default texts as a catalogue (#58): every label, accessible name and announcement a component shows
  when no prop is given is an entry of `KernStrings` (by component and name), English built in. New
  exports `setStrings(...bundles)`, `resetStrings()`, `getStrings()`, `getLang()`,
  `registerStrings(lang, bundle)`, `setLocale(lang)`, `followLang(root?)`, `en`, `de` (complete German
  bundle, its own module so it tree-shakes away), `createStringsStore`/`sharedStringsStore` and the types
  `KernStrings`, `KernBundle`, `KernStringsInput`, `StringsStore`. A prop or attribute still wins. The choice is
  reactive (components already on the page switch language) and lives on
  `globalThis[Symbol.for('kern.strings')]`, so the Svelte package and the custom-elements bundle share it;
  `lang` of the chosen bundle is also the default `locale` of CountUp, Odometer, NumberInput, DatePicker,
  RelativeTime, Stat, Sparkline, Heatmap, HistoryBar and Timeline (without a choice they keep using the
  browser's). Elements: `window.kern.strings` (`set`, `reset`, `get`, `register`, `setLocale`, `followLang`,
  `en`, `de`) and the entry `@mozra-the-great/kern/elements/strings`; `kern-elements.js` registers `en` and `de`.
  Texts that were hard-coded and are now overridable: the Card fallback name "Open", the Code region name,
  the Terminal name, the ThemeToggle names, the FileDrop drop prompts, the DatePicker placeholder pattern,
  the spoken key names of Kbd, the status names of StatusDot, HistoryBar and Timeline, and the
  `aria-roledescription` of Carousel (new props `roleDescription` / `slideRoleDescription`,
  `<k-carousel>`: `role-description`, `slide-role-description`). `Link` gets `externalLabel`
  (`<k-link external-label>`) for the hidden "(opens in a new tab)". The generated typings carry
  `KernStrings` (written from the catalogue, so they cannot drift).
- `Prose` / `<k-prose>` (#59): typography for long plain text with a line length of `--k-prose-measure`
  (68ch), `--k-prose-leading` and `--k-prose-gap` (new tokens), link styling and forced-colors support.
  `text` turns blank lines into paragraphs, keeps line breaks and makes links of `http(s)://` and e-mail
  addresses (external ones: `target="_blank"`, `rel="noopener noreferrer"` and a spoken hint; never another
  scheme); without `text` the children get the same typography. Text is never read as HTML.
  `parseProse(text)` is exported.
- CI guard against markup from strings (#59): `npm run check:html` fails on `{@html}`, `innerHTML`,
  `outerHTML`, `insertAdjacentHTML`, `document.write`, `createContextualFragment` and `srcdoc` in
  `src/lib` and `src/elements`; it runs in the `build` job.
- `SkipLink` / `<k-skip-link target label>` (#64): hidden until it has keyboard focus, then shown with a
  focus ring (forced-colors aware); Enter focuses the target element (it gets a temporary `tabindex="-1"`)
  without touching the address bar, and falls back to the normal fragment link when the target is missing.
- `LiveAnnouncer` / `<k-live-announcer>` and `announce(message, politeness)` (#64): one polite
  (`role="status"`) and one assertive (`role="alert"`) region, present from the first render. The state is a
  framework-free store on `globalThis[Symbol.for('kern.announcer')]` (like the toast queue), so `announce()`
  from the Svelte package, `window.kern.announce()` and `elements/live-announcer` reach the same regions;
  only the first live-announcer on a page fills its regions. An equal message is cleared and set again, and
  a message is removed after 10 s. Exports `announce`, `createAnnouncer`, `sharedAnnouncer`,
  `ANNOUNCE_CLEAR_MS`, `ANNOUNCE_REPEAT_MS` and the types `Announcer`, `AnnouncerHost`, `Politeness`.
- `OnlineStatus` / `<k-online-status>` (#64): a non-blocking notice while `navigator.onLine` is false,
  announced through the announcer (the notice is a live region itself when none is mounted or
  `announce` is off). `bind:online`, `onchange` (element: `change` with `{ online }`, only on a change),
  `offlineTitle`, `offlineText`, `onlineText` (or the catalogue), `politeness`, `announcer`.
- The a11y test pages are now checked in the `line` theme as well; new pages `strings` and `primitives`
  (also with the skip link focused and while offline) join the axe run.

## [0.5.0] - 2026-11-19

### Added
- Theme `line` (= `line-dark`) and `line-light` from the Line-Designsystem (#77): pill controls, 1.5px
  borders, no shadows, Outfit / Inter / JetBrains Mono, 44px targets for every pointer, buttons 52px.
  Entry `@mozra-the-great/kern/themes/line.css`, also part of `themes.css`. Control borders and the
  light accent mark are adjusted to kern's 3:1 contract (mapping in `brands/line.css` and
  `docs/themes.md`). `ThemeToggle` and `createThemeScript` know the `line` family.
- `Progress` parity with stuffcloud (#42): `tone` (`'default' | 'warn'`), `valueText`
  (`aria-valuetext`), `hideLabel`; `<k-progress>` gets `tone`, `value-text`, `hide-label`. Inputs are
  normalised (value clamped to 0…max, NaN/Infinity count as 0, a non-positive or non-finite `max`
  falls back to 100; `aria-valuenow`/`aria-valuemax` report the normalised values). The
  indeterminate bar draws stripes moved with `transform` only, tuned by the new tokens
  `--k-progress-period`, `--k-progress-loop`, `--k-progress-ease` (stuffcloud: `steps(4)`);
  forced-colors rules keep the fill visible in `Highlight`.
- `Toaster` parity with stuffcloud (#43): timers pause while a toast is hovered, holds focus or the
  tab is hidden and resume with the remaining time; two live regions (`role="status"`,
  `role="alert"` for danger) exist before the first toast; a limit of open toasts (`max`, default
  5, oldest closes first); positions `bottom-left` and `top-left`; tokens `--k-toaster-offset` and
  `--k-toaster-offset-mobile` (bottom positions below 760px; stuffcloud 76px); forced-colors rules.
  `<k-toaster>` gets `max` and `undo-label`.
- Injectable toast queues: `createToastQueue({ max })`, `sharedToastQueue()` and the `queue` prop
  of `<Toaster>`; the page-wide queue stays the default. Exports `TOAST_DURATIONS`, `TOAST_MAX`
  and the types `ToastQueue`, `ToastCloseReason`.
- Toast lifecycle callbacks for undo/commit (#44, nagellacke Snackbar semantics): `onundo` (shows
  an undo button labelled by the Toaster's `undoLabel`), `oncommit` (exactly once on every close
  except undo), `onclose(reason)` with `timeout | dismiss | action | undo | replaced | cleared`,
  and `key` (a new toast with the same key replaces the old one, which commits first). Same API in
  `window.kern.toast`; `toast.clear()`. `<Toaster>` gets `ondismiss`, `onundo`, `onaction`;
  `<k-toaster>` fires `dismiss`, `undo` and `action` (`detail: { id, key }`) for the buttons the
  user pressed. After a keyboard activation, focus moves to the next toast or back to where it
  came from.
- `Modal` modes for blocking dialogs (#45): `dismissible={false}` (no Escape, no backdrop close,
  no close button; `closedby="none"` plus a fallback for browsers without it), `initialFocus`
  (element or selector), `alert` (`role="alertdialog"`), `oncancel` (cancelable close request).
  `<k-modal>`: `dismissible="false"` attribute or property, `initial-focus`, `alert`, and a
  cancelable `cancel` event. The page behind an open modal no longer scrolls (nested modals
  share one lock).
- Demo section "Rückmeldung" and element demos for the above; Vitest tests of the progress
  normalisation and the toast queue (`tests/unit`), Playwright tests of the elements
  (`tests/elements/feedback.spec.ts`).
- `Button`: `wide` (full width, label at the start and the last child at the end, as stuffcloud's
  `wide`), `size="icon"` (a `--k-tap-icon` square for an icon with `aria-label`) and the typed link
  props `target`, `rel`, `download`, `hreflang`, `referrerpolicy`. `<k-button>` gets `wide`, `target`,
  `rel`, `download` and `label` (accessible name for icon-only content) (#52).
- Token `--k-disabled-opacity` (0.5; stuffcloud 0.4), used by Button, IconButton and CopyButton, and a
  forced-colours state (GrayText) for them (#52).
- `Card`: `as` (`article` | `section` | `div` | `li`) and pass-through of `id`, `aria-*`, `data-*` and
  event attributes to the root (#50). `onclick` makes the title a `<button>` whose hit area covers the
  card, while footer, badge and content controls stay separate (no nested interactive elements);
  `actionLabel`, `actionHaspopup`, a `badges` snippet and `muted` (#51). `<k-card>`: `as` (`li` sets
  `role="listitem"` on the element), `clickable` with the event `action`, `action-label`,
  `action-haspopup`, `muted` and the slot `badges`.
- `FileDrop`: `mode="dispatch"` (no list; each pick or drop goes to `onfiles`; the same file can be
  picked again), `onreject(files)`, `rejectMessages`, `buttonLabel` (a separate picker button) and an
  exported `reset()`; refused files are reported before accepted ones. `<k-file-drop>`: `mode`,
  `button-label`, `no-reject-messages`, the event `reject`, a writable `files` property and `reset()`
  (#53).
- `matchesAccept()`, `splitFiles()` (the `<input accept>` grammar) and the type `SplitFiles` are
  exported (#53).
- `Field`: `keepHint` (hint and error together, the error referenced first), `announce`, `labelId`,
  and `required` in the snippet argument (type `FieldControlProps`, exported). `Input`, `Select` and
  `Textarea` take `keepHint`, their elements `keep-hint` (#54).
- `CopyButton`: `text` (alias of `value`) and `showLabel` (a visible label that is the accessible
  name); `<k-copy-button>`: `text`, `show-label` (#72).
- `StatusMessage` component and `<k-status-message>` element: a visible `role="status"` or
  `role="alert"` paragraph that is present and empty from the first paint (#72).
- The Custom Elements Manifest and typings describe element methods (`@method` tag) and writable
  properties.
- Tests: Vitest renders the components with `svelte/server` (`tests/components`), Playwright checks
  the parity behaviour of the elements (`tests/elements/parity.spec.ts`); both run in the existing CI
  steps.

### Changed
- **BREAKING:** default toast durations follow stuffcloud: info and ok 6000ms (was 5000), warn
  10000ms (was 5000), danger stays until dismissed also through `toast({ tone: 'danger' })` (was
  5000; `toast.danger()` already stayed). At most 5 toasts are open; the oldest closes with reason
  `replaced`. Migrate: pass `duration` to keep the old timing; set `max` on the Toaster (or
  `queue.max = Infinity`) for no limit.
- **BREAKING:** the page-wide toast store on `globalThis[Symbol.for('kern.toasts')]` has a new
  shape (`version: 2`, a `ToastQueue`). A page that mixes this kern with an older copy (Svelte
  package and elements bundle of different versions) gets two separate stores; load both from
  the same version.
- **BREAKING:** `<Toaster>` renders its toasts inside two live regions (`role="status"` and
  `role="alert"`) instead of a `role` on each `<li>`; the markup is `div.list > div.toast`. Styles
  that targeted `.k-toaster ol`/`li` need the new selectors.
- `action.onclick` of a toast now runs after the toast is removed (it ran before); a throwing
  callback no longer leaves the toast open.
- `Progress` `value` also accepts `null` (indeterminate), like `ProgressRing`; the determinate
  width transition follows `--k-dur` (off under reduced motion) instead of a fixed 300ms.
- `<k-modal>` documents that `close` also fires when the app closes it through `open` (unchanged
  behaviour).
- **BREAKING:** `Button` with `href` and `disabled` (or `loading`) stays an `<a>`, without `href`,
  with `role="link"` and `aria-disabled="true"`, instead of turning into a disabled `<button>` (#52).
  Migration: style or query a disabled link as `a[aria-disabled="true"]`; code that looked for a
  `<button disabled>` there must look for the link.
- **BREAKING:** the error paragraph of `Field` (and of every component built on it) has
  `role="alert"`, so an error that appears is announced (#54). Migration: nothing to do for most
  forms; pass `announce={false}` to `Field` where the control announces the error itself.
- `Input`, `Select` and `Textarea` merge a consumer's `aria-describedby` with their own ids instead of
  dropping it; the generated description ids are now `<id>-error` and `<id>-hint` (#54).
- `CopyButton` sets its message fresh on every click (cleared, then set after a short pause, so the
  same result is announced again) and keeps it until the next click; only the icon resets after
  `resetAfter`. The success and error colours apply to the icon only (#72).

## [0.4.0] - 2026-11-19

### Added
- `Mascot` component and `<k-mascot>` element: the pixel-art runtime moves from stuffcloud into kern
  (#55, stuffcloud ADR 0008). Draws any shipped stuffcloud SVG (by mascot name or
  `<group>/<file>` path) or a consumer URL through `<img>`: integer scales only (`scale`,
  `compactScale` below 760px), box reserved before the image loads, `transform`-only `steps(1)`
  bob with the tokens `--k-mascot-bob-period` (1.2s) and `--k-mascot-bob-offset` (4px), paused
  off-screen and in hidden tabs, still under `prefers-reduced-motion`, decorative unless `label`
  is set, no canvas, no `data:` URIs.
- Exports `MASCOT_NAMES`, `MASCOT_SOURCES` (stuffcloud names → kern files, same shape as
  stuffcloud's), `STUFFCLOUD_ART` (pixel grid of every shipped SVG), `artPath`, `artUrl`,
  `normaliseScale`, `integerScale`, `mascotSize`, `BOB_PERIOD_MS`, `BOB_OFFSET_PX`,
  `COMPACT_MAX_WIDTH_PX` and the types `MascotName`, `MascotSource`, `MascotArt`, `MascotMotion`,
  `PixelGrid`, `StuffcloudArt`.
- The missing stuffcloud pixel art (#56): 31 tool stickers and 7 seasonal decorations; kern now
  ships the same 115 SVGs as stuffcloud's `docs/design/prototypes`, byte for byte.
- `assets/stuffcloud/manifest.json` (size, sha256 and grid per file) and a drift check
  (`npm run assets:check`, in the `build` job; `--against <dir>` compares with a stuffcloud
  checkout); refresh with `npm run assets:manifest` (see `assets/README.md`).
- Playwright tests of `<k-mascot>` under a strict CSP (`npm run test:mascot`, in the `build` job)
  and Vitest tests of the catalogue, the name mapping and the stylesheet rules.
- CI type-checks a Svelte app with stuffcloud's compiler flags (`strict`,
  `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
  `noPropertyAccessFromIndexSignature`, `noUnusedLocals`, `svelte-check --fail-on-warnings`)
  against the built package, using every component (`npm run test:consumer`), and fails on the
  type `any` in the published `.d.ts` files (`npm run check:dts`).
- ESLint (typescript-eslint strict and strict-type-checked, eslint-plugin-svelte,
  `no-explicit-any` as an error) and Prettier with prettier-plugin-svelte; `npm run lint` runs
  in CI, `npm run format` formats (#23). The code base is formatted once; the commit is listed
  in `.git-blame-ignore-revs`.

### Changed
- The demo build no longer inlines SVGs as `data:` URIs (`build.assetsInlineLimit`).
- The last uses of `any` are gone (`Button` link branch, `formAssociated()`, the menu element
  wrappers); kern itself now compiles with `exactOptionalPropertyTypes`.

### Fixed
- Strict TypeScript consumers (#22): every optional prop of every component, every optional
  field of the exported types (`TabItem`, `SelectOption`, `MenuEntry`, `ToastInput`, the element
  types …) and the `statusLabels` maps accept an explicit `undefined`, so apps compiled with
  `exactOptionalPropertyTypes` can pass `string | undefined` values. `undefined` behaves like a
  prop that is left out.
- Bindable props can be bound to state that is `undefined` (`bind:value={x}` with
  `x: string | undefined`, also `checked`, `open`, `page`, `files`, `selected` …). Before, the
  components gave these props a fallback, and Svelte throws `props_invalid_value` for such a
  binding; now the default applies where the value is read and the bound variable stays
  `undefined` until the user changes something.
- `toast({ duration: undefined })` (or `tone: undefined`) keeps the default instead of a toast
  that never closes.

## [0.3.0] - 2026-11-19

### Added
- Per-brand theme entries `@mozra-the-great/kern/themes/stuffcloud.css`, `…/flower.css`,
  `…/pop.css`: base tokens plus one brand, so a consumer build ships only its brand
  (`themes.css` keeps all of them). Theme rules moved to `themes/brands/<brand>.css`; the old
  two-line import (`themes/base.css` + `themes/stuffcloud.css`) still works.
- `npm test` (Vitest): a contrast test that reads the theme CSS and checks text pairs (4.5:1)
  and borders, focus and accent marks (3:1) for every `data-theme` variant, and a test that
  builds each brand entry with Vite and fails when another brand's selectors or colours are in it.
- `npm run test:targets` (Playwright): measures every interactive element of the demo at 375px
  with a coarse pointer (and at 1280px for Stuffcloud and Pop) and fails below 44px.
- Tokens: `--k-accent-mark`, `--k-line-strong`, `--k-line-dashed`,
  `--k-surface-info|ok|warn|danger|selected`, `--k-bg-code`, `--k-fg-code`, `--k-fg-hint`,
  `--k-fg-soft`, `--k-fg-disabled`, `--k-shadow-sm`, `--k-space-2-5|3-5|6-5` (10/14/28px),
  `--k-tap-min` (44px), `--k-tap-icon`, `--k-tap-target` (0 for the mouse, 44px on touch).
  Mapping of every stuffcloud variable in `docs/themes.md`.
- Custom elements forward native attributes to their inner control (#31): `k-input`
  (`maxlength`, `minlength`, `pattern`, `readonly`, `min`, `max`, `step`, `size`, `multiple`,
  `autocapitalize`, `spellcheck`, `enterkeyhint`, `title`, `aria-label`, `aria-description`),
  `k-textarea` (also `autocomplete`, `cols`, `wrap`), `k-select` (`size`, `autocomplete`),
  `k-checkbox`/`k-switch`/`k-slider` (`title`, `aria-*`; `k-switch` also `required`). One typed
  mechanism (`src/elements/native.ts`, `control.svelte.ts`) instead of per-wrapper code.
- Constraint validation of every form element reflects into `ElementInternals`:
  `form.checkValidity()`/`reportValidity()`, the submit-time check and `:invalid` work; the
  browser's message points at the inner control. Elements get `validity`, `validationMessage`,
  `willValidate`, `checkValidity()`, `reportValidity()` and `setCustomValidity()`; `autofocus`
  focuses the inner control. `k-radio-group` gets `required`.
- TypeScript declarations for the elements (#32): `@mozra-the-great/kern/elements` types
  `HTMLElementTagNameMap`, per-tag element interfaces with typed `addEventListener`, event maps
  with typed `detail`, data shapes (`TabItem`, `SelectOption`, `MenuEntry` …) and `window.kern`.
  React 19 JSX types via `import type {} from '@mozra-the-great/kern/elements/react'`
  (`on<event>` handlers typed per element).
- `custom-elements.json` (Custom Elements Manifest 2.1) in the package, generated from the
  wrappers by `scripts/elements-manifest.mjs`; CI checks it is up to date.
- Per-element entry points (#33): `@mozra-the-great/kern/elements/<name>` registers one tag
  (`elements/accordion` also `k-accordion-item`; `elements/toaster` exports `toast`/`dismissToast`).
  Shared code lives in chunks; five elements load 38 kB gzip instead of 146 kB.
  `kern-elements.js` stays one self-contained file.
- CI: Playwright tests of the built elements (`npm run test:elements`: native attributes,
  validity, a full `<form>` submit with `FormData`, reset, entry points), a strict TS + React 19
  typings fixture (`npm run test:types`) and a size budget (`npm run size`, +10 % over
  `scripts/ci/size-baseline.json` fails).

### Changed
- Every interactive part is at least `--k-tap-target`: on touch 44px (small buttons, icon
  buttons, pagination, breadcrumb, carousel dots, rating, menu items and options, tabs, field
  buttons, table sort headers through an invisible hit area, dismiss/remove buttons of Alert,
  Toast and Tag through an invisible hit area). Checkbox, Radio and Switch rows are padded to
  the target and the whole row toggles the control. Several components replace their own
  `pointer: coarse` rules with the token.
- Button, IconButton, Input, Select, DropdownMenu/Popover triggers, Pagination and the Marquee
  pause button use `box-sizing: border-box`: their height is now exactly `--k-control-h`
  (before, the border added 2–3px).
- IconButton and CopyButton are `--k-tap-icon` square (base 44px, unchanged for Flower).
  Dialog and Drawer close buttons are `--k-tap-icon` (were 36px).
- Progress, Slider, Tabs marker, Navbar/TreeView/DataTable markers, Stepper, Breadcrumb current,
  selected Tag and Card hover border, and the focused border of fields use `--k-accent-mark`.
- Card, Modal, Drawer, Toast, Popover and menus draw their edge with `--k-line-strong`; Alert
  backgrounds use `--k-surface-*`; warning and danger Toasts get their surface tint; Toast uses
  `--k-shadow-sm`; FileDrop uses `--k-line-dashed`, `--k-surface-selected` and `--k-fg-hint`;
  Field hints use `--k-fg-hint`; Code blocks use `--k-bg-code`/`--k-fg-code`; disabled menu items
  and options use `--k-fg-disabled` instead of opacity.
- Theme values that change a theme's look:
  - Stuffcloud (all variants): `--k-control-h` 44 → 52px (56px below 760px),
    `--k-control-h-sm` 34 → 44px, `--k-control-h-lg` 52 → 56px, `--k-tap-icon` 48px,
    44px targets for the mouse as well, `--k-shadow-sm` `4px 4px 0 rgba(0,0,0,.4)`.
  - Stuffcloud dark: `--k-line-strong` `#3a3a42` (cards were `#26262b`), `--k-surface-danger`
    `#2a0f1a`, `--k-surface-warn` `#2a200a`, `--k-surface-selected` `#1a1220` (were `#17171a`),
    `--k-fg-hint` `#c7c7cf` (was `#a2a2ab`), `--k-fg-code` `#e8e8ee`, `--k-fg-soft` `#d8d8de`,
    `--k-fg-disabled` `#6a6a74`, `--k-line-dashed` `#6b5a8f` (was `#6e6e78`); code blocks on
    surface-code `#0c0c0e` (were `#17171a`). Light/paper: `--k-line-strong` `#bdbbc3` / `#b5b5b5`,
    code blocks on `#f1f0ee` / `#f4f3f1`.
  - Pop: `--k-tap-icon` 48px (icon buttons were 56px), 44px targets for the mouse as well.
  - Pop light: `--k-accent-mark` `#0e9413` (marks were `#10a916`, 2.8:1 → 3.6:1 on bg, 2.5 → 3.1:1
    on the track); `--k-danger-soft` `#ffe3ee` → `#ffe5ef` (danger text on it 4.46 → 4.52:1).
  - Flower creme: `--k-accent-mark` `#d06557` (marks were `#d77b6f`, 2.66 → 3.25:1 on bg, 2.49 →
    3.05:1 on the track). Flower wald: `--k-accent-mark` `#dd887a` (2.82 → 3.19:1 on raised),
    `--k-warn` `#e1ad57` → `#e4b76a` (4.18 → 4.57:1 on raised).
- **BREAKING:** form elements now take part in constraint validation like native fields. A form
  with an empty `<k-input required>` (or a `pattern`/`min`/`max` mismatch, an empty required
  `k-checkbox`, `k-select`, `k-combobox`, `k-tag-input` …, or a half-filled `k-pin-input`) no
  longer submits; the browser shows its message. To keep the old behaviour, drop the constraint
  or set `novalidate` on the form.
- Tags are registered through one idempotent `define()`: loading two entry points or two copies
  of kern registers each tag once (first wins); a `k-*` tag owned by another library is left
  alone with a console warning. The `k-` prefix is fixed and reserved for kern.
- `window.kern` is set only when it is not set yet.

### Fixed
- `form.reset()` now also resets `k-checkbox`, `k-switch`, `k-radio-group` and `k-select`.

## [0.2.0] - 2026-11-19

### Added
- Core set of 27 Svelte 5 components (actions, status, forms, content, overlays,
  navigation), Stuffcloud and Flower themes, custom-elements build.
- 14 more components: Skeleton, EmptyState, Breadcrumb, Pagination, Navbar,
  Slider, FileDrop, Carousel, Popover, Combobox, ContextMenu, CommandPalette,
  TreeView, DatePicker, each with a custom-element wrapper. Overlays share
  `anchor.ts` for viewport-aware placement and shadow-DOM-safe focus handling.
- Repository scaffold from `repo-template-public`: CI (`build`, `workflow-lint`,
  `gitleaks`), Dependabot for GitHub Actions and npm, issue/PR templates.

- 10 primitives and layout helpers: Code, CopyButton, Kbd, RelativeTime, StatusDot,
  ThemeToggle (+ `createThemeScript` against a theme flash), ProgressRing, Collapsible,
  Resizable (APG window splitter), ScrollArea. kern now covers the cock feature set (75 components).
- Brand assets: 77 stuffcloud pixel-art SVGs from the moodboards (logo, mascots,
  tool stickers, marks, seasonal decoration) under `@mozra-the-great/kern/assets/stuffcloud/`,
  shown in a demo gallery.
- 6 data components: DataTable (filter, sort, pages, row selection), Stat,
  Sparkline, Heatmap, HistoryBar, Timeline.
- 10 effects (Typewriter, Caret, Scramble, CountUp, Odometer, Marquee, Reveal,
  Highlight, GridBackground, Terminal), reduced motion shows the final state.
- 8 form controls: Label, NumberInput, PinInput, Rating, SegmentedControl,
  Stepper, TagInput, ColorPicker.
- Pop theme (`pop` / `pop-light`, `pop-dark`) from the Pop design system:
  pill controls, 32px cards, one soft shadow, Figtree 900 display, green accent.
- Release channel: tag `vX.Y.Z` runs the `release` workflow, which checks, builds,
  runs `npm pack` and attaches the tarball plus `.sha256`/`.sha512` to a GitHub
  release. Consumers pin it by URL; npm and pnpm (10+) store its integrity hash in the lock
  file. The `prepare` script builds `dist/` and `dist-elements/` so a git dependency
  works too.
- Package metadata: `repository`, `homepage`, `bugs`, `engines` (`node >=22`),
  `./package.json` export; `NOTICE` and `CHANGELOG.md` are part of the tarball.
- CI builds on Node 22 and 24 and against the lowest and newest supported Svelte
  (`scripts/ci/compile-dist.mjs` compiles every published component for browser and SSR).

### Changed
- **BREAKING:** the package is now `@mozra-the-great/kern` (was `kern-ui`, which on
  npmjs.com belongs to an unrelated library). Replace every `kern-ui` import and
  asset path: `kern-ui/themes.css` becomes `@mozra-the-great/kern/themes.css`,
  `kern-ui/assets/...` becomes `@mozra-the-great/kern/assets/...`. `kern-ui` was
  never published from this repository, so there is nothing to uninstall.
- `peerDependencies.svelte` is `^5.20.0` (was `^5.0.0`): the components call
  `$props.id()`, which Svelte added in 5.20.0 and which fails to compile before.
  CI builds against 5.20.0 and the newest 5.x.
- **Breaking (0.x):** `toasts` is now a read-only live mirror (`readonly ToastItem[]`)
  of one toast store shared on `globalThis[Symbol.for('kern.toasts')]`; mutating it
  directly no longer shows or removes toasts, use `toast()` and `dismissToast()`.
  `toast()`, `toast.ok/warn/danger`, `dismissToast` and `window.kern.toast` are unchanged.
- Custom elements fire `change`/`select`/`toggle`/`files` for user input only, never
  when a property is set from code (`<k-tabs>` no longer fires `change` when `tabs` or
  `value` are set, `<k-radio-group>` no longer when `value` is set).
- `Popover`'s `ontoggle` (and `<k-popover>`'s `toggle`) fire only when the user opens or
  closes it, not when `open` is set from outside.
- `Tabs` and `RadioGroup` take an optional `onchange` for user changes.
- Toolchain: vite 8, @sveltejs/vite-plugin-svelte 7, @sveltejs/package 3,
  TypeScript 6 (`vite/client` types for CSS side-effect imports). Dependabot
  groups vite with the Svelte plugin and skips TypeScript majors for now.
- License is GPL-3.0-or-later (was MIT in the first local import).

### Fixed
- Reduced motion: themes set `--k-dur` on `[data-theme^=…]`, which overrode the
  `prefers-reduced-motion` rule in base.css; the rule now wins for every theme.
- `<k-tabs>` no longer dispatches `change` or hides panels during Svelte's render, which
  threw `state_unsafe_mutation` and unmounted a React 19 tree whose `onchange` handler
  updated another kern element (#29). Panel hiding is an effect now.
- Svelte build and custom-elements bundle share one toast store, so a toast from either
  shows in both `<Toaster />` and `<k-toaster>` (#34).
- Carousel: the scrolling track is keyboard-operable (focusable when there is more than
  one slide; arrow keys, Home, End) and has a focus ring (axe `scrollable-region-focusable`);
  a separate live region announces the settled slide ("2 of 5") instead of an `aria-live`
  track that spoke on every scroll step (#28). A negative or fractional `index` is clamped.
- `Field` no longer stretches inside grid rows (`align-content: start`).
- `package-lock.json` matches `package.json` again, so `npm ci` works.
