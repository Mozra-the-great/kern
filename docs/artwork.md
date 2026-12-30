# Drawing Line and Flower artwork

For whoever draws the next figure, outfit or plant. Since [#283](https://github.com/Mozra-the-great/kern/pull/283) kern draws
part of its artwork itself, at the owner's request:

- **Line:** the nine figures in `assets/line/mascots/`, Stuffy's 17 outfits in `assets/line/outfits/` and the six scenes in
  `assets/line/illustrations/`,
- **Flower:** 66 files, listed [below](#the-motifs-and-where-they-do-not-work).

For these files the SVG in this repository is the source. All other Line and Flower art still comes from its design-system
artifacts ([assets/README.md](../assets/README.md)), and nothing is drawn without the owner asking for it. The new pieces were
drawn from written rules alone, without a look at the older drawings. These are the rules.

**What counts, in this order:**

1. You like it at once. Would somebody stop at this one and want to use it?
2. It belongs to the set.
3. It is simple: few, large, sure shapes. When in doubt, leave it out.
4. You know at once what it is, small too (Line at 64 px, Flower at 56 px).
5. The file rules.

Then ask of every piece: does it look strange to anybody? Draw several ideas before you choose, and judge a piece next to its
neighbours, never alone.

Zoom in on every joint before you call it done: whoever sees it on a phone will. Whatever grows is attached, whatever is held is
touched, nothing ends just beside the thing it belongs to. What stands in a pot, a jug or a boot comes out of its opening, never from
behind it. Paint in this order: back rim and opening, then the stems, then the front of the vessel over their lower ends.

**Every file** has `xmlns` and a `viewBox` and fixed colours from the palette as attributes. No `<style>`, script, gradient, filter,
opacity, text or external reference. After a change run `npm run assets:manifest` and commit file and manifest together.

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
  left and dark at the lower right. Not a cloud or a hill with things stuck on: that is what looked strange. The trunk is slim and a
  little bent, bark `#6C5D49` with a light edge in `#8A6753` or `#9D6D59`.
- **Nothing hangs in the air.** Leaflets meet in one point behind the stalk, an anther has a thread, a bud sits on its axis, a cone on the
  branch. A crown of single leaves gets its hold from boughs that reach into every part of it, not from a hairline to every leaf: a web of
  thin twigs looks like wire. Only what is falling has nothing to hold on to, and then it is far enough away to be seen falling.
- Trees stand at y 345 on a flat oval ground shadow in `#C2C8AB`.

### Three hands

Three ways of cutting, one set. Give each plant the hand that suits it, and keep one hand per motif.

1. **The bowl:** one tone per piece, few large calm shapes. For plants with big smooth forms (magnolia, iris, lily of the valley).
2. **The scissors:** flat stretches, quick turns, notches. For plants with teeth, notches or lobes (wild rose, oak, ivy).
3. **The light edge:** every piece dark inside and light outside. For full, layered, round things (garden rose, hydrangea, hosta).

### Colours and frames

Only these values. The page is cream, `#F6F0E0`.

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
| `trees/cherry-tree` | cherry in full bloom, a few petals coming down | 1 | sage: the pink differs in hue only; dark: the trunk is a little weak |
| `trees/birch` | birch, three pale stems from one root, leaves as a veil | 2 | sage: the pale stems are weak; strongest on dark |
| `trees/weeping-willow` | weeping willow, hanging strands over a bent trunk | 1 | dark: the strands behind almost vanish, the front ones stand |
| `trees/japanese-maple` | Japanese maple in coral, flat storeys of single leaves | 2 | works everywhere |
| `trees/stone-pine` | stone pine, leaning trunk, flat umbrella of needle tufts | 2 | dark: the crown is weak |
| `trees/lemon-tree` | small lemon tree in a terracotta pot | 3 | dark: the leaves behind are weak, lemons and pot stand |
| `trees/linden` | linden, high crown of heart-shaped leaves, five hanging bunches of blossom | 1 | dark: the lower right of the crown is weak; at 56 px the blossoms are only light dots |
| `trees/oak` | oak, knotted trunk, thick low branches, clusters of lobed leaves | 2 | dark: the leaves in the shade and the trunk are weak |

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
ask what it is, it stays out. Fir is drawn the same way everywhere: a closed body folded in the middle like a leaf, needles only as its
edge. "Set" is the name in the outfits' file names.

| File | Set | What you see | Where it does not work, or only partly |
| --- | --- | --- | --- |
| `seasonal/clover-pot` | `new-year` | lucky clover in a clay pot, a ladybird climbs onto a leaf | dark: the two dark leaves are weak; at 56 px the ladybird is a red dot |
| `seasonal/snowdrops` | `winter` | three snowdrops in front of dark leaves where the snow has melted, one more bud pushes up | cream: the single bud is faint; sage: the snow is weak |
| `seasonal/winter-tree` | `winter` | old bare tree, a robin has landed and snow comes down below it | dark: the crown is weak; at 56 px the finest twigs and the falling snow are lost |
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
| `seasonal/two-trunks` | `unity-day` | an oak and a birch with their own roots wind round each other and carry one crown, one leaf of each comes down | sage: the foot of the birch is weak; at 56 px the two falling leaves are dots |
| `seasonal/pumpkin-lantern` | `halloween` | carved pumpkin with laughing eyes and one tooth, the light comes out below the lid, fallen leaves round its foot | dark: it glows best there, but its leaf recedes |
| `seasonal/advent-wreath-1` to `-4` | `advent` | fir wreath with cones, berries and orange slices, one to four candles lit, shorter the longer they have burned | The four files differ in the candles only, so a page can swap them in place. Dark: the fir almost vanishes, candles and flames stand. |
| `seasonal/nicholas-boot` | `st-nicholas` | a child's worn boot with fir, tangerines and a walnut, one of each has rolled out | dark: the fir at the back is weak |
| `seasonal/olive-twig` | `human-rights-day` | olive twig with narrow leaves and three olives, the middle one has just turned dark | dark: the dark olive and half of the leaves almost vanish; sage: the pale leaves are weak |
| `seasonal/fir-twig` | `christmas` | fir branch with two hanging cones and holly | dark: the shoots behind are weak, cones and berries stand |
| `seasonal/christmas-tree` | `christmas` | tree with apples, candles and straw stars, one apple has fallen | below 96 px the candles are only light strokes; dark: the outer branches are weak |
| `seasonal/garland-christmas` | `advent`, `christmas` | three uneven swags of fir with cones and berries, a small cone dangles on a thread | For the top edge of a page: `background: repeat-x top` at its own size (1200 × 88 px). It repeats without a seam. Dark: mostly cones and berries stand out. |
