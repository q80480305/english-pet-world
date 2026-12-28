"""Small-format cards and tactile navigation symbols, sharing the R4 product studio."""

import bpy

from objects import *

key = sys.argv[1]


def stroke(points, color=lake, width=0.071, y=-0.16):
    path = [(x, y, z) for x, z in points]
    line("Round inlay", path, width, color, curved=False)
    for p in path:
        oval("Round joint", p, (width,) * 3, color)


def timber(name, dark, light, axis):
    from studio import linear
    finish = material(name, light, .71)
    nodes, links = finish.node_tree.nodes, finish.node_tree.links
    grain = nodes.new("ShaderNodeTexWave")
    grain.bands_direction = axis
    grain.inputs["Scale"].default_value = 2.1
    grain.inputs["Distortion"].default_value = 2.6
    grain.inputs["Detail"].default_value = 1
    shades = nodes.new("ShaderNodeValToRGB")
    shades.color_ramp.elements[0].color = (*linear(dark), 1)
    shades.color_ramp.elements[1].color = (*linear(light), 1)
    links.new(grain.outputs["Fac"], shades.inputs["Fac"])
    links.new(shades.outputs["Color"], nodes["Principled BSDF"].inputs["Base Color"])
    return finish


if key in ("toy", "table", "chair", "wardrobe", "bed"):
    wood = timber("Maple", "c68449", "e7ab6b", "Z")
    bark = timber("Walnut", "794124", "9a5e36", "X")


def bed():
    block("Frame", (0, 0, 0.544), (1.936, 1.154, 0.238), wood, 0.063)
    block("Quilt", (0, 0, 0.756), (1.875, 1.131, 0.282), milk, 0.125)
    block("Headboard", (0.894, 0, 0.929), (0.171, 1.213, 1.181), wood, 0.076)
    block("Pillow", (0.553, 0, 0.963), (0.468, 0.911, 0.216), milk, 0.102)
    block("Eiderdown", (-0.337, 0, 0.811), (1.282, 1.244, 0.356), blue, 0.154)
    block("Turnover", (0.164, 0, 0.925), (0.248, 1.261, 0.201), mint, 0.088)
    for x in (-.74, -.46, -.18):
        line("Quilted channel", [(x, -.62, .78), (x, -.61, .89), (x, -.54, .965), (x, -.44, .99),
                                  (x, .44, .99), (x, .54, .965), (x, .61, .89), (x, .62, .78)], .009, mint)
    for side in (-1, 1):
        line("Pillow welt", [(.32, side*.34, .963), (.36, side*.44, .963), (.72, side*.44, .963),
                             (.78, side*.34, .963)], .012, mint)
        line("Mattress cord", [(.29, side*.566, .754), (.81, side*.566, .754)], .011, lake)
        block("Headboard stile", (.881, side*.547, .94), (.192, .142, 1.24), bark, .041)
        oval("Rail dowel", (.828, side*.578, .54), (.043, .012, .043), bark)
    block("Headboard cap", (.888, 0, 1.526), (.226, 1.29, .091), wood, .04)
    for x in (-0.828, 0.828):
        for y in (-0.476, 0.476):
            block("Foot", (x, y, 0.309), (0.146, 0.146, 0.426), bark, 0.049)


def furniture(chair):
    w = 0.546 if chair else 0.921
    for s in [-1, 1]:
        block("Apron", (0, .417*s, .793), (w*1.9, .084, .186), wood, .02)
        block("Side rail", (w*.83*s, 0, .793), (.084, .84, .16), wood, .02)
        block("Foot stretcher", (w*.83*s, 0, .34), (.073, .82, .072), wood, .023)
        for t in [-1, 1]:
            oval("Apron peg", (w*.83*s, .496*t, .79), (.031, .012, .031), wood)
            block(
                "Leg",
                (w * 0.83 * s, 0.427 * t, 0.475),
                (0.129, 0.131, 0.867),
                bark,
                0.041,
                (0, -s * 0.071, 0),
            )
            if chair:
                block("Back post", (w * 0.844 * s, 0.426, 1.198), (0.126, 0.131, 1.383), wood, 0.044)
    surface = timber("Waxed top", "cb8749", "e7a663", "Y")
    block("Seat" if chair else "Top", (0, 0, 0.973), (2 * w, 1.133, 0.203), lake if chair else surface, 0.075)
    if chair:
        block("Seat pad", (0, -.083, 1.08), (.963, .846, .102), mint, .048)
        for h in [1.473, 1.769]:
            for side in (-1, 1):
                face_disc("Brass peg", (side * .456, .328, h), .033, .024, gold)
            block("Back slat", (0, 0.413, h), (1.108, 0.149, 0.246), mint, 0.062)
    else:
        for y in [-0.192, 0.192]:
            line("Board join", [(-0.867, y, 1.076), (0.867, y, 1.076)], 0.009, bark)
        line("Table edge", [(-0.78, -0.55, 1.09), (0.78, -0.55, 1.09)], 0.018, milk)


