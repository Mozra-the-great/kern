# Line: how its small pictures are drawn

The subjects, and what counts before any style, are in [small-pictures.md](../small-pictures.md).

A plain white thing with round corners on the tile of its area, and at most one sign that says what happens to it. Nobody is at home: no
eyes, no mouths, no legs. All numbers are for the 64 x 64 frame and mean the middle of the line.

## How to find the picture

1. Which thing is it? Take the one everybody has held in the hand or seen on a screen (a sheet, a photo, a clock, a bin).
2. What happens to it? Best of all it happens to the thing itself: the sheet is cut, turned, squeezed. Only when that cannot be drawn does a
   sign stand beside it or on it.
3. If the tool only turns one notation into another, the notation is the thing: `{ }`, `</>`, `64`, `YAML`, as large as the box allows.
4. A sign that its users know by heart (`#`, `://`, `M` with an arrow down) stands alone and large. Then it is a thing itself: thick and
   white, or in its own box.
5. Cover the name and write down three things a stranger could say. If none of them is near, start again. Strangers know the thing and doubt
   the job: if one sign everybody knows shows the job, show it.
6. **The sign has to do its job.** The arrow goes into the tray, the lens has something in it, the links hold each other, there is still
   sand above.
7. An area is one thing with nothing on it, or one sign that is a thing. It is the simplest picture of its group.
8. Put it into one row with its own area at 24 px. The pairs that get mixed up all come from the same area, so in one area every picture has
   an outline of its own.

## The line and the tile

- One line: 3 wide, ink `#18181A`, round ends, round joins. Only straight lines and arcs. Ovals only where a circle is seen from the side:
  the lid of the drum, the globe, the ring of the wreath, and the curves of a narrow S.
- Outlines lie on half numbers (12.5, 28.5): at 64 px every straight edge falls on a whole pixel.
- Short lines that matter at 24 px (lines of text, strokes of letters, plates, eyes) have their middle in the middle of a pixel there, that
  is at 1.33 + a whole number of 2.67: … 17.3, 20, 22.7, 25.3, 28, 30.7, 33.3, 36 … Between two of them they turn grey.
- **An end that runs into another line stops 0.75 before the middle of that line**. Then the round end stays inside, and no edge is painted
  twice. It meets a straight part, never a corner curve.
- **What belongs to one thing is one path** (window and its head line, sheet and its fold). All parts of that path run the same way round,
  otherwise the surface between them becomes a hole. A line that crosses its own chord (hills with a deep valley) is a path of its own
  without a surface.
- **No wedges.** No line meets another one at a flat angle or close to a corner. The hills end at least 5 above the lower edge of the photo.
- Tile: 64 x 64, corner 17, `class="tile"`, colour of the area. The drawing is 40 to 52 wide and high, line included (only the cloud and the
  waves are a little wider), in the middle of the tile to within 1.
- **Smallest gap: 2.5 between two lines**, better 3 (that is one pixel at 24 px). Either things touch and share one line, or they keep this
  distance. Exceptions: pointed corners inside a shape, the letters of a word (1.6), the dots in the head of a window and the white of a
  link (2).
- **Smallest dot: radius 1.8** in a row of dots, 2.8 to 3.8 when the dot stands alone (sun, full stop).
- Colours lie under the lines. Every line is drawn once.

## The things

