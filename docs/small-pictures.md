# Drawing the small pictures

For whoever draws the 78th picture, or the same 77 in a fifth style. The files, their names and how an app finds them are in
[assets/README.md](../assets/README.md#the-small-pictures); figures, outfits and plants have their own rules in [artwork.md](artwork.md).

Since [#283](https://github.com/Mozra-the-great/kern/pull/283) every style has the same 77 subjects: 42 tools, nine areas, six marks and a
badge for each of the 17 seasons and special days, with three more wreaths for the Sundays of Advent. Each style draws its own idea of a
subject. Nobody copied a picture from one style to the next, and a new one should not either.

## Recognising comes first

A first set was turned down with one sentence: "It is so hard to recognise what they show." So this comes before the style:

1. **Which thing is it, and what happens to it?** A PDF, a photo, a clock; cut, turned, protected. One thing and one sign, nothing else. If
   only one of the two can be clear, it is the thing.
2. **Take the sign everybody knows** and draw it better than others do. A sign only the users of the tool know (`#`, `.*`, `64`, `</>`) is
   fine: they are the ones who look for it, and it may stand large and alone.
3. **Cover the name** and write down the first three things a stranger could say. If none of them is near, start again.
4. **Look at it in its real size** (40 px, a badge 24 px), on its tile, in one row with the whole area. Pairs that get mixed up nearly
   always come from the same area.
5. **Show it without its name to somebody who does not know the list.** What they cannot say is drawn again, and so is what they stumble
   over. Then look at it very large, for ends that stick out, kinks and gaps that nearly close.

An area belongs together: the same thing in the same size (one sheet for all PDF tools), one accent colour. An area picture is the simplest
of all and is not one of its tools. A mark stands for a page or a function of the site, never for a tool.

### What strangers stumbled over

Every style was tested this way, some pictures several times. Nobody has to find these out again:

| Drawn | Read as |
| --- | --- |
| an arrow that runs in a ring | "reload". A page turned by a quarter wants a quarter arc |
| an arrow head whose back corners are sharper than its tip | an arrow that points somewhere else. The head is at least as long as it is wide |
| scissors on a page, without a cutting line or a second piece | "nothing is being cut" |
| an x on a map pin | "here it is", the opposite of deleted |
| a person without a face, with long hair | a hood or a veil; with dark squares over the eyes a blindfold |
| browser and phone side by side | "how does my page look on a phone" |
| a box above three boxes | an organisation chart, unless something in it says network |
| two sheets without a fold and with lines of equal length | light switches |
| a field with `www` | a slot machine. An address needs its `://` |
| the bells of an alarm clock as two round discs | the ears of a bear |
| a plain shield | "safe", but not what is protected |
| an arrow up in a window | "back to top" |
| two hands of equal length | a clock that shows nothing |
| the same sheet with something small in front of it, twice in one area | the same picture |
| a decoration without a job (a blossom in a lens, at the start of an arrow, on a phone) | part of the message: "identify plants", "a ball being thrown", "the content has moved" |
| a clock with eight separate round petals | a cogwheel, so "settings" |
| marks in the colour of the ground that run out over the edge | notches: a comb, a strip of film, a key |
| two leaning sheets with something in the middle, once for joining and once for cutting | the same picture with the opposite meaning |
| a closed eye with thick lashes | a moustache, a bat |
| a dashed outline behind a page | other screen sizes |
| a sheet behind the PDF label, with an arrow | "put the file into the PDF" |
| an Advent wreath as a half disc | a bowl of salad |
| a ring that runs to a point | a pin on a map |
| an hourglass alone | a timer. What ends has to be in the picture, and if all the sand is at the bottom it is over already |
| bars in a magnifying glass | a barcode, a signal, a pause sign; an empty glass is "nothing is being looked at" |
| the same photo in other colours | a colour filter, not another format |
| a page of another colour in the bin | a special kind of page |
| an arrow down on a page, above a tray | "do I send or receive?" The arrow goes into the tray |
| a red bubble with an exclamation mark | an error message. A flag says "report" |
| a head made of squares with a line around it | a disco ball on a stand |
| an initial in a box, beside lines of text | a clock or a picture in a newspaper |
| a red drop falling through an hourglass | blood. Sand is ochre and trickles |
| two arrows chasing each other round a clock | converting times. "Again and again" is one arrow that comes back to where it began |
| a flag alone | a goal, a bookmark. With a large exclamation mark on it: "report" |
| the parts of a token divided by dashes | a voucher to tear off. The letters `J` `W` `T` say what it is |
| a phone on a card, where a portrait would be | a business card |
| `A7` alone | a size of paper, a motorway. `A7:` is the beginning of an address |
| an `L` without serifs | an angle piece, a block of a game |
| a slash over something thin | a needle. A gap of ground colour along the slash keeps the two apart |
| people arm in arm on nothing | a public sign, a page about the community. They need ground, or hands that hold on to something |
| hands that grow like blossoms | "community", and a little creepy. Two different things that weigh the same say "equal" |
| two lines of text on a sheet that lies on its side | a pause sign. Three lines, the last one short |
| an oak leaf whose bays are all alike | a cogwheel |

And what people named at once, in whatever style: a padlock on a page, a page cut along a dashed line, crop marks around a photo, the three
corners of a QR code, something burning, `1970` on a calendar sheet, the word `Lorem` above a few lines, three stars and a padlock.

## The subjects

What each picture stands for. Which thing or sign says it is up to whoever draws it. The names are the ones of Pop, Line and Flower; Code
calls the tools `tool-stickers/sticker-<name>` and the areas `marks/<area>` (`toolIconPath`, `areaIconPath` and `SEASON_ART` know the
difference).

| Tool | What it does |
| --- | --- |
| `pdf-merge` | several PDF files become one |
| `pdf-split` | one PDF becomes several files |
| `pdf-rotate` | turn the pages of a PDF by a quarter |
| `pdf-compress` | make a PDF file smaller, so that it fits into a mail |
| `pdf-protect` | put a password on a PDF |
| `images-resize` | give a picture another width and height |
| `images-crop` | cut a picture down to the part you want |
| `images-convert` | save a picture in another format (PNG, JPG, WebP) |
| `images-background` | remove the background behind somebody |
| `images-pixel` | make a face or a number plate in a photo unreadable with big pixels |
| `images-exif` | delete what a photo gives away: place, date, camera |
| `convert-json` | check and tidy up JSON, the data format with the curly braces: `{ "a": 1 }` |
| `convert-yaml` | YAML, the data format of config files: indented lines, `key: value`, lists with `-` |
| `convert-xml` | XML, the data format in angle brackets: `<a></a>` |
| `convert-base64` | turn a text or file into Base64 (only letters and digits) and back |
| `convert-colour` | a colour in every notation: HEX, RGB, HSL |
| `convert-units` | units: centimetres and inches, degrees, litres |
| `time-cron` | say when a job runs again and again ("every Monday at 9") |
| `time-timestamp` | turn a Unix timestamp (seconds since 1970) into a date and back |
| `time-useragent` | read which browser and device somebody uses |
| `network-subnet` | divide a computer network into smaller ones |
| `network-mac` | look up who made a network card (MAC address) |
| `text-lorem` | filler text for a layout (Lorem ipsum) |
| `text-uuid` | make unique IDs |
| `text-qr` | make a QR code from a link or a text |
| `text-diff` | compare two texts and see what has changed |
| `text-textops` | count words, sort lines, change capitals |
| `dev-hash` | the fingerprint of a file or text (SHA-256), often written as `#` |
| `dev-password` | make a strong password |
| `dev-regex` | test search patterns (regular expressions such as `.*`) |
| `dev-url` | take a web address apart |
| `dev-jwt` | look into a login token (JWT): three pieces of text joined by dots |
| `dev-markdown` | write Markdown and see the result |
| `dev-sql` | tidy up database queries (SQL) |
| `hosting-paste` | share a piece of text by link |
| `hosting-site` | put a small website online |
| `hosting-expiry` | a link or a site that ends by itself after some days |
| `hosting-report` | report a page that breaks the rules |
| `hosting-shield` | protection: no trackers, nobody looks over your shoulder |
| `hosting-trash` | delete something for good |
| `hosting-download` | download a file |
| `hosting-burn` | a secret note that destroys itself as soon as somebody has read it |

| Area, `tool-icons/<area>` | Stands for |
| --- | --- |
| `pdf` | all PDF tools |
| `images` | all image tools |
| `convert` | formats, encodings, units |
| `time` | time and schedules |
| `network` | networks |
| `text` | texts and generators |
| `dev` | helpers for developers |
| `hosting` | tiny websites and files online |
| `account` | your own account |

| Mark, `marks/<name>` | Stands for |
| --- | --- |
| `build` | the page builder: a page made of blocks |
| `tmpl` | a template: a ready-made page to start from |
| `dice` | let chance decide |
| `folder` | a folder |
| `mail` | a letter, mail |
| `lock` | a lock |

| Badge, `seasonal/<name>` | The day |
| --- | --- |
| `badge-new-year` | New Year, 31 December to 2 January |
| `badge-winter` | winter, January and February |
| `badge-valentine` | Valentine's Day |
| `badge-carnival` | carnival: costumes, confetti |
| `badge-womens-day` | International Women's Day, 8 March: the Venus sign, violets, mimosa |
| `badge-easter` | Easter |
| `badge-earth-day` | Earth Day, 22 April |
| `badge-europe-day` | Europe Day, 9 May: a circle of twelve golden stars on blue, each star upright |
| `badge-pride` | Pride month: the rainbow, from the top red, orange, yellow, green, blue, violet |
| `badge-autumn` | autumn |
| `badge-unity-day` | German Unity Day, 3 October: from the top black, red, gold |
| `badge-harvest` | harvest festival (thanksgiving), first Sunday of October |
| `badge-halloween` | Halloween |
| `badge-advent` | Advent, the four Sundays before Christmas: a wreath with four burning candles; `badge-advent-1` to `-3` with one, two and three burning, the others are still there |
| `badge-st-nicholas` | St Nicholas Day, 6 December: a bishop's mitre, boots filled with nuts and mandarins |
| `badge-human-rights-day` | Human Rights Day, 10 December |
| `badge-christmas` | Christmas |

## The four styles

How a picture is built in each of them: frame, line, colours, what the areas share, what was tried and thrown out.

- [Pop](small-pictures/pop.md)
- [Line](small-pictures/line.md)
- [Flower](small-pictures/flower.md)
- [Code](small-pictures/code.md)

In those pages `area-<name>` is the picture of an area, `mark-<name>` a mark (`mark-template` is `marks/tmpl`, `mark-letter` is
`marks/mail`) and `badge-<name>` a badge.
