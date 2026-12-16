# The Weekend Project — poster system

Each chapter gets its own world; the name, the `chapter N + theme word'` lockup and the voice carry the series. Chapter one: grey halftone collage (below). Chapter two ("elves'"): knitted jumper (next section).

## Profile picture: silver mirror ball

The account's avatar sits above the chapters and keeps one look (`avatar.html`, exported as `avatar-1080.jpg`). The circle Instagram crops is a silver mirror ball, still, in a dark club: 56 rows of flat square mirrors (2,074 facing the viewer) on a grout of the brand's ink `#2a292d`, in neutral silver from ink up to paper white; no coloured light and no blue (the user's call). Each mirror takes one value, what it reflects, so the ball is a crisp mosaic of dark, mid and bright squares ("disco light doesnt look like disco light" was the answer to a softer, matte first version). One spotlight from the top left blows out a patch of mirrors; five small lights round the room each catch one mirror. Where a mirror catches a light it burns white and sparkles: the spotlight's sparkle has four long rays and four short ones (the brand's 8-point star, made of light), and the others are smaller four-point sparkles, never behind the name. The name sits on the ball, straight: THE / WEEKEND / PROJECT, Montserrat 800 at 142 px, tracking 0 (tighter merges at 40 px), lines 128 apart on an 8 px unit, in paper, with one soft shadow down and to the right. The orange 8-point star (0.7 of the cap height) sits in the notch beside THE, right-aligned with WEEKEND, its lowest point on THE's baseline; it is the only colour. Check it as a circle at 32–110 px on light and dark, and in a story ring. The loud first version (coloured mirrors, light spots, a tilted, outlined name) is in git as 665bd40, kept for party week. Philosophy: `avatar-philosophy.md` ("Quiet Mirror").

## Chapter two world: knit

- **Chart:** 72 stitches across (15px), rows of ~16.5px; every cell is a V-stitch (two shaded, rotated legs over a dark gap) with yarn fuzz; a soft vignette. The coming-soon post is knitted 78 across (~13.8px) so a longer knitted line still fits one row, and the jumper close-up post 82 across (~13.2px) so "early bird SOON" keeps ~5% side margins, clear of the 34px the profile grid crops from each side; repeats (zigzag, stars, hats) are centred on the width, which leaves the 72-stitch story as before. Between knitted groups, one empty row on the post (two or three on the story), never none.
- **Yarn:** body `#2159b6` (brand blue), lettering `#f1e8d6`, stars `#ec7a3f`, hats `#ee8b6f`, bands `#2a292d`, rib `#1b4a99`.
- **Type in the knit:** an 8-row pixel font, lowercase; the theme word at double scale. Uppercase only for the action word (OUT, SOON). Title lines in cream. The message ("early bird SOON") is knitted in the message yarn `#fcd1aa`, a light tint of the orange: the orange itself renders at 1.8:1 on the blue and vanishes in greyscale, while the tint renders at 3.1:1 (4.7:1 by hex) and still reads warm on the blue. Measure knitted type on the render, per stitch: shading and the gaps between stitches cost about a third of the hex contrast.
- **Bands:** zigzag + checker at the yoke, a row of 8-point stars, a row of elf hats, rib at the hem.
- **Small text:** a sewn-on woven label (`#f3ede0` with weft and warp threads and fold shading; an orange running stitch with a highlight and a shadow; a neutral drop shadow; −2.2° rotation; Montserrat). Four sizes on an 8px rhythm: the date 56/800, the wordmark 38/800 caps tracked .16em, body 26 on 32px lines (edition 700, news 800 in `#ad4419`, 4.7:1 on the label's darkest threads, details 700), and 20 on the neck tag. On the jumper close-up the stitching stops partway along the bottom and the thread runs to a steel needle lying on the knit: the label is still being sewn on.
- **Make it read as a jumper by its parts, not by zooming out:** keep the close-up gauge and add a k1p1 rib crew neck cut by the top edge (inner 352×140px, band 58px, four radial rows), knitted in the body's own yarn at the body's stitch size so it looks like part of the jumper: no outline, a slight wobble, shaded where it rolls into the opening and down into the body. The inside back shows as purl bumps in the same blue in shade (never near-black), and a woven neck tag (128×56) tucked under the back collar band, reading only "size: elf" in charcoal 700 at 20px: the tag sits in the neck's shadow, where charcoal reads at 6.2:1 and no orange passes. Stars the neckline would cut are left out of the chart, and the rest are mirrored about the centre line so the collar sits on the axis. A whole-jumper flat-lay on linen was tried and rejected ("the zoom out looks bad"), and so was a first collar that was lighter than the body, outlined, with a black opening ("collar looks bad"). Source: `elves-jumper-soon.html`.
- **Light:** from the top left; every shadow (collar, neck tag, label, needle and thread) falls down and to the right, and highlights sit on the top-left edges.
- **Story safe zone:** text between 220px and 1670px; the label ends at 1609px. Only decoration sits outside: the collar and its neck tag in the top zone (the tag is the reward detail, not needed for the message), and the hem bands and rib in the reply-bar zone. The story knits five hats, not six, so the row keeps the post's spacing and clear margins on the narrower chart.

## Chapter one world: halftone collage

Recorded from the "chapter one — newbies'" posters and built into "chapter two — elves'". Formats: Instagram post 1080×1350, story 1080×1920 (keep type out of the story's top 220px and bottom 250px).

## Tokens

| Token | Value | Job |
|---|---|---|
| ground | `#c4c3c1` + halftone "leopard" dots (`#5c5c5e`–`#969696`, white specks) | the page |
| panel | `rgba(214,213,211,.78)` | one translucent block carrying ticket facts |
| ink | `#2a292d` | lockup part one, ticket copy |
| paper | `#fbfaf6` | cut-out paper, lockup part two, wordmark |
| salmon | `#ee8b6f` | numerals (dates) |
| orange | `#ec7a3f` | stippled 8-point starburst only |
| blue | `#1f62c4` | small stippled asterisks, "OUT" |

## Type

Montserrat 800 throughout (stand-in for the Gotham-like face in past posters), tight leading 0.8–0.86, tracking −0.02 to −0.045em.
- **Lockup:** lowercase, set on an arc; "chapter N" in ink, theme word in paper with its apostrophe ("newbies'", "elves'").
- **Wordmark:** "by" in ink, then THE / WEEKEND / PROJECT stacked uppercase in paper, bottom-left.
- **Ticket copy:** stepped lines ("early bird / tickets / OUT"); the action word in blue italic.
- **Dates:** salmon numerals, `DD.MM.YYYY` or `MM.YYYY`, two lines when stacked.

## Material

- Collage objects are black-ink halftone (45° screen, 7–10px cell) on white paper cut-outs with a ~12px paper margin.
- One hero object enters from an edge and bleeds off it.
- Stars are stippled (random dots, dense centre, scattered edges), never solid vectors.
- No red-and-green holiday palette: seasons arrive through the objects, not new colours.
