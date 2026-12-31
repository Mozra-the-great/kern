# Drawing kern's artwork

For whoever draws the next figure, outfit or plant. Since [#283](https://github.com/Mozra-the-great/kern/pull/283) kern draws nearly all
of its artwork itself, at the owner's request:

- **[Line](#line):** the nine figures in `assets/line/mascots/`, Stuffy's 17 outfits in `assets/line/outfits/` and the six scenes in
  `assets/line/illustrations/`,
- **[Flower](#flower):** 66 files, listed [below](#the-motifs-and-where-they-do-not-work),
- **[Pop](#pop):** the nine figures, the same as before but drawn with more care, Stuffy's 18 outfits and the five hats of the others,
- **[Code](#code):** the nine figures, drawn with more care too, and Stuffy's 17 outfits.

The 77 small pictures (tools, areas, marks, season badges) exist in all four styles and have a page of their own:
[small-pictures.md](small-pictures.md).

For these files the SVG in this repository is the source. What still comes from a design-system artifact is listed in
[assets/README.md](../assets/README.md), and nothing is drawn without the owner asking for it. Everything but the figures of Pop and Code
was drawn from written rules alone, without a look at the older drawings. These are the rules.

**What counts, in this order:**

1. You like it at once. Would somebody stop at this one and want to use it?
2. It belongs to the set.
3. It is simple: few, large, sure shapes. When in doubt, leave it out.
4. You know at once what it is, small too (figures at 64 px, Flower at 56 px, Code at 3 px per art pixel).
5. The file rules.

Then ask of every piece: does it look strange to anybody? Draw several ideas before you choose, and judge a piece next to its
neighbours, never alone.

Zoom in on every joint before you call it done: whoever sees it on a phone will. Whatever grows is attached, whatever is held is
touched, nothing ends just beside the thing it belongs to. What stands in a pot, a jug or a boot comes out of its opening, never from
behind it. Paint in this order: back rim and opening, then the stems, then the front of the vessel over their lower ends.

**Every file** has `xmlns` and a `viewBox` and fixed colours from the palette as attributes. No `<style>`, script, gradient, filter,
opacity (only the floor shadow of a floating Pop figure has one), text or external reference. After a change run `npm run assets:manifest` and commit file and manifest together.

## Line

Dry, relaxed, a little smug: animals that look as if they had just heard a joke and will not tell you. The joke is in the glance,
never in the pose. One even ink line, ruler and compass, mostly white paper, one accent colour per figure. No shading. Everybody
looks at you.

| Use | Colours |
| --- | --- |
| Ink and paper | `#18181A` `#FFFFFF` |
| Accents | pink `#FF8DB5` (Stuffy's gills and tail only), sun `#FFB81C`, green `#6FC24A`, lavender `#C9BFFF`, orange `#FF6B1A`, sky `#8EE3FF` |
| Outfits as well | red `#E5484D`, brown `#C9541A`, violet `#7C5CFF`, greys `#B4B4BC` `#E4E4E8` |
| Flags and rainbow | Germany `#18181A` `#DD0000` `#FFCE00`; Europe `#3B5BDB` with stars in sun; rainbow `#E5484D` `#FF8A1F` `#FFD43B` `#4CAF50` `#3B82F6` `#8B5CF6` |

### One box: how a figure is built

Drawn on the canvas `0 20 468 384` with the floor line at y 362. The line is 5.6 wide with round ends and joins. Straight lines and
parts of circles only; a shallow curve for a mouth.

1. **Box.** Straight sides, closed below by the floor line, centred on x 234. Only the top corners are round: radius 44 to 54, so
   that the top stays clearly flat, or a true half circle (ghost, jellyfish). Nothing in between. Begin with a proportion nobody
   has yet. Taken (width × height): Stuffy 236×228, Hop 268×98, Mochi 210×126, Bun 156×118, Ember 166×182, Waddle 152×266; floating
   Cumulo 295×144, Boo 172×209, Bloop 230×116. Leave 60 units free above every head.
2. **Legs.** Two upright strokes, a fifth of the width in from each side, a fifth of the height tall. Boxes lower than 130 have
   none: they lie, squat or peek.
3. **Eyes.** Two dots of radius 9, about half the box width apart, a third of the way down, lower in a low box. Two closed arcs, 24
   wide, for whoever is content (cat, jellyfish). At least 9 units of paper around every eye, also towards the mouth.
4. **Mouth.** One flat line, a quarter to just under half of the box width, 30 to 40 below the eyes. Its last 18 units curl up by 15,
   to the right, only the fox's to the left. The frog's runs nearly all the way. A beak replaces the mouth and never smirks: one
   soft triangle pointing down, symmetrical, close under the eyes (10 units of paper), not down where a mouth would sit. The
   penguin's is 47 wide and 44 high, its upper corners as round as the eyes (radius 9), the tip sharper (4). Wide or flat ones read
   as a laughing mouth. Nothing else in the face.
5. **Species mark.** One idea on the outside, drawn _behind_ the box, its root a good 10 units hidden. One simple form: bar with a
   round end, disc, half disc. Pairs are mirrored; a row has three at most, the same form with even gaps. Pointed ears are the
   exception: the side of the box runs straight on up to the tip, as one line.
6. **Tail.** One simple form in the accent colour that stands on the floor line and lifts its tip. Stuffy's is a plain fin of two
   arcs: the upper edge leaves the side of the box 15 units above the floor line and swings up (radius 100) to a tip 78 above the
   floor and 74 beside the box; from there the back edge (radius 130) drops to the floor at 70°. Nothing inside. Only the fox has a
   line there, for his white tip. If nothing balances the tail, the box moves 14 units the other way.
7. **Joints.** Lines meet at a clear angle, 30° or more, or run on as one. Never tangent: that leaves a black wedge. Notches and
   valleys open 55 to 85°. Neighbours that do not meet keep about 15 units or more from line to line, otherwise the rims close the
   gap. Only a fan like Stuffy's gills may close at its root.
8. **Accent.** Only on the mark, closed off by ink, 2 to 15 % of the drawn area. Box and face stay paper; only the penguin is ink.
9. **Floaters.** Two dashes instead of the floor line, 30 long, 28 apart, at least 25 units of air above them.
10. **The joke** is one dry detail you notice second, never a movement: a cloud with dangling legs, socks under a ghost, a carrot
    between the ears, a tail that is the flame.
11. **File.** Every line exists once. Where an outline holds two colours, the areas lie under it without a stroke, and only where the
    colour shows. What stands on the floor is open below and ends inside the floor line, which is drawn last.
12. **Stop** at 6 to 14 drawn elements, and judge it in the row: black, 64 px wide, next to its neighbours.

**The shipped frame** is the drawing's own area plus 12 units on every side, all at the same scale, with `width` and `height` equal to
the `viewBox`, `role="img"` and an `aria-label`. Only Stuffy keeps the whole canvas: his outfits have the same width and the same lower
edge, so a page can swap one for the other and nothing jumps.

### The rim

Every figure has a white rim, so that the ink reads on Line's dark ground. You draw only the ink group (`<g class="ink" …>`);
`node scripts/line-rim.mjs <file.svg>` writes the rim (`<g class="hl" …>`) behind it. `tests/unit/line-art.test.ts` fails when a rim
does not match its ink. On a ground in a loud colour the rim may be left out.

### Outfits: for whoever draws the 18th

Canvas `0 -14 468 418`: the same coordinates, 34 more air on top. Everything above still holds.

1. **The joke.** He is a box, somebody uses him as one, and he does not react: launch pad, chimney, plinth, parcel. One thing tells
   the day, the box makes the joke. Write down five ideas before you draw; the first is the one everybody has. The thing has to be
   recognised at once. If the joke takes it apart, the joke goes. On Women's Day, Human Rights Day, Pride and with flags the joke is
   on him, never on the day.
2. **He stays as he is.** His 14 lines are copied from `stuffy.svg`, never moved, never redrawn (the test checks legs and floor line).
   From back to front: what stands in him, tail and gills, box and legs, what he wears, eyes and mouth, what hangs in front, floor
   line, what floats. The face shows, unless the thing really covers it (woolly hat, disguise).
3. **Room.** Above him up to y -3. Forehead down to y 187, that is 9 units above the eyes. Belly from y 262 to 302. His mouth and leg
   lines are never touched: strips lying on the leg lines made a table. On the floor one thing at most, on the left, x 30 to 96, no
   higher than y 267. The right side belongs to the tail.
4. **Three ways to put it on.**
   _Standing in him_ (rocket, flower, wheat, boots): behind the box, running on 16 to 30 units past his top line. Poles and stems are
   12 to 14 wide, or one line.
   _Worn_ (cap, mitre, roof, toadstool): over the box, closed below by one band or brim, and nothing looks out under it. Up to 160
   wide it stays on the flat top. A band across the forehead ends 10 units outside the walls (x 116 and 352) at y 184 and leaves the
   second gill whole. A brim that reaches out over the gills crosses the walls at y 187 to 190 and hides the whole upper line of that
   gill; higher leaves a pink sliver.
   _Round him_ (pumpkin, gingerbread): the face lies on top, so the colour has to carry ink. `#C9541A` is the darkest that does.
5. **Real things.** Parts overlap as they do in life. What lies on him touches along a line or at two points, what hangs hangs
   straight down. Keep the one detail that gives the thing its name: without its handle the bucket is a hat, without heel and sole the
   boot is a hammer. No inner area narrower than 6 units.
6. **Colour.** Two colours of the palette, three at most, next to his pink. Flags and rainbow have their own; their stripes look
   equally wide when the outline counts as part of a black stripe. Neighbouring stripes overlap, so no paper shines through. Black
   only on his paper or with something light on it, because the ground may be dark.
7. **In the air** three small things at most, and only if the day needs them. What moves is a group of its own,
   `pt pt-fall|rise|pop|twinkle|bob|sway|steam`, and if it is tied to him its end runs on behind him, so nothing comes off. The files
   carry no animation: the classes are for a page that inlines the SVG.
8. **Look** at it black, 64 px wide, in the row of all days: no second one like it. Then on dark, light and two loud colours without
   the rim, with the joints under a magnifier.

| Outfit | What you see |
| --- | --- |
| `stuffy-new-year` | a rocket stands on him, the fuse is burning, two bursts beside it |
| `stuffy-winter` | a knitted hat pulled down over his eyes, snowflakes |
| `stuffy-valentine` | a red heart jumps out of him on a spring |
| `stuffy-carnival` | disguise glasses with a red nose and a moustache, confetti |
| `stuffy-womens-day` | a violet flower grows out of him, with stem and leaves in the form of the Venus sign |
| `stuffy-easter` | bunny ears and a carrot behind him, a painted egg on the floor |
| `stuffy-earth-day` | the globe rests on him, a pulled plug hangs at his side |
| `stuffy-europe-day` | the flag of Europe on a pole |
| `stuffy-pride` | a rainbow with six stripes on his head |
| `stuffy-autumn` | a red toadstool cap, falling leaves |
| `stuffy-harvest` | three ears of wheat, an apple on the floor |
| `stuffy-unity-day` | tied up like a parcel, the ribbon in black, red and gold |
| `stuffy-halloween` | he sits inside a pumpkin |
| `stuffy-advent` | a gingerbread house: snowy roof with sweets and a chimney |
| `stuffy-st-nicholas` | a bishop's mitre, a filled boot on the floor |
| `stuffy-human-rights-day` | scales in balance: a crown weighs as much as a woolly hat |
| `stuffy-christmas` | Santa's boots stick out of him like out of a chimney, snowflakes |

### Scenes: for whoever draws the seventh

A scene is a small picture for a page: one or more figures and the thing the page is about. One ink group and its rim, as in every
figure, and only a `viewBox`: no size, no label.

1. **Give the figure a job in the picture.** It is the hook of the sign, a block of the page, the flame on the letter, the box the cat
   sits in, and does not just stand beside the thing. Four or five things, one of them the joke, and half of the frame stays paper. A
   small web page is always the same one: a picture with one green hill, two or three grey bars.
2. **Scale the shapes, never the line.** Down to 0.6 of the size in `mascots/` the faces stay open. If there is less room, hide half of
   the figure (behind a letter, in a box) instead of shrinking it further; what is hidden runs on behind the edge. The species mark
   stays in sight: a cat under a lid has no ears, and then nobody knows her.
3. **Cover a line completely or leave it alone.** Two stubs of his leg lines turned a drawer into a table, and two units of a tail above
   an edge were only dirt: show at least 6 of a colour or none. A line that ends on another one stops 1.5 before its middle; exactly on
   the middle, its round end shows as a tick at real size.
4. **The rim eats the air first.** 30 units where something hangs, 15 or more above a tip. Smoke is one open S of two arcs with radius
   15. Loose pieces are about 36 × 29, so that at least half of each is colour, scattered unevenly and never between somebody's legs.
   Look on dark, at 110 px, and beside a heading and a text.

| Scene | Frame | What you see |
| --- | --- | --- |
| `stuffy-folder` | `0 20 468 384` | Stuffy, and behind him a yellow folder as wide as he is, it looks out above his head |
| `host-site` | `0 0 440 300` | Cumulo carries a small website through the air, hanging from his legs |
| `site-live` | `0 0 520 320` | Cumulo has given his sun away: it rises behind a finished page, he floats beside it |
| `burn-letter` | `0 0 440 300` | Ember looks out from behind a sealed letter, the tip of the tail smokes |
| `build-page` | `0 0 440 300` | a page of four blocks: a picture, a text, a yellow one, and Bun |
| `gang-row` | `0 0 800 330` | Hop with a ball of wool on the head, next to him Stuffy, and Mochi sits in Stuffy like a cat in a box |

## Flower

Calm and warm, like a botanical picture book cut from painted paper. Real plants, simplified: no faces, no symmetry from a drawing
program, no icon look.

- **Flat paper shapes.** Only filled areas (`<path fill d>`), no strokes. What looks like a line (a vein, a stamen, a stem) is itself
  a narrow filled shape that gets thinner towards one end. One group per part with a short comment.
- **Few tones, big areas.** One main tone covers 60 to 90 % of a leaf or petal group; the second and third come from the same colour
  family as large quiet patches. The light comes from the upper left. What lies behind is darker, and that wins over the light.
- **Edges** are soft and slightly irregular, as if cut with scissors in one go. Never a perfect circle, never frayed.
- **Open blossoms** are seen slightly from the side, never flat like a wheel: the centre sits 5 to 15 % off the middle, the petals on the
  near side are about a third shorter, neighbours overlap by about a quarter.
- **White petals** vanish on cream. Give them dark leaves behind or enough shade of their own.
- **A crown is made of the tree's own leaves or blossoms**, overlapping like roof tiles or standing in clusters, light at the upper
  left and dark at the lower right. Not a cloud or a hill with things stuck on: that is what looked strange. The trunk has the girth
  and the bend of its kind, bark `#6C5D49` with a light edge in `#8A6753` or `#9D6D59` (stone pine the other way round).
- **Nothing hangs in the air.** Leaflets meet in one point behind the stalk, an anther has a thread, a bud sits on its axis, a cone on the
  branch. A crown of single leaves gets its hold from boughs that reach into every part of it, not from a hairline to every leaf: a web of
  thin twigs looks like wire. Only what is falling has nothing to hold on to, and then it is far enough away to be seen falling.
- **A tree grows the way its kind grows.** Crown, boughs, leaves, foot and season are the ones of that species. This is what was wrong most
  often before the eleven trees were right: a foot that ends in blunt toes instead of running into the ground; boughs that stop bare or as a
  spike instead of dividing into twigs; halves that mirror each other, boughs in pairs, tiers like the rungs of a ladder; hanging shoots like
  hooks of wire; a bough that lies on the trunk like a sliver instead of growing out of it with a thick base; leaves with no twig behind them.
- Trees stand at y 345 on a flat oval ground shadow in `#C2C8AB`.

### Three hands

Three ways of cutting, one set. Give each plant the hand that suits it, and keep one hand per motif.

1. **The bowl:** one tone per piece, few large calm shapes. For plants with big smooth forms (magnolia, iris, lily of the valley).
2. **The scissors:** flat stretches, quick turns, notches. For plants with teeth, notches or lobes (wild rose, oak, ivy).
3. **The light edge:** every piece dark inside and light outside. For full, layered, round things (garden rose, hydrangea, hosta).

### Colours and frames

Only these values. The page is cream, `#F6F0E0`. (A few small badges need a blue and an orange as well, for snow, the earth, Europe and the
rainbow: [small-pictures/flower.md](small-pictures/flower.md).)

| Family | Values, dark to light |
| --- | --- |
| forest | `#254538` `#2D5446` `#315749` `#3D604D` |
| leaf | `#426141` `#496748` `#5C7247` |
| olive | `#6B7F4B` `#74864E` `#819050` `#87965B` |
| sage | `#AEB898` `#C2C8AB` `#CED0B4` `#D7D6BA` |
| coral | `#C77164` `#D77B6F` `#DD887A` `#E49E8D` `#E9AB9A` |
| petal (white blossoms) | `#E3E0CD` `#EDEAD6` `#F2E8CF` |
| lilac | `#8C75A4` `#9B7FB0` `#A587B7` `#B197C3` |
| ochre (rare: centres and small things) | `#E1AD57` |
| bark | `#6C5D49` `#8A6753` `#9D6D59` |

Frames: blossoms `0 0 240 240`, leaves and twigs `0 0 200 200`, trees `0 0 300 360`, wreaths, corner and jug `0 0 400 400`, divider and
garland `0 0 1200 88`, meadow `0 0 1200 160`, banner `0 0 1536 650`. No file much above 60 kB.

### The motifs, and where they do not work

"Hand" is the number from above. Every motif works on cream and on white unless the last column says otherwise. "Sage" is `#C2C8AB`,
"dark" is `#254538`.

| File | Plant | Hand | Where it does not work, or only partly |
| --- | --- | --- | --- |
| `blossoms/wild-rose` | wild rose with a bud and three toothed leaves | 2 | sage: the pink differs in hue only, not in lightness |
| `blossoms/hibiscus` | hibiscus, single blossom | 3 | sage: the pink differs in hue only |
| `blossoms/garden-rose` | full garden rose with three leaves | 3 | dark: the leaves almost vanish, the blossom stands |
| `blossoms/magnolia-twig` | tulip magnolia, twig with blossom and furry bud | 1 | sage: the pink differs in hue only; dark: the twig is weak |
| `blossoms/cherry-twig` | cherry, twig with three blossoms and three buds | 2 | sage: the pink differs in hue only; dark: the twig is weak |
| `blossoms/camellia-twig` | camellia, twig with blossom, bud and leaves | 3 | dark: leaves and twig are weak, the blossom stands |
| `blossoms/chestnut-twig` | horse chestnut, white blossom candle in front of a seven-fingered leaf | 3 | dark: the leaf is weak; its light edges, the veins and the candle stand |
| `blossoms/hydrangea` | hydrangea, ball of small blossoms on three leaves | 3 | dark: the leaves almost vanish, the ball stands |
| `blossoms/lily-of-the-valley` | lily of the valley, one stem in front of two leaves | 1 | dark: the right-hand leaf almost vanishes, the bells stand |
| `blossoms/cosmos` | cosmos, two blossoms, a bud, thread leaves | 2 | sage: the pink differs in hue only; at 56 px the thread leaves are barely visible |
| `blossoms/knapweed` | knapweed with a second, half-open head | 2 | works everywhere |
| `blossoms/iris` | bearded iris with bud, all leaves from one foot | 1 | dark: the leaves almost vanish, the blossom stands |
| `blossoms/bleeding-heart` | bleeding heart, arched stem with five hearts | 1 | cream, white and sage: the white tips fade; at 56 px the thin arch is weak |
| `leaves/magnolia-leaf` | evergreen magnolia, leaf with the brown underside rolled forward | 1 | works everywhere |
| `leaves/maple-leaf` | Norway maple in autumn coral | 2 | sage: a little softer |
| `leaves/hosta-leaf` | hosta with a pale edge | 3 | sage: the pale edge almost vanishes; dark: only the edge stands, which looks good |
| `leaves/ginkgo-leaf` | ginkgo in autumn, single leaf | 1 | sage: the ochre differs in hue only |
| `leaves/fern` | fern, one open frond and one still curled | 2 | dark: the curled frond is weak |
| `leaves/ivy` | ivy tendril with six lobed leaves | 2 | dark: the darker halves of the leaves are weak |
| `leaves/nasturtium` | nasturtium, three round leaves and one blossom | 1 | at 56 px on sage the leaf veins fade |
| `leaves/acorn-twig` | oak twig, lobed leaf and two acorns | 2 | dark: the cups are weak, leaf and acorns stand |
| `leaves/barley` | barley, one bent ear, all awns in one sweep | 1 | sage: the ochre differs in hue only; at 56 px the awns are barely visible |
| `leaves/cattail` | cattail, three heads and three blades | 3 | dark: the brown heads and the dark blade are weak |
| `leaves/rose-hips` | dog rose in autumn, three hanging hips and two feathered leaves | 3 | at 56 px the small brown stars are barely visible |
| `leaves/grapes` | vine, bunch of grapes with leaf and tendril | 3 | works everywhere |
| `leaves/dandelion-clock` | dandelion clock, two seeds on the wind | 2 | sage and dark: weak; not below 96 px |
| `trees/cherry-tree` | cherry in full bloom, blossoms in bunches along the boughs down to the trunk, petals come down | 1 | sage: the pink differs in hue only; dark: the trunk is a little weak |
| `trees/birch` | clump of three white birch stems on dark, cracked feet, leaves on hanging shoots, the first yellow ones come down | 2 | sage: the white stems are weak, at 56 px they almost vanish; strongest on dark |
| `trees/weeping-willow` | weeping willow, short stout trunk with crooked limbs, long shoots hang all round and in front of it | 1 | dark: the shoots behind almost vanish, the front ones stand |
| `trees/japanese-maple` | Japanese maple in coral, flat storeys of single leaves on a forked trunk, two leaves come down | 2 | works everywhere |
| `trees/stone-pine` | old stone pine, leaning trunk in plates of bark, flat umbrella of needle cushions with a few cones | 2 | dark: the shaded half of the crown is weak |
| `trees/lemon-tree` | small lemon tree in a terracotta pot, eight ripe lemons | 3 | dark: the leaves behind are weak, lemons and pot stand |
| `trees/linden` | linden in early summer, round crown of heart-shaped leaves, bunches of blossom hang below them, young shoots at the foot | 1 | sage: the bunches at the edge of the crown are weak; dark: the lower right of the crown is weak; at 56 px the blossoms are only light dots |
| `trees/oak` | old oak standing free, thick trunk, low crooked limbs, clusters of lobed leaves | 2 | dark: the leaves in the shade and the trunk are weak |

All trees stand on the same sage shadow, which vanishes on sage.

**For whole pages.** All three hands meet in these six; the plants are the ones from the table, in new poses.

| File | What leads, what goes along | How to use it |
| --- | --- | --- |
| `ornaments/wreath` | wild rose; ivy, fern and olive leaves, three knapweeds | The free round in the middle is 235 of 400 units wide. Not below 200 px. |
| `ornaments/corner` | camellia with two buds; fern along the top, ivy down the side | Drawn for the top left corner; mirror it for the others. Two opposite corners look better than four. On a phone not wider than a third of the card. Dark: the dark leaves almost vanish. |
| `ornaments/divider` | one small wild rose on an olive twig, loose leaves to both sides | Centred and at its own size (88 px high), never squeezed: the twig is complete at 360 px, the loose leaves come in from 450 px on. Dark: only the rose stands out. |
| `ornaments/meadow` | cosmos; knapweed, barley, dandelion clocks, grasses | For the foot of a page: `background: repeat-x bottom` at its own size (1200 × 160 px). It repeats without a seam. |
| `ornaments/jug` | cosmos; knapweed, one ear of barley | An empty state or a welcome. Sage: the jug itself is weak. |
| `banners/garden-bed` | cosmos; knapweed and fern, hosta and dark leaves in front | Has its own cream ground. Free for real text: x 456 to 1096 above y 500, on a phone everything above y 528. In a header lower than 42 % of its width the big cosmos is cut off at the top. |

**Through the year.** Plants for the season and special-day sets, in `assets/flower/seasonal/`. In each of them something small is just
happening, and it explains itself: it hangs on something, lies on the ground, or is so light that it floats. If somebody would have to
ask what it is, it stays out. Fir twigs are drawn the same way everywhere: a closed body folded in the middle like a leaf, needles only as
their edge (`christmas-tree` is a whole spruce, there every twig carries its needles). "Set" is the name in the outfits' file names.

| File | Set | What you see | Where it does not work, or only partly |
| --- | --- | --- | --- |
| `seasonal/clover-pot` | `new-year` | lucky clover in a clay pot, a ladybird climbs onto a leaf | dark: the two dark leaves are weak; at 56 px the ladybird is a red dot |
| `seasonal/snowdrops` | `winter` | three snowdrops in front of dark leaves where the snow has melted, one more bud pushes up | cream: the single bud is faint; sage: the snow is weak |
| `seasonal/winter-tree` | `winter` | old bare tree with snow on its limbs, a robin has landed and has knocked some of it down | sage: the snow on the limbs is weak; dark: the finest twigs are weak; at 56 px they and the falling snow are lost |
| `seasonal/heart-wreath` | `valentine` | heart wound from brown twigs with small roses, a petal comes down | The empty middle holds a name of about 185 × 44 of 400 units. At 56 px the single twigs close to one band; dark: the brown is weak, the roses stand. |
| `seasonal/carnival-posy` | `carnival` | bunch with tulip, carnation, daisy, anemone and mimosa in paper, two paper streamers, confetti has landed on the paper | dark: the leaves are weak; at 56 px the confetti is almost lost |
| `seasonal/mimosa` | `womens-day` | mimosa twig with many small yellow balls and feathery leaves, the tips are still closed | below 96 px the leaflets blur into one tone and the balls are plain dots |
| `seasonal/nest` | `easter` | nest with four eggs in the fork of a pussy willow, one egg has its first crack | the crack can be seen from about 96 px up; sage: the catkins are weak |
| `seasonal/daffodils` | `easter` | three daffodils: one from the front, one from the side, one bud coming out of its sheath | dark: the leaves almost vanish, stems and blossoms stand |
| `seasonal/seedling` | `earth-day` | young oak growing out of its acorn on a round lump of earth, moss lies on it like land on a globe | Tall and narrow, 114 of 240 units wide. Below 96 px the acorn is hard to make out; dark: the roots are weak. |
| `seasonal/star-ring` | `europe-day` | twelve upright yellow blossoms on a thin ring of twigs, a bee flies to the next one | For light grounds only: on dark the leaves recede and what is left comes close to the flag. The free round in the middle is 228 of 400 units wide. Do not turn it, the blossoms point up. |
| `seasonal/many-flowers` | `pride` | bunch of sixteen kinds, no two the same, their colours run from red over pink, ochre and green to lilac, a petal falls | at 56 px only the big blossoms can be told apart; dark: the leaves recede |
| `seasonal/conker-twig` | `autumn` | horse chestnut leaf turning from its edge inwards, in front of it the split shell with a big shiny conker | dark: the twig recedes |
| `seasonal/toadstools` | `autumn` | three red toadstools in moss, one still closed like an egg, one open, one flat with its edge turned up, a beech leaf has landed on a cap | no fly agaric: the caps have no dots on purpose; sage: the stems are weak |
| `seasonal/garland-autumn` | `autumn` | thirteen leaves from thirteen different trees on one string, a birch leaf has just come off | Used like `garland-christmas`, no leaf crosses the seam. Dark: the string almost vanishes, the leaves stand; at 56 px high the willow leaf is only a stroke |
| `seasonal/harvest` | `harvest` | big pumpkin on a plank, wheat leans on it from behind, grapes and two apples lie in front, one grape has rolled away | sage: the wheat is a little weak; dark: the pumpkin leaf recedes |
| `seasonal/two-trunks` | `unity-day` | an oak and a birch, each on its own foot with a gap between them, wind round each other and have grown together into one tree, the birch is turning yellow, one leaf of each comes down | sage: the white bark is a little weak; at 56 px the two falling leaves are dots |
| `seasonal/pumpkin-lantern` | `halloween` | carved pumpkin with laughing eyes and one tooth, the light comes out below the lid, fallen leaves round its foot | dark: it glows best there, but its leaf recedes |
| `seasonal/advent-wreath-1` to `-4` | `advent` | fir wreath with cones, berries and orange slices, one to four candles lit, shorter the longer they have burned | The four files differ in the candles only, so a page can swap them in place. Dark: the fir almost vanishes, candles and flames stand. |
| `seasonal/nicholas-boot` | `st-nicholas` | a child's worn boot with fir, tangerines and a walnut, one of each has rolled out | dark: the fir at the back is weak |
| `seasonal/olive-twig` | `human-rights-day` | olive twig with narrow leaves and three olives, the middle one has just turned dark | dark: the dark olive and half of the leaves almost vanish; sage: the pale leaves are weak |
| `seasonal/fir-twig` | `christmas` | fir branch with two hanging cones and holly | dark: the shoots behind are weak, cones and berries stand |
| `seasonal/christmas-tree` | `christmas` | spruce with apples, candles and straw stars, one apple has fallen | below 96 px the candles are only light strokes; dark: the boughs are weak, candles, apples and stars stand |
| `seasonal/garland-christmas` | `advent`, `christmas` | three uneven swags of fir with cones and berries, a small cone dangles on a thread | For the top edge of a page: `background: repeat-x top` at its own size (1200 × 88 px). It repeats without a seam. Dark: mostly cones and berries stand out. |

## Pop

A squishy bath toy printed as a sticker: one plain gumdrop of a body, a tiny contented face in its upper half, a few stubby parts tucked
on, thick even ink, large empty areas of flat colour, and one lamp at the upper left. The tenth figure has to look like one of the nine.
When a detail is in doubt, leave it out.

Sizes are units of the frame all nine share (`viewBox="-16 -6 316 316"`), measured along the path; the line comes on top. Left and right are
the viewer's.

### One lump: how a figure is built

1. **Body.** Head and body are one closed shape without neck, shoulders or waist: a broad dome, almost straight flanks that open
   downwards, widest at 70 to 90 % of the way down, a nearly flat base with big round corners. Upright bodies are 184 to 206 wide and 192
   to 224 high without ears, squat or floating ones 1.2 to 1.4 times as wide as high. 9 to 17 curves in one go, no kinks. The flanks
   differ by a few units: that is the wobble. The base ends at y 281 to 293, ink included.
2. **Parts** are closed shapes of 2 to 6 curves in one flat colour with round tips, tucked behind the body or laid on top. No joints,
   fingers or toes. Pairs are alike. An arm is one mitten, 73 to 101 long and 30 to 45 wide. A paw that holds something is a dab of about
   37 × 30 on the edge of the thing, and the arm disappears. A foot is a flat bean behind the body of which the lowest 10 to 16 units show.
   An ear, a gill or another mark of the animal is 58 to 83 long, one simple shape with at most one inner patch. **The body has to make
   sense:** ears and gills sit on the head, arms and tail begin below them, and nothing that belongs to the head comes out under an arm.
3. **Hems and paws in a row** (ghost, cloud, jellyfish, cat) are even arcs: same width, same depth, tips slightly rounded.
4. **Face.** One module for all, do not redesign it: together 94 to 103 wide, about half the body, and never more than 17 units off the
   middle. Eyes shut, two small arcs like an "n", centres 46 to 54 apart, line 7 to 7.5, on a line that rises 3 to 10° to the right and
   lies 30 to 39 % of the body height below the crown. An open smile, a beak or a nose with a small "w", 18 to 23 under the eyes, line 4
   to 5. Two cheeks, tilted by -8°, 22 × 13 and 16 × 11, 14 to 29 below the eyes and further out, opaque pink. Only the ghost has his eyes
   open. From the crown to the mouth it is half of the body; the rest stays empty or carries the thing he holds.
5. **Line.** Body 7, parts behind it 6.5, things, paws and feet 6, all in ink `#151714`, even from end to end with round caps and joins. The
   only lines inside a body are one to three creases: they start in a notch or at a joint and run out to nothing after 20 to 60 units.
6. **Pose.** Front view, upright, still, the whole figure tilted by 5° at most (a floating one by 14°). One small gesture is plenty.
   Content, not cheeky.

### The lamp

One lamp at the upper left, always the same four things, all with hard edges:

1. **Gloss:** one round stroke and one dot at the upper left, parallel to the outline, 7.5 wide and about 35 long, 15 inside the path;
   the dot continues the curve. White on coloured bodies, a pale tint on white and dark ones. None on paws, feet or tail.
2. **Shade:** one strip down the right flank, 8 to 18 wide, the same hue 5 to 10 points darker. **It follows the form:** it widens with
   the hip, runs along inside a curled tail, and above a hem it follows every wave at an even distance. It never cuts straight across. A
   white animal has to look white at first sight, so its shade is pale and covers a ninth of it at most.
3. **Contact shadow:** where one part lies on another, the shape in front once more, moved by 5 to 9 units to the lower right, clipped to
   what lies behind and in its shade tone. A band that would show only as a splinter is left out.
4. **Floor shadow** under the floating ones: a flat ellipse, `#4C5A50` at 34 %. It serves light and dark grounds; `boo-dark.svg` and
   `cumulo-dark.svg` are copies of the plain files for pages that still ask for them.

Stuffy, Hop and Mochi have a belly: one light dome on the base, two thirds of the body wide, without an outline.

| | Body | Shade | | Body | Shade |
| --- | --- | --- | --- | --- | --- |
| Stuffy | `#FF9CC2` | `#F07CA9` | Bun | `#FFFDF8` | `#E1DAF1` |
| Cumulo | `#FFFFFF` | `#CFE6FF` | Bloop | `#A6DCFF` | `#8ACDF6` |
| Hop | `#9BE15D` | `#6CC646` | Waddle | `#34476A` | `#293858` |
| Boo | `#FFFFFF` | `#DCD5F8` | Ember | `#FF9548` | `#F07F37` |
| Mochi | `#FFDDA0` | `#F8C47C` | | | |

Six to twelve flat tones per figure. **The order in the file** is parts behind the body, body, belly, shade, gloss, outline of the body, the
thing it holds, paws, face; everything inside a body is clipped to it. Ids begin with the name of the figure (`hop-body`), so that two
figures can stand inline on one page. **Look at it** next to its neighbours, large and at 64 px, on green, white, near-black and light blue.

### Outfits: one idea a day

A thing everybody knows, big, and nothing else. He himself never changes: his parts are the ones of `mascots/stuffy.svg`, an outfit only
leaves some out and adds things. Two questions decide: **does it work on a real body, and do you know the day at 64 px?** Half of the days
he is dressed, on the other half he has one big thing, and no two neighbours in the year look alike.

**He has no neck.** A band of cloth under his chin becomes a skirt, a bib or a swimming ring. What works sits on his head, is held, or stands
in front of him or beside him. Cloth that goes round him is a whole garment with an end you can see (jumper, bed sheet, tree), or a narrow
scarf that lies close and is knotted at one side.

**What everybody knows keeps its proportions.** The heart is a little wider than high (1.08 : 1), with two full lobes, a clear notch and
sides that swell before they run to the tip. The bobble hat goes straight up from its edge into a round dome no wider than his head, and its
few ribs meet under the bobble. Rainbows and flags have six stripes of equal width. Rather smaller than squashed.

**From back to front:** the back rim of a boot or basket, the leaves behind him; right gills, tail, right arm with its sleeve, feet, left
gills; body, with clothes that lie flat on it painted inside its shape; the shadows of everything that follows; his outline, then the left
arm (the globe goes between the two); cloth that hangs over his outline and things in front of him, with the paws on top; the face, and last
the hat.

- **Paws.** What holds something is always the same dab (37 × 31), half over an edge: the side of the heart, the top of the rainbow, the
  corner of a flag, the rim of the boot, a handle, the band of a ring. It replaces his arm, there is never a third one. An arm that does
  something (hugs the egg, lies on the globe, holds people by the hand) comes from the shoulder with one bend, and its upper edge ends as a
  crease on his body: with a line all round it is a loose drop. Mouth and cheeks stay free.
- **What is heavy stands** on one line with his feet (ink ends at y 290): egg, globe, sign, wreath, boot, basket, drum, the clouds of the
  rainbow.
- **A hat** covers the crown between y 68 and 96, its lower edge sags in the middle. It hides the upper gill on each side clearly, and what
  still shows of a gill points back to where it grows.
- **A garment** is open at the bottom, so a strip of belly and both feet show, and it ends in an edge of its own: the jumper has the same
  ribbed band at collar, cuffs and hem. It keeps 5 away from the lowest left gill.
- **What he sits in** has a dark inside behind him and a front edge before him. What lies in it with him lies in front of his belly, cut off
  by that front edge.
- **Lines:** his body and every arm drawn anew 7, cloth and big things 6.5, paws, hats, the scarf and smaller things 6, baubles, berries and
  the ribs of a hat 5 to 5.5, drawing on a thing (ribs of the jumper, veins, small faces) 3.5 to 4.5. Two outlines cross at 35° or more or
  keep 5 apart, they never run side by side as one thick bar.
- **Light:** the lamp of the figures. A thing is filled in its dark tone and the base tone lies on it, moved 3 to 15 to the left and a little
  up. Its shadow on him is the same shape moved by 6 and 7, `#F07CA9`, on the belly `#FBA9C8`.
- **Colours:** two or three per outfit, base and dark tone: red `#E5484D` `#C5323B`, sun `#FFCE2E` `#F0AE12`, orange `#FF9548` `#F07F37`,
  violet `#9B7BFF` `#7F5DE8`, blue `#5E9BE0` `#4680C6`, fir `#2F8A2C` `#226B22`, white things with a cool shade. Germany `#151714` `#DD0000`
  `#FFCE00`, black on top. Europe `#3B5BDB` with twelve upright stars. The rainbow from the top or the outside `#E5484D` `#FF8A1F` `#FFD43B`
  `#4CAF50` `#3B82F6` `#8B5CF6`.

| Outfit | He … |
| --- | --- |
| `stuffy-new-year` | wears a party hat and holds a rocket |
| `stuffy-winter` | wears a knitted bobble hat and a narrow scarf, knotted at one side, and waves. No Santa hat |
| `stuffy-valentine` | holds a red heart in front of his belly |
| `stuffy-carnival` | wears a fool's cap with three bells and beats a little drum |
| `stuffy-womens-day` | stands beside the violet Venus sign, one paw on it |
| `stuffy-easter` | hugs an egg nearly as tall as he is |
| `stuffy-earth-day` | has the globe under his arm like a friend, and waves |
| `stuffy-europe-day` | wears a blue jumper with the twelve stars, and waves |
| `stuffy-pride` | looks over a rainbow that stands on two clouds, both paws on it |
| `stuffy-autumn` | sits up to the belly in leaves, one on his head |
| `stuffy-harvest` | holds the handle of a basket with three apples |
| `stuffy-unity-day` | holds up the flag by its two corners |
| `stuffy-halloween` | is a ghost in a bed sheet, one paw up under the cloth |
| `stuffy-advent` | holds a fir wreath with a red bow, and no candles to count: the picture stands for four weeks |
| `stuffy-st-nicholas` | sits in a red boot between tangerines and nuts |
| `stuffy-human-rights-day` | holds three people by the hand, who hold each other |
| `stuffy-christmas` | is the tree, with a window for his face |
| `stuffy-pdf` | shows a page with the red label that says PDF. For the pages of the PDF tools, every ordinary day |

**The hats of the others** (`accessories/`) are drawn where they sit on Stuffy. On another head the point 144, 48 moves to x, y and the hat is
scaled: `<g transform="translate(x y) scale(s) translate(-144 -48)">` in the frame of the figure. Every hat stays inside that
frame.

| | x, y | s | | x, y | s |
| --- | --- | --- | --- | --- | --- |
| Bun | 139, 62 | 0.84 | Ember | 150, 54 | 0.76 |
| Boo | 146, 52 | 0.9 | Hop | 146, 96 | 0.5 |
| Bloop | 143, 55 | 0.92 | Mochi | 147, 62 | 0.72 |
| Cumulo | 153, 62 | 0.86 | Waddle | 136, 54 | 0.88 |

Bun has ears, so at Easter he wears the `headband` instead of the `bunny-ears`.

## Code

An 8-bit game icon, not an illustration: a few big blocks, one saturated flat colour with one light and one dark step, a small calm face.
Thick, calm, symmetrical shapes. No thin stairs of single pixels, no stray pixels.

`node scripts/pixel-art.mjs <file.svg>` turns a picture into rows of characters and back, so you draw in a text editor: one character is one
art pixel. `tests/unit/pixel-art.test.ts` checks that every file goes there and back without a change.

### One block: how a figure is built

1. **Few pixels.** 10 to 14 columns and 10 to 13 rows, Stuffy 18 × 12. If a detail needs more, it does not belong here. The figure fills its
   grid: no empty row or column at an edge, an even number of columns.
2. **One mass**, seen straight from the front, without neck, arms or legs. Feet are what is left of the lowest row when you take out one to
   three gaps. Domes have a crown 4 to 8 pixels narrower than the widest row, corners are stairs of one or two steps.
3. **Symmetrical.** The head stands in the middle of the width, because hats are centred on it (`MASCOT_HEADS` in
   `src/lib/components/seasons.ts` has the row where each head begins, and its middle). Only the gleam in the eyes breaks the symmetry. The
   one exception is the cloud: a notch and a second, lower bump make him a cloud.
4. **One mark per animal:** gills, ears, bumps with eyes, arms under a bell, wings and a beak, a hem in waves. It has to survive every
   clean-up. If the black silhouette could be somebody else, it is too weak.
5. **Face.** One module for all, ten columns by four rows. The eyes are 2 × 2 with one gleam at the upper left and begin three rows below
   the crown, the cheeks are 2 × 1 and one pixel further out, mouth or nose are 2 × 1 between them:

   ```
   .gc....gc.      g gleam   c eye
   .cc....cc.      b cheek   m mouth or nose
   ..........
   bb..mm..bb
   ```

6. **Light, two steps from the upper left.** The light step is the row of the crown except its right third, and the left step of the next
   row (3 to 8 % of the pixels). The dark step is the two lowest rows, feet included (11 to 19 %), and follows the form: on the ghost it
   runs along the waves of the hem. No outline, no gradient, no dithering, no shade down one side.
7. **White is white.** The ghost is `#ffffff` and has no light step: beside a white bar every pale body looks grey. Only his hem has a
   tone, a light and clear one.

| | How | Examples |
| --- | --- | --- |
| Body | one clear colour | `#ffa6c4` `#3ddc84` `#6fd0ff` `#ff7a1a` `#46569f` |
| Dark step | the same hue 8 to 17 points darker, or the next hue; two figures with the same body colour have different ones | `#ff7aa6` `#1fae63` `#48a6ef` `#4f8cff` |
| Light step | the same hue, lighter | `#ffc9dc` `#b8f5d3` `#a6e6ff` |
| Eyes | nearly black with a breath of the body colour | `#101012` `#1a0b14` `#2b1a14` |
| Gleam | white; a middle tone of the eye on pale figures, where white would eat a corner out of it | `#7a5246` `#6a5574` `#5a5a78` |
| Cheeks | the same for all, on Stuffy his dark step | `#ff9ec4` |

Pale figures have no edge on the light ground `#fbfaf8`: eyes, cheeks, ears and the dark step carry them. The palest tones that still show
there are `#f6eeff` (Bun) and `#ffeedc` (Mochi). A white patch must never touch the outline or a gap between the feet, it turns into a hole.
**Look at it** at 9, 4 and 3 pixels per art pixel on violet, near-black and light.

### Outfits: he wears it, holds it, or looks out of it

`Mascot` swaps the plain figure for `outfits/stuffy-<set>.svg` while a set is on. Draw in a frame of 24 × 21 with Stuffy in the middle of the
lower edge, then cut off the empty rows at the top and the same number of empty columns on both sides, so that he stays in the middle
(`tests/unit/code-outfits.test.ts` checks it). Nothing of him is ever drawn again: his pixels are the ones of `mascots/axo.svg`, the outfit lies
behind him or in front of him.

**Where he is in the frame:** head in columns 6 to 17 from row 10 (counted from 0), upper gills in rows 9 to 11 (columns 4 to 6 and 17 to 19), eyes in
rows 13 and 14, side gills beside them (columns 3 to 5 and 18 to 20), mouth in row 17, feet down to row 20. So a thing has rows 0 to 9 for itself, and
whatever has to be read (stars, a sign, the stripes of a flag) belongs there.

**One idea for a picture, never two.** Either one thing he wears, holds or carries, or something of the day he looks out of. In the row of the
year not more than two of the first kind follow each other, then comes one of the second.

- **He wears it.** A hat covers rows 9 to 11 (the knitted one 12), is 16 to 24 wide, so the upper gills vanish under it whole, and ends in a
  straight edge across his forehead, best with one darker row. The crown stands in the middle.
- **He carries it on his head.** The thing touches the head in row 10 and rests in the middle; globe and dove leave all gills free. Something wide
  like the basket goes down to row 11 and covers the upper gills whole. Two pink pixels that look out below it are a mistake.
- **He holds it.** A paw is 4 or 5 wide and 2 high, pink over rose, in rows 16 and 17, below the gills. It begins at his body and lies over the
  pole. A pole is 2 wide, tan and brown, and stands on the ground in row 20. A cloth is fastened to its pole along the whole side.
- **He looks out of it.** In this order: the back, the dark inside, he, the front. The front is in row 18 in the middle and climbs only beside his
  face, so eyes, cheeks and mouth are free. Only the present goes up to row 16, because it lives on the peeping.
- **What everybody knows keeps its proportions:** heart 10 × 9, globe 10 × 10, egg 18 × 21, dove 16 × 10 with its beak. If there is no room it gets
  smaller, or another thing takes its place: a boot does not fit, so St Nicholas wears the mitre. Nothing gets flatter.
- **Halves are mirrored,** and only what is not symmetrical in life breaks it: the leaf, the one pole, the hook of the witch's hat, the dove, the
  light. Ribs and weave are 2 wide, laid so that one stripe lies on the two middle columns, otherwise the middle gets twice as wide.
- **White has an edge of sky and a foot of azure** (dove, cloud) or of blue (letter). Ice and cream vanish on the light ground, so they stay
  inside. The black of the German flag is `#33333b`, because `#101012` is the colour of the dark page, where the stripe would be a hole.

| Outfit | He | What one sees |
| --- | --- | --- |
| `stuffy-new-year` | holds | a sparkler in each paw |
| `stuffy-winter` | wears | the knitted bobble hat, far too big: ribs in blue and sky, turned-up edge and bobble in amber and orange. No red with white |
| `stuffy-valentine` | looks out | an open letter. The heart is the seal on the tip of its flap |
| `stuffy-carnival` | wears | the jester's cap: three horns in blue, red and green, a yellow bell on each |
| `stuffy-womens-day` | holds | a violet banner with the white sign of Venus between two poles, a paw on each |
| `stuffy-easter` | looks out | a green egg with white dots and a yellow wave, broken across the middle |
| `stuffy-earth-day` | carries | the globe between his gills, the Americas on the left, Africa on the right |
| `stuffy-europe-day` | holds | the flag with its twelve stars, the pole as high as the frame |
| `stuffy-pride` | looks out | over a white cloud, the rainbow above him: red, orange, yellow, green, azure, violet, one pixel each |
| `stuffy-autumn` | wears | the cup of an acorn, on its stalk an oak leaf |
| `stuffy-unity-day` | stands in it | the Brandenburg Gate with the green quadriga. Black, red and gold hang under the beam, the passages below are open |
| `stuffy-harvest` | carries | a full basket on his head: a pumpkin, an ear of wheat on each side |
| `stuffy-halloween` | wears | the witch's hat, its tip bent over, an orange band with a buckle |
| `stuffy-advent` | looks out | through the fir wreath on the door: four berries, a yellow star at the top. No candle to count, so it is right on every day of Advent |
| `stuffy-st-nicholas` | wears | the mitre with the golden cross |
| `stuffy-human-rights-day` | carries | the white dove, an olive twig in its beak |
| `stuffy-christmas` | looks out | a red present with a green ribbon. He lifts the lid with his head |

**For an 18th day** take the one thing that everybody names first and decide how he gets it: whatever its neighbours in the year are not. Scribble
it in black and put it into the row. If it looks like another day, or like another thing, take the next idea. Then draw the left half and mirror it.

**Tried and thrown out:** a clock as a house (a kennel with an eye), a clock with a thick ring and feet (kitchen scales), a heap of leaves (a fire;
with round patches Easter eggs), a maple leaf as a hat (a headdress of feathers), an acorn cup with a small even checker (a straw hat), four ears of
wheat behind a basket (candles), one thick ear without gaps (a corn cob), a boot around him (a slipper), a boot beside him with a tangerine on top (a
second figure), an egg with two dots (a frog) or with a closed front (a balaclava), a violet as a hat (a mushroom), the sign of Venus 8 × 5 with a
wide hole (a skull), the gate with the flag down to the ground (piano keys, a cage), the gate as a white frame (a goal), a calendar with doors
(lockers), a bow whose loops grow upwards (a sprout), a doubled blue edge around the letter (a hood).

### Decorations: what the page wears

What the page wears on a special day: 52 pieces, `seasonal/deco-<name>.svg`. The same colours, steps and light as in the small pictures
([small-pictures/code.md](small-pictures/code.md)). Always judge them on the page, never alone: the demo has all sets (dark and light, wide
and on a phone, every hat on all nine heads). A piece is right when the day is clear within a second and the text in front of it is still
the first thing one reads.

Hat, edge, falling pieces and corner of a day share one thing: the leaf on the head is one of the leaves that fall, the violet on the head
grows above the footer. What Stuffy has in his costume the others get with fewer parts: five ribs in the edge of the woolly hat instead of
nine, the buckle of the witch's hat is only the yellow middle of the band.

**Colours.** Those of the small pictures and one more: lilac `#cdb9f5`, which is the bunny's. It is the light edge of what is violet and may
lie on the violet stage, where violet alone cannot be seen. `#33333b`, the black of the flag, is also the black of hair and of small eyes,
because `#101012` is a hole on the dark page.

#### On the head

10 wide, 5 to 7 high, pixel on pixel with the head. `sink` in `src/lib/components/seasons.ts` says how many rows of the head a piece covers
(`BAND`, `DOME`, `RESTING`, `NARROW`), a negative number lifts it.

| What it does | All | Fox | Cloud | Frog | Bunny |
| --- | --- | --- | --- | --- | --- |
| goes around the head: band, brim, dome | 2 | 1 | 3 | -1 | 2, but 3 for `beanie`, `jester`, `eucrown`, `mitre`, `santa` |
| lies on the head: `rainbow`, `leaf`, `apple`, `dove` | 1 | 1 | 2 | -1 | -3 |
| `violet` | 1 | 1 | 2 | -1 | 2 |
| stands on a narrow foot: `partyhat`, `sprout` | 1 | 1 | 1 | 1 | 1 |

- Why 2: there lies the light of the head, and a band that leaves these rows free floats over a pale gap. The fox has one row of forehead,
  the top of the cloud is narrow. The eyes of the frog sit in his two bumps: what is wide lies on the bumps, what is narrow stands between
  them. The ears of the bunny look out beside a hat, and what only lies rests on their tips.
- A hat ends below in one straight edge, 10 wide: a band of 2 rows, or a brim of 8 and 10 with the dark tone in the last row. What lies on
  the head has a foot of 3 pixels or more.
- Beside the ears it is best 8 wide. With 10 it covers half of the cat's ears; only the jester's cap and the dove do that.
- White has an outline or ends of sky and a foot of ice, sky or azure. Ghost, cat and the light page are nearly white themselves.

| Piece | What one sees |
| --- | --- |
| `beanie` | bobble 4 × 2 in amber on an orange foot, dome 6, 8, 8 in blue with sky ribs, edge 10 × 2 in ribs of amber and orange. No red with white |
| `partyhat` | a cone, 6 wide at its foot, slanting stripes of 2 in hot pink and yellow, a sky pompom |
| `heart` | a heart of 8 × 6 with one glint, its tip in a band of pink over rose |
| `jester` | three horns in blue, red and green that stand apart, a yellow bell at the end of each, a thin orange band |
| `violet` | the flower from the front, 8 wide, violet with tips of lilac, a yellow cross in the middle, one green leaf on the left |
| `sprout` | a stem of 2 and two leaves in a V, mint on the left tip |
| `bunnyears` | two ears 3 wide and 5 high, hot pink with pink inside, on a yellow and amber band |
| `eucrown` | a star 8 wide, its two feet in a blue band, four small stars evenly in the last row |
| `rainbow` | arcs in red, orange, yellow and green, azure and violet in the middle. A white cloud on a line of sky hides their ends |
| `leaf` | a maple leaf, tilted, amber over orange with a red rib, the stalk down on the left |
| `flagband` | black, red and gold, 1 row each, and a small flag stuck into the band |
| `apple` | 8 wide with a stalk and a leaf, red, three white pixels of glint on the left, deep pink on the right |
| `witch` | the tip bent over to the right, hot pink on the light side, deep pink on the dark one, an orange band with a yellow middle |
| `mitre` | red, 2, 4, 8 and 10 wide, on a band of amber. A golden cross: the upright five rows high, the bar 6 wide in its middle, so that it is no arrow |
| `dove` | it sits and looks to the left, white in an outline of sky, a beak of 1 pixel, from it an olive twig with three leaves hangs down |
| `santa` | red, the tip falls to the right, the bobble hangs free. The brim is white over ice and ends in sky |
| `flowers` | a large blossom in hot pink with a yellow heart, a small one on each side, a wreath in two greens |
| `sunhat` | a crown woven of yellow and amber, a red ribbon, a brim of two rows |

#### Along an edge

9 high, five times its size.

- As wide as there is something to show. What is even by its nature stays short (`waves` 28, `icicles`, `hearts`, `bunting`, `garland`,
  `violets`, `grass` 48). A row of different things is long (`sparks` 72, `people` 88, the others 96) and has five to eight of them.
- Uneven gaps: two things close together, then a wide gap. Equal gaps look like wallpaper. Only the people stand evenly, because they hold
  hands.
- What hangs grows out of a line or a cord that touches row 0. What stands shows its foot in row 8. A thing is whole: grass stands beside an
  egg and never in front of its foot.
- A thing is 5 to 14 wide and is told by its outline first. Its neighbour has another outline and another colour: pumpkin and corn cob,
  cabbage and apple, pear and grapes.
- Thin is allowed where the thing is thin: the tip of an icicle, a blade of grass (1 wide, 2 or 3 blades together, the middle one higher),
  the ray of a firework.
- `rainbowline` and `flagline` are 8 × 6, twice their size on the page: six rows of 1, three times 2 rows, and nothing else in them.

| Piece | What one sees |
| --- | --- |
| `icicles` | a closed line of ice, seven icicles in five lengths: sky on the left, ice, blue on the right, the tip 1 wide. A glint of white in the two long ones |
| `hearts` | a straight rose line, threads of 1 to 3 rows, four hearts: hot pink with a glint, a small red one, a large red one, a rose one |
| `bunting` | a brown cord that sags by 2 rows, six pennants 7 wide: blue, amber, hot pink, sky, red, green |
| `garland` | a fir garland of three rows in two waves, six lights with a white glint: red, yellow, blue, hot pink, amber, sky |
| `sparks` | four fountains out of striped cones in gold, sky, pink and green, their jets in a V. A sparkler on its stick |
| `violets` | a large one from the front, three small ones at three heights, broad leaves at the foot |
| `grass` | a line of ground, on it a seedling, a bud and a sunflower between tufts of grass |
| `eggs` | five eggs: hot pink with a yellow zigzag, blue with white dots, striped and leaning, green with a yellow wave, violet with lilac bands. A chick in its shell. Two rows of ground |
| `leafpile` | a red maple leaf with an amber rib and a yellow beech leaf beside it, one stalk each, a toadstool and an acorn, a hedgehog with a leaf on its back, two leaves with crossed stalks, an oak leaf |
| `harvest` | pumpkin and corn cob, a carrot, cabbage and apple, pear and grapes |
| `pumpkins` | six characters: the wicked grin with two teeth, the small smile, the tongue, the surprised one, the sleeper, the tall one |
| `boots` | five with heel and sole: candy cane and tangerine, a star, apple and fir, a present, a bear. Nuts and a tangerine beside them |
| `people` | eight, 11 wide each, everybody with other hair, skin and clothes. Sleeves of 2 rows, below them hands of 2 pixels that meet in row 6, across the seam too |
| `flowerrow` | tulip, hyacinth, daisy, a bee, daffodil, cornflower, rose |
| `waves` | a large and a small wave curl over to the right: sky outside, ice inside, azure body, a line of blue at the ground |

#### Falling

80 × 80, five and six times its size at 70 %, two layers.

- Five to nine pieces, 3 to 9 big, the big ones far from each other. Check it at 1500 × 800 with both layers.
- The outer tone shows on near-black and on light at 70 %: sky, violet, red, hot pink, amber. White and ice only inside, white in one pixel.
  A white heart is a hole on light.
- Seen from the front or tilted, never upside down. The bats fly down to the right.
- `petals` and `bubbles` are 32 × 32 with three pieces on a slanting lattice: each one about 10 pixels further right and further down than
  the one before, so that no two share a row. They are close together, so one layer of them is enough.

| Piece | What one sees |
| --- | --- |
| `snow` | a flake of 9, two of 7, two of 5, a small ball. The body in ice, outside sky, which holds the shape on light |
| `confetti` | seven scraps, bent or slanting, six of them in two steps, and two paper streamers of 9 × 9 in pink and in sky: three open bows each, with a light front and a dark back that change at every bow |
| `heartdrift` | hearts 9, 7 and 5 wide in hot pink, red and rose. Only the large one has a glint |
| `leaves` | maple, oak and beech in amber, red, orange, tan and yellow, each with its brown stalk |
| `bats` | five in violet with yellow eyes, 9 and 7 wide: wings up, wings down, one tilted |
| `petals` | a small blossom with a yellow cross and two petals, pink over rose |
| `bubbles` | 7, 5 and 4 wide: a rim of sky and azure, a glint of white on the upper left, a gleam of pink on the lower right |

#### In a corner

Up to 17 × 13, six times its size (`fireworks` seven, `euflag` five). One thing, at most with a small one beside it.

- What hangs has its thread from row 0, 1 wide, in the middle. The spider is 15 × 24: it hangs from the top of the window, 14 rows are only
  thread.
- It starts 80 px below the top of the window, room for a header. Where an edge hangs under the header it starts below that: `SeasonDecor`
  adds the height of the edge and 16 px.

| Piece | What one sees |
| --- | --- |
| `fireworks` | a large burst from white over yellow and amber to hot pink, a small one in green beside it, eight thin arms each |
| `venus` | the sign of Venus in rose over hot pink: a round ring of 8 × 8 with a rounded hole of 4 × 4, below it a stem of five rows and a bar 6 wide. A violet at its foot |
| `earth` | 13 × 13, the Americas on the left, Africa and Europe on the right, the shade in blue on the lower right |
| `euflag` | 16 × 13, the pole tan and brown, twelve stars of 1 pixel in a ring, the middle of the cloth hangs 1 row lower |
| `spider` | hangs on its thread, four legs on each side, large eyes, a grin |
| `advent-1` to `advent-4` | a ring of fir seen a little from above, with an oval hole. Two red candles stand behind on the dark edge, two in front: these are nearer, so candle and flame are larger (3 × 4 instead of 3 × 3). They burn from the left, and only the flames differ |
| `sun` | a round disc with sunglasses and a smile, four thin rays and four square ones in turn |

#### A new day

Begin with the hat, because it decides whether somebody smiles. Put it on all nine heads with 1, 2 and 3 rows of sink, and drop the idea if
one has to explain it. Then the edge, then what falls, the corner last. In the end look at the whole day and ask which piece is the weakest:
that one is drawn again.

#### Tried and thrown out

- **On the head:** a bobble with a narrow top (a knob on a cone) or on a narrow foot (a cork), a dome with the light ribs outside (the cap
  of a bottle), a hole in the tip of the witch's hat (an eye), white ears (gone on light and on the ghost), brown ears (a donkey), one bent
  ear (a blot), a green band (melts into the frog), a party hat 8 wide (covers the frog's eyes), a heart that balances on its tip, hearts on
  springs (tulips), a jester's cap in one block (a heap) or with a narrow middle horn (a candle), a violet as a dome (a mushroom) or with
  gaps between its petals (a bat), a seedling in soil (a flower pot) or with round leaves (clover), a star of four rows (it squats), many
  small stars (noise), six arcs (no room), a maple leaf with its stalk on top (a pumpkin), a flag band alone (a stripe), with a bow (cat
  ears) or with two tails (prongs), an apple 10 wide (a tomato), grapes on their tip (they do not stand), a mitre split at the top (horns),
  with the bar of its cross near the tip (an arrow) or with a yellow tip (a rocket), a dove without a twig or with a beak of 2 (a rubber
  duck), with a straight twig (a comb), a dashed brim (teeth), dark red in the fold of a red hat (a hole), a yellow bar in a blossom (a
  mouth), a pointed straw hat (a sombrero) or one with fringe (a skirt).
- **Along an edge:** icicles with wide tips (slime), an egg with its foot in the grass (a beehive, a gumdrop), a band at the widest place of
  an egg (an acorn), an orange egg with yellow stripes (a beehive), a red one with white dots (a ladybird), a thin zigzag on a pale one
  (sunglasses), a wide beak (a duckling), a mouth down to the last row of the pumpkin (a bite out of its outline), a pumpkin that winks (a
  muddle), hearts on a sagging string (they lose their tops), a sparkler alone (a dandelion), a striped rocket (an ice lolly), one thick jet
  (a potted tree), jets to the sides (a goblet), blades of grass everywhere (noise), a chequered dandelion (a corn cob), leaves that lie
  flat (bread), a maple leaf upright on its stalk with a second stalk beside it (a pumpkin on legs), boots without a heel (stairs), a
  gingerbread man (a person), arms of single pixels (loose dots), a bare wire for the lights (thin), a poppy from the side (a toadstool),
  hanging bells (a lamp), lines of swell (roof tiles).
- **Falling:** a bat whose ears are as high as its wing tips (a crown), flakes with white tips or a white heart (a ring of dots, the page
  seems to load), a cross of 3 × 3 (a plus sign), a dot of 2 × 2 (dirt), round confetti (beans), an upright streamer (the letter S), one
  that is only twisted (the stroke of a brush), with two wide bows (the number 2), with a loop (a pretzel), with a roll at its end (a
  snail), in amber or red (brown on the dark page), hearts 5 × 4 (birds), an oak leaf that lies (a biscuit), a petal with a notch (a heart)
  or without a tip (a pill), a plain ring (the letter O), two pieces in one row of a small tile (a line across the page).
- **In a corner:** a spider with three legs on each side (an insect) or with fangs (an owl), fireworks with thick arms (a flower), with
  squares in a ring (tiles) or in sky (a snowflake), the globe between leaves (a cabbage), a flag without a pole (a button), a narrow sun (a
  lemon), a wreath with bristles on its lower edge (feet), with a near-black wick (gone on the dark page), seen from the side (a boat), with
  a hole that is round only below (a grin), a sign of Venus wider than high (squashed) or with a dark foot (cut off on the dark page).
