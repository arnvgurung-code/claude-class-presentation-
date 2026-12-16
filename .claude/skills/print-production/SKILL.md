---
name: print-production
description: Prepare designs for print and screens - resolution, sizes, bleed, safe margins, crop marks, colour (RGB versus CMYK), fonts, file formats, and exact social export specs. Use when exporting final files.
---

# Print production

## Screen exports (social)
- Instagram post 1080×1350 (4:5) and story 1080×1920 (9:16), in sRGB.
- PNG for flat graphics; JPEG at quality 90 to 95 for textured art. Optional 2× masters (2160 px wide).

## Print
- **Resolution**: 300 ppi at the final size (150 ppi at least, for large posters seen from a distance).
- **Size**: keep the design's aspect ratio (a 4:5 design prints at 40×50 cm or 16×20 in), or re-lay it out for A sizes (1:√2).
- **Bleed**: 3 mm (0.125 in) past the trim on every side, with the background extended into it.
- **Safe margin**: keep text at least 5 mm inside the trim.
- **Marks and format**: crop marks outside the bleed; PDF (ideally PDF/X-4) with fonts embedded, or the art flattened.
- **Colour**: print is CMYK. Convert with the printer's ICC profile (e.g. ISO Coated v2 or GRACoL). Without a profile, send sRGB and let the printer convert. Saturated RGB blues and oranges shift in CMYK, so ask for a proof.
- **Black**: rich black for large dark areas (e.g. C60 M40 Y40 K100); 100 % K for small text.

## File checklist
The right pixel or physical size. Bleed present. Nothing important in the bleed or margin. Fonts embedded, or text flattened at full resolution. No upscaled images. Colour space stated. File names that say format and size, e.g. `poster-40x50cm-bleed3mm.pdf`.