def house():
    block("House", (0, 0, 0.721), (1.619, 0.896, 1.211), cream, 0.056)
    for s in (-1, 1):
        block("Roof", (0.464 * s, 0, 1.54), (1.154, 1.122, 0.195), red, 0.053, (0, s * 0.543, 0))
        for row in range(3):
            offset = .157 + row * .324
            for column in range(5):
                block("Overlapping clay tile", (s * offset, (column - 2) * .223, 1.953 - .602 * offset),
                      (.421, .218, .071), red, .025, (0, s * .543, 0))
        block("Rafter", (.464 * s, -.565, 1.54), (1.149, .069, .103), wood, .026, (0, s * .543, 0))
        block("Window trim", (.526 * s, -.452, .844), (.417, .098, .496), wood, .029)
        block("Cross sash", (.526 * s, -.536, .895), (.346, .046, .033), milk, .009)
        block("Door jamb", (.254 * s, -.493, .564), (.051, .128, .928), wood, .014)
        block("Window", (0.526 * s, -0.468, 0.844), (0.346, 0.113, 0.409), blue, 0.043)
        block("Sill", (0.526 * s, -0.541, 0.616), (0.411, 0.154, 0.072), wood, 0.02)
        block("Sash", (0.526 * s, -0.538, 0.841), (0.031, 0.056, 0.399), milk, 0.012)
    solid(
        "Gable",
        [(x, y, z) for y in [0.441, -0.441] for x, z in [(-0.803, 1.29), (0.803, 1.29), (0, 1.839)]],
        cream,
        0.018,
    )
    block("Ridge cap", (0, 0, 1.966), (.142, 1.157, .123), red, .045)
    block("Lintel", (0, -.498, 1.043), (.592, .143, .075), wood, .021)
    block("Door light", (0, -.55, .823), (.338, .046, .225), blue, .02)
    block("Raised panel", (0, -.545, .354), (.342, .037, .197), mint, .017)
    block("Door", (0, -0.472, 0.57), (0.49, 0.146, 0.918), lake, 0.057)
    block("Step", (0, -0.586, 0.129), (0.674, 0.331, 0.123), wood, 0.047)
    face_disc("Handle", (0.142, -0.56, 0.549), 0.045, 0.043, gold)
    if key == "school":
        for side in (-1, 1):
            block("Classroom wing", (side * .973, .037, .587), (.409, .736, .937), wood, .026)
            block("Wing eave", (side * .985, .037, 1.082), (.495, .838, .104), navy, .033)
            for level in (.41, .798):
                block("School window", (side * .984, -.352, level), (.264, .064, .278), blue, .018)
                block("Mullion", (side * .984, -.393, level), (.029, .036, .276), cream, .008)
        face_disc("Clock", (0, -0.462, 1.39), 0.217, 0.071, navy)
        face_disc("Dial", (0, -0.509, 1.39), 0.176, 0.044, milk)
        stroke([(0, 1.512), (0, 1.39), (0.101, 1.39)], navy, 0.017, -0.548)
        stroke([(0, 1.819), (0, 2.157)], wood, 0.026, 0)
        block("Flag", (0.172, 0, 2.091), (0.344, 0.058, 0.169), blue, 0.024)
    else:
        block("Chimney", (-.566, .185, 1.683), (.224, .252, .523), bark, .022)
        block("Chimney pot", (-.566, .185, 1.944), (.278, .306, .092), wood, .024)
        badge(0, -0.481, 1.375, 0.214, red, True)


def collection():
    block("Chest", (0, 0, .639), (1.818, .996, .948), wood, .082)
    block("Top opening", (0, 0, 1.105), (1.67, .861, .06), bark, .027)
    block("Open lid", (0, .458, 1.466), (1.825, .171, .852), bark, .059, (-.161, 0, 0))
    block("Velvet lining", (0, .355, 1.474), (1.618, .051, .651), lake, .022, (-.161, 0, 0))
    for height in (.247, .99):
        block("Chest rail", (0, 0, height), (1.873, 1.055, .119), bark, .024)
    for side in (-1, 1):
        block("Brass strap", (.697 * side, -.531, .622), (.139, .059, .906), gold, .017)
        for height in (.283, .926):
            face_disc("Rivet", (.697 * side, -.575, height), .032, .027, cream)
        face_disc("Token rim", (.508 * side, -.052, 1.237), .237, .117, gold)
        face_disc("Token face", (.508 * side, -.125, 1.237), .196, .034, sun)
    badge(0, -.163, 1.372, .374, sun)
    block("Latch plate", (0, -.552, .748), (.369, .104, .393), gold, .052)
    face_disc("Keyhole", (0, -.616, .794), .069, .042, bark)
    block("Slot", (0, -.622, .715), (.07, .04, .134), bark, .012)


def blocks():
    enamel = [timber("Blue stain", "2076ba", "479dde", "Y"),
              timber("Cherry stain", "c63442", "ea5a56", "Y"),
              timber("Honey stain", "eda027", "ffcb54", "Y")]
    for i, (x, z, color) in enumerate([(-0.436, 0.548, blue), (0.436, 0.548, red), (0, 1.395, sun)]):
        block("Wooden toy", (x, 0, z), (0.861, 0.831, 0.832), enamel[i], 0.106)
        block("Recessed panel", (x, -0.421, z), (0.667, 0.05, 0.664), milk, 0.025)
        for side in (-1, 1):
            block("Side rail", (x + .345 * side, -.43, z), (.052, .067, .726), wood, .016)
            block("End rail", (x, -.43, z + .34 * side), (.659, .067, .052), wood, .016)
            for end in (-1, 1):
                face_disc("Corner dowel", (x + .343 * side, -.466, z + .338 * end), .023, .016, bark)
        if i == 1:
            face_disc("Round peg", (x, -.477, z), .213, .072, color)
        else:
            badge(x, -.482, z, .244, color, i == 0)


def drop():
    water = material("Clear azure", "139fed", .14)
    rim = material("Refracted edge", "68e2ff", .21)

    def surface(u, v):
        radius = .94 * sin(pi * u) ** .58 * (1 - .79 * u)
        angle = 2 * pi * v
        return radius * cos(angle), .84 * radius * sin(angle), .14 + 1.906 * u

    grid("Water", 96, 96, surface, water, True)
    for side in (-1, 1):
        edge = .75 + side * .192
        line("Reflected rim", [surface(.035 + j * .014, edge) for j in range(58)], .015, rim)
    line("Lower caustic", [surface(.064 + .124 * t ** 2, .75 + .146 * t)
                            for t in [i / 22 for i in range(-22, 23)]], .033, rim)
    line("Window reflection", [surface(.388 + j * .011, .62 + .038 * sin(j * pi / 37)) for j in range(20)], .032, milk)
    for radius in (.68, .95):
        ring(0, 0, .133, radius, .027, rim, .43)


