# Brand assets

Optional artwork per brand, shipped with the package as plain files
(`@mozra-the-great/kern/assets/<brand>/<group>/<file>.svg`). The components never load them;
use them in your own pages, for example as an `EmptyState` icon or seasonal decoration. The
Code pixel art can also be drawn with the `Mascot` component (`<k-mascot>`), which takes any
file of `code/` by name (`stuffy`, `tool-stickers/sticker-qr`) and the URL you serve it from
(README, "Mascot"); the tool stickers have their own component, `Sticker` (`<k-sticker>`, README, "Sticker"). The pop, line and flower art is vector art: show it with a plain `<img>` at any
size (README, "Mascot", last part).

**The same small pictures exist in all four styles** (#283): one per tool (42), one per tool area (9), six marks for the rest of a page and one
badge per season and special day (17, Advent with a wreath for each Sunday). See ["The small pictures"](#the-small-pictures) below.

Rules for every brand:

- **Decorative by default.** Give the `<img>` an empty `alt=""`. When a picture carries meaning (a
  mascot that says "done", an empty state), describe it in `alt` or in the surrounding text.
- **Mascots never speak, no filler copy.** No speech bubbles, greetings or marketing text next to a mascot or
  anywhere in the art: pages carry labels, state and data only. A mascot adds company, it is never the only
  carrier of a message.
- **Never in the way.** Art sits beside or behind content: it never covers text or controls, never
  takes focus, is never the only carrier of a state and stands still under `prefers-reduced-motion`.
- **Fixed colours.** No file follows the theme: none uses `currentColor`, a CSS variable or a
  `<style>` element. The one exception are the signs in `icons/` (see ["The signs"](#the-signs)). Each brand's art is drawn for a ground (named below); dark twins exist where the
  source has them. Do not recolour, crop or mirror the art, except the few pieces made for it (`flower/ornaments/`).
- **Safe files.** Only SVG, each with `xmlns` and `viewBox`, without scripts, event handlers,
  `<foreignObject>`, `<image>`, external `href`/`url()` or `data:` URIs (`npm run assets:check`).
- **Same-origin files.** Serve them as files (`img-src 'self'`), not as `data:` URIs (README,
  "Mascot", CSP). The largest flower files are 60 to 135 kB (the banner is 70 kB): load them with
  `loading="lazy"`.

## code

Pixel art of the kern theme `code` (the folder was called `stuffcloud/` until #85, and
`@mozra-the-great/kern/assets/stuffcloud/*` still resolves here through an `exports` alias until 1.0). One square per pixel, `shape-rendering="crispEdges"`: show each file through
`<img>` at whole-number scales (`image-rendering: pixelated`) so it stays sharp.
The colours are fixed and do not follow the theme; the art is drawn for the dark panel of the Code theme, which is the
token `--k-bg-stage` (violet `#8b5cf6`; paint it on the box that holds the art, `docs/themes.md`, "Stage"). The art
is not outlined: every mascot and sticker has a silhouette colour below 3:1 against that violet, so on the stage give the
art a light outline, as the design reference does (a 2px white outline; white is
4.23:1 on the violet). `Mascot` and `Sticker` do that with `stage` (#194: the panel plus the theme's outline,
`--k-stage-outline`); on a panel of your own, draw it in your own CSS. `tests/tokens/stage-art.test.ts` records the list.

| Group | Files | Use |
| --- | --- | --- |
| `logo/` | 1 | The pixel logo. |
| `mascots/` | 9 | `axo.svg` (Stuffy, the pink axolotl and main mascot) plus the easter-egg cast: cat (Mochi), frog (Hop), bunny (Bun), jellyfish (Bloop), penguin (Waddle), fox (Ember), ghost (Boo) and cloud (Cumulo). Each has a typed name in `Mascot` / `<k-mascot>` (`stuffy`, `mochi`, `hop`, `bun`, `bloop`, `waddle`, `ember`, `boo`, `cumulo`) and aliases (`axo`, `axolotl`, `cat`, `frog`, `bunny`, `jelly`, `jellyfish`, `penguin`, `fox`, `ghost`, `cloudy`, `cloud`; README, "Mascot"). Mascots never speak, never block content and never take focus. One frame per animal; the idle bob is done by the runtime. |
| `outfits/` | 17 | Stuffy dressed up for each seasonal set (`stuffy-<set>.svg`, the same names as in pop and line). Each file has a grid of its own, up to 24 × 21, only as large as the costume needs, with Stuffy in the middle of its lower edge: `Mascot` swaps the plain picture for the one of the active set. [What each one shows](../docs/artwork.md#outfits-he-wears-it-holds-it-or-looks-out-of-it). |
| `tool-stickers/` | 42 | One sticker per tool (drawn with `Sticker`, sorted into categories, see "Tool stickers" below): Base64, burn after reading, colour, cron, diff, download, expiry, hash, image tools (background, convert, crop, EXIF, pixelate, resize), JSON, JWT, lorem ipsum, MAC address, Markdown, password, paste, PDF tools (compress, merge, protect, rotate, split), QR code, regex, report, shield, site, SQL, subnet, text operations, timestamp, trash, units, URL, user agent, UUID, XML, YAML. 16 × 16. |
| `marks/` | 21 | The nine areas (`pdf`, `images`, `convert`, `time`, `network`, `text`, `dev`, `hosting`, `account`) and six marks (`build`, `tmpl` for a template, `dice`, `folder`, `mail`, `lock`), 16 × 16, and `qr`, a QR code that scans (25 × 25). `doc`, `mtn`, `conv`, `globe` and `letter` are the older names of `pdf`, `images`, `convert`, `network` and `text`, the same pictures. Always next to a text label. |
| `seasonal/` | 72 | `badge-<set>`: the badge of each set, 16 × 16, `badge-advent-1` to `-3` for the first three Sundays, `badge-advent` with all four candles. `deco-*` (52): particles, header and footer strips, corner sprites and mascot accessories for the 17 season and special-day sets (winter to Christmas, Advent with one to four candles), drawn by `SeasonDecor`, the season button of `ThemeToggle` and `Mascot` once `setSeason` turns a set on (`SEASON_ART` maps each set to its files; README, "Saison- und Sondertag-Sets"). The summer sprites (bubbles, flowers, flower row, petals, sun, sun hat, waves) belong to no set: spring and summer deliberately have none. One set at a time, behind content, still under reduced motion. |

162 files in all. The SVG here is the source of each of them, `node scripts/pixel-art.mjs <file.svg>` shows it as rows of characters to
edit ([docs/artwork.md](../docs/artwork.md)). The art began as a copy of stuffcloud's `docs/design/prototypes` (a frozen reference since
#181; stickers: #182, Stuffy and the easter-egg cast: #183, season sets: #184) and was drawn anew for kern in #283, the cast refined and the
rest from scratch, so it no longer matches that folder.

### The signs

Every style has the folder `icons/` with the same 116 signs in one colour for buttons, menus and fields (#288): `home`, `search`, `trash`, `bell`
and so on. [docs/icons.md](../docs/icons.md) says what each one is for. They are drawn in `currentColor`, so they take the colour of the text
beside them where they stand in the page; through an `<img>` they would be black. Show them with `Icon` or `<k-icon>` (README, "Zeichen: Icon"),
which has all four styles in it and lets the theme choose. The files are the source of the modules in `src/lib/icons/signs`.

### Tool stickers

The 42 files of `tool-stickers/` are `sticker-<name>.svg`, all of them 16 × 16 art pixels. `Sticker`
(`<k-sticker>`) draws one by `name` (the file name without `sticker-` and `.svg`: `qr`, `pdf-merge`), at a whole
number of CSS pixels per art pixel (`scale`, default 3: 48 px), with `image-rendering: pixelated`, through `<img>` (so
`img-src 'self'` is enough). The art keeps its own bright colours in every theme and is drawn for a dark panel; a
sticker never moves and never takes focus. Without `label` it is decoration (`alt=""`, `aria-hidden`); give it a
`label` only where the sticker is the only thing that says what it stands for.

`STICKER_CATEGORY` maps every sticker to a tool category, `STICKERS_BY_CATEGORY` and `stickersOfCategory(category)`
list the stickers of one category in display order. The category names are plain words for the kind of tool, not
product names:

| Category | Stickers |
| --- | --- |
| `pdf` | `pdf-merge`, `pdf-split`, `pdf-rotate`, `pdf-compress`, `pdf-protect` |
| `images` | `img-resize`, `img-crop`, `img-convert`, `img-background`, `img-pixel`, `img-exif` |
| `convert` | `json`, `yaml`, `xml`, `base64`, `colour`, `units` |
| `time` (time and agents) | `cron`, `timestamp`, `useragent` |
| `network` | `subnet`, `mac` |
| `text` (text and generators) | `lorem`, `uuid`, `qr`, `diff`, `textops` |
| `dev` | `hash`, `password`, `regex`, `url`, `jwt`, `markdown`, `sql` |
| `hosting` (hosting and misc) | `paste`, `site`, `expiry`, `report`, `shield`, `trash`, `download`, `burn` |

The grouping is the one of the design reference's sticker table. A consumer's own tool list may use other
categories (an app can have fewer or different areas): `STICKER_CATEGORY` says where the art belongs, not how an
app groups its tools. The data lives in `src/lib/components/sticker-art.ts` (names, paths, grids, URLs) and
`src/lib/components/sticker-categories.ts` (the category tables), with `stickers.ts` as the public barrel over both;
`tests/unit/stickers.test.ts` keeps the names, the files in `tool-stickers/` and the catalogue in step, in both directions.

## pop

Vector art: chubby cartoon mascots with an even `#151714` outline, for Pop's light (`#F3F4F1`) or
near-black (`#0E100D`) ground. The outline of the standing mascots disappears into the dark ground,
and that is intended. Mascots, outfits and accessories share one
square 316-unit grid (`viewBox="-16 -6 316 316"`), so a dressed-up Stuffy swaps with the plain one
without a layout change.

| Group | Files | Use |
| --- | --- | --- |
| `logo/` | 1 | The green cloud mark (40 × 28). Set the word "stuffcloud" next to it; not on a green surface. |
| `mascots/` | 11 | Stuffy (axolotl, main mascot), Cumulo (cloud), Hop (frog), Boo (ghost), Mochi (cat), Bun (bunny), Bloop (jellyfish), Waddle (penguin), Ember (fox). One floor shadow serves light and dark grounds; `cumulo-dark.svg` and `boo-dark.svg` are copies of the plain files, kept for pages that still ask for them. One mascot per view. |
| `outfits/` | 18 | Stuffy dressed up for each seasonal set (`stuffy-<set>.svg`: new-year, winter, valentine, carnival, womens-day, easter, earth-day, europe-day, pride, autumn, unity-day, harvest, halloween, advent, christmas, st-nicholas, human-rights-day) plus `stuffy-pdf.svg` (Stuffy showing a PDF page). Use the active set's file wherever plain Stuffy would stand. |
| `accessories/` | 5 | What the other mascots wear in a set, the same hats as in `outfits/`: Santa hat, witch hat, bunny ears, headband (for Bun, who has ears) and rainbow. Drawn where they sit on Stuffy, on the same grid; where they sit on the other eight is in [docs/artwork.md](../docs/artwork.md#outfits-one-idea-a-day). |
| `tool-icons/` | 51 | One icon per tool, named `<area>-<tool>`, and one per area, named `<area>`; 40 × 40, `#151714` ink. Made for a pastel tile, not for the dark ground. See ["The small pictures"](#the-small-pictures). |
| `marks/` | 6 | `build`, `tmpl` (a template), `dice`, `folder`, `mail`, `lock`, drawn like the tool icons. |
| `seasonal/` | 25 | `badge-<set>.svg`: the badge of each seasonal set, and `badge-advent-1` to `-3`; `advent-wreath-1` to `-4`: the Advent wreath with one to four candles lit; `christmas-tree.svg`: the small tree of the Christmas footer. One set at a time. |

Sources: everything but the logo is **drawn for kern** or refined here (#283), the files are its source and the rules are in
[docs/artwork.md](../docs/artwork.md) and [docs/small-pictures.md](../docs/small-pictures.md): the outfits, accessories, tool icons, marks,
badges, wreaths and the tree are new, the mascots are the ones of the claude.ai artifact **"Pop-Designsystem"**, cleaned up. The logo is the
one of that artifact. The design system still shows the earlier drawings.

## line

Line art from the Line design system: `#18181A` ink, white paper fills and one accent each, with a
white rim round every figure so it reads on Line's dark ground and on colour.

| Group | Files | Use |
| --- | --- | --- |
| `logo/` | 2 | The cloud mark: `mark-ink.svg` on a light ground, `mark-white.svg` on a dark one. |
| `mascots/` | 9 | The gang (Stuffy, Cumulo, Hop, Boo, Mochi, Bun, Bloop, Waddle, Ember), each one box on a floor line (the floaters over two short dashes). All nine share one scale: `width` and `height` are those of the `viewBox`, which is cut to the drawing. Only Stuffy has the wider frame of his outfits. One figure per view. |
| `outfits/` | 17 | Stuffy dressed up for each seasonal set, the same names as in pop (`stuffy-<set>.svg`), all in one frame (`viewBox="0 -14 468 418"`) with the width and the lower edge of `mascots/stuffy.svg`: swap the picture and he stays where he is. [What each one shows](../docs/artwork.md#outfits-for-whoever-draws-the-18th), for the `alt` text. |
| `tool-icons/` | 52 | One tile per tool, named `<area>-<tool>`, and one per area, named `<area>`: a rounded square in the colour of the area with a white thing on it, 128 × 128. `dev-extras` is the older name of `dev`, the same picture. See ["The small pictures"](#the-small-pictures). |
| `marks/` | 6 | `build`, `tmpl` (a template), `dice`, `folder`, `mail`, `lock`, on violet tiles. |
| `seasonal/` | 26 | `badge-<set>`: the badge of each set, without a tile, and `badge-advent-1` to `-3`; `advent-wreath-1` to `-4` (one to four candles lit) and the header garlands `garland-christmas.svg` and `garland-halloween.svg` (1200 × 88, along the top edge of a page). One set at a time. |
| `illustrations/` | 6 | Small scenes for a page: `stuffy-folder` (a folder looks out behind Stuffy), `host-site` (Cumulo carries a small website), `site-live` (the sun rises behind a page that has just gone live), `burn-letter` (Ember behind a sealed letter), `build-page` (Bun as one block of a page), `gang-row` (Hop, Stuffy and Mochi, for the foot of a page). They have a `viewBox` and no size: set the width. [What each one shows](../docs/artwork.md#scenes-for-whoever-draws-the-seventh), for the `alt` text. |

Sources: everything but the logo is **drawn for kern** (#283), the files here are its source; the rules, the colours and the tool for the
white rim are in [docs/artwork.md](../docs/artwork.md) and [docs/small-pictures.md](../docs/small-pictures.md). The logo is the one of the
claude.ai artifact **"Line-Designsystem"**, which still shows the earlier drawings. Figures, outfits and small pictures keep `role="img"` and
an `aria-label` for pages that inline them; an `<img>` ignores both, so set `alt` yourself. The `class` attributes in the files (`hl` for the rim, `ink` for the drawing,
`pt-*` for parts that may move) do nothing in a file: the art shows its still pose.

## flower

Botanical motifs from the Flower designs, drawn after the "Mozra-the-great" banner: soft flat
shapes in fixed colours, made for Flower's cream ground (`#F6F0E0`). Everything is transparent except the
banners, which bring their own cream ground.

| Group | Files | Use |
| --- | --- | --- |
| `blossoms/` | 29 | Single blossoms (pink, red, purple, ochre, white), blossoms on a stem, buds, lavender, a pink panicle and `bouquet.svg` (a main motif on its own). The white ones need their foliage or a darker ground for contrast. And 13 real plants: wild rose, hibiscus, garden rose, magnolia, cherry, camellia, chestnut, hydrangea, lily of the valley, cosmos, knapweed, iris, bleeding heart. |
| `leaves/` | 33 | Ten single leaves (olive, green, dark) and ten branches, tendrils and plants. Dark leaves not on a dark green ground. And 13 real plants: maple, ginkgo, hosta and magnolia leaf, fern, ivy, nasturtium, acorn twig, barley, cattail, rose hips, grapes, dandelion clock. |
| `trees/` | 18 | Trees and bushes on an oval ground shadow (`viewBox="0 0 300 360"`): round dark tree, olive tree, conifer, blossom tree, cypress, fruit tree, young tree, bush with white blossoms, shrub with buds, and `hill-with-trees.svg`, a finished small scene (not mixed with single trees). And eight kinds: cherry in bloom, Japanese maple, weeping willow, birch, lemon tree in a pot, linden, oak, stone pine. |
| `ornaments/` | 5 | Pieces for whole pages: `wreath` (empty in the middle), `corner` (top left; mirror it for the other corners), `divider` (1200 × 88, centred at its own size, a phone shows its middle), `meadow` (1200 × 160, `repeat-x` along the foot of a page, without a seam) and `jug` (a jug of flowers). |
| `tool-icons/` | 51 | One picture per tool, named `<area>-<tool>`, and one per area, named `<area>`, 96 × 96: things that have grown a stem, a leaf or a blossom. No tile. See ["The small pictures"](#the-small-pictures). |
| `marks/` | 6 | `build`, `tmpl` (a template), `dice`, `folder`, `mail`, `lock`, drawn like the tool icons. |
| `seasonal/` | 46 | `badge-<set>`: the small badge of each set (96 × 96), and `badge-advent-1` to `-3`. And large plants for all 17 season and special-day sets: `clover-pot` (New Year), `snowdrops` and `winter-tree` (winter), `heart-wreath` (Valentine), `carnival-posy` (carnival), `mimosa` (Women's Day), `nest` and `daffodils` (Easter), `seedling` (Earth Day), `star-ring` (Europe Day, for light grounds), `many-flowers` (Pride), `conker-twig` and `toadstools` (autumn), `garland-autumn` (1200 × 88, used like `garland-christmas`), `harvest` (harvest festival), `two-trunks` (German Unity Day), `pumpkin-lantern` (Halloween), `advent-wreath-1` to `-4` (one to four candles lit, everything else the same), `nicholas-boot` (St Nicholas), `olive-twig` (Human Rights Day), `fir-twig` and `christmas-tree` (Christmas) and `garland-christmas` (1200 × 88, `repeat-x` along the top edge of a page, without a seam). One set at a time. |
| `banners/` | 2 | `garden-bed.svg`: plants grow in from the lower corners and the lower edge, the middle stays empty for a heading (`viewBox="0 0 1536 650"`). `garden-frame.svg`: the Flower banner as a picture without any text (`viewBox="0 0 1536 650"`, the 1536:650 ratio of the original). Plants grow in from all four edges (pink blossom, lavender and white blossoms on the left, a red blossom and a large split leaf on the right, hanging twigs at the top), three flat hills lie along the lower edge, and the middle stays empty. It is opaque: its own cream ground (`#F6F0E0`) makes it a light panel on Flower's dark `wald` ground too. Show it whole, as a page or section header (`<img alt="" width="1536" height="650" loading="lazy">`, `width: 100%; height: auto`; 70 kB); round the corners in CSS if you like. A heading may stand in the empty middle (about the central 40 % of the width and half of the height) as real text in your page, in ink `#2C4F38`; nothing else goes on top. |

Sources: the claude.ai artifact **"Flower-Designs"** (design system); its 46 SVGs are byte-identical
to the motifs on the canvas **"Mozra Botanik-Bausteine"**. The file names translate the German
originals (`rosa-bluete.svg` → `blossoms/pink-blossom.svg`, `olivbaum.svg` → `trees/olive-tree.svg`, …).
All other files are **drawn for kern**, the files here are their source. 66 plants and the 77 small pictures came with #283:
[docs/artwork.md](../docs/artwork.md#the-motifs-and-where-they-do-not-work) names each plant, the grounds on which it is weak, how the
pieces for whole pages are used, and the rules they were drawn by. The first was `banners/garden-frame.svg` (#110): the design system's `banner.png` is a
500 kB raster picture with a title and account names in it, so the banner was redrawn as vector art
with the same composition and the palette of the design system's tokens, and without text. It is built
like the other motifs: filled shapes only (`<path fill d>`), no outlines, no gradients, a few tones per
colour family with the light from the upper left.

## The small pictures

The same 77 subjects in every style, so a page can follow the theme: `toolIconPath('img-crop', 'pop')`, `areaIconPath('pdf', 'line')` and
`seasonBadgePath(day, 'flower')` give the path under `assets/` (README, "Tool-Icons in jedem Stil"). Each was drawn for its style from a
description of the subject, not after the picture of another style.

| Subjects | In `code/` | In `pop/`, `line/`, `flower/` |
| --- | --- | --- |
| 42 tools | `tool-stickers/sticker-<name>` | `tool-icons/<area>-<tool>`: `pdf-merge`, `images-crop`, `convert-json` … |
| 9 areas: `pdf`, `images`, `convert`, `time`, `network`, `text`, `dev`, `hosting`, `account` | `marks/<area>` | `tool-icons/<area>` |
| 6 marks: `build`, `tmpl`, `dice`, `folder`, `mail`, `lock` | `marks/<mark>` | `marks/<mark>` |
| 17 season badges and three more wreaths for Advent | `seasonal/badge-<set>` | `seasonal/badge-<set>` |

They are made to be recognised, but a picture never replaces the name of a tool: put the name beside it and leave `alt` empty.

What each picture stands for, how recognisable it has to be and how each style draws it: [docs/small-pictures.md](../docs/small-pictures.md).

## Drift check and refresh

Each brand folder has a `manifest.json` that lists every file with its size and sha256, plus the
pixel grid (code) or the `viewBox` (pop, line, flower), so that no file changes by accident: the `checks` job runs
`npm run assets:check`. It fails on a missing, extra or changed file, on an SVG without `xmlns` or
`viewBox`, on an unsafe construct (list above) and on a brand folder it does not know, and it checks
that `src/lib/components/code-art.ts` (the grid catalogue behind `Mascot`) matches the
code SVGs and that every file in `code/mascots/` has exactly one name in `MASCOT_SOURCES`
(`src/lib/components/mascots.ts`) and every name a file.

Almost all of the art is drawn for kern (#110, #283), and then the file in this repository is the source: change it by the rules in
[docs/artwork.md](../docs/artwork.md), run `npm run assets:manifest`, which rewrites the manifests and the catalogue, and commit the files, the
manifest and the catalogue together. New art is drawn when the owner asks for it.

The rest comes from an artifact (named per brand above). When it changes there: take the changed file from the artifact's
assets, or extract the inline `<svg>` from the canvas page (add `xmlns`, keep the `viewBox`, drop only
presentation attributes of the root such as `class`, `width` or `aria-hidden`), keep the kern file
name, run `npm run assets:manifest` and commit file and manifest together.

## Licence and attribution

Same as the project: GPL-3.0-or-later, see `NOTICE` (copyright holder: the author named there).

- **Drawn for kern (#110, #283; most files of all four brands):** made in this project with Claude Code from written rules, without a
  third-party template, and released under the same licence as the project (GPL-3.0-or-later).
- **The rest, and what the refined mascots of code and pop go back to:** original artwork of the same author, from the author's own scripts
  (code) and the design-system artifacts named above (pop, line, flower). The copyright holder confirmed (2026-11-27) that it is original
  work, released under the same licence; no attribution notice is needed.

Nothing in `assets/` needs an attribution notice; keep this licence note when you redistribute the files.

The art deliberately has no separate, more permissive asset licence (decision of 2026-11-27): it is GPL-3.0-or-later
like the code.

Where a file carries third-party material, it gets its own entry here and its licence in `NOTICE` in the PR that
adds it.
