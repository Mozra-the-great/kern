# Flower: how its small pictures are drawn

The subjects, and what counts before any style, are in [small-pictures.md](../small-pictures.md).

All numbers are units of the 96 frame. The drawing is 86.5 in its longer direction and sits in the middle (48/48); pictures that fill their
square or their circle (calendar, drum, clipboard, framed photo, globe, blue disc, big clock, heart, dice, hourglass on its window) are 81
to 85, otherwise they look bigger than the others in a row. Only filled paths in palette colours, `<svg><g><path>`, a short comment on every
group, at most 6 kB. 77 pictures: 42 tools, 9 areas, 6 marks, 20 badges (`badge-advent` four times).

## 1. What a picture is made of
Three to eight pieces of paper: **one thing**, and **one stem, leaf or sign that does something to it**.
- First question: which thing is it. Second: what happens to it. If only one can be clear, it is the thing.
- **The plain sign first.** What people who need the tool write themselves (`#`, `.*`, `://`, `M` with an arrow down, `</>`, `{ }`, `>_`,
  `64`, `SQL`, `YAML`, `PDF`, `www`, `1970`, `A7:`, `JWT`, `Lorem`, `id`, `aA`) is the picture: large, alone, as clear as type. The look is
  only in the edge and in one leaf, one coral piece or one blossom.
- One thing more than the usual sign: a flag alone can mean anything, a flag with `!` on a browser window is a report; an hourglass alone is
  a timer, an hourglass in front of a website says that the site ends; a shield alone says "safe", a shield with a struck-out eye says
  "nobody looks".
- **What the tool tells, not what it looks at.** A phone where a portrait belongs is a business card; a window with an `i` on it is what a
  browser tells about itself. A strip in three colours is a ticket; with `J` `W` `T` on its parts it is the token.
- **Nothing stands empty.** A sheet or a window without a line is a blank and gets read as a copy or a card. Every window has one or two
  lines, every sheet of a pair has the same ones.
- Then cover the name and write down the first three things a stranger could say.

## 2. Edges
- Straight things (sheet, photo, window) have corners of radius 4 to 6, and their edges bow out by .3 to .7. No edge is a ruler line. The
  bow gets less the shorter the edge is (all of it from 16 units on); short sides are straight, otherwise they stick out beside the corner.
- **Corner and edge share one tangent.** At 8 times one must not see where the corner ends.
- Round things are 1 to 2 % off the circle, in two or three long waves, never in many small ones. No perfect circles, no facets. Where two
  round heaps meet (cloud) the corner between them is sharp and clean.
- **A strip has one width and truly round ends** (half circles that leave the strip without a neck). Letters, digits, brackets, braces,
  arrows, twigs, strokes are all cut from such strips. A strip never bends tighter than half its width + 2.5, otherwise the inner side gets
  a dent.
- **What lies on a thing is cut along its edge:** the turned corner, the title bar of the window, the head of the calendar, the band of the
  egg, the stripes of heart and flag, a shaded half. It takes over the very same curve, it is not drawn again beside it. Nothing stands out
  by a hair, nothing leaves a hair free.
- **Marks in the colour of the page stay inside**, 3.6 and more from the edge. If they run out over it they are notches ("a comb", "a key")
  or cut the thing in two. What has to run to the edge is dark (ticks of the ruler `#2D5446`) or coloured (band of the egg, ochre).
- **Lobes are discs, joined by straight lines and round bays**, like a belt that runs round wheels. Drawn as one free line they turn
  cornered or limp.
- Few long curves. If an edge needs more than six points a side, it is not calm yet.