def food():
    glaze = material("Seafoam porcelain", "45bdaa", .24)
    loft("Plate", [(.121, 0, 0, .53, .42), (.17, 0, 0, .68, .56),
                   (.348, 0, 0, 1.026, .85), (.46, 0, 0, 1.081, .905),
                   (.492, 0, 0, 1.026, .854), (.336, 0, 0, .81, .681),
                   (.294, 0, 0, 0, 0)], glaze)
    ring(0, 0, .46, 1.045, .033, cream, .839)
    ring(0, 0, .148, .56, .042, glaze, .825)
    rice = material("Steamed rice", "f9e3b9", .77)
    oval("Rice", (-.311, .061, .55), (.552, .519, .471), rice)
    for level, count in enumerate((12, 10, 7, 4)):
        angle = .35 + .309 * level
        for index in range(count):
            azimuth = 2 * pi * (index + .5 * level) / count
            x = -.311 + .548 * cos(azimuth) * cos(angle)
            y = .061 + .519 * sin(azimuth) * cos(angle)
            oval("Rice grain", (x, y, .55 + .47 * sin(angle)), (.075, .039, .037), milk,
                 (0, .19, azimuth + 1.16))
    for j in range(3):
        x = .498 + .172 * cos(j * 2.094)
        y = .26 + .141 * sin(j * 2.094)
        sweep("Stem", [(x, y, .354), (x, y, .589), (x, y, .718)], [.041, .074, .096], mint)
        oval("Floret", (x, y, .746), (.185, .167, .17), leaf)
        for k in range(5):
            oval("Buds", (x + .119 * cos(k * 1.257), y + .104 * sin(k * 1.257), .817),
                 (.093, .085, .096), leaf)
    oval("Egg", (.349, -.269, .607), (.518, .369, .099), milk)
    oval("Yolk", (.341, -.253, .705), (.214, .209, .119), sun)
    for j in range(3):
        x = -.648 + j * .236
        oval("Tomato", (x, -.487, .596), (.126,) * 3, red)
        for k in range(3):
            oval("Calyx", (x, -.487, .719), (.065, .019, .013), leaf, (0, 0, k * pi / 3))


def wardrobe():
    block("Case", (0, 0, 1), (1.627, 0.785, 1.844), wood, 0.105)
    for side in [-1, 1]:
        block("Door", (side * 0.378, -0.414, 1), (0.723, 0.111, 1.614), lake, 0.05)
        block("Panel", (side * 0.378, -0.473, 1.107), (0.547, 0.043, 1.132), mint, 0.021)
        face_disc("Knob", (side * 0.131, -0.528, 0.973), 0.061, 0.07, gold)
        block("Foot", (side * 0.643, -0.173, 0.081), (0.152, 0.261, 0.161), bark, 0.03)
    block("Cornice", (0, 0, 1.94), (1.767, 0.886, 0.168), cream, 0.064)
    for side in [-1, 1]:
        center = side * .378
        for level in (.405, 1.583):
            block("Hinge barrel", (side * .747, -.486, level), (.053, .071, .182), gold, .022)
            block("Hinge leaf", (side * .694, -.486, level), (.094, .033, .091), gold, .012)
        for edge in (-1, 1):
            block("Raised stile", (center + .282 * edge, -.507, 1.107), (.053, .075, 1.207), lake, .018)
            block("Panel rail", (center, -.507, 1.107 + .576 * edge), (.545, .075, .056), lake, .018)
        block("Lower panel", (center, -.477, .366), (.514, .041, .164), mint, .019)
    block("Base moulding", (0, -.029, .152), (1.705, .89, .112), bark, .034)


def peach_skin(color):
    skin = material("Peach", color, .54)
    shader = skin.node_tree.nodes["Principled BSDF"]
    shader.inputs["Subsurface Weight"].default_value = .23
    shader.inputs["Subsurface Scale"].default_value = .045
    shader.inputs["Subsurface Radius"].default_value = (1.0, .44, .26)
    return skin


def knit(name, color):
    fabric = material(name, color, .89, velvet=.32)
    nodes, links = fabric.node_tree.nodes, fabric.node_tree.links
    rib = nodes.new("ShaderNodeTexWave")
    rib.bands_direction = "X"
    rib.inputs["Scale"].default_value = 5
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .17
    bump.inputs["Distance"].default_value = .012
    # Shade the recessed channels as well as the raised yarn at icon sizes.
    shader = nodes["Principled BSDF"]
    yarn = tuple(shader.inputs["Base Color"].default_value)
    rib_color = nodes.new("ShaderNodeMixRGB")
    rib_color.inputs[1].default_value = tuple(c * .72 for c in yarn[:3]) + (1,)
    rib_color.inputs[2].default_value = yarn
    links.new(rib.outputs["Fac"], rib_color.inputs[0])
    links.new(rib_color.outputs[0], shader.inputs["Base Color"])
    links.new(rib.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], nodes["Principled BSDF"].inputs["Normal"])
    return fabric


def cheek_tint(skin):
    face = skin.copy()
    nodes, links = face.node_tree.nodes, face.node_tree.links
    shader = nodes['Principled BSDF']
    coords = nodes.new('ShaderNodeTexCoord')
    color = shader.inputs['Base Color'].default_value[:]
    for side in (-1, 1):
        distance = nodes.new('ShaderNodeVectorMath')
        distance.operation = 'DISTANCE'
        links.new(coords.outputs['Generated'], distance.inputs[0])
        distance.inputs[1].default_value = (.5 + side * .30, .116, .39)
        tint = nodes.new('ShaderNodeMapRange')
        tint.interpolation_type = 'SMOOTHSTEP'
        tint.inputs['From Max'].default_value = .135
        links.new(distance.outputs['Value'], tint.inputs['Value'])
        mix = nodes.new('ShaderNodeMixRGB')
        links.new(tint.outputs[0], mix.inputs[0])
        mix.inputs[1].default_value = (1, .22, .18, 1)
        if side < 0:
            mix.inputs[2].default_value = color
        else:
            links.new(color, mix.inputs[2])
        color = mix.outputs[0]
    links.new(color, shader.inputs['Base Color'])
    return face


