# V3 模型设计与返工单 · 六种宠物

以下要求用于 Blender Cycles 的参数化造型。每次取一行身份、一种姿态和共同的镜头、材质及限制。小狗另见 [主稿](puppy-master.md)。项目提供的姿态图鉴用于辨认物种和动作。V3 指定的细节密度原图缺失，同色温比较使用项目的小狗、苹果、海岛和 V3 文字标准。

## Identity, construction and detail map

|Asset ID|Primary form and massing|Secondary forms|Material and local craft|
|---|---|---|---|
|puppy-master, pet-puppy|Honey-caramel standing puppy, rounded brow to cream blaze, low hanging ears, compact barrel and curled plume|Light underjaw, shaped nostrils, grouped locks on pinnae and wrist, tapered toes|Velvet undercoat, satin nose, bright iris, stitched lagoon webbing, gold paw relief with ring and buckle|
|pet-cat|Seated silver tabby, narrow ear tips and lifted ringed tail, white socks|M marking follows the forehead, paired cheek stripes, curved eyelids, white whisker pads, folded pink conchae|Soft guard hair at the cheeks, short whisker roots, fine rose webbing with rolled piping and brass slotted bell|
|pet-rabbit|Pear-shaped ivory rabbit, asymmetric spoon-shaped ears, distinct rear thigh, long ground feet and short forepaws|Inner ear fold and pink recessed skin, curved lower jaw, small incisors only in a smile, cotton tail|Cream plush, velvet ear base and cheeks, soft coral scarf with folded edges, visible knot and hanging panels|
|pet-hamster|Warm apricot dwarf hamster with continuous wide cream cheek line, small folded rounded ears, high wrists|Apricot hood softens into cream belly, nose bridge and chin, small curled fingers, tiny tail|Matte fur with broad warm bounce, peach feet, fabric bow with deep folds and cinched center|
|pet-turtle|Lime green tortoise with neck rising from a low bridge and clear belly|Curved jaw, nostrils, articulated feet, scutes arranged around a central shield, visible plastron and lip|Satin dark jade scutes with bevels, pale rim, soft skin folds, warmer chest, clear toe grooves|
|pet-bird|Golden chick with lifted crest, tapered chest, rounded wing roots, stacked flight feathers and pointed tail|Soft eye mask, upper and lower mandible, short tarsus and splayed toes|Directional sunny yellow coverts, lighter breast, orange beak and feet with wider satin reflection than the eyes|

## Pose and camera

Use the species' own master rig for all nine states. Orthographic 3/4, eye-level with slight elevation. Keep feet in the same plane and screen register as eyes open or close. Idle = attentive, happy = joyful closed eyelids, surprised = wider eyes and small open mouth, sleep = lowered head with relaxed folded body and paws. Eat = full stoneware snack bowl, wash = soap bubbles, play = seamed ball, comfort = heart, celebrate = little stars. Props must remain out of the eye and hat region. Inspection turns show the same model from front, side and back, with a face and signature detail enlarged. Only independent poses ship as sprites.

## Surface, light and format

Shape eyelids over a single glossy gradient iris, two small controlled lights, warm lower reflection. Separate the matte coat from moist nose, glossy eyes and small metal fittings. Broad warm key, cool sky fill, warm reflected edge light and contact at the actual planted limbs. Use 2048 square RGBA for a standing master and 1024 square RGBA for expressions. Render one character per frame with transparent margin. Review at full size, 50%, 25%, 48px and in play.

## Fitting the caps

Use the two shop cap meshes and their registered fabric colors. Bring the turned visor forward of the brow and fit crown diameter, height and inclination to the skull. Make the ears participate in occlusion, and let the underside shade the supporting hair. Use the same view and head transform as each awake or resting pose. Render the layers separately with real alpha, 1024 square. Test red and blue on each animal at 48px and in the wardrobe. Keep the inventory color, star, piping, seams and peak in every view.

## Negative constraints and repair

Reject stacked spheres, flat pasted blushing discs, clipped ears, detached paws, floating hats, wrong coat markings, painted-on seams, text, logos, backgrounds, random high-frequency detail or single plastic material. Preserve the correct species proportions and identity. Repair the upright sleeping pose, follow the skin with the coat markings and restore the different mandible, ear and limb structures before rendering an outfit.
