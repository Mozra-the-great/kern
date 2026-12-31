# Code: how its small pictures are drawn

The subjects, and what counts before any style, are in [small-pictures.md](../small-pictures.md).

The thing itself, in the colour it has in life, in clean steps from light to dark. White paper with a blue edge. Sixteen by sixteen pixels,
seen from the front. All numbers are pixels of that grid, columns and rows counted from 0. The set has 77 pictures: 42 tools, 9 areas, 6
marks, 17 badges and 3 more wreaths. Stuffy's 17 costumes follow the same steps in a frame of their own
([artwork.md](../artwork.md#outfits-he-wears-it-holds-it-or-looks-out-of-it)), and so do the 52 decorations of the special days
([artwork.md](../artwork.md#decorations-what-the-page-wears)).

## 1. The frame

| The thing is | It fills | It stands |
| --- | --- | --- |
| tall (a sheet) | 14 × 16 | columns 1–14, rows 0–15 |
| tall with something in front of it (a note that burns) | sheet 13 × 15, the thing in front 10 × 11 in the lower right corner | together the full frame |
| wide (a field, a card, a board) | 16 × 10 to 12 | in the middle of the height |
| round | 16 × 16, corners as stairs 5·3·2·1·1 (rows 0, 1, 2, 3–4, then straight); 12 × 12 with stairs 3·1·1 | in the middle |
| square and solid | 14 × 14 to 16 × 14 | in the middle |
| square with many holes (a QR code) | 16 × 16 | full |
| a window | 16 × 13 to 16 × 16 | full width |
| a flag | pole 2 × 16, cloth 14 × 12, the middle 6 columns hang 1 row lower than the 4 beside them | full width, cloth in rows 0–12 |

- 60 to 90 % of the frame is painted, a bare sign or a slim thing 40 to 60 %. Whatever has less looks small in the row. Only `</>` and `.*`
  get along with a third, because they are as wide as the frame.
- Nothing is thinner than 2 pixels, except: edges of paper (1), lines of text (1), the thin strokes of a letter (1), a wick, the kernels of
  a corn cob, the twelve stars.
- Things touch, or they keep 1 pixel of air inside a thing and 2 pixels between two things (ruler 8 + air 2 + thermometer 6).
- An arrow has a stem of 2 and a head of 6, 4, 2. A double arrow is 10 long: head, 4 rows of stem, head. It lies along an edge, never across
  the picture. The big arrow of the download: stem 4, head 10, 8, 6, 4, 2, and 1 empty row before the rim of the tray.
- An arrow that presses is only the head: 8, 6, 4, 2, the widest row outside, 1 empty row before the thing. There are five rows, no more,
  and a stem of one row turns the head into a spinning top.
- An arrow that runs around a thing stays outside of it: 1 pixel of air, a ring of 2, the head a clean triangle that stands free at the
  upper right, and one gap before its own tail. A head that bites into the thing in the middle says "back" (history).
- A dashed line that divides: orange, 2 × 2, every third row. It runs through the whole gap, from edge to edge.

## 2. The sheet

It is always the same sheet, 14 × 16:

```
.bbbbbbbbbbb....   b blue #4f8cff, 1 pixel all around
.bwwwwwwwwwcb...   c sky #6fd0ff, the fold: 1, then 2 pixels
.bwwwwwwwwwccb..
.bwwwwwwwwwbbbb.   the foot of the fold
.bwwwwwwwwwwwwb.   w white, 12 pixels wide
…
.BBBBBBBBBBBBBB.   B deep blue #1f6fa8, the lower edge, always in the last row
```

- A smaller one (13 × 15, 11 × 16 with a chain in front, 7 × 16 for two beside each other, or 8 wide behind something) keeps the same three
  rows of fold and the same edges.
- Lines of text: blue, 1 pixel high, every second row, 1 pixel of white to the left edge, never two of the same length below each other.
- A sign on a sheet: strokes of 2 pixels, one colour, 9 pixels high (rows 5–13), 1 pixel of white to the edges, 1 row of white above the
  lower edge.
- A window is the sheet of the screen: a blue frame of 1, a bar of 3 rows with three white dots in columns 1, 3, 5 (or a button of 2 and a
  white address of 11), the foot in deep blue. What is in it stands on the ground or on the foot.

## 3. The steps

- The light comes from the upper left. A step is at least 2 pixels deep and its border is one clean line. No dithering, no gradient.
- The rows: **warm** yellow `#ffd23f`, amber `#ffb02e`, orange `#ff7a1a`, red `#ff5c3a`, and deep pink `#8a1f4a` as the last edge under red
  · **blue** ice `#a6e6ff`, sky `#6fd0ff`, blue `#4f8cff`, deep blue `#1f6fa8` · **green** mint `#b8f5d3`, green `#3ddc84`, leaf `#1fae63`,
  deep green `#0b3d22` · **pink** pink `#ffa6c4`, hot pink `#ff4f8b`, deep pink `#8a1f4a` · **wood and skin** cream `#fff2dc`, tan
  `#f4bf90`, brown `#7a5246`, deep brown `#2b1a14`. The sky of a photo, water and one brick are azure `#48a6ef`. Violet `#5a2fb0` exists
  only in the rainbow, in the banner of Women's Day, there between two light poles, because the ground is violet, and in the decorations,
  there with an edge of lilac wherever it can lie on that ground.
- They follow the form. Something that stands: level bands, light on top, dark at the foot. Something that lies across or runs around a
  corner: along column + row (the crop marks: up to 11 amber, 12 to 21 orange, from 22 red). Something round: bands along its own form (the
  lobes of the pumpkin, the heat of the flame: hottest low in the middle).
- Flat stays: paper, letters, text, hands of a clock, everything thinner than 4 pixels, every sign that is read.
- Two or three steps are enough. A step that does not say "round", "hot" or "this way" is left out.
- Deep pink, deep brown and deep green go out on the dark page. In the 77 pictures they lie inside a thing, are one last row under it or the
  shaded side of the die. They are never the foot of a letter (the `L` would become an `I`), a wick, a stalk or the feet of a clock.

## 4. How many colours

Paper (white, blue, deep blue, a touch of sky) counts as one. To it come at most two more families. Three exceptions, each because the thing
has these colours: the photo, which is a little picture itself (sky, sun, hill, or a person), the colour ring, and the two parts of a
network. The badges are things from life and may have the colours of life (a full basket, three people, a flag), as long as each colour is
one patch and not sprinkled over the picture.

## 5. The areas

An area has a **thing** that comes back in every one of its tools, and the thing brings its own colour. There is no colour code on top.

| Area | What comes back | What happens to it |
| --- | --- | --- |
| pdf | the red band, 16 wide: an orange light row, the letters `PDF` in white, always the same (4 × 5 each, 1 apart), a deep pink foot row that is 1 shorter at both ends. As a body it is 8 or 9 rows high: a pocket that swallows sheets, the body of a padlock | above, below or around the band, in the warm row. If the file itself turns, the band turns: in `pdf-rotate` it stands alone and tips over in three steps, a letter on each, 1 row lower every time, under half a circle of 2 with an arrow head |
| images | a photo in a blue frame with a deep blue foot: 9 × 9 to 16 × 16, sky in two steps, a sun of 2 × 2, green hills; or the portrait with brown hair, tan face, hot pink shirt, without eyes and mouth | in the warm row; a format is the blue pocket with its letters |
| convert | nothing: here the sign is the thing, and every sign has another outline and another colour | – |
| time | white faces with a blue edge, near-black hands of 2 with unequal length (3 or 4 up from the joint, 2 to the side) | in the warm row, around the face. `time-cron`: a small face of 8 × 8, so that the arrow of 14 × 14 runs around it with air |
| network | blue devices seen from the front: plug, computers, cables of 2. The plug has four golden contacts with black between them, a latch and its cable, otherwise it is a floppy disk | the lens is round, 9 × 9, orange, with a red handle of 3 at the lower right, and lies over the corner of the plug; two parts are blue and green, divided by the dashed line |
| text | white sheets, or letters without a sheet | gone is red with a minus, new is leaf with a plus; the arrow down is amber and orange |
| dev | nothing: the sign is the thing, as in `convert` | – |
| hosting | a sheet or a window, and one thing that everybody has in the hand: chain, hourglass, flame, bin, tray, flag, shield | the thing stands in front of the sheet in its own colour: the flame red on the right, the chain green on the right, the hourglass amber on the **left**. Three sheets in one area need three outlines. The shield stands alone and carries one thing, a white check mark, 4 wide in every row |

The nine **areas themselves** stand in a menu, one below the other. None is one of its tools, and no two neighbours have outline and colour
in common:

| Area | Its picture | Colour |
| --- | --- | --- |
| pdf | the sheet with the red band across it, nothing happens | white and red |
| images | a photo in a white frame | blue and green |
| convert | two thick arrows, there and back: 16 × 8 each, 4 thick, head 8 | warm above, blue below |
| time | an alarm clock, as high as it is wide: body 12 × 12 with stairs 3·2·1 (the bells beside it need a gap of 1), dial 8 × 8, a ring of 2 or 3, bells that lean outwards, a hammer, two feet set wide apart; bells and feet are amber with an orange lower edge. Never round bells | red and amber |
| network | the fan of the wireless network: arcs of 3 and 2 and a round dot of 5 × 5 without its corners, 3 rows of air between them in the middle. It is 15 wide for the sake of the dot: one of 4 is a plus sign, one of 6 as heavy as its arc | sky, blue, deep blue |
| text | `Aa`, 12 and 9 high, on one line | hot pink and blue |
| dev | a window with a black screen and `>_` | black and green |
| hosting | a cloud, flat at the foot, the shoulder on the left 1 row lower than the one on the right | ice with a blue foot |
| account | head and shoulders in a disc, one colour, so that nobody looks for a face | leaf on mint |

The **marks**: `build` a window with three toy bricks, one of them in the air (bricks 7 or 8 wide, two studs of 2 × 1) · `template` a
finished sheet (picture area, sun, lines) of 12 × 13, behind it at the upper right a second one in amber and orange with another layout: one
takes one and may choose · `dice` five in front, one on top, three at the side (opposite sides make seven) · `folder`, `letter`, `lock` the
thing itself. Who gets what: the envelope belongs to `mark-letter`, the padlock without anything to `mark-lock`, the shield to
`hosting-shield`, the calendar to `time`, the hourglass to `hosting-expiry`, the heart to `badge-valentine`.

### The badges

They stand in a button at 22 to 32 pixels beside the name of the day. So: one thing, a closed outline, no scene.

- **Of one hand:** the three flags have the same pole and the same wave. The wreath is always the same and lies flat: rows 12 to 15, as wide
  as the frame, the lower edge broken by needles, its far side in leaf green in rows 10 and 11 between the candles. Higher or with a smooth
  edge it is a salad bowl. Four red candles, 3 wide, in columns 0–2, 4–6, 9–11 and 13–15, the two in the middle 3 rows higher. In the middle
  of each a brown wick of 1 pixel, directly on it the flame: a tip of 1 pixel for two rows, then three rows of 3 with a yellow heart and an
  orange foot. The candles burn from the left, and one that does not burn shows its wick, on the dark page too. The four pictures differ in
  the flames only.
- **The sign of Venus:** a round ring of 10 × 10 with a stroke of 2, a stem of 2 × 6, the bar of 8 × 2 in the middle of the stem. The ring
  never runs to a point (a map pin).
- **Far apart, in black too:** winter is a bobble hat, Christmas the tree, St Nicholas the mitre. Autumn is a leaf, harvest a full basket.
- **Facts:** twelve stars; the rainbow and the German flag in their order; the Brandenburg Gate has six columns, and the flag hangs in its
  five passages. The black of the flag is `#33333b`, because `#101012` is the colour of the dark page: there the stripe would be a hole.
- **Three people** say human rights: other hair, other skin, other clothes, the same height, hand in hand, on the Earth. The black hair is
  the black of the flag, and the set uses that colour for nothing else.

## 6. The plain signs

- Only JSON sits on the sheet, in orange. Every other sign stands alone, as big as the frame, without a sheet, in another colour, so that at
  32 pixels the outline and the colour are both different:

| Sign | Colour | Size |
| --- | --- | --- |
| `{ }` JSON | orange on the sheet | strokes of 2, 9 high |
| `</>` XML | blue brackets, orange slash | brackets of 3 that stay open at their ends, slash 14 high |
| `YAML` | rose over hot pink: the step lies in the upper two letters, the lower two are hot pink down to the foot | four letters two by two, strokes of 2, 7 high, 2 rows of air |
| `64` Base64 | green over leaf | 14 high, strokes of 2, digits 7 wide |
| the colour ring | six colours in the order of the rainbow | 16 × 16, ring 5 thick |
| ruler and thermometer | amber with an orange edge, red in a blue glass | 14 to 16 high |
| `#` hash | rose over hot pink, the step right under the upper bar | 16 × 16, strokes of 3 |
| `.*` search pattern | star amber, orange, red; dot blue | star 10 × 12 with strokes of 2, dot 4 × 4 on the line |
| `://` address | slashes sky, blue, deep blue; colon orange | 16 × 16, slashes of 3 with a step every 4 rows, dots 3 × 3 |
| three pieces and a key, JWT | red, hot pink, azure; beads amber; key yellow, amber, orange | pieces 8 × 4, beads 2 × 2, key 6 × 16 |
| `M` and an arrow, Markdown | white and amber on a blue plate | plate 16 × 13, letter 7 × 7, arrow 6 × 7 |
| the drum, SQL | green with a mint top | three discs of 16, a gap that follows their curve |
| `ID` on a tag, UUID | blue on yellow, edge amber to orange | tag 16 × 14, letters 8 high, an eyelet around the hole |
| `A` over `Z` with an arrow | blue, arrow amber to orange | letters 8 × 7, arrow 6 × 15. `Aa` belongs to the area |

- Letters are read, so they stay flat or get level steps. Never a step across a letter.

## 7. The outside

- It has to show on violet (there it gets a white outline of 2 px), on near-black `#101012` and on light `#fbfaf8`. So the outermost pixel
  is never white, cream, ice, mint, yellow or near-black over a longer stretch. Good outsides: blue, deep blue, orange, red, leaf, hot pink,
  brown.
- Yellow and amber are the light side of a thing whose dark side is orange or red. If yellow runs to the outside (the folder, the lock), its
  last column is amber or orange.

## 8. It makes physical sense

- What stands or lies in a vessel (boot, pot, basket, nest, pocket) comes out of its opening. Draw the back rim and the dark opening first,
  then what is in it, then the front of the vessel over the lower ends. If the vessel is seen straight from the side and shows no opening,
  the things disappear behind its upper edge, as the sheets do in the red pocket of `pdf-merge`.
- What is held, hung or worn touches what carries it. What stands has its foot on the ground. A strap, a string, a handle ends where it is
  fastened.
- Two links of a chain go through each other: at one crossing the first lies on top, at the other the second. The hole of a link shows what
  is behind it, so the link that hangs beside the sheet has a hole without paper.
- A lid lies on the bin, a cork has the width of the neck, a flag touches its pole, sand lies at the bottom of the glass.

## 9. Tried and thrown out, so that nobody tries again

- **Too fine for 16 pixels:** scissors, a pipette, a stopwatch, a word that is cut through, a text line in a sheet of 6 (reads as a digit).
- **Turned into something else:** two computers with a bridge (spectacles), columns with dashes (a road), a hub with four computers (a
  drone), a globe cut in half (a parachute), a row of sockets (a ninja), a network card (a robot), RGB circles (a flower), a painter's
  palette (a biscuit), a dark bar over the eyes (sunglasses), brackets that lean on the slash (the eye of a cat), halves that hang under a
  band (trousers), thin arrows with two heads (bones), a pressing arrow with a stub of a stem (a spinning top), a rocket (an ice lolly), a
  crossed-out eye on a shield (a crossed-out fish), an eyelid as a filled dome (a tortoise), a toy brick with high studs (a castle), one
  long link (a paper clip), two links side by side (spectacles), clinking glasses (a butterfly), a champagne bottle with a round golden neck
  (a candle), a pear with a light core (a flame), the Earth with a sprout on top (a radish), a jester's cap (trousers), three raised hands
  (forks), a sheaf (a broom), a page that dissolves sideways (a ring binder), candles with a dark band and a flat flame (crayons), an `M` of
  6 (an `H`), an arrow pointing into the pocket with the sheet behind it (put a file in), the PDF sign on its side (nobody reads it), an arc
  around the corner of the sign (forward), a closed eye on a shield (a bat, then a stitched mouth), a lens with thick contacts in it (a bee,
  a robot, a grin), a plug without its cable (a memory card), a flame without a long tip (a flower), a dashed outline (other screen sizes).
- **The same picture as a neighbour:** a red chain on a sheet beside the flame on a sheet, `A` and `Z` in the two colours of `Aa`, a person
  in the ice blue of the cloud, a pale second sheet for the template (copy; so the second one has another colour and another layout).
- **What helps:** cover the name, look at the black shape first, then at 32 pixels on near-black. If the shape alone already says another
  thing, no colour saves it.
- **Mirror first, then break it once.** Draw the left half, mirror it, and change only what has to differ (the sun, the fold, the light).
- **Twelve stars** in a ring: 10 wide and 9 high, columns and rows `3,0 6,0 1,1 8,1 0,3 9,3 0,5 9,5 1,7 8,7 3,8 6,8`. No two touch, and it
  sits in the middle of an even width. In an odd width: 9 × 9, `4,0 6,1 7,2 8,4 7,6 6,7 4,8 2,7 1,6 0,4 1,2 2,1`, a little lumpy.