def person(girl, x=0, z=1.296, r=0.618):
    adult = key == "parents"
    scale = .91 if adult else r / .618
    skin = peach_skin("f5bb85")
    warm_skin = material("Warm skin", "eaa676", 0.73)
    skin_shadow = material("Skin shadow", "d98b6c", 0.77)
    hair = bark if girl else material("Chestnut", "5d3130", 0.68)
    # A separate neck, jaw plane and chin stop the person from reading as a
    # single head sphere.  These forms sit behind the face and sweater collar,
    # so the silhouette stays compact at the 48px card size.
    oval("Neck", (x, -0.03 * r, z - 0.56 * r), (0.215 * r, 0.23 * r, 0.31 * r), skin)
    oval("Hair", (x, 0, z + 0.109 * r), (r * 1.025, 0.79 * r, 1.057 * r), hair)
    oval("Cheeks", (x, -0.289 * r, z), (r * 0.934, 0.771 * r, r * 0.95), cheek_tint(skin))
    oval("Jaw plane", (x, -0.42 * r, z - 0.25 * r), (0.68 * r, 0.33 * r, 0.31 * r), skin_shadow)
    oval("Chin", (x, -0.74 * r, z - 0.344 * r), (0.235 * r, 0.072 * r, 0.115 * r), warm_skin)
    for s in [-1, 1]:
        oval("Ear", (x + s * r * 0.923, -0.373 * r, z - 0.059 * r), (0.172 * r, 0.164 * r, 0.209 * r), skin)
        ear_x = x + s * .954 * r
        oval("Ear concha", (ear_x, -.517 * r, z - .059 * r), (.086 * r, .034 * r, .126 * r), skin_shadow)
        line("Inner ear fold", [(ear_x + s * dx * r, -.55 * r, z + dz * r)
                                for dx, dz in [(-.032, -.018), (.021, .006), (.044, -.043), (.006, -.088)]],
             .016 * r, warm_skin)
        if girl and not adult:
            for lock in (-1, 1):
                sweep("Tapered pigtail", [
                    (x + s * .79 * r, -.09 * r, z + .56 * r),
                    (x + s * 1.046 * r, -.065 * r, z + .522 * r),
                    (x + s * (1.08 + .06 * lock) * r, -.08 * r, z + .21 * r),
                    (x + s * (1.235 + .12 * lock) * r, -.055 * r, z + (.09 + .055 * lock) * r),
                    (x + s * (1.204 + .12 * lock) * r, -.083 * r, z + (.038 + .055 * lock) * r)],
                    [.106 * r, .233 * r, .151 * r, .083 * r, .012 * r], hair)
            oval("Hair tie", (x + s * r * 0.817, -0.319 * r, z + 0.57 * r), (0.132 * r,) * 3, red)
        eye_x = x + s * .336 * r
        iris = material("Honey iris", "854528", .29)
        oval("Sclera", (eye_x, -1.006 * r, z), (.127 * r, .071 * r, .147 * r), milk)
        oval("Iris", (eye_x, -1.044 * r, z), (.101 * r, .058 * r, .134 * r), iris)
        oval("Pupil", (eye_x, -1.078 * r, z + .018 * r), (.079 * r, .035 * r, .099 * r), navy)
        oval("Window glint", (eye_x - .031 * r, -1.11 * r, z + .059 * r), (.033 * r,) * 3, milk)
        line("Upper eyelid", [(eye_x + s * dx * r, depth * r, z + dz * r)
                              for dx, depth, dz in [(-.124, -1.041, .045), (-.056, -1.06, .129),
                                                    (.052, -1.051, .135), (.129, -1.008, .054)]], .021 * r, hair)
        line("Lower eyelid", [(eye_x + s * dx * r, depth * r, z + dz * r)
                              for dx, depth, dz in [(-.11, -1.035, -.065), (0, -1.039, -.143),
                                                    (.115, -1.005, -.068)]], .014 * r, warm_skin)
        inner, outer = (.356, .197) if key == "sad" else (.239, .254)
        line("Brow", [(x + s * .207 * r, -1.022 * r, z + inner * r),
                      (x + s * .328 * r, -.999 * r, z + (.045 + (inner + outer) / 2) * r),
                      (x + s * .464 * r, -.934 * r, z + outer * r)], .027 * r, hair)
        if key == "sad":
            water = material("Tear meniscus", "69c4e3", .13)
            length = .329 if s < 0 else .256
            def tear_point(t):
                offset = .355 + .042 * t
                down = .119 + (length - .119) * t
                depth = .289 + .771 * (1 - (offset / .934)**2 - (down / .95)**2)**.5
                return (x + s * offset * r, -(depth + .018 + .019 * (1 - t)) * r, z - down * r)

            sweep("Tear track", [tear_point(t) for t in (0, .34, .72, 1)],
                  [.028 * r, .035 * r, .061 * r, .048 * r], water)
            tx, ty, tz = tear_point(.94)
            oval("Droplet", (tx, ty, tz), (.063 * r, .052 * r, .07 * r), water)
            oval("Wet glint", (tx - .018 * r, ty - .049 * r, tz + .018 * r), (.016 * r,) * 3, milk)
    oval("Nose bridge", (x, -0.999 * r, z - 0.123 * r), (0.077 * r, 0.044 * r, 0.095 * r), warm_skin)
    oval("Nose tip", (x, -1.027 * r, z - 0.162 * r), (0.069 * r, 0.033 * r, 0.047 * r), material("Nose rose", "c98267", 0.59))
    line("Nostril shadow", [(x - 0.036 * r, -1.061 * r, z - 0.178 * r), (x, -1.073 * r, z - 0.191 * r), (x + 0.036 * r, -1.061 * r, z - 0.178 * r)], 0.009 * r, skin_shadow)
    part = .17 if girl else -.18
    for endpoint, height in [(-.831, .214), (-.562, .404), (-.166, .521), (.307, .468), (.784, .236)]:
        tip = -endpoint if girl else endpoint
        sweep("Swept fringe", [
            (x + part * r, -.39 * r, z + .98 * r),
            (x + (.26 * part + .57 * tip) * r, -.63 * r, z + .813 * r),
            (x + .87 * tip * r, -.781 * r, z + (.175 + height) * r),
            (x + tip * r, -(.94 - .28 * abs(tip)) * r, z + height * r)],
            [.108 * r, .242 * r, .164 * r, .014 * r], hair, flatten=.77)
    smile = -1 if key == "sad" else 1
    line(
        "Mouth",
        [
            (x + t * 0.186 * r, -0.999 * r, z + (-0.402 + smile * (t * t - 0.5) * 0.107) * r)
            for t in (-1, 0, 1)
        ],
        0.028 * r,
        navy,
    )
    yarn = "da5960" if girl else "317bb3"
    top = knit("Knitted cotton", "168f85" if key == "teacher" else yarn)
    trousers = material("Denim", "334769", .85)
    trim = cream if girl else milk
    jumping = key == "jump"
    base = .19 if jumping else 0
    waist = .64 if adult else base + .49 * scale
    shoulder = z - .66 * r
    loft("Sweater", [
        (waist-.06*scale, x, 0, .31*scale, .19*scale),
        (waist, x, 0, .39*scale, .23*scale),
        (waist+.09*scale, x, 0, .38*scale, .24*scale),
        (shoulder, x, 0, .40*scale, .25*scale),
        (shoulder+.09*scale, x, 0, .23*scale, .19*scale),
    ], top)
    for height, radius, thread in [(.012, .022, trim), (.062, .011, trim)]:
        ring(x, 0, waist + height * scale, .383 * scale, radius * scale, thread, .616)
    for side in (-1, 1):
        line("Raglan seam", [(x + side * .156 * scale, -.184 * scale, shoulder + .018 * scale),
                              (x + side * .31 * scale, -.163 * scale, shoulder - .109 * scale),
                              (x + side * .375 * scale, -.112 * scale, shoulder - .201 * scale)],
             .009 * scale, trim)
    for side in (-1, 1):
        oval("Peter Pan collar", (x+side*.13*scale,-.241*scale,z-.89*r), (.143*scale,.05*scale,.083*scale), trim, (0,-side*.36,0))
        knee = x + side*.17*scale
        foot = x + side*(.39 if jumping else .195)*scale
        ankle = base + (.23 if jumping else .15)*scale
        bend = 0
        if jumping and side == 1:
            ankle += .141 * scale
            bend = .144 * scale
        sweep("Trouser leg", [(knee, 0, waist + .07 * scale),
              (knee + bend, -bend, waist - .09 * scale), (foot, 0, ankle)],
              [.155 * scale, .14 * scale, .113 * scale], trousers)
        oval("Trainer sole", (foot,-.075*scale,ankle-.09*scale), (.158*scale,.234*scale,.06*scale), milk)
        oval("Trainer upper", (foot,-.075*scale,ankle-.025*scale), (.153*scale,.23*scale,.1*scale), red if jumping else bark)
        for height in (.01,.05):
            line("Laces", [(foot+d*.074*scale,-.25*scale,ankle+height*scale) for d in (-1,1)], .012*scale, milk)
        raised = jumping or (side == 1 and key in ("hello", "teacher", "wave", "goodbye"))
        reach = .88 if raised else .51
        lift = {"hello": .27, "wave": .07, "teacher": .16, "goodbye": -.13}
        palm_z = z + lift.get(key, .14) * scale if raised else waist + .015 * scale
        carrying = side == -1 and key in ("teacher", "goodbye")
        if carrying:
            reach = (.777 if key == "teacher" else .57) / scale
            palm_z = .68
        if adult and side*x < 0:
            reach = .446 / scale
            palm_z = .715
        wrist = (x+side*reach*scale,-.15*scale,palm_z+(-.12 if raised else .11)*scale)
        elbow = (x+side*(.75 if raised else .49)*scale,-.065*scale,shoulder+(.07 if raised else -.11)*scale)
        start = (x+side*.25*scale,0,shoulder-.04*scale)
        sweep("Shaped sleeve", [start,elbow,wrist], [.158*scale,.135*scale,.099*scale], top)
        oval("Ribbed cuff", wrist, (.108*scale,.109*scale,.052*scale), trim)
        joined = adult and side * x < 0
        hand_x = -.766 if key == "teacher" and carrying else wrist[0]
        hand_y = -.217 if carrying else wrist[1]
        if joined:
            hand_x = -.023 * side
            hand_y -= side * .047
        palm = (hand_x, hand_y, palm_z)
        if carrying or joined:
            sweep("Wrist", [wrist, palm], [.069 * scale, .083 * scale], skin)
        oval("Palm", palm, (.106 * scale, .075 * scale, .107 * scale), skin)
        if carrying:
            for finger in range(4):
                if key == "teacher":
                    h = .604 + .039 * finger
                    grip = [(-.808, -.17, h), (-.777, -.249, h), (-.691, -.239, h + .009)]
                else:
                    fx = -.628 + .039 * finger
                    grip = [(fx, -.147, .702), (fx, -.236, .714), (fx, -.246, .661), (fx, -.21, .641)]
                sweep("Curled finger", grip, [.022] * len(grip), skin)
                oval("Finger pad", grip[-1], (.021,) * 3, skin)
            oval("Opposing thumb", (hand_x + .066, -.257, .714), (.055, .036, .027), skin)
        elif joined:
            for finger in range(3):
                oval("Clasped fingers", (hand_x + side * .062, hand_y - .059, palm_z - .046 + .032 * finger),
                     (.057, .025, .019), skin)
        else:
            direction = 1 if raised else -1
            oval("Thumb", (hand_x - side * .093 * scale, hand_y - .038 * scale, palm_z),
                 (.041 * scale, .047 * scale, .073 * scale), skin, (0, -side * .45, 0))
            for finger, length in enumerate((.138, .161, .146, .105)):
                offset = (finger - 1.5) * .051 * scale
                spread = 1.69 if raised else 1.04
                reach = length * scale * (1 if raised else .51)
                root = (hand_x + offset, hand_y, palm_z + direction * .063 * scale)
                joint = (hand_x + offset * (1 + spread) / 2, hand_y - .015 * scale, root[2] + direction * reach * .58)
                tip = (hand_x + offset * spread, hand_y - .031 * scale, root[2] + direction * reach)
                sweep("Finger", [root, joint, tip], [.03 * scale, .026 * scale, .022 * scale], skin)
                oval("Fingertip", tip, (.022 * scale,) * 3, skin)
    if adult:
        if girl:
            oval("Chignon", (x-.21,.05,z+.41), (.187,.15,.162), hair)
            ring(x-.21,.05,z+.37,.168,.021,gold)
        else:
            for side in (-1,1):
                sweep("Moustache", [(x,-.454,z-.098),(x+.065*side,-.443,z-.107),(x+.127*side,-.416,z-.135)], [.02,.041,.003], hair)
        line("Shirt placket", [(x,-.225,waist+.035),(x,-.235,z-.43)],.014,trim)
        for n in range(3):
            oval("Button", (x,-.241,waist+.11+n*.12), (.026,.014,.026), gold)
    else:
        badge(x,-.245*scale,waist+.185*scale,.094*scale,sun)
    if key == "teacher":
        for s in [-1, 1]:
            line(
                "Glasses",
                [
                    (x + s * 0.212 * scale + 0.16 * scale * cos(a * pi / 12), -0.683 * scale, z + 0.141 * scale * sin(a * pi / 12))
                    for a in range(24)
                ],
                0.021,
                navy,
                True,
            )
        block("Textbook binding", (-.575,-.055,.625), (.51,.12,.651), bark,.034)
        block("Bound pages", (-.575,-.119,.625), (.465,.059,.598), milk,.02)
        block("Book cover", (-.575,-.162,.625), (.51,.035,.65), red,.015)
        block("Book spine", (-.804,-.133,.625), (.066,.15,.651), bark,.025)
        for h in (.38,.865):
            block("Spine band", (-.804,-.14,h), (.07,.16,.034), gold,.012)
        block("Title label", (-.558,-.187,.795), (.284,.017,.087), cream,.008)
        stroke([(x - 0.052 * scale, z), (x + 0.052 * scale, z)], navy, 0.02 * scale, -0.682 * scale)
    if key == "jump":
        for s in (-1, 1):

            stroke([(x + s * 0.683 * scale, 0.118), (x + s * 0.731 * scale, 0.281 * scale)], sun, 0.037 * scale)
    if key == "wave":
        for radius in (.36, .50):
            arc = [(.78 + radius*cos(i*.15), -.26, 1.55 + radius*sin(i*.15)) for i in range(-3,7)]
            line("Hand motion", arc, .039, sun)
    if key == "hello":
        block("Greeting bubble", (-.951,-.13,1.94), (.68,.2,.49), lake,.097)
        sweep("Speech tail", [(-.78,-.13,1.79),(-.74,-.13,1.65),(-.68,-.13,1.58)], [.11,.074,.005], lake)
        for i in (-1,0,1):
            oval("Speech dot", (-.95+i*.17,-.236,1.94), (.058,.034,.058), milk)
    if key == "goodbye":
        block("Travel bag", (-.57,-.185,.319), (.62,.35,.51), wood,.075)
        line("Handle", [(-.68,-.19,.55),(-.65,-.19,.68),(-.49,-.19,.68),(-.46,-.19,.55)],.035,bark)
        for offset in (-.18,.18):
            block("Leather strap", (-.57+offset,-.19,.319), (.064,.38,.528), bark,.028)
            block("Clasp", (-.57+offset,-.39,.37), (.089,.031,.093), gold,.012)
        stroke([(.6,.61),(1.22,.61)],lake,.058)
        stroke([(.99,.82),(1.22,.61),(.99,.40)],lake,.058)