| Thing | Size | Corner | In |
| --- | --- | --- | --- |
| **box** | 47 x 39 | 9 | JSON, YAML, Base64 |
| wide box | 47 x 31 to 49 x 41 | 8 or 9 | XML, Markdown, text tools, area dev |
| low box, something stands on it | 39 x 26, bottom at 53.5 to 54.5 | 7 | password, lock, burning letter |
| ticket | 49 x 33, a round bite of radius 4 on both sides | 5 | JWT |
| **sheet** | 31 to 41 wide, 45 to 49 high | 5.5, folded corner 11 at the top right (9 for expiry) | the PDF tools, expiry, area PDF |
| two sheets | 19 x 31 or 21 x 45 each, **4 of tile between them** | 4.5, folded corner 8.5 | merge, compare |
| page of text, without a fold | 45 x 45 | 8 | filler text |
| note | 35 x 26, two lines of text 8 apart | 7 | paste |
| **photo** | 49 x 41 alone, 43 x 31 with a sign, small 40 x 27 or 29 x 22; two peaks (the left one higher), sun radius 2.6 to 3.8 | 5 to 7; without corners when a frame is put on it | area images, the picture tools |
| photo of somebody | 43 x 43 or 45 x 45; the body runs out at the bottom of the frame | 6 | background, pixels |
| **somebody** | head radius 11.6, shoulders 45 x 18, 3 of tile between them | 13.5 above, 4.5 below | area account |
| **window** | 47 x 43, head line 11 below the top, two dots of radius 1.8 | 7 | browser, website; 35 to 43 wide when something stands in front of it: report, builder, template |
| calendar | 49 x 39, head line 10 below the top, two rings | 8 | timestamp |
| clock | radius 23.5, hands of 14 and 10, four o'clock; radius 12.8 inside an arrow, hands of 7 and 5.6, three o'clock | | area time, cron |
| magnifying glass | radius 19 with a handle of 10.5; as a companion radius 15.3 and 5, two signs in it | | search pattern, network card |
| router | 33 x 12, three lights of radius 2.1, one antenna | 5 | subnet |
| computers in a network | three boxes 10 x 10, 9 of tile between them | 3.5 | subnet |
| chip | 25 x 25, three legs of 4.5 on every side | 5 | network card |
| drum | 43 wide, lid 12 high | | database |
| tag | 46 x 30, point 12.5 long, hole radius 2.3 | 6 | unique ID |
| hourglass | 21 x 26.7, plates 27 wide, neck 6.4; the rims stand upright for 3, then one arc on each side; red sand 8 high above, a heap of 5 below. Black sand is a lump | | expiry |
| shield | 43 x 49.5, one point above and one below; the eye in it is 31 x 18.7, both lids lie on a row of pixels at 24 px (y 20 and 38.7) | | shield |
| bin | lid 43 x 9, below it 33 running to 28, two ribs | 3 and 5 | trash |
| tray | 47 x 22, walls and floor 7.5 thick; **6 of tile between the tip of the arrow and the floor** | 6 below | download |
| palette | round, radius 23, with a soft dent at the lower right; four paints of radius 4.4 | | colour |
| ruler | 51 x 19, turned by 45 degrees, five marks | 4 | units |
| cloud | 53 x 38, three humps, flat below | | area hosting |
| folder, letter | 49 x 42, 49 x 37 | 5, 7 | marks |
| dice | 39 x 39, turned by 14 degrees, five pips of radius 3.6 | 7 | mark |
| toy brick | 33 x 17, two studs 9 x 5 | 2.5 | mark: page builder |

- The thing stands in the middle. If a sign needs room, the thing moves, or a smaller size of the same thing is used.
- Two things at once: the big one at the top left, the small one in front of it at the bottom right, cut out by its own outline. Two do it
  otherwise: the map pin comes from above, because it points down, and the flag stands beside the window on the same ground and flies across
  its corner.
- What a thing has of its own (shackle, flame, rings, antenna) stands on its upper edge and disappears behind the box.
- The same thing is the same drawing. The sheet is cut, laid on its side or pressed in, but never redrawn.
- An empty box says nothing. A page of text has lines, a calendar a year, a window something in it. Only the page builder's window is empty:
  the brick is just coming.

## The signs

- **Sign as a thing** (`#`, `//`, the `T`, the waves, the two arrows): bars 8.5 to 10 thick with the ink line around them, corners 2 to 3.
  The dots of the colon are rings of radius 4.5.
- **Arrow head:** two arms at 45 degrees, 4.5 along and 4.5 across; 5.5 to 6.4 when the arrow is the main thing, 2.9 inside a plate. At the
  end of an arc the head is turned 8 to 12 degrees inwards, otherwise the arc fills one side of it. Arrow shafts are at least 10 long.
