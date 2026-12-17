# The Weekend Project — poster system

Each chapter gets its own world; the name, the `chapter N + theme word'` lockup and the voice carry the series. Chapter one: grey halftone collage (below). Chapter two ("elves'"): knitted jumper for early bird soon (next section); for early bird out, the advent tree (the section after), because on 17 Dec 2026 the user asked for something new, not the knit, and then for a Christmas theme.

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

## Chapter two world, early bird out: the advent tree

An advent calendar in the shape of a Christmas tree, and door 23, the night, has been opened early. Source `elves-door23.html` (`?f=story` for 9:16, `?anim=1` for the video, drawn frame by frame by `window.frame(t)`); philosophy `advent-philosophy.md` ("Cut Silver"); exports `exports/door23-post.jpg` and `.png`, `exports/door23-story.mp4`. Direction contract and critique log: `brief.md`, "Early bird out: the advent tree".
- **Material:** black board in the ink `#2a292d`, with a soft mottle and fibres. Always draw the board as one full sheet, offset for smaller canvases (the door faces), so its fibres keep one density. The tree is one silver-foil stamp; the doors are die-cut through it (a dashed cut with ties: a dark line and a lit lip); the numbers are printed on the foil in ink at 94%; the star is printed in orange `#ec7a3f` with a fine ink grain; behind door 23 a sheet printed in the same orange carries ink type. Every stamp is pressed in: dark along its top-left inner edge, lit along its bottom-right.
- **Foil:** one reflection field for every stamp (the theme word, the tree, the date): a linear gradient from the top left down to the right, stops `#c9c9cd` `#f4f3f0` `#a6a6ab` `#e6e5e2` `#8f8f95` `#d9d9dc` `#f2f1ee` `#9c9ca2` `#c4c4c8`, placed so a highlight crosses "elves’". Neutral silver only, with grain and the board's fibres showing through.
- **Palette:** board about 65% of the post, foil with the paper type about 30%, orange about 5% (the star and the open door). Paper `#fbfaf6` is type on the board; ink is type on orange (5.1:1). No red and green, no blue, no salmon.
- **Type:** Young Serif for the door numbers (56px; 112 on door 23's leaf), the theme word (150px, foil) and the date (56px, foil); its old-style figures stay (they rise and fall like handwritten calendar numbers), but check the "1", which reads like a small "I". Montserrat for the rest: "chapter two" 700/40 in paper; the name 800/44, lines 40 apart, right-aligned at the margin, "by" 700/26 above it, its last baseline level with the theme word's, and no star in it (the star tops the tree); OUT 800, fitted to the door (155px post, 165 story) with 18px clear to the lines above and below; "early bird tickets" 800, fitted up to 32; small print 26 (700, "link in bio" 800). Nothing under 26px.
- **Grid:** 7 columns, margins 60, gutters 10 (cells about 128.6px). Rows 1, 3, 5 | 3, 5, 7, 7 cells wide, centred, so the lower tier is the wider one; first row at 300 (story 500), row pitch 122 (story 141); a 10px foil margin round the outer doors; the trunk is one cell wide and holds door 24. Doors are numbered in a scatter, as on a real calendar; some span two cells, and door 23 spans three by two at the base of the lower tier.
- **Layout:** the four corners carry the four groups: "chapter two" and "elves’" top left; "by" and the name top right, either side of the star; the date and, under it, the time ("5pm", Montserrat 700/26 in paper) bottom left of the trunk; "venue revealed / close to the night" bottom right. The last baseline is 1290 (story 1620).
- **Light:** one high key from the top left, a little in front (light vector −.5, −.5, .7). Every shadow falls down and to the right, offset by a quarter of the height its surface stands off the board; foil flashes only when a door turns to mirror the key at the viewer.
- **Door 23:** a pair of doors hinged at their outer edges, standing out at 125° (129° at the top of the swing), in CSS 3D with the camera 2600px from the poster's centre. Fronts are the foil sheet with their cut lines (the left leaf carries "23"); backs are bare board with a lit free edge, lit or shaded by their angle to the key, with a 9% warm glow from the orange inside. Each leaf casts one soft, blurred shadow and a contact shadow at its hinge. In the opening, the ties are torn along the top and bottom, and the board's pale core shows along the bottom edge, which faces the light.
- **Story safe zone:** all type between 242px and 1629px; the open doors' corners clear the date by about 25px.
- **Motion:** one moving thing, door 23. Shut until 0.7s; a catch to 5° (anticipation); the swing to 129° over 1.4s from 0.98s, ease-out quart `cubic-bezier(.25,1,.5,1)`, the right leaf 80ms behind the left; a settle to 125° over 0.65s, ease-in-out `cubic-bezier(.77,0,.175,1)`; then a hold to 8s. Shadows, flash and backs follow the leaves' angles. 30fps, 240 frames, with a silent audio track.
- **Refuses:** the knit (the user's call), Santa and elves drawn as characters, snowflakes, holly, baubles, glitter, glow and neon, stock and AI imagery, and type that floats off the board.

## Chapter two, the link image: a ticket for the night

The custom image for the Instagram link to the ticket form: one ticket, lying on the poster's board. Source `elves-link.html`; exports `exports/link-ticket.jpg` and `.png` (1080×1080). Direction contract and critique log: `brief.md`, "Instagram link image: the ticket". Not the poster: the user turned down a square crop of the advent tree ("Not the post one").
- **The ticket:** 900×416, rotated −11° so it rises to the right, its centre at (534, 530), a little up and left of the square's so the card and its shadow balance. The stub is 248 wide, behind a perforation in the poster's die-cut style (runs of 11 px with 3.5 px ties, a dark line in the card's shade and a lit lip below it); a semicircle notch (radius 22) top and bottom where the perforation runs; corners radius 16.
- **Material:** the board exactly as on the poster (the same mottle and fibre density per pixel). The card is printed in the brand orange with the poster's ink grain. Ink type at full strength (5.0:1). The brand star is stamped in silver foil and pressed in, with the poster's stops laid shorter (480 px) so a highlight crosses it.
- **Light:** the key from the top left. The card's top-left edge is lit and its bottom-right edge in shade (1.4 px bands). Two shadows fall down and to the right: offset (8, 11), blurred 16 px at 46%; and offset (2, 3), blurred 3 px at 50%. Light and shadow are worked out in the sheet's space, not the ticket's.
- **Type:** margins 56 inside the card. The main part has "chapter two" in Montserrat 700/44, then "elves’" in Young Serif, fitted to the main part (200 px), and on the last baseline "23.12.2026" in Young Serif 48 with "5pm" in Montserrat 700/32 after it. The stub has the star (radius 60), its top on "chapter two"'s cap height. Under it is the name, stacked: Montserrat 800/32, lines 29 apart, "by" 700/26 set 14 px above THE. The name is centred on the stub by WEEKEND, and its last baseline sits on the date's. Nothing under 26 px.
- **Crop:** everything sits inside the circle a round crop leaves: the card reaches 496 px from the centre. The image is checked at 44–160 px in a mock of the link sheet.
- **Refuses:** the tree and the door, any price, "OUT" and "early bird", so the image stays true after the early bird ends.

## Chapter two, the reel: a gift box, to you

The reel to reach Shoolini University students and people in Solan and bring women to the night, without saying so (the user: "dont look desperate for girls"). Source `elves-reel-gift.html`; exports `exports/gift-reel.mp4` (1440×2560, 60 fps, 8 s, SDR, silent) and the cover `exports/gift-reel-cover.jpg` and `.png`. Direction contract, roll, motion table and critique log: `brief.md`, "The reel: a gift box, to you".
- **The box:** black board, 952×784 (x 64–1016, y 312–1096), 130 px deep, its rim 12 px, seen from a camera 2000 px above the board's centre (540, 960), so the inner walls open 28–40 px: the left and top in shade, the right and bottom lit; the walls shade the floor 37 and 50 px along the left and top. Its shadow falls (39, 52), blurred 30 px at 50%, with a tight one (11, 15), 7 px at 42%.
- **The lid:** 966×798, soft-touch black with a faint sheen from the key and folded edges (lit top and left, 2.6 px). A satin ribbon in the foil's stops, 74 px wide, crosses it at (730, 520) in the world, the horizontal band over the vertical, each shading what lies under it.
- **The tag:** paper, 640 wide, its right end cut at 64 px, turned −4°, centred on (428, 800). "to:" and "from:" in Montserrat 700/30; "you" in Young Serif 200; "the elves" in Young Serif 48. A raised silver eyelet (radius 25, hole 13) and a twisted silver cord, tucked under the horizontal band.
- **The tickets:** the link image's ticket at 0.82, four of them, fanned about their left ends (60, 208) to −21°, −15°, −9° and −3°, centred on the floor. At 0.82 the time and the name read 26.2 px; "by" is set at 32 so it reads 26.2 px too. The foil stars share one reflection field fixed in the world, laid round the front card's star as on the link image.
- **The lines:** printed in paper on the board, on the box's left edge (x 64): "pizza and a cocktail, included" and "early bird till 20.12 · link in bio" in Montserrat 700/46 (baselines 1240 and 1312), then "send this to the group chat" in Young Serif 63, fitted to end by x 900 (it ends at 888; baseline 1428).
- **Motion:** close on the tag at 1.5× for 0.35 s; the camera pulls back by 1.45 s; the lid catches (14 px), lifts toward the camera and is carried off to the top right by 2.85 s; the three lower tickets fan out from under the front one, 70 ms apart, by 3.14 s; the lines print left to right by 3.85 s; hold to 8 s.
- **Safe zones:** no text in the top 300 px, right of x 900 below y 1060, or below y 1540. The end frame fits the profile grid's 3:4 crop (y 240–1680).
- **Refuses:** addressing women as women ("girls", "ladies", ratios, a women's price or free entry on the video); prices on the video; the poster's tree and door; "solan" or "shoolini" on the picture.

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