def hands():
    skin = peach_skin("f3ad76")
    nail = material("Nail", "ffd6c2", .32)
    sleeve = knit("Blue fleece", "2874bc")
    clapping = key == "clap"
    for side in (-1, 1):
        # Local coordinates point from each wrist to the fingertips.
        tilt = .48 if clapping else 1.12
        wrist_x, wrist_z = (.615, .522) if clapping else (.956, .54)

        def hand_point(along, across=0, depth=0):
            return (side * (wrist_x - along * sin(tilt) + across * cos(tilt)),
                    depth, wrist_z + along * cos(tilt) + across * sin(tilt))

        sweep("Cotton sleeve", [hand_point(-.34), hand_point(-.19), hand_point(.01)],
              [.228, .213, .175], sleeve, flatten=.79)
        for offset, radius, fabric in [(-.096, .227, lake), (-.061, .224, mint), (-.026, .215, lake)]:
            oval("Ribbed cuff", hand_point(offset), (radius, .17, .045), fabric, (0, -side * tilt, 0))
        oval("Palm", hand_point(.247), (.231, .137, .319), skin, (0, -side * tilt, 0))
        for j, length in enumerate((.51, .62, .56, .429)):
            lateral = (j - 1.5) * .107
            start = hand_point(.404, lateral)
            joint = hand_point(.404 + .53 * length, lateral * 1.16, -.027)
            tip = hand_point(.404 + length, lateral * 1.23 + (.082 if not clapping else 0), -.043 + side * .055)
            distal = tuple(.45 * a + .55 * b for a, b in zip(joint, tip))
            sweep("Finger", [start, joint, distal, tip], [.069, .064, .055, .049], skin)

            oval("Fingertip", tip, (.05, .05, .054), skin)
            oval("Nail", (tip[0], tip[1] - .046, tip[2]), (.029, .009, .039), nail, (0, -side * tilt, 0))
        # Roll the thumb toward the viewer and bend the distal joint inward.
        thumb = [hand_point(.124, .081, -.026), hand_point(.231, .151, -.049),
                 hand_point(.349, .251, -.102), hand_point(.476, .285, -.149)]
        sweep("Thumb", thumb, [.103, .113, .081, .062], skin)
        oval("Thumb tip", thumb[-1], (.063,) * 3, skin)
        tx, ty, tz = hand_point(.459, .281, -.149)
        oval("Thumbnail", (tx, ty - .059, tz), (.036, .012, .047), nail,
             (0, side * (.26 - tilt), 0))
        oval("Fleece lining", hand_point(.003), (.19, .156, .029), cream,
             (0, -side * tilt, 0))
        for offset in (-.26, -.207):
            oval("Sleeve stripe", hand_point(offset), (.225, .187, .012), cream,
                 (0, -side * tilt, 0))
    if clapping:
        for side in (-1, 0, 1):
            stroke([(side * .218, 1.658), (side * .354, 1.885)], sun, .048)
    else:
        badge(0, -.054, 1.389, .524, red, True)
        line("Heart glint", [(-.355, -.190, 1.531), (-.327, -.190, 1.638),
                              (-.239, -.190, 1.672)], .021, milk)