- **Thick arrow:** shaft 8.5 to 9.5, head 24 to 28 wide, white. For an arrow that is a thing itself (download, area convert). A thicker
  shaft is a pencil.
- **"Again and again":** an arrow that runs nearly all the way round the thing (radius 23, 312 degrees), as a line on the tile. The turned
  sheet has the short one, a third of a circle: "once".
- **Plate:** a round plate (paper, ink line) only for two signs. `+` for "one more": radius 8 between two sheets, 9.5 on the tag, 10.5 on
  the template. `⇄` for "into another format": radius 12.5, the arrows 8.8 apart. Everything else stands directly on the paper or on the
  tile. An arrow in a ring does not work there, at 40 px it is a `C`.
- **"Gone" or "not":** one line from the upper left to the lower right, through the middle of the sign, 5 to 8 beyond it on both ends (eye,
  pin). **Along its upper right side runs a gap of 3 in the colour of the ground** (sky beside the pin, white on the shield), so the line
  stands out on red too. On this side only: gaps on both sides cut the sign to pieces. The pin has a white hole without a ring, the pupil
  sits 1 below the line, otherwise line and middle make a black lump. No cross: on a map a cross means "here".
- **"Marked":** a yellow field from edge to edge of the sheet, 12.6 high, without a line of its own, like a marker pen. With lines it is a
  drawer. In "compare" it lies on both sheets, round the one line that differs: 10.6 long on the left, 4 on the right. All other lines are
  alike and long, so the short one is the only short one in the picture.
- **"So big later":** a dashed frame 45 x 45: one bent dash on each corner, one straight dash between two of them, 3.5 of tile between two
  dashes.
- Cut line: four dashes of 6, 4 of tile between them, 7 beyond the sheet on both sides.
- **Link:** two closed links at 45 degrees, 25 x 18.4, white, 5 from line to line, 10 into each other. One goes over the other at one place
  and under it at the other. No line of the card may show in their holes.
- **Flag:** red, 27 x 23.4 with a notch of 5.5, and on it a white exclamation mark 4.4 thick (bar 9.2, gap 2, dot radius 2.3; a shorter bar
  is a colon). "Reported". **The pole stands on a foot of 8**, beside the window and on the same ground. In front of the window it is a line
  between two columns, and a foot below the window makes a monitor of it. The flag rises 7.5 above the window, otherwise the two upper edges
  melt.
- Squares: background gone = grey and white in turns, 8.6 each. Pixels = a block of 4 x 4 squares of 7 in four tones, black hair above, grey
  face below, steps at the edge, no line around it. Light squares stay inside, at the edge they make holes. Squares, the marker, the sand
  and the kernels of the cob are the only surfaces without a line, because that is what they look like. Leave out those that lie behind
  something, otherwise a grain of them peeps out.

## Letters and digits

Drawn as lines, never as text. Middle of the line, width x height:

| In | Letters | Size |
| --- | --- | --- |
| box | `YA` over `ML` | 10.5 x 10.5 |
| ticket | `JWT` | 5, 11, 6 x 12 |
| tag, wide box, sheet | `ID`, `M`, `PDF` | 13 high, 6 wide on the sheet |
| calendar | `1970` | 13 high, 4 to 7 wide, in one row |
| magnifying glass | `7F` | 5.8 and 5.5 x 10.6 |
| page of text | `L` | 12.2 x 15.8 |
| drum | `SQL` | 14 high |
| box | `64`, `{ }` | 21 and 25 high |
| wide box | `Aa` | 20 and 12 high |

- At least 2.75 of paper between a sign and its frame, better 3.
- A small A gets a blunt top (3 wide) and a low bar, otherwise its hole closes. No more than four letters in one picture.
- `</>`: the slash is 21 high, the two brackets 14. So it cannot be mixed up with `{ }`.
- The first letter of the filler text is **written**: a line with serifs (head 8 wide, the end of the foot turned up by 5) on a yellow field
  of 21 x 23.4, corner 3, as in an old book. Without serifs a thick L is a brick and a thin one a clock hand.