## 3. The tones
| job | tone |
|---|---|
| body of a thing (sheet, window, calendar, ruler, router, folder, envelope), light partner of a pair, lines of text on the page | `#87965B` |
| dark partner of a pair (second sheet, title bar, tray, flap), the shaded half of the screen, a stem that carries a flower, the dark half of fir (never darker: it is an outline there) | `#6B7F4B` |
| a thing or sign in one single tone (`</>`, `64`, `M`, `YAML`, `T`, palette, drum, globe), photo frame, normal stem, turned corner, the lit half of the screen | `#74864E` |
| second tone when two green pieces touch (the twig of the network) | `#819050` |
| lines and lettering on green and on coloured plates, dials, lens, paper, the inside of the hourglass | `#F2E8CF`, always one flat tone, never shaded; lines on such paper `#74864E` |
| the wall of a glass | `#AEB898`, 3.7 thick, between the cream inside and the green behind it. Cream without a wall is a hole in the window |
| photo | sky `#D7D6BA`, hill `#AEB898`. Only in `images-background`, where a cream hole has to be seen: sky `#AEB898`, hill `#87965B` |
| the blossom | lit petals `#E49E8D`, the others `#DD887A`, heart `#E1AD57` |
| the coral piece that does the job (dotted line, pin, flag, arrow, slash, star, head of the calendar, button) | `#D77B6F`; on a green thing `#DD887A`; its darker half `#C77164` |
| second colour, on one thing per picture at most: clock, cloud, bin, the round `i`, the middle part of the token, the middle point of the cap, one of the two blossoms on the scales, Venus sign | lilac `#B197C3` / `#A587B7` / `#9B7FB0` / `#8C75A4` |
| wood, leather, wicker (handle, stake, board, pot, boot, basket, plates of the hourglass, foot of the screen), the dry half of the oak leaf, cup and stalk of the acorn | `#9D6D59`, its dark partner `#8A6753`; wick, stalk of the apple `#6C5D49` |
| ochre | small: heart of a blossom, lamps, flames, stars, bells, mimosa, balls on the tree, ball on the scales, band of the egg, ears, sand. Large only where the thing has that colour: the lit half of the autumn leaf and of the acorn, the mandarin |
| one dark mark on cream or on the photo (hands of the clock, letters under the lens, iris, the stroke over the pin, the face of the pumpkin), black of the flag | `#254538` to `#5C7247` |

**The rule for dark green.** `#254538` to `#5C7247` are never the outline of anything: on the dark ground they are under 2 : 1. Every
outline is one of the olives from `#6B7F4B` up (2.4 : 1 and more on dark green, 2.8 : 1 and more on cream), coral, lilac, blue or wood.
Cream and the pale sages never make an outline either.

**Two colours are not in the palette of the large motifs:** only a few badges have them, because snow, the earth, the flag of Europe and the
rainbow need them. They stand in these places and nowhere else.

| | on cream | on sage | on dark green | where |
|---|---|---|---|---|
| blue `#5A7DA6` | 3.75 | 2.47 | 2.48 | snowflake, earth, Europe's disc, fifth stripe of the rainbow. Ochre stars on it 2.10, sage land on it 2.06 |
| orange `#DB9560` | 2.18 | 1.43 | 4.27 | only the second stripe of the rainbow, because the nearest palette tone `#E49E8D` is pink between red and yellow |

## 4. Light
From the upper left. The lit half of a leaf, an arrowhead, a roof is the upper or left one, also when the arrow points back. Of five petals
the two or three upper left ones are lit. Two halves of clearly different tone (oak leaf, acorn, fir, the parts of the token) lie **side by
side**, not one on top of the whole shape: otherwise a hair of the lower colour runs along the outer edge. Only at the middle line one of
them goes on for 1.5 to 5 units under the other, so that no ground shines through the joint. A light on something must not cut it in two:
first the four hearts of the clover are seen, then a small darker heart in each.