def blanket():
    wool = material("Blueberry wool", "5365bd", .91, velvet=.32)
    binding = material("Lavender binding", "acb7ff", .74, velvet=.19)
    # Fold a single quilt over itself, leaving the bound edge towards the viewer.
    def surface(u, v):
        x = 1.904 * (v - .5)
        if u < .41:
            y, z = -.673 + 2.8 * u, .454
        elif u <= .59:
            angle = pi * (u - .41) / .18
            y, z = .475 + .22 * sin(angle), .68 - .226 * cos(angle)
        else:
            y, z = .475 - 2.53 * (u - .59), .906
        quilt = .049 * sin(5 * pi * v) ** 2 * sin(8 * pi * u) ** 2
        return x, y + .031 * cos(5 * x), z + quilt - .069 * x ** 4

    cloth = grid("Quilted throw", 104, 80, surface, wool)
    shell = cloth.modifiers.new("Batting", "SOLIDIFY")
    shell.thickness = .389
    shell.offset = 0
    bevel = cloth.modifiers.new("Soft edge", "BEVEL")
    bevel.width = .094
    bevel.segments = 5
    for end in (0, 1):
        edge = [surface(end, j / 64) for j in range(65)]
        line("Satin bound edge", [(x, y - .027, z) for x, y, z in edge], .072, binding)
    for v in (.095, .905):
        stitch = []
        for j in range(49):
            x, y, z = surface(.61 + .39 * j / 48, v)
            stitch.append((x, y, z + .195))
        line("Quilt border", stitch, .021, cream)
    for j in range(16):
        x, y, z = surface(0, .055 + .89 * j / 15)
        line("Knotted fringe", [(x, y - .042, z), (x, y - .112, z - .045),
                                (x + .021, y - .124, z - .147)], .019, binding)
    badge(0, -.643, .885, .191, red, True)