- Take characters without a twin. `3C` was read as `30`; `7` and `F` are open and cannot be anything else.
- `.*`: dot radius 2.8, star 16 wide, 3 between them, both on one foot line.

## Colour inside the tile

White is the rule. **One accent for a whole area**, always a full colour with the ink line around it:

| Area | Accent |
| --- | --- |
| text | yellow `#FFD43B`, the marker: the line that differs, the field behind the first letter |
| hosting | red `#E5484D`, what is urgent: the flame, the flag, the sand that runs out |
| images | red `#E5484D` for the pin; greys `#B4B4BC` and `#E4E4E8` only for squares |
| convert | none, except the palette: red, green `#6FC24A`, sky `#8EE3FF`, violet `#7C5CFF` |
| marks | yellow `#FFD43B`, what you put in yourself: the brick, the picture of the template |
| areas, pdf, time, network, dev | none |

Never the colour of the tile itself (it is only a hole then), never two tones of one colour, never colour as decoration.

The tile of the six marks is violet `#7C5CFF`. It belongs to none of the nine areas, white and ink both stand out on it, and it is as loud
as the orange of time.

## The badges

- No tile. A thing in full colour with the ink line and the white rim (7.6 wide), 54 to 63 wide or high with the rim. They are a little
  louder than a tile, and all of them alike.
- **One thing and one small surprise**: the snowman wears Stuffy's hat, the arrow goes in at the front and out behind, the flag is a jigsaw.
  Never two surprises. Never the costume of the same day, only something from its world.
- Few big shapes: at 24 px three bands or four colours are the most a thing can carry. Nothing that has to be recognised is narrower than 5.
- **It has to make physical sense.** What is in something: first the things, then the front over their lower ends. What stands behind
  something is drawn first and disappears. What leans keeps a level surface (the glasses). What stands in a row has one foot line.
- The outline is closed everywhere. Look at it at 24 px on black, on white and on the orange `#FF6B1A`, and in grey.
- Colours besides those of the tiles: orange `#FF8A1F`, green `#4CAF50`, blue `#3B82F6`, violet `#8B5CF6`, brown `#C9541A`; flags have their
  own (`#DD0000`, `#FFCE00`, `#3B5BDB`).

| Badge | Thing and surprise | Take care |
| --- | --- | --- |
| new-year | two glasses touch, a star where they touch | the drink stays level although the glasses lean |
| winter | snowman in Stuffy's lavender hat | the carrot is 9 thick at its root, blunt (radius 2) and stands 5.7 out of the face, so 2 of orange are left where it crosses the line of the head. A thin pointed one ends as a black lump |
| valentine | heart, an arrow right through it | feathers in front, head behind, **both on one straight line** at 45 degrees through the middle of the right bow; more than 4 of bare shaft on both sides of the heart |
| carnival | violet mask, three feathers | three feathers are a mask, more are a crown |
| womens-day | the Venus sign in violet, a yellow blossom at its foot | the sign is three times as big as the blossom, the cross stands below |
| easter | egg, three bands, two zigzags of three peaks | |
| earth-day | globe with two continents, a seedling on top | leaves alike on both sides, otherwise it is a cherry |
| europe-day | blue disc, twelve stars | every star upright, a point at twelve o'clock |
| pride | waving flag, six stripes from red to violet | the outer stripes are 1.5 wider, because the line covers that much of them |
| autumn | orange maple leaf | three veins, no more |
| unity-day | black, red, gold as two pieces of a jigsaw | the knob sits in the red stripe; the outline counts as black, so the black area is lower |
| harvest | basket with an apple and a corn cob | kernels: orange dots of radius 1.7 in two rows on the yellow, calm at 24 px; black ones are a cheese |
| halloween | square pumpkin, one tooth | |
| advent, -1, -2, -3 | wreath at a slant, hole visible, four candles, lit from the left | a candle that does not burn keeps its wick, and **a wick needs clear ground**: the candles are just so long (17) that the one in front ends above the far edge of the ring (51 x 21.6). Still flatter and longer is a birthday cake. Both ends of the hole lie under a candle |
| st-nicholas | red boot with a golden cuff, a bishop's staff and a mandarin in it | the staff says who the boot belongs to |
| human-rights-day | three raised hands, three colours | the middle one stands behind the other two and has no thumb to be seen |
| christmas | tree, star, two red balls and a blue one | |

