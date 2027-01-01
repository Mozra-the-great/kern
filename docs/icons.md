# The signs in one colour

116 signs for buttons, menus and fields, each drawn in all four styles ([#288](https://github.com/Mozra-the-great/kern/pull/288)). How an app shows
them is in the [README](../README.md#zeichen-icon); this page says what each one means and how they are made, for whoever uses, changes or adds
one. The coloured pictures (tools, areas, badges) are another family: [small-pictures.md](small-pictures.md).

## What each sign means

The name says what the sign is **for** where its form is not a thing of its own (`settings` and not "cog"), so an app reads the same in every
style. Use a sign for its purpose: somebody who knows one app knows the next.

### Getting around (`navigation`)

| Sign | What it is for |
| --- | --- |
| `home` | the start page: a house |
| `search` | search: a magnifying glass |
| `menu` | opens the main menu: three lines |
| `more` | more actions for this entry: three dots side by side |
| `close` | close a window, remove a tag, clear a field: an x |
| `arrow-left` | back |
| `arrow-right` | on, next step |
| `arrow-up` | up, a number that grew, sorted upwards |
| `arrow-down` | down |
| `chevron-left` | previous page; the angle without a stem |
| `chevron-right` | next page, one level deeper, closed branch of a tree |
| `chevron-up` | close a part |
| `chevron-down` | open a list, a part, a select field |
| `settings` | settings: a cogwheel |
| `sliders` | adjust several values: sliders |
| `filter` | show only some of the entries |
| `sort` | change the order |
| `grid` | show as tiles |
| `list` | show as a list |
| `fullscreen` | as large as the screen |
| `external` | opens in a new tab |
| `globe` | language, website |

### Doing something (`actions`)

| Sign | What it is for |
| --- | --- |
| `plus` | add, new, one more |
| `minus` | remove, one less, partly ticked |
| `check` | done, ticked, save: the tick in a checkbox |
| `edit` | change something: a pencil |
| `trash` | delete: a bin |
| `copy` | copy: two sheets |
| `share` | share with others |
| `send` | send a message |
| `download` | download: an arrow down into something |
| `upload` | upload: its counterpart |
| `refresh` | load again |
| `undo` | take the last step back |
| `redo` | do it again after all |
| `save` | save |
| `print` | print |
| `attach` | attach a file: a paper clip |
| `link` | copy or insert a link: links of a chain |
| `pin` | pin to the top |
| `bookmark` | remember for later |
| `bookmark-filled` | remembered: `bookmark` while it is on |
| `archive` | put away without deleting |
| `eye` | show (a password, a layer) |
| `eye-off` | hide: the same eye, struck out |
| `log-in` | log in |
| `log-out` | log out |
| `drag` | the grip for moving a row: six dots |
| `magic` | done for you: a wand, sparks |

### States (`states`)

| Sign | What it is for |
| --- | --- |
| `info` | a note: an i in a round frame |
| `help` | help: a question mark in a round frame |
| `warning` | warning: a triangle with an exclamation mark |
| `error` | something went wrong |
| `success` | it worked |
| `wifi` | connected |
| `wifi-off` | no connection |
| `lock` | locked, private: a padlock |
| `unlock` | open |
| `shield` | protected |

### People and messages (`people`)

| Sign | What it is for |
| --- | --- |
| `user` | an account, a person |
| `users` | a group, members |
| `user-plus` | invite somebody |
| `bell` | notifications |
| `bell-off` | notifications are off |
| `message` | a comment: one speech bubble |
| `messages` | a conversation |
| `mail` | e-mail |
| `inbox` | the inbox |
| `phone` | call |
| `at` | mention somebody: @ |
| `thumbs-up` | I like it |
| `thumbs-down` | I do not like it |
| `heart` | favourite, like |
| `heart-filled` | a favourite: `heart` while it is on |
| `star` | a rating; also shown in a pale colour for "not given" |
| `star-filled` | a star that was given; `star` is one that was not |
| `flag` | report, mark |

### Time (`time`)

| Sign | What it is for |
| --- | --- |
| `calendar` | pick a date |
| `clock` | a time of day |
| `alarm` | an alarm, a reminder |
| `stopwatch` | how long it takes |
| `history` | earlier versions, what happened before |
| `repeat` | again and again, a series of dates |

### Sound, pictures, devices (`media`)

| Sign | What it is for |
| --- | --- |
| `play` | play |
| `pause` | pause |
| `stop` | stop |
| `next` | next title |
| `previous` | previous title |
| `volume` | sound on |
| `mute` | sound off |
| `mic` | speak, record |
| `mic-off` | microphone off |
| `camera` | take a photo |
| `video` | a video, a video call |
| `image` | a picture |
| `music` | music |
| `headphones` | listen |
| `smartphone` | a phone |
| `computer` | a computer |

### Numbers and places (`business`)

| Sign | What it is for |
| --- | --- |
| `chart` | statistics |
| `trend-up` | it is rising |
| `trend-down` | it is falling |
| `map-pin` | a place |
| `tag` | a price, a keyword |
| `cart` | the shopping cart |

### How the page looks (`appearance`)

| Sign | What it is for |
| --- | --- |
| `palette` | pick a colour, the look of the page |
| `sun` | light look |
| `moon` | dark look |

### Accessibility (`accessibility`)

| Sign | What it is for |
| --- | --- |
| `wheelchair` | step-free access |
| `hearing` | for people who hear little |
| `vision` | for people who see little |
| `sign-language` | sign language |
| `easy-language` | easy language |
| `captions` | subtitles |
| `contrast` | more contrast |
| `text-size` | larger text |

`-filled` is the same form with its area filled: the sign for "on" next to the outlined one for "off". Only these three have it.

Nothing here is the logo of a company, and a language is never shown by a flag: a language is not a country.

## Files

`assets/<style>/icons/<name>.svg` is the source, one file per sign and style. `npm run assets:manifest` turns the four drawings of a name into
one module, `src/lib/icons/signs/<name>.ts` (`scripts/icon-data.mjs`), and `npm run assets:check` fails when the two differ, so never edit a
module by hand. `Icon` draws the module; an app imports it by its name and gets that one sign only.

What a file may hold, in every style:

- `viewBox="0 0 24 24"`; Code may use a coarser square grid, which is scaled to 24.
- Plain shapes: `path`, `line`, `polyline`, `polygon`, `rect`, `circle`, `ellipse`. No group, `transform`, `id`, mask, clip path, gradient, style or
  text.
- One colour, `currentColor`, as `fill` or as `stroke`. What is not painted is `none`. A gap is a gap in the shape, nothing is painted over in
  the colour of a ground nobody knows.
- At most two decimals, and one unit of air to every side.

The converter refuses anything else and says what it found.

## Adding a sign

1. Say what it is for in one line, and check that no sign above already is for it.
2. Draw it in all four styles by the rules below, without looking at the other three: each style has its own idea of a thing.
3. Put it into a group of `src/lib/icons/names.ts` and into the table above. A sign that points along the reading direction goes into `MIRRORED`
   in `scripts/icon-data.mjs`: it is mirrored where text runs from right to left. A tick, a magnifying glass or a clock is not.
4. `npm run assets:manifest`, then `npm test`: every name has its four drawings, and every drawing a name.
5. Show it at 16 px to somebody who does not know the list. What they cannot say is drawn again.