def dress():
    silk = material("Coral twill", "df3151", .59, velvet=.19)
    lining = material("Lining", "902340", .75)

    def skirt(u, v):
        angle = 2 * pi * v
        flare = .383 + .419 * u + .071 * u * sin(10 * angle)
        return (flare * cos(angle), .55 * flare * sin(angle),
                1.003 - .769 * u + .031 * u * cos(10 * angle))

    fabric = grid("Pleated skirt", 32, 144, skirt, silk, True)
    fabric.modifiers.new("Turned hem", "SOLIDIFY").thickness = .026
    for level in (.898, .957):
        border = []
        for j in range(144):
            x, y, z = skirt(level, j / 144)
            border.append((x * 1.046, y * 1.075, z))
        line("Hem piping", border, .014, cream, True)
    block("Fitted bodice", (0, 0, 1.285), (.845, .442, .714), silk, .153)
    for side in (-1, 1):
        oval("Gathered sleeve", (.485 * side, 0, 1.438), (.239, .228, .263), silk, (0, -.57 * side, 0))
        oval("Sleeve binding", (.594 * side, 0, 1.292), (.212, .21, .059), cream, (0, -.57 * side, 0))
        oval("Collar", (.13 * side, -.214, 1.57), (.161, .042, .098), milk, (0, -.37 * side, 0))
    oval("Neck opening", (0, -.071, 1.645), (.215, .125, .038), lining)
    ring(0, -.071, 1.659, .211, .024, cream, .61)
    block("Sash", (0, 0, 1.016), (.869, .502, .126), cream, .05)
    badge(0, -.286, 1.016, .134, sun)
    for z in (1.254, 1.391):
        oval("Pearl button", (0, -.23, z), (.034, .024, .034), milk)