## The six larger pieces (`seasonal/`)

- No tile. They stand on the page, so everything has the white rim. **Line 2, rim 5.2**, the proportion of the figures (5.6 and 14.56 on
  468). What comes from a badge is taken at two thirds: its line of 3 is a line of 2 then.
- **`advent-wreath-1` to `-4`**, 160 x 120: the ring of the badge with 20 bumps, a hole of 54 x 13, and what the badge had no room for: a
  golden plate under every candle, two berries, one bow that hangs over the edge. Only candles and flames change: **what burns gets
  shorter**, from 44 to 33, 25 and 17. On the fourth Sunday the first one is a stump. The unlit candle in front has to look out over the
  ring.
- **`garland-…`**, 1200 x 88: a string in arcs between four nails at y 6.6. The bows are unlike (260 to 340 wide, 14 to 18 deep). **The seam
  lies in the middle of a bow**: there the string is level, so right and left are the same without any doing. Nothing hangs within 30 of the
  edges.
- Every thing hangs plumb and by the right end: ball by its cap, boot by the back of its cuff (toe 12 degrees down), leaf by its stem,
  pumpkin by its stalk. Threads from 5 to 33 long. Never two of a kind side by side, also across the seam.
- Christmas: tree, star, red and blue ball, boot. Halloween: pumpkin, leaf, bat, one spider on its own thread, and the ghost. It is a sheet,
  so it has been washed and hangs on the line with two pegs; its upper edge is the string itself.

## Who has which thing

- **Clock:** plain for the area time, with an arrow around it for cron. Calendar: only the timestamp. Hourglass: only expiry.
- **Lock:** with a keyhole for the mark, with three stars for the password, small on a sheet for the protected PDF.
- **Letter:** plain for the mark, with a flame for the secret note. Folder and dice: only the marks.
- **Person:** plain for the account, in a photo without a background, in a photo with squares for a head.
- **Photo:** plain for the area images; with a plate, a pin, a frame for the tools.
- **Sheet:** with `PDF` for the area; cut, turned, pressed, two of them, with a lock for the tools; with an hourglass for expiry. Two narrow
  ones: compare.
- **Window:** with `i` for the browser, with a globe for the website, with a flag for the report, empty with a brick for the page builder,
  finished with a plus for the template.
- **Network:** the waves for the area, the router for the subnet, the chip with the lens for the network card. The globe belongs to the
  website.
- **Box with a sign:** `{ }`, `64`, `YAML`, `</>` convert; `Aa` text tools; `M↓` Markdown; `>_` area dev. The `T` without a box is the area
  text.
- **Cloud:** only the area hosting, arrow up. **Tray:** only download, arrow down.
- **Magnifying glass:** search pattern and network card. **Link:** only paste. **Tag:** only the unique ID. **Drum:** only SQL. **Ticket:**
  only JWT. **Shield:** only protection.
- `⇄`: thick for the area convert, on a plate at a photo for the picture formats. `+` on a plate: merge, unique ID, template.
- **Badges:** maple leaf autumn, basket harvest, pumpkin Halloween, tree Christmas, wreath Advent, boot Saint Nicholas, snowman winter, disc
  with stars Europe, flag on a pole Pride. So the flag of Unity Day has no pole.

## How to check

- Nothing runs over the frame. No edge is painted twice (an end that pokes out), there are no splinters and no slits under 2.5.
- None looks bigger or smaller than its family: all tools, areas and marks side by side at 24 px, then all badges.
- A garland repeated at its own size: the outermost columns are the same, and nobody finds the seam.
- All of them in a mixed order with numbers instead of names, for the question "what is that?".