## 5. The things that come again (always exactly the same)
| piece | numbers |
|---|---|
| THE sheet | 48 x 62, corner 4, turned corner 31 % of the width, cream lines 5 thick that begin at the left, 18 % inside, and have different lengths (1 and .6). Never without its turned corner. Two side by side: 39 x 62. Turned sheets take their lines with them; a sheet that lies on its side has three of them, the last one short, and the upright one the same three (`pdf-rotate`: 10 apart, 4.7 thick): two upright bars are "pause" |
| THE photo | frame 6 thick, corner 5, sky, hill over the lower third that rises to the left, one blossom (radius 31 % of the inner height) above the hill. What happens may take the place of the blossom (the pin). A flower with a stem stands on the lower edge of the photo. The same photo in a sheet with a turned corner is the same picture in another format |
| browser window | corner 5, title bar 24 % of the height, three cream dots of radius 2.3 at the left, 7.6 apart, one or two lines 5.4 thick 8 inside. Light body, dark bar |
| the round `i` | lilac disc of radius 22 over the lower right corner of the window and beyond it, cream letter 27 high, 6.4 thick, with a small flag at the top and a foot |
| screen | 88 x 65, corner 7, wooden foot 44 wide. A flat bent line from the upper right to the lower left parts light and shade. Chevron 18.6 x 31, 8.8 thick, coral line 27 x 8.2 |
| calendar | coral head 27 % of the height, two green rings 6.8 x 13 |
| lock | coral body 35 x 28 (times size), corner 5, darker coral shackle 6.6 thick (half a ring on two straight legs), a plain cream keyhole. Alone (`mark-lock`) it is the same lock, bigger |
| magnifier | wooden rim 6.6 thick, cream glass, handle 9.6; under it `A7:`, 17.4 high, 4.1 thick, the colon two dots of radius 2.4 that stay 3.2 clear of the 7 (closer they grow together at 40 px) |
| daisy clock | ten lilac petals that lie over each other, ten darker ones behind the gaps, cream dial .66 of the radius, **one long thin and one short thick hand** (13.2 x 3.9 and 7.6 x 5.2 at radius 23.4) on a round hub of 3.5, nine o'clock |
| hourglass | 54 x 87, two wooden plates, a wall all round, cream inside. Ochre sand that lies against the glass, above and below, and between them one thread 3.2 wide, exactly as wide as the neck is open. No drop, nothing red. It stands in front of a window 88 x 74 and is taller than it; the level of the sand is not in line with the title bar |
| ruler | dark ticks that begin at the edge: centimetres at the left (9.5 apart), inches at the right (2.54 times as far) |
| token | one strip 88 x 48, turned by 8 degrees, in coral, lilac and green, with one smooth edge round all three; plain seams. On each part one cream letter, 25.4 high, 5.7 thick |
| chain | two long rings 34 x 22, 6.8 thick, turned by 45 degrees, really going through each other |
| pot | rim 39 x 8, body 32 wide at the top and 25 at the bottom |
| fir shoot | a solid shoot with straight sharp needles along both edges that all point to the tip and get shorter towards it; the tip itself is short. Light half left, dark half right. Pairs of leaves are laurel, rounded strokes are fern or palm. A needle that would run along a fruit is left out |
| scales | pole 7.6, beam 6.8 thick along one flat arc with round ends, ochre ball of radius 6.2 on top, a low mound as foot. Both bowls 33 x 13.4, hung straight under the ends of the beam; the two strings (3.6) meet in one point under its round end and go down behind the blossom to the rim. The blossoms lie in the bowls, their hearts 7.4 above the rim, the rest behind it: on the left the coral blossom in the stronger pair `#DD887A` / `#D77B6F`, on the right the daisy of the clock with eight petals and an ochre heart, both of radius 13.4. Beam level, because both weigh the same |

## 6. Stem, leaf, arrow
- A stem that is a line: 7 to 8.4 thick (never under 6.6). A stem that is lettering: 11 to 14.6, standing alone; on a plate the letters are
  21 to 24 % of their height thick. The thinnest strip of all is the word `Lorem` with 3.8: that is the limit.