def symbol():
    face_disc("Cast rim", (0, 0, 1), 0.964, 0.203, gold)
    face_disc("Inset", (0, -0.123, 1), 0.881, 0.117, red if key in ("close", "no") else lake)
    # A second shallow rim gives the icon face a manufactured inset instead of
    # a flat colored disc.  It remains thick enough to survive 48px display.
    rim = [(.834*cos(i*pi/32), -.19, 1+.834*sin(i*pi/32)) for i in range(64)]
    line("Inset piping", rim, .015, cream if key in ("close", "no") else mint, True)
    paths = {
        "yes": [[(-0.54, 1), (-0.166, 0.621), (0.546, 1.424)]],
        "no": [[(-0.384, 0.61), (0.384, 1.39)], [(-0.384, 1.39), (0.384, 0.61)]],
        "back": [[(-0.512, 1), (0.51, 1)], [(0, 1.49), (-0.512, 1), (0, 0.51)]],
        "pause": [[(-0.235, 0.553), (-0.235, 1.447)], [(0.235, 0.553), (0.235, 1.447)]],
        "energy": [[(-0.068, 0.415), (0.356, 1.115), (-0.303, 0.999), (0.083, 1.618)]],
    }
    paths["check"] = paths["yes"]
    paths["close"] = paths["no"]
    for path in paths.get(key, []):
        stroke(path, milk, 0.104, -0.234)
    if key == "speaker":
        block("Driver", (-0.479, -0.262, 1), (0.281, 0.136, 0.422), milk, 0.058)
        solid(
            "Cone",
            [
                (x, y, z)
                for y in [-0.19, -0.32]
                for x, z in [(-0.439, 0.84), (-0.042, 0.491), (-0.042, 1.509), (-0.439, 1.16)]
            ],
            milk,
            0.042,
        )
        for r in [0.341, 0.569]:
            line(
                "Sound wave",
                [(r * cos(t * 0.171), -0.249, 1 + r * sin(t * 0.171)) for t in range(-5, 6)],
                0.056,
                milk,
            )
        block("Horn bezel", (-.055, -.297, 1), (.092, .157, 1.025), cream, .043)
        block("Magnet band", (-.454, -.338, 1), (.051, .037, .403), gold, .016)
        for z in (.899, 1, 1.101):
            face_disc("Vent", (-.543, -.338, z), .023, .021, bark)
    if key == "play":
        solid(
            "Triangle",
            [(x, y, z) for y in [-0.166, -0.329] for x, z in [(-0.307, 0.461), (0.575, 1), (-0.307, 1.539)]],
            milk,
            0.059,
        )
        solid("Amber inlay", [(x, y, z) for y in (-.324, -.358)
              for x, z in [(-.216, .628), (.387, 1), (-.216, 1.372)]], sun, .016)
    if key == "paw":
        for j in range(4):
            oval(
                "Toe",
                (0.512 * sin(j - 1.5), -0.222, 1.161 + 0.349 * cos(j - 1.5)),
                (0.136, 0.079, 0.164),
                cream,
            )
        def pad(u, v):
            angle = 2 * pi * v
            radius = sin(pi * u) * (1 + .16 * cos(3 * angle))
            return (.411 * radius * sin(angle), -.236 + .115 * cos(pi * u),
                    .824 + .32 * radius * cos(angle))

        grid("Three-lobed metacarpal pad", 36, 64, pad, cream, True)


if key in ("chair", "table"):
    furniture(key == "chair")
elif key in ("home", "school"):
    house()
elif key in ("hello", "goodbye", "boy", "girl", "teacher", "jump", "wave", "sad"):
    person(key in ("girl", "goodbye", "jump", "teacher"), z=1.67 if key == "jump" else 1.49, r=.55)
elif key == "parents":
    person(True, -.53, 1.54, .417)
    person(False, .53, 1.68, .43)
elif key in ("clap", "connection"):
    hands()
elif key == "collection":
    collection()
elif key == "toy":
    blocks()
elif key == "wardrobe":
    wardrobe()
elif key == "food":
    food()
elif key == "water":
    drop()
elif key == "bed":
    bed()
elif key == "blanket":
    blanket()
elif key == "dress":
    dress()
elif key == "name":
    block("Badge", (0, 0, 0.918), (1.87, 0.192, 1.141), blue, 0.089)
    block("Insert", (0, -0.104, 0.873), (1.643, 0.089, 0.864), milk, 0.043)
    line("Name card top edge", [(-0.68, -0.158, 1.18), (0.68, -0.158, 1.18)], 0.012, material("Card edge", "d5b878", 0.74))
    line("Name card bottom edge", [(-0.68, -0.158, 0.57), (0.68, -0.158, 0.57)], 0.012, material("Card edge", "d5b878", 0.74))
    block("Clip", (0, -0.076, 1.547), (0.39, 0.134, 0.352), gold, 0.053)
    oval("Clip hinge", (0, -0.161, 1.43), (0.10, 0.025, 0.06), bark)
    face_disc("Portrait field", (-.432, -.173, .877), .273, .035, lake)
    face_disc("Head", (-.432, -.211, .943), .093, .037, cream)
    oval("Shoulders", (-.432, -.222, .762), (.157, .028, .073), cream)
    block("Clip jaw", (0, -.183, 1.376), (.318, .048, .046), bark, .014)
    for side in (-1, 1):
        face_disc("Clip pin", (side * .125, -.167, 1.557), .027, .022, cream)
    for z in (0.796, 1.006):
        stroke([(.006, z), (.604 if z > .9 else .414, z)], navy, .042, -.174)
elif key == "sleep":
    face_disc("Amber moon bezel", (0, 0, 1), .892, .151, gold)
    oval("Moon", (0, -.094, 1), (.838, .209, .838), sun)
    for side in (-1, 1):
        lid = [(side * (.314 + t * .155), -.291 + .019 * t, 1.019 + .077 * t * t)
               for t in [j / 12 for j in range(-12, 13)]]
        line("Closed eyelid", lid, .036, navy)
        line("Outer lash", [lid[-4], (.524 * side, -.265, 1.106)], .019, navy)
        oval("Blush", (side * .442, -.263, .887), (.101, .026, .046), pink)
    line("Smile", [(-.11, -.297, .823), (0, -.303, .774), (.11, -.297, .823)], .018, bark)
    badge(.547, -.198, 1.589, .273, cream)
    badge(-.656, -.18, 1.469, .147, milk)
else:
    assert key in ("paw", "energy", "check", "close", "speaker", "pause", "back", "play", "yes", "no")
    symbol()
furniture_view = key in ("chair", "table", "bed", "food", "blanket")
studio(
    (0, 0, 0.809 if furniture_view else 1.014),
    2.87 if key in ("wave", "hello") else 3.05 if key in ('goodbye', 'parents', 'connection') else 2.91 if furniture_view else 2.697,
    32 if furniture_view else 8,
    -26 if furniture_view else -5,
)
portrait = key in ('boy', 'girl', 'teacher', 'parents', 'hello', 'goodbye', 'wave', 'jump', 'clap', 'connection')
if portrait:
    # Preserve a soft fill while separating fingers, fringe and fabric in small cards.
    bpy.data.lights['Sky window'].energy *= .66
    bpy.data.lights['Warm reflector'].energy *= .64
    bpy.data.lights['Garden bounce'].energy *= 1.24
    bpy.data.lights['Honey key'].size *= .82
scene.cycles.samples = 32 if portrait else 16
render("card-" + key, 1024, 1024)
