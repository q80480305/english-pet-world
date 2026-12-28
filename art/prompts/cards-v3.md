# Vocabulary cards — V3 production prompts

These prompts supplement the V3 Art Skill and Art Bible. They are the source of
truth for the card render in art/models/cards.py. Every card is a single
asset with a transparent background and no typography. The card label is
rendered by the application.

## Shared card render lock

Premium detailed stylized 3D game asset for English Pet World. Match the R4
studio palette and camera lock: warm upper-left key, cool sky fill, restrained
ambient occlusion, soft contact shadow, crisp silhouette, controlled bevels,
clear secondary forms and deliberate material separation. Use one subject per
card, centered in a square 1024x1024 RGBA canvas with 12% edge clearance. Keep
the object readable at 48 CSS pixels. Preserve true transparency outside the
subject. No text, letters, labels, numbers, watermark, collage, random noise,
stacked spheres, featureless plastic blobs or cropped anatomy.

## Person-word cards — boy, girl, parents, teacher

Create a friendly stylized child or adult character with a sculpted skull,
separate cheek and jaw planes, a short neck, rounded shoulders, a constructed
sweater with collar opening, shoulder seam, center seam, ribbed hem and sleeve
cuffs, articulated forearms, palms, fingers and thumbs, and shoes with an
upper, sole and stitch line. Preserve warm peach skin, a visible upper and
lower eyelid, layered iris and catchlights, brow, nose bridge, nostril shadow,
mouth corners, chin and controlled blush. Hair must be built from grouped
locks with a part and side-lock silhouette. Keep the design child-friendly and
non-photoreal. For parents, show two distinct scales and hair silhouettes
with an intentional overlap. For teacher, add small thick glasses with
frames, bridge and temples. For boy and girl, use clearly different hair
silhouettes while keeping the same lighting and material language.

## Gesture cards — hello, goodbye, wave, jump, clap, connection

Use the same person construction lock. Make the action legible from the pose
alone. Raised hands have a wrist transition, turned cuff, palm pad, four
separated fingers, a thumb and subtle joint landmarks. Hello is one open hand
held high with two small greeting sparkles. Goodbye is one open hand moving
outward with three trailing rose dots. Wave is one raised hand with two clean
curved motion arcs. Jump uses both arms raised, bent knees, lifted shoes and
small golden motion marks below the feet. Clap is a matched pair of palms
facing together with cuffs and finger overlap, with three restrained impact
marks. Connection is two hands meeting at the center with a small heart charm
behind the contact point. Do not rely on a decorative line as the only signal
of the action.

## Constructed object cards — bed, blanket, chair, table, food, water, toy, home, school, wardrobe, dress, name

Build the prop from visible primary and secondary forms. Show thickness,
attachment logic and contact shadows. Fabric has piping, seams, folds and a
directional weave suggestion. Wood has panel joins, softened edges and grain
direction. Ceramic has an outer wall, inner wall and foot ring. Architecture
has wall, roof overlap, eaves, window frame, sill, door slab and handle.
Furniture has load-bearing legs, apron, top or seat thickness and joinery. Keep
the subject subordinate to its vocabulary meaning and remove any incidental
decoration that does not explain construction.

## Symbol cards — yes, no, back, pause, energy, check, close, speaker, play, paw, sleep

Use one high-contrast tactile icon with a cast rim, inset face and bevelled
symbol. Keep the silhouette distinct at 48px and use only one or two purposeful
secondary details such as a speaker cone, paw toe separation or moon eyelash.
Avoid thin strokes that disappear after downsampling. Keep the icon centered,
fully inside the transparent canvas and aligned to the shared studio lighting.

## Acceptance checks

1. Identity is unambiguous at 48px and at 25% review zoom.
2. Person and gesture cards show neck, jaw, collar or sleeve construction and
   hand anatomy where relevant.
3. No card uses a person as decoration when the vocabulary does not teach a
   person or gesture.
4. Alpha is genuine RGBA, with zero-alpha corners and no non-zero pixel on the
   outermost edge.
5. A card is marked pass only at 90/100 or above on the V3 weighted score.
   Unrendered revisions remain pending, even when the source code is ready.