- **What grows is attached.** The foot of a leaf lies inside its stem, the stem runs on under the blossom and under the leaf, a tendril
  comes out of its stalk, a flag out from behind its pole. Look at every joint at 8 times.
- **What stands in a vessel comes out of its opening.** Seen from above at an angle (boot): back rim, dark opening, what is in it, then the
  front over the lower ends. Seen straight from the side (pot, basket): everything disappears behind the upper edge.
- An arrow is a stem that runs 3 units into a folded leaf, no seam between them. Leaf 19 long and 22 to 23 wide on a 7.6 stem (three times
  the stem), small 15 x 20 on 6.8. Its foot is as wide as the stem (a third of the leaf), the two barbs are round, the tip is the only sharp
  corner.
- **An arrow on a bend** is made of straight runs and true quarter circles (the arch over the two pages: one half ellipse). Foot and tip of
  its leaf lie on the line in which the stem ends, so it never sits crooked. Its flanks are straight, hollow ones look like a thorn. 16 x 21
  on a 7.6 stem, 18.4 x 24 on the ring round the clock.
- **An arrow that says "this becomes that"** leaves the one thing, turns one corner and ends 3.8 units before the side of the other
  (`images-convert`, `text-textops`). If it ends above the other thing, it points past it.
- **Again and again** is one arrow that goes once round the clock, clockwise, and stops 9 units before its beginning. Two arrows that run
  after each other are an exchange.
- An arrow that measures something is exactly as long as what it measures. A quarter turn is one arch from the page before to the page
  after, never a ring.
- An arrow that comes out of a thing starts behind its straight edge, clear of the turned corner.
- A leaf at a stem: 17 to 29 long, .57 to .8 as wide, in pairs or at the outer side of a bend. A letter may have one leaf where the stroke
  ends.
- Struck out = one straight stroke 7.8 thick, falling from the upper left to the lower right, the thing complete under it. On the shield it
  is 6.6 thick with 2.8 air on both sides, because the eye has two tones. No x.
- Divided here = coral dots 9 x 5.5 in the gap, and the two pieces have moved apart.

## 7. When there is a blossom: only with a job
A blossom stands only where the picture would say less without it: 12 of the 42 tools. It is always the same five petals (radius 9 to 18,
heart .30, width factor .92):
- it **is the thing**: head of the key (`dev-password`), fourth corner of the code (`text-qr`), the one of its kind as the dot of the i
  (`text-uuid`), dial (`time-cron`, `area-time`, lilac petals), what is measured (`convert-units`), the seal of the letter (`mark-letter`)
- it is **the subject of the photo** in `images-*` (not in `exif`, there it is the pin), `area-images` and on the ready page
  (`mark-template`)
- it **holds** the two pages (`pdf-merge`), and it is what the braces hold (`convert-json`).

All others have none: a coral piece, a leaf or the plain sign carries the look. Badges have their own plants instead (clover, mimosa, oak,
fir, ears); on the scales there are two different blossoms, because two that are not alike have to weigh the same. The asterisk has the
outline of six petals, but one colour and no heart: it stays an asterisk. Several colours only where colours are the subject (palette,
rainbow, flag, three parts, two blossoms). Cream petals with an ochre heart only on coral, never on a page (a fried egg). No poppies, no
blossom with a dark heart.

## 8. The smallest gap and the smallest shape
| | 40 px (tools, areas, marks) | 24 px (badges) |
|---|---|---|
| one pixel is | 2.4 units | 4 units |
| gap between two pieces that belong apart | 3 and more | 5 and more |
| gap between two equal sheets side by side | 8 (closer they are an open book) | - |
| smallest piece that carries meaning | 4.6 | 8 |
| overlap that shall read as overlap | 4 and more | 6 and more |

Pieces overlap clearly or keep the gap, nothing in between. An edge that runs behind another piece comes out in its middle or not at all, so
that no crumbs peek out.

## 9. Who has which thing (the whole set, so that no two are mixed up)
**42 tools**
- **pdf** two sheets held by a blossom `merge` · sheet cut across, coral dots `split` · upright and lying sheet, both with the same three
  lines, and an arch `rotate` · flat sheet between two arrows `compress` · lock on a sheet `protect`
- **images** crop marks from twigs `crop` · two measuring arrows `resize` · the same photo in a frame and in a sheet, an arrow between them
  `convert` · hole in the shape of the flower `background` · blossom of squares `pixel` · pin struck out `exif`
- **convert** `{ }` `json` · `</>` `xml` · `64` `base64` · word on a plant label `yaml` · palette `colour` · ruler with two scales and a
  flower `units`
- **time** one arrow once round the clock `cron` · calendar with 1970 `timestamp` · window with a round `i` `useragent`
- **network** box with lamps and three sockets `subnet` · router, `A7:` under the magnifier `mac`
- **text** two sheets, one line marked `diff` · the word and three lines `lorem` · code `qr` · a, A and an arrow from the one to the other
  `textops` · id and the groups 8-4-4-4-12 `uuid`
- **dev** `#` woven from stems `hash` · key `password` · `.*` all in coral, the arms of the asterisk cut like petals `regex` · `://` `url` ·
  strip in three colours with J, W, T `jwt` · `M` and an arrow `markdown` · drum `sql`
- **hosting** clipboard with a chain `paste` · window in a pot `site` · hourglass with ochre sand in front of a window `expiry` · window
  with a flag `report` · shield with a struck-out eye `shield` · small window in a lilac bin `trash` · sheet and tray `download` · burning
  sheet `burn`

**9 areas** sheet with a coral banner `PDF` `pdf` · two photos, one turned behind the other `images` · green arrow to the right, coral arrow
to the left `convert` · daisy clock alone `time` · globe in a closed rim `network` · big `T` and three lines, one coral `text` · screen on a
foot with `>_` `dev` · lilac cloud with an arrow up `hosting` · coral head over folded shoulders `account`

**6 marks** page with two blocks, an empty place and a coral block on its way into it `build` · stack of three ready pages in green, coral
and lilac, the first with photo, text and button `template` · open folder with a sheet `folder` · envelope sealed with a blossom `letter` ·
lock `lock` · die with 5, 1 and 3 `dice`

**20 badges** four-leaf clover, four hearts, in a coral pot `new-year` · blue snowflake, its arms cut like twigs `winter` · heart on a stem
with two leaves `valentine` · jester's cap of cloth, all three points fall over, three bells `carnival` · lilac Venus sign, a twig of mimosa
beside it `womens-day` · painted egg in leaves `easter` · the earth carried by two leaves `earth-day` · blue disc, twelve upright stars
`europe-day` · heart in six waving stripes `pride` · oak leaf, half ochre and half brown, and an acorn on one twig `autumn` · basket with
grapes, apple and ears `harvest` · disc in black, red, gold in a wreath of two twigs that cross at the foot `unity-day` · pumpkin with a
face `halloween` · fir wreath from above at an angle, four candles, one to four of them burning `advent-1` `-2` `-3` `advent` · laced boot
with mandarin, apple and two shoots of fir `st-nicholas` · scales in balance, a coral blossom in the one bowl and a lilac daisy in the other
`human-rights-day` · fir tree with star and balls `christmas`

In one area no two have the same outline: look at them in one row at 40 px, the nine areas in one column, and each area beside its tools.

## 10. Areas, marks, badges
- **An area is the simplest picture of all and none of its tools.** One sign, two or three pieces, two tones and one coral or lilac piece.
  If a tool already has the sign, the area shows it alone and large (clock) or takes the next plain one.
- Simple is not empty: one large shape in one tone is a block. A lit half, a foot, one coral line make it a thing.
- **Marks** say what somebody would name who has never used the thing: an empty place and a block that comes (build), several finished pages
  to choose from (template).
- **A badge is the little sister of its large motif**, made of the one thing one remembers of it. Where a sign says the day faster than the
  plant, the sign is large and the plant stands beside it, never the other way round.
- Every badge has one closed outline in a colour that holds on cream, sage and dark green. Three to six big shapes; at 24 px a flame of 16 x
  11 is still a flame, everything smaller is colour only.
- The four wreaths are one drawing: same place, same size, only the flames change. A candle that does not burn has its wick. They are lit
  from left to right.
- Facts: an oak leaf is narrow at its stalk and widest in the upper third, its lobes are unequal, the bays between them round; on St
  Nicholas' day it is fir; cloth falls over, it does not stand; a bowl hangs straight under the end of its beam; twelve upright stars;
  rainbow from the top red, orange, yellow, green, blue, violet; black, red, gold from the top; the cross of the Venus sign below; opposite
  sides of a die make seven; parallels of the globe bow around the poles.

## 11. What it nearly became (look for these first)
| drawn | read as | so |
|---|---|---|
| fir twig straight above a mandarin | pineapple | the twig leans out beside it, slim, its needles clear of the fruit |
| two equal balls and a nut in the boot | a face with antlers | two fruits of different colour, one with a leaf, one twig |
| wreath from the side, or with a full middle | bowl of salad | from above at an angle, the hole stays clear |
| earth with a sprout on top | blueberry | two leaves carry it from below |
| red maple leaf, upright | Canada | oak leaf with an acorn |
| six coloured petals | logo of a photo app | heart in stripes |
| flag alone in a button | change of language, and black disappears on dark green | disc with a green rim in a wreath |
| tree crown in stripes | hamburger | disc |
| pages in a fan | jacket | stack in three colours |
| two leaves as a collar on the person | bib | a plain fold down the middle |
| big `#D77B6F` page in a bin | a special page | the same green window as everywhere |
| cream band to the edge of the egg | an egg cut in two | ochre band |
| red drop in an hourglass | blood | ochre sand in one thin thread |
| cream glass on a window, without a wall | a hole in the window | a wall of `#AEB898` |
| two arrows in a ring round the clock | convert, exchange | one arrow, once round |
| arrow leaf set on a bend, with hollow flanks | a thorn, crooked | straight end of the stem, straight flanks |
| three colours with dashes and dots | ticket, voucher, Morse code | J, W, T |
| identity card with a phone on it | business card, contact | window with an `i` |
| `A7` | paper size, motorway | `A7:` |
| `>_` on a plain plate | a big empty block | screen with a lit half, on a foot |
| three people in three colours, hand in hand | a public sign, a toilet door | scales with two different blossoms |
| raised hands that grow out of leaves | community, volunteering; "slightly creepy, like rubber gloves" | the same scales: one thing that everybody knows. No parts of the body on a stem |
| two bars on a sheet that lies on its side | pause | three lines, the last one short, the same on both sheets |
| an arrow that ends above the capital | points past it | it ends at the side of the letter |
| coral leaf with even lobes | cogwheel | oak leaf by its facts, ochre and brown |
| two halves in every leaflet of the clover | eight petals, a pinwheel | four hearts in one tone, a small dark heart in each |
| middle point of the cap upright | a party hat | it falls over like the others |
| twig with pairs of leaves in the boot | olive, laurel | fir with straight needles |

## 12. How to check
0. A new version beside the old one at 300, 48 and 24 px on cream and on dark green. If it is not clearly better, the old one stays.
1. Every picture at 8 times, every joint at 16 to 24 times: seams, hairs, crumbs (visible pieces under 1.6 square units), two shapes that
   nearly touch.
2. All in black: no light line may run through a shape. Two stripes that meet lie over each other by 2.5, but the lower one stops .5 before
   the rim, so that its colour never peeks out at the edge.
3. In a row at 40 px (badges 24 px) beside their neighbours on the three grounds, then without names in random order.
