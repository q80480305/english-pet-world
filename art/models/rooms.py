"""Six playable English Pet World rooms, rendered in the shared V3 studio."""

from math import cos, pi, sin
import sys

from studio import block, grid, face_disc, line, loft, material, oval, render, scene, solid, studio


PALETTES = {
    "room": {"wall": "f4d9ad", "wall_high": "fae9ca", "floor": "b9784f", "accent": "4a9cad", "fabric": "82c2db", "warm": "eaa75a", "dark": "684b3f"},
    "kitchen": {"wall": "d8ebe0", "wall_high": "eff4df", "floor": "b7764e", "accent": "478f8d", "fabric": "82c5ca", "warm": "eca95d", "dark": "624a3c"},
    "bath": {"wall": "b9e4e6", "wall_high": "e5f5f0", "floor": "87bfc3", "accent": "438e9d", "fabric": "92cde0", "warm": "e8a55f", "dark": "536a6a"},
    "classroom": {"wall": "f5dfaa", "wall_high": "fff0c7", "floor": "bb8054", "accent": "438975", "fabric": "85c1c9", "warm": "e7a251", "dark": "654b3d"},
    "market": {"wall": "f4d7aa", "wall_high": "ffedca", "floor": "bb7950", "accent": "4389a2", "fabric": "8cc8da", "warm": "e98261", "dark": "65493d"},
    "closet": {"wall": "e6d8e9", "wall_high": "f5e9ec", "floor": "b67b5c", "accent": "697fae", "fabric": "8db9d6", "warm": "e7a167", "dark": "684b45"},
}


def mat(name, color, roughness=0.7, metal=0.0):
    return material(name, color, roughness, metal)


def box(name, x, y, z, width, depth, height, surface, bevel=0.035, rot=(0, 0, 0)):
    return block(name, (x, y, z), (width, depth, height), surface, bevel, rot)


def frame_rect(name, x, y, z, width, height, thickness, depth, surface):
    box(name + " left stile", x - width / 2, y, z, thickness, depth, height, surface)
    box(name + " right stile", x + width / 2, y, z, thickness, depth, height, surface)
    box(name + " top rail", x, y, z + height / 2, width, depth, thickness, surface)
    box(name + " bottom rail", x, y, z - height / 2, width, depth, thickness, surface)


def leaf(name, root, length, width, angle, lift, surface, veins=True):
    rx, ry, rz = root

    def point(u, v):
        lateral = (2 * v - 1) * width * sin(pi * u) ** 0.83
        return (
            rx + length * u * cos(angle) - lateral * sin(angle),
            ry + length * u * sin(angle) + lateral * cos(angle),
            rz + lift * u + 0.10 * length * sin(pi * u) - 0.07 * (2 * v - 1) ** 2 * width,
        )

    blade = grid(name + " blade", 12, 6, point, surface)
    solidify = blade.modifiers.new("Leaf body thickness", "SOLIDIFY")
    solidify.thickness = 0.018
    if veins:
        line(name + " central vein", [point(i / 10, 0.5) for i in range(1, 10)], 0.009, surface, curved=True)
        for t in (0.28, 0.48, 0.68):
            for sign in (-1, 1):
                line(name + " side vein", [point(t, 0.5), point(t + 0.15, 0.5 + sign * 0.25)], 0.0045, surface)


def plant(x, y, pot_color, leaf_colors, scale=1.0):
    base = 0.1
    radius = 0.40 * scale
    pot = mat("Glazed terracotta", pot_color, 0.34)
    rim = mat("Pot rim highlight", "f8ce8e", 0.5)
    soil = mat("Potting soil", "65503c", 0.96)
    loft("Tapered hand-thrown planter", [
        (base, x, y, radius * 0.68, radius * 0.68),
        (base + 0.12 * scale, x, y, radius, radius),
        (base + 0.53 * scale, x, y, radius * 0.79, radius * 0.79),
        (base + 0.58 * scale, x, y, radius * 0.83, radius * 0.83),
    ], pot, 1)
    oval("Planter rolled lip", (x, y, base + 0.57 * scale), (radius * 0.91, radius * 0.91, 0.08 * scale), rim)
    oval("Visible soil", (x, y, base + 0.54 * scale), (radius * 0.74, radius * 0.74, 0.025), soil)
    stem = mat("Plant stems", "538653", 0.76)
    center = (x, y, base + 0.55 * scale)
    for index, angle in enumerate((0.20, 1.12, 2.09, 3.25, 4.13, 5.18, 5.86)):
        reach = (0.65 + 0.12 * (index % 3)) * scale
        tip = (x + reach * cos(angle), y + reach * sin(angle), 0.75 * scale + (index % 3) * 0.14)
        mid = (x + reach * 0.46 * cos(angle + 0.09), y + reach * 0.46 * sin(angle + 0.09), center[2] + 0.25 * scale)
        line("Tapered plant stalk", [center, mid, tip], 0.019 * scale, stem)
        leaf("Directional waxy leaf", mid, 0.52 * scale, 0.21 * scale, angle + (0.6 if index % 2 else -0.6), 0.2 * scale,
             leaf_colors[index % len(leaf_colors)])
        leaf("Upper leaf", mid, 0.39 * scale, 0.16 * scale, angle - 0.74, 0.31 * scale,
             leaf_colors[(index + 1) % len(leaf_colors)], False)


def vase_flower(x, y, z, color):
    center = (x, y, z)
    stalk = mat("Flower stem", "467b48", 0.82)
    line("Flower stem", [center, (x, y, z + 0.35)], 0.025, stalk)
    for index in range(6):
        angle = index * pi / 3
        oval("Silk flower petal", (x + 0.115 * cos(angle), y + 0.115 * sin(angle), z + 0.37),
             (0.12, 0.075, 0.042), color, (0, 0, angle), 20)
    oval("Flower center", (x, y - 0.006, z + 0.39), (0.074, 0.07, 0.04), mat("Flower heart", "f5c04d", .48), segments=20)


def window(x=-4.55, room_palette=None, curtains=True, size=1.0):
    p = room_palette or PALETTES["room"]
    y = 4.19
    z = 4.15
    w, h = 3.85 * size, 2.55 * size
    casing = mat("Window casing wood", "a9704b", .63)
    blue = mat("Window joinery", p["accent"], .42)
    glass = mat("Cool window glass", "79bdd0", .22)
    reflection = mat("Soft sky reflection", "c5eef0", .2)
    box("Window recess", x, y + 0.06, z, w + .32, .12, h + .30, casing, .07)
    box("Inset glazing", x, y - .015, z, w, .07, h, glass, .035)
    frame_rect("Window surround", x, y - .11, z, w + .16, h + .16, .15, .17, blue)
    box("Window center mullion", x, y - .17, z, .11, .14, h, mat("Mullion painted edge", "e6d29e", .6))
    box("Window cross rail", x, y - .17, z, w, .14, .11, mat("Mullion painted edge", "e6d29e", .6))
    box("Window exterior sill", x, y - .26, z - h / 2 - .09, w + .52, .43, .17, casing, .05)
    box("Window sill lip", x, y - .34, z - h / 2 - .03, w + .58, .12, .055, mat("Sill edge", "e8bc7c", .64))
    for sx in (-1, 1):
        box("Sill bracket", x + sx * w * .34, y - .17, z - h / 2 - .27, .16, .23, .34, casing, .03)
    box("Glazing reflection", x - .78 * size, y - .22, z + .37 * size, .12, .06, 1.32 * size, reflection, .03, rot=(0, 0, -.16))
    if curtains:
        rod = mat("Brass curtain rod", "c78c42", .31, .48)
        line("Curtain rod", [(x - w*.68, y - .39, z + h/2 + .17), (x + w*.68, y - .39, z + h/2 + .17)], .055, rod)
        cloth = mat("Cotton curtain", p["fabric"], .9)
        lining = mat("Curtain lining", "f8e8c9", .86)
        for side in (-1, 1):
            cx = x + side * w * .57
            for fold in range(5):
                fx = cx + side * fold * .10 * size
                box("Folded curtain panel", fx, y - .35, z, .19 * size, .14, h + .17, cloth if fold % 2 else lining,
                    .055, rot=(0, 0, side * .025))
            for fold in range(3):
                face_disc("Curtain ring", (x + side * (w*.39 + fold*.16), y - .40, z + h/2 + .18), .045, .05, rod)


def wall_and_floor(kind):
    p = PALETTES[kind]
    plaster = mat("Smooth hand-brushed plaster", p["wall"], .9)
    upper = mat("Warm upper wall", p["wall_high"], .9)
    wall_trim = mat("Cream painted wall trim", "f4e1bb", .62)
    wood_trim = mat("Oiled trim oak", p["dark"], .68)
    floor_base = mat("Warm floor substrate", p["floor"], .82)
    floor_colors = [mat("Wood plank honey", p["floor"], .75), mat("Wood plank mellow", "c9895e", .72),
                    mat("Wood plank pale", "d49a68", .78), mat("Wood plank rose", "ae704f", .76)]
    wall = box("Back plaster wall", 0, 4.48, 4.22, 21.2, .40, 8.44, plaster, .08)
    box("Upper wall color field", 0, 4.245, 5.68, 21.05, .055, 5.45, upper, .02)
    box("Base floor slab", 0, -3.56, -.25, 21.2, 16.0, .50, floor_base, .08)
    # Individual plank courses give the foreground a readable material grain
    # and perspective without adding random surface noise.
    for row in range(-8, 12):
        y = -5.17 + row * .79
        offset = 1.42 if row % 2 else 0
        for col in range(-2, 7):
            x = -6.35 + col * 2.56 + offset
            if x > 7.9:
                continue
            if kind == "bath":
                box("Glazed floor tile", x, y, .025, 2.53, .76, .085, floor_base, .025)
                continue
            color = floor_colors[(row * 3 + col * 2) % len(floor_colors)]
            box("Seamed floor board", x, y, .025, 2.50, .74, .085, color, .028)
            # Fine end-grain/board join marks are aligned to real plank joints.
            if col < 5 and (row + col) % 3 == 0:
                line("Board end seam", [(x + 1.25, y - .29, .071), (x + 1.25, y + .29, .071)], .008, wood_trim, curved=False)
    # A thick perimeter baseboard and three framed lower wall panels establish
    # the actual wall-to-floor joint and the room's scale.
    box("Back wall skirting", 0, 4.20, .37, 15.05, .19, .48, wall_trim, .035)
    box("Back skirting cap", 0, 4.09, .64, 15.03, .11, .08, wood_trim, .025)
    box("Back chair rail", 0, 4.17, 1.52, 15.04, .12, .13, wall_trim, .025)
    panel = mat("Lower inset panel", "eed5ae", .82)
    for index in range(5):
        x = -5.9 + index * 2.95
        box("Wainscot inset", x, 4.205, 1.06, 2.35, .045, .74, panel, .035)
        frame_rect("Wainscot moulding", x, 4.155, 1.06, 2.45, .86, .065, .075, wall_trim)
    # Right wall shows the 3/4 room corner, with matching base and crown.
    side = mat("Side wall plaster", p["wall"], .88)
    box("Right return wall", 7.50, -.28, 3.22, .40, 9.40, 6.44, side, .08)
    box("Right wall top crown", 7.24, -.25, 6.30, .13, 9.2, .26, wall_trim, .04)
    box("Right wall skirting", 7.24, -.25, .37, .16, 9.2, .48, wall_trim, .035)
    box("Right wall cap", 7.14, -.25, .64, .10, 9.2, .08, wood_trim, .025)
    return p


def room_rug(base, x=0.0, y=-1.4, width=5.4, depth=3.0):
    edge = mat("Rug bound edge", "f5dfb2", .84)
    shadow = mat("Rug underside", "775342", .96)
    oval("Rug soft underside", (x, y, .12), (width * .54, depth * .56, .075), shadow)
    oval("Rug bound piping", (x, y, .17), (width * .52, depth * .54, .07), edge)
    oval("Open interactive rug", (x, y, .215), (width * .47, depth * .47, .06), base)
    for angle in [i * pi / 8 for i in range(16)]:
        px = x + cos(angle) * width * .43
        py = y + sin(angle) * depth * .42
        oval("Rug tassel", (px, py, .17), (.11, .055, .026), edge, (0, 0, angle), 16)


def bed(x=4.35, y=2.05, palette=None):
    p = palette or PALETTES["room"]
    wood = mat("Bed walnut frame", "8a573c", .63)
    warmwood = mat("Bed edge inlay", "d49a55", .5)
    mattress = mat("Cotton mattress", "fff1d9", .9)
    duvet = mat("Duvet woven sky", p["fabric"], .92)
    piping = mat("Duvet piping", "f6d791", .85)
    pillow = mat("Pillow cotton", "fff7e4", .95)
    box("Bed shadow plinth", x, y, .25, 4.18, 4.48, .32, wood, .09)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box("Turned bed foot", x + sx*1.74, y + sy*1.92, .43, .20, .23, .67, warmwood, .05)
            oval("Bed foot pad", (x + sx*1.74, y + sy*1.92, .105), (.16, .17, .04), wood)
    box("Bed side rail", x, y - 2.05, .58, 3.97, .21, .41, wood, .045)
    box("Carved headboard", x, y + 2.12, 1.37, 4.03, .24, 2.10, wood, .09)
    box("Headboard inset panel", x, y + 1.975, 1.43, 3.55, .09, 1.52, mat("Headboard warm inset", "bf8050", .72), .07)
    box("Headboard crown rail", x, y + 1.91, 2.42, 4.18, .16, .20, warmwood, .045)
    for sx in (-1, 1):
        box("Headboard post cap", x + sx*1.83, y + 1.92, 2.54, .30, .29, .23, warmwood, .08)
        oval("Headboard medallion", (x + sx*1.83, y + 1.75, 1.42), (.105, .035, .105), mat("Bed hardware brass", "cf964d", .28, .45))
    box("Thick mattress", x, y, .85, 3.77, 4.05, .53, mattress, .20)
    # A softly draped blanket has a distinct lower hem and stitched quilting.
    import bpy
    from math import exp

    def quilt_point(u, v):
        # A quarter turn wraps the cover around the foot of the mattress.
        turn = max(0, min(pi / 2, (v - 2.29) / .34))
        drop = max(0, v - 2.29 - .34 * pi / 2)
        distance = min(v, 2.29) + .34 * sin(turn)
        height = 1.32 - .34 * (1 - cos(turn)) - drop
        loft_height = .052 * sin(5 * pi * u) ** 2 * sin(pi * v / .71) ** 2
        fold = .035 * cos(9 * pi * u) * exp(-4 * (v - 2.85) ** 2)
        relief = loft_height + fold
        return (x + (u - .5) * 3.68, y + .34 - distance - relief * sin(turn),
                height + relief * cos(turn))

    cols, rows = 80, 84
    points = [quilt_point(i / cols, j * 2.98 / rows)
              for j in range(rows + 1) for i in range(cols + 1)]
    faces = []
    for j in range(rows):
        for i in range(cols):
            k = j * (cols + 1) + i
            faces.append((k, k + cols + 1, k + cols + 2, k + 1))
    mesh = bpy.data.meshes.new("Padded cotton quilt")
    mesh.from_pydata(points, [], faces)
    mesh.materials.append(duvet)
    for poly in mesh.polygons:
        poly.use_smooth = True
    quilt = bpy.data.objects.new("Draped quilt", mesh)
    bpy.context.collection.objects.link(quilt)
    quilt.modifiers.new("Batting", "SOLIDIFY").thickness = .122
    hem = quilt.modifiers.new("Soft binding", "BEVEL")
    hem.width = .032
    hem.segments = 3
    box("Folded cuff", x, y + .18, 1.37, 3.71, .43, .16, piping, .075)
    for u in (0, 1):
        line("Side binding", [quilt_point(u, j * 2.98 / rows) for j in range(rows + 1)], .029, piping, curved=False)
    for v in (2.88, 2.98):
        line("Bound hem", [quilt_point(i / cols, v) for i in range(cols + 1)], .022, piping, curved=False)
    for sx in (-.88, .88):
        center = x + sx
        oval("Down pillow", (center, y + 1.19, 1.235), (.81, .614, .24), pillow)
        welt = [(center + .806 * cos(i * pi / 32), y + 1.19 + .612 * sin(i * pi / 32), 1.225)
                for i in range(65)]
        line("Pillow welt", welt, .019, piping, curved=False)
    # Four carved bed rails and understated joints keep the underframe legible.
    for sx in (-1, 1):
        box("Side apron", x + sx*1.82, y, .60, .16, 4.06, .46, wood, .05)
        for sy in (-1.45, 1.45):
            oval("Rail dowel", (x + sx*1.91, y + sy, .61), (.05, .05, .05), warmwood, segments=16)


def nightstand(x, y, palette=None):
    p = palette or PALETTES["room"]
    wood = mat("Bedside painted oak", "b9794e", .64)
    gold = mat("Brushed brass pull", "d59b4c", .29, .55)
    box("Nightstand carcass", x, y, .72, 1.38, 1.08, 1.08, wood, .08)
    box("Nightstand top", x, y, 1.31, 1.54, 1.22, .16, mat("Nightstand polished top", "dfac68", .5), .05)
    box("Drawer front upper", x, y - .56, .95, 1.14, .10, .31, mat("Drawer face", "d89758", .58), .045)
    box("Drawer front lower", x, y - .56, .55, 1.14, .10, .31, mat("Drawer face", "d89758", .58), .045)
    for z in (.95, .55):
        face_disc("Round drawer pull", (x, y - .63, z), .073, .07, gold)
    for sx in (-.47, .47):
        box("Cabinet foot", x + sx, y, .20, .14, .15, .38, wood, .03)
    # Lamp base, stem and textile shade are separately constructed.
    oval("Lamp foot", (x, y, 1.43), (.30, .30, .09), gold)
    line("Lamp stem", [(x, y, 1.47), (x, y, 1.88)], .046, gold)
    shade = mat("Pleated lamp shade", "e68452", .75)
    loft("Lamp shade", [(1.77, x, y, .43, .43), (2.26, x, y, .27, .27), (2.32, x, y, .26, .26)], shade, 1)
    oval("Lamp shade lower seam", (x, y, 1.79), (.43, .43, .035), gold)
    for index in range(8):
        angle = index * pi / 4
        line("Lamp shade pleat", [(x + .42*cos(angle), y + .42*sin(angle), 1.80),
                                  (x + .27*cos(angle), y + .27*sin(angle), 2.26)], .012, mat("Shade stitch", "d4b675", .68))
    oval("Lamp warm diffuser", (x, y, 1.75), (.19, .19, .04), mat("Warm lamp light", "fff4cb", .26))


def book_stack(x, y, z, size=1.0):
    covers = [mat("Book cover blue", "458f9e", .5), mat("Book cover coral", "dd815d", .53), mat("Book cover gold", "e2b34e", .58)]
    paper = mat("Book page block", "fff0d1", .85)
    for index in range(3):
        width = (0.79 - .08*(index%2))*size
        depth = .54*size
        height = .15*size
        yy = y + index*.17*size
        zz = z + index*(height+.025*size)
        box("Book page edges", x, yy, zz, width, depth, height, paper, .025)
        box("Hard cover bottom", x, yy - .005*size, zz - height*.48, width + .06*size, depth + .05*size, .055*size, covers[index], .026)
        box("Hard cover top", x, yy - .005*size, zz + height*.48, width + .06*size, depth + .05*size, .055*size, covers[index], .026)
        box("Spine band", x - width*.49, yy - depth*.05, zz, .09*size, depth*.9, height+.1*size, covers[index], .025)
        line("Page rule", [(x - width*.32, yy - depth*.54, zz), (x + width*.32, yy - depth*.54, zz)], .007*size, covers[(index+1)%3])


def basket(x, y, z, color="d69a62", width=1.0):
    weave = mat("Basket reed", color, .88)
    inside = mat("Basket inner shade", "77533d", .92)
    box("Basket lower body", x, y, z, width, width*.72, .55*width, weave, .11)
    box("Basket open cavity", x, y - .015, z + .19*width, width*.80, width*.56, .18*width, inside, .08)
    for level in (0.76, 0.98):
        line("Basket horizontal reed", [(x-width*.45, y-width*.38, z+level*width*.5),
                                        (x+width*.45, y-width*.38, z+level*width*.5)], .017*width,
             mat("Light reed binding", "edbd7e", .82), curved=False)
    for strand in range(4):
        xx = x - width*.32 + strand*width*.21
        line("Basket vertical reed", [(xx, y-width*.38, z-width*.19), (xx, y-width*.38, z+width*.19)], .014*width, weave, curved=False)
    line("Basket handle", [(x-width*.30, y, z+width*.22), (x-width*.24, y, z+width*.67),
                           (x, y, z+width*.78), (x+width*.24, y, z+width*.67), (x+width*.30, y, z+width*.22)],
         .036*width, weave)


def room_scene():
    p = wall_and_floor("room")
    window(-4.55, p)
    room_rug(mat("Pet room rug weave", "6fa9a7", .94), 0, -1.35, 5.3, 3.2)
    bed(4.25, 2.05, p)
    nightstand(1.75, 3.53, p)
    # A low bookcase and toy basket describe a lived-in pet's room.
    wood = mat("Low bookcase walnut", "8a5d43", .68)
    box("Low bookcase body", -5.58, 2.83, 1.12, 2.74, 1.0, 1.80, wood, .07)
    box("Bookcase top slab", -5.58, 2.78, 2.08, 2.92, 1.12, .17, mat("Bookcase honey top", "cb9158", .6), .05)
    for z in (.75, 1.35, 1.88):
        box("Bookcase shelf", -5.58, 2.29, z, 2.52, .10, .12, mat("Book shelf edge", "d19a61", .6), .025)
    for x in (-6.35, -5.72, -5.10):
        box("Bookcase upright", x, 2.31, 1.35, .11, .12, 1.18, wood, .025)
    book_stack(-6.14, 2.02, .83, .62)
    book_stack(-5.30, 2.02, 1.42, .52)
    basket(-3.95, -3.45, .35, "d38a5c", .94)
    ball = mat("Patchwork play ball", "ee8b63", .46)
    oval("Soft play ball", (-4.82, -3.55, .56), (.51, .51, .51), ball)
    line("Ball panel seam", [(-5.12,-3.79,.35),(-4.82,-3.98,.22),(-4.51,-3.77,.35)], .017, mat("Ball seam", "f6dfbb", .7))
    plant(-6.40, -.90, "da9868", [mat("Mint leaf", "679a62", .66), mat("Light leaf", "8dbb68", .69)], .9)
    basket(6.35, -3.55, .30, "cc9566", .70)


def kitchen_counter(x, y, width, palette):
    p = palette
    cabinet = mat("Kitchen painted cabinetry", "679f98", .52)
    inset = mat("Kitchen cabinet panel", "80b2a7", .59)
    brass = mat("Kitchen drawer hardware", "d9a34f", .28, .48)
    counter = mat("Warm limestone counter", "f0d4a0", .42)
    depth = 1.16
    box("Base cabinet plinth", x, y, .29, width, depth, .26, mat("Cabinet kick recess", "594b42", .8), .045)
    box("Cabinet carcass", x, y, .91, width, depth, 1.08, cabinet, .055)
    box("Stone countertop slab", x, y - .04, 1.52, width + .12, depth + .18, .19, counter, .045)
    box("Countertop front bullnose", x, y - depth*.58, 1.51, width + .16, .12, .23, mat("Counter edge", "ffebbe", .39), .055)
    columns = max(2, round(width / 1.05))
    segment = width / columns
    for index in range(columns):
        cx = x - width/2 + segment*(index+.5)
        box("Raised cabinet door", cx, y - .598, .93, segment*.83, .10, .77, inset, .045)
        frame_rect("Door inset rail", cx, y - .66, .93, segment*.72, .66, .043, .035, cabinet)
        oval("Cabinet brass knob", (cx + segment*.26, y - .685, .96), (.064, .035, .064), brass, segments=16)
    return y - depth*.58


def sink(x, y, width=1.45):
    steel = mat("Enamel sink rim", "d7eee5", .28, .1)
    bowl = mat("Sink basin blue gray", "719ca0", .25, .12)
    box("Sink inset rim", x, y, 1.64, width, .74, .09, steel, .10)
    oval("Sink basin", (x, y - .005, 1.585), (width*.42, .29, .065), bowl)
    brass = mat("Faucet nickel", "8caeb0", .23, .5)
    line("Arched tap", [(x, y+.22, 1.62), (x, y+.22, 1.88), (x, y-.05, 1.95), (x, y-.31, 1.80)], .046, brass)
    for dx in (-.35, .35):
        oval("Tap control", (x+dx, y+.20, 1.68), (.12,.12,.06), mat("Tap lever", "d5aa62", .25, .42))
    oval("Drain cover", (x, y-.03, 1.66), (.085,.075,.023), mat("Drain satin", "9cb7b8", .24, .53), segments=20)


def bowl(x, y, z, food=False):
    exterior = mat("Pet bowl enamel coral" if food else "Pet bowl porcelain", "e77f63" if food else "a7dce0", .30)
    inside = mat("Pet bowl interior", "f1d59a" if food else "8dc8ce", .29)
    base = mat("Bowl foot ring", "bd7655", .42)
    oval("Bowl anti-slip foot", (x, y, z), (.43, .33, .07), base)
    loft("Thick rounded bowl wall", [(z+.05,x,y,.30,.22),(z+.11,x,y,.47,.35),(z+.40,x,y,.53,.39),(z+.45,x,y,.49,.36)], exterior, 1)
    oval("Visible bowl inner glaze", (x, y, z+.365), (.45,.32,.075), inside)
    if food:
        for index in range(7):
            px = x - .24 + .16*(index%4)
            py = y - .13 + .23*(index//4)
            oval("Pet kibble", (px,py,z+.44), (.09,.07,.055), mat("Kibble toast", ["b97042","d5944f","e3ac5d"][index%3], .8), segments=20)


def kitchen_scene():
    p = wall_and_floor("kitchen")
    window(-2.98, p, size=.74)
    tile = mat("Glazed backsplash tile", "f8edd8", .25)
    for col in range(14):
        for row in range(3):
            x = -6.60 + col*.93
            z = 2.52 + row*.68
            if row and -4.7 < x < -1.2:
                continue
            box("Backsplash field tile", x, 4.17, z, .88, .10, .62, tile if (col+row)%4 else mat("Soft aqua accent tile", "b9ded6", .25), .025)
    line("Tile grout horizontal", [(-1.2,4.105,2.84),(7.00,4.105,2.84)], .009, mat("Tile grout", "cdbb99", .84), curved=False)
    rear_y = 3.23
    kitchen_counter(-1.73, rear_y, 6.55, p)
    sink(-3.36, rear_y-.63, 1.62)
    # Range in the far left counter and hood; circular plates and dials are
    # visibly attached to the enamel body.
    oven = mat("Range enamel", "faf0d6", .27)
    box("Range body", -5.88, rear_y-.05, 1.03, 1.72, 1.08, 1.78, oven, .10)
    box("Oven glass window", -5.88, rear_y-.61, .97, 1.16, .075, .74, mat("Oven glass", "537789", .20), .08)
    frame_rect("Oven door rim", -5.88, rear_y-.67, .97, 1.28, .87, .072, .055, mat("Oven edge", "d9c39a", .4))
    for dx in (-.46,-.15,.15,.46):
        oval("Range control dial", (-5.88+dx,rear_y-.65,1.75), (.10,.05,.10), mat("Dial ivory", "fff2d0", .4))
    iron = mat("Burnished cast iron", "414f51", .41, .36)
    nickel = mat("Brushed nickel", "bfcac5", .32, .62)
    for x in (-6.29, -5.48):
        oval("Burner outer ring", (x, rear_y-.05, 1.935), (.33,.33,.035), iron)
        oval("Burner rim", (x, rear_y-.05, 1.965), (.23,.23,.025), nickel)
        oval("Burner cap", (x, rear_y-.05, 1.986), (.16,.16,.023), iron)
    line("Oven handle", [(-6.42,2.56,1.47), (-6.42,2.42,1.47), (-5.34,2.42,1.47), (-5.34,2.56,1.47)], .038, nickel)
    hood = mat("Range hood", "eadfc6", .38)
    box("Hood flue", -5.88, 3.98, 3.48, .82, .58, 1.18, hood, .06)
    box("Hood canopy", -5.88, 3.77, 2.92, 1.88, 1.03, .20, mat("Hood lower edge", "e0d1b2", .36), .08)
    # Oak shelves and glazed ceramic storage jars.
    for z in (3.78, 4.52):
        box("Floating oak shelf", 1.40, 3.98, z, 3.35, .46, .16, mat("Kitchen shelf oak", "c18450", .63), .05)
        for sx in (-.94,.94):
            box("Shelf iron bracket", 1.40+sx, 4.01, z-.17, .12, .24, .31, mat("Shelf brass bracket", "bb8140", .34,.52), .025)
    for index in range(4):
        x = .24 + index*.72
        box("Storage jar", x, 3.74, 4.09, .39, .33, .45, mat("Ceramic jar", ["eab979","b8d6c4","f4d69d","98c9cf"][index], .26), .07)
        oval("Jar lid", (x,3.74,4.33), (.21,.18,.055), mat("Jar lid", "ead9ae", .33))
    # Refrigerator on right, with thick shell, recessed freezer and handles.
    fridge = mat("Porcelain refrigerator", "eff3df", .25)
    box("Refrigerator cabinet", 5.85, 2.65, 2.23, 2.08, 1.20, 4.42, fridge, .17)
    box("Freezer door", 5.85, 1.995, 3.80, 1.77, .12, 1.10, mat("Fridge upper enamel", "f8f7e7", .23), .11)
    box("Fridge main door", 5.85, 1.99, 1.95, 1.77, .12, 2.50, mat("Fridge door warm", "e7e8d9", .26), .11)
    for z in (3.77, 2.34):
        box("Fridge pull handle", 6.48, 1.90, z, .10, .13, .42, mat("Fridge handle nickel", "c1c8bf", .28, .3), .04)
    box("Fridge seam", 5.85, 1.89, 3.08, 1.76, .10, .07, mat("Fridge gasket", "aab8b5", .85), .025)
    # Fruit and a clean pet bowl sit against the side edge, never in the play zone.
    crate = mat("Produce tray wood", "b87949", .69)
    # Rest the tray on the 1.615-high stone slab, behind its bullnose.
    box("Vegetable tray", -1.22, 3.02, 1.665, 2.12, .82, .1, crate, .04)
    for edge in (-1, 1):
        box("Tray lip", -1.22, 3.02 + edge*.38, 1.77, 2.12, .06, .15, crate, .02)
        box("Tray end", -1.22 + edge*1.03, 3.02, 1.77, .06, .72, .15, crate, .02)
    green = mat("Fresh leaf", "518644", .59)
    stem = mat("Fruit stem", "67432c", .72)
    pumpkin = mat("Pumpkin rind", "f48b2b", .43)
    for i in range(8):
        angle = i*pi/4
        oval("Pumpkin rib", (-1.91+.14*cos(angle), 3.02+.14*sin(angle), 1.93),
             (.154, .154, .218), pumpkin)
    line("Pumpkin stem", [(-1.91,3.02,2.08), (-1.91,3.02,2.18), (-1.98,3.02,2.25)], .039, stem)
    tomato = mat("Tomato skin", "df402b", .32)
    oval("Tomato", (-1.39, 2.96, 1.92), (.24,.23,.208), tomato)
    for i in range(5):
        leaf("Tomato calyx", (-1.39,2.96,2.14), .16,.036, i*2*pi/5, -.05, green, False)
    pear = mat("Golden pear", "eaba36", .51)
    oval("Pear base", (-.94,3.12,1.94), (.225,.214,.225), pear)
    oval("Pear shoulder", (-.93,3.12,2.11), (.149,.15,.224), pear, (0,.14,0))
    line("Pear stem", [(-.91,3.12,2.30),(-.88,3.12,2.39),(-.91,3.12,2.45)], .022, stem)
    leaf("Pear leaf", (-.89,3.12,2.39), .26,.093, 3.35,.062,green)
    pepper = mat("Pepper skin", "7ca641", .32)
    for i in range(4):
        angle = i*pi/2
        oval("Pepper lobe", (-.49+.103*cos(angle),2.95+.103*sin(angle),1.96), (.136,.136,.243),pepper)
    line("Pepper stalk", [(-.49,2.95,2.15),(-.49,2.95,2.25),(-.42,2.95,2.30)], .037,green)
    bowl(-4.62,-2.90,.06,True)
    room_rug(mat("Kitchen central runner", "87bbb0", .94), 0,-1.38,5.4,3.0)
    plant(-6.43,-1.12,"d79a67",[mat("Kitchen leaf green","608e62",.66),mat("Soft herb leaf","8cb674",.7)],.91)


def bath_scene():
    p = wall_and_floor("bath")
    # Tile the back wall with real individual glaze joints in the wet half.
    tile_base = mat("Bath tile field", "e7f3eb", .27)
    tile_alt = mat("Bath tile pale aqua", "acd9dc", .27)
    for col in range(13):
        for row in range(9):
            if col in (1, 2, 3) and 1 <= row <= 6:
                continue
            box("Bath wall ceramic tile", -6.48+col*1.04, 4.17, 2.18+row*.52, .98,.09,.47,
                tile_alt if (col+row)%6==0 else tile_base, .025)
    # Stone dado and a raised checker panel visually separate the wet zone.
    box("Wet zone tile edge", 2.25, 4.02, 4.62, 9.25, .16, .15, mat("Wet zone cap", "6facb0", .3), .035)
    window(-4.40,p,curtains=False,size=.88)
    # Deep tub with layered foot, outer apron, heavy rim and visible interior.
    tub_outer = mat("Bath enamel exterior", "f8f5e9", .27)
    tub_inner = mat("Bath porcelain basin", "d3eef0", .22)
    tub_shadow = mat("Tub recessed shadow", "8eb9bb", .34)
    x,y = -3.20, 1.27
    box("Tub low foot", x,y,.28,4.35,2.44,.27,mat("Tub foot walnut","8b624a",.6),.08)
    box("Tub body", x,y,.79,4.58,2.75,1.03,tub_outer,.24)
    box("Tub front apron inset", x,y-1.34,.79,3.68,.12,.70,mat("Tub apron panel","e8eee3",.32),.15)
    frame_rect("Tub apron moulding",x,y-1.42,.78,3.88,.77,.075,.055,mat("Apron trim","d3bd91",.43))
    box("Basin recess", x, y, 1.31, 4.12, 2.27, .08, tub_shadow, .038)
    water = mat("Turquoise water", "5dbec9", .14)
    def surface(u, v):
        dx, dy = (u - .5)*4.01, (v - .5)*2.13
        radius = ((dx + 1.48)**2 + (dy - .39)**2)**.5
        ripple = .018*sin(16*radius)/(1 + 1.7*radius)
        return x + dx, y + dy, 1.39 + ripple + .009*sin(6*dx + 4*dy)

    water_mesh = grid("Water surface", 128, 72, surface, water)
    water_mesh.modifiers.new("Water depth", "SOLIDIFY").thickness = .065
    rim = mat("Bath rim glaze", "fff8e9", .22)
    for side in (-1, 1):
        box("Basin slope", x, y + side * 1.08, 1.4, 4.12, .13, .24, tub_inner, .05)
        box("Basin end", x + side * 2, y, 1.4, .13, 2.12, .24, tub_inner, .05)
        box("Tub long rim", x, y + side * 1.23, 1.48, 4.62, .34, .36, rim, .1)
        box("Tub short rim", x + side * 2.14, y, 1.48, .34, 2.23, .36, rim, .1)
    glint = mat("Window reflection", "d5faf6", .12)
    for dx, dy, length in ((-.84,.30,.67),(-.65,.13,.33),(.65,-.32,.48)):
        points = [surface(.5 + (dx + length*i/8)/4.01, .5 + (dy + .035*sin(i*pi/4))/2.13)
                  for i in range(9)]
        line("Ripple", points, .012, glint)
    foam = mat("Foam clusters", "eefbf7", .3)
    for dx, dy, size in [(-1.63,.48,.16),(-1.38,.53,.11),(-1.52,.29,.09),(.99,.53,.13),(1.22,.55,.18),(1.4,.38,.1)]:
        oval("Floating suds", (x+dx,y+dy,1.40), (size,size,.85*size), foam)
    # Shower column and hand shower are fixed to the tile wall with articulated support.
    metal = mat("Chrome shower metal","487782",.23,.72)
    line("Shower riser",[(x+1.50,3.88,1.65),(x+1.50,3.88,5.28),(x+1.50,3.02,5.42)],.065,metal)
    line("Shower arm",[(x+1.50,3.02,5.42),(x+1.50,2.42,5.42)],.052,metal)
    oval("Shower head",(x+1.50,2.38,5.40),(.34,.26,.09),metal,segments=24)
    for index in range(12):
        angle=index*pi/6
        oval("Shower spray hole",(x+1.50+.20*cos(angle),2.19,5.32+.10*sin(angle)),(.025,.018,.025),mat("Spray dark recess","607b7c",.56),segments=12)
    # Valve handles mount to the wall. A looped flexible hose reaches the handset.
    for z in (2.46,2.83):
        oval("Shower valve plate",(x+1.50,4.02,z),(.18,.07,.18),mat("Valve backing","7aa3a6",.3,.34))
    line("Shower hose",[(x+1.50,3.92,2.52),(x+1.16,3.70,2.00),(x+1.72,3.68,1.82),(x+1.90,3.89,2.90)],.027,metal)
    line("Hand shower cradle",[(x+1.91,3.90,2.84),(x+2.01,3.91,3.16),(x+1.86,3.90,3.48)],.047,metal)
    oval("Hand shower grip",(x+1.86,3.87,3.53),(.13,.07,.30),metal)
    # Three bottles have pump collars, shoulders and a visible liquid tint.
    box("Bath caddy", 3.39, 3.56, 1.5, 2.35, 1.27, .16, mat("Teak shelf", "bc8655", .54), .045)
    for support in (2.5, 4.28):
        line("Caddy bracket", [(support,4.13,1.0),(support,3.28,1.42),(support,4.13,1.42)], .046, metal, curved=False)
    bottle_color = ["e6b05a","7fbac0","d28b83"]
    for index in range(3):
        bx = 2.76 + index*.63
        loft("Bath wash bottle",[(1.58,bx,3.28,.21,.19),(1.70,bx,3.28,.25,.22),(2.29,bx,3.28,.25,.22),
                                   (2.42,bx,3.28,.17,.16),(2.49,bx,3.28,.13,.12)],
             mat("Soap bottle",bottle_color[index],.38),1)
        box("Pump collar",bx,3.28,2.51,.22,.18,.08,mat("Bottle collar","f4ead0",.35),.025)
        line("Pump neck",[(bx,3.28,2.55),(bx,3.28,2.67),(bx+.10,3.28,2.68)],.033,mat("Pump metal","d8b878",.32,.35))
        box("Bottle blank label",bx,3.045,2.00,.36,.045,.30,mat("Soap label","fbefd5",.75),.035)
    # Towel rail fixed on wall, with towel thickness, folded layers and binding.
    rail = mat("Towel rail brass", "c6964e", .27, .45)
    for x in (3.15,5.05):
        box("Towel rail stand-off",x,4.00,4.33,.12,.28,.19,rail,.04)
    line("Towel rail",[(3.15,3.90,4.40),(5.05,3.90,4.40)],.046,rail)
    cloth = mat("Cotton bath towel", "82c9d5", .92)
    fold = mat("Towel folded shade", "6caebe", .94)
    box("Hanging towel",4.10,3.84,3.63,1.60,.15,1.44,cloth,.10)
    box("Towel draped front fold",4.10,3.73,3.26,1.53,.11,.47,fold,.12)
    for sx in (-.57,.57):
        line("Towel stitched border",[(4.10+sx,3.64,3.12),(4.10+sx,3.64,4.20)],.013,mat("Towel stitch","eaf5e9",.84),curved=False)
    # Pet wash brush rests on a low stool with bristle rows and a finger loop.
    stool=mat("Bath stool teak","c48952",.65)
    box("Bath wash stool",-.20,-3.35,.52,1.56,1.10,.24,stool,.10)
    for sx in (-.58,.58):
        box("Stool leg",sx-.20,-3.35,.26,.15,.16,.42,mat("Stool foot","885b41",.72),.035)
    brush=mat("Wash brush handle","b67448",.56)
    oval("Bath brush",(-.20,-3.36,.70),(.47,.31,.16),brush,rot=(.08,0,-.22))
    for ix in range(5):
        for iy in range(3):
            oval("Brush bristle tuft",(-.54+ix*.17,-3.43+iy*.16,.83),(.035,.04,.07),mat("Brush bristle","ecdda9",.92),segments=12)
    # Center drain and non-slip mat remain visible in the play zone.
    oval("Floor drain outer ring",(4.72,-2.75,.10),(.25,.20,.045),mat("Drain steel","a0b8b9",.24,.48))
    oval("Floor drain grate",(4.72,-2.75,.13),(.16,.12,.025),mat("Drain dark","536b72",.48))
    rug=mat("Non-slip bath mat","9acdcc",.93)
    box("Rubber-backed bath mat",1.20,-3.68,.10,4.18,1.68,.11,rug,.14)
    for x in [ -0.5+i*.34 for i in range(11) ]:
        for y in (-4.20,-3.68,-3.16):
            oval("Mat grip nub",(x,y,.162),(.034,.034,.023),mat("Mat raised dot","6aaeb7",.82),segments=10)
    plant(6.34,-1.42,"96c7c0",[mat("Bath fern","5a9c81",.64),mat("Fern light","83bb85",.65)],.94)


def desk(x,y,width=2.1,depth=1.28,top_z=1.4):
    wood=mat("Classroom desk oak","c1844e",.62)
    edge=mat("Desk rounded edge","e3ad67",.52)
    box("School desk drawer body",x,y,top_z-.22,width*.78,depth*.70,.40,wood,.05)
    box("School desk top",x,y,top_z,width,depth,.18,edge,.08)
    box("Desk writing inset",x,y-.03,top_z+.10,width*.83,depth*.74,.035,mat("Desk inset satin","ebcb8c",.6),.025)
    for sx in (-1,1):
        for sy in (-1,1):
            box("Desk leg",x+sx*width*.40,y+sy*depth*.39,(top_z-.08)/2,.11,.11,top_z-.08,mat("Desk leg oak","9a633f",.67),.035,
                rot=(sy*.06,sx*.06,0))
    box("Drawer front",x,y-depth*.38,top_z-.18,width*.55,.065,.24,mat("Drawer front honey","deaa61",.55),.035)
    for sx in (-1,1):
        oval("Drawer pull",(x+sx*.12,y-depth*.43,top_z-.18),(.035,.03,.035),mat("Desk knob brass","c88a3d",.28,.46),segments=12)


def chalkboard():
    wood=mat("Chalkboard oak frame","926040",.63)
    board=mat("Deep green chalkboard","437d6b",.94)
    box("Blackboard back",1.22,4.08,4.12,6.30,.22,2.62,wood,.07)
    box("Chalk writing field",1.22,3.94,4.12,5.95,.09,2.25,board,.05)
    frame_rect("Chalkboard frame",1.22,3.87,4.12,6.16,2.40,.13,.14,mat("Chalkboard frame trim","bd8752",.57))
    box("Chalk tray",1.22,3.75,2.87,6.30,.39,.17,mat("Chalk tray wood","a26c43",.58),.04)
    chalk=mat("Chalk soft cream","f5e9c4",.88)
    # A single example of each shape mirrors the counting blocks on the desk.
    for i, sides in enumerate((32, 3, 4)):
        center = -.51 + 1.65 * i
        angle = pi / 4 if sides == 4 else 0
        points = [(center + .51 * sin(angle + 2 * pi * j / sides), 3.89,
                   4.18 + .51 * cos(angle + 2 * pi * j / sides)) for j in range(sides)]
        line("Chalk outline", points + [points[0]], .028, chalk, curved=False)
    for x in (-.61, -.04):
        box("Chalk stick", x, 3.66, 2.991, .42, .071, .071, chalk, .029)
    box("Eraser felt", 3.16, 3.71, 3.005, .72, .24, .10, board, .024)
    box("Eraser grip", 3.16, 3.71, 3.105, .69, .225, .115, wood, .034)
    for x in (-.95,2.93):
        box("Blackboard mount",x,4.07,4.12,.16,.30,.45,wood,.04)


def classroom_scene():
    p=wall_and_floor("classroom")
    window(-4.70,p,size=.82)
    chalkboard()
    room_rug(mat("Classroom play rug","78b8ae",.95),-.15,-1.45,5.55,3.05)
    # Back shelves sit below the board and contain books, boxes and hands-on blocks.
    shelf=mat("Classroom low cabinet","8f6044",.64)
    inset=mat("Cabinet inset","c38a56",.62)
    box("Teaching cabinet",-5.62,2.82,1.01,2.70,1.04,1.66,shelf,.07)
    for z in (.55,1.07,1.58):
        box("Teaching shelf",-5.62,2.27,z,2.54,.12,.12,mat("Shelf bevel","d2a060",.54),.03)
    for x in (-6.35,-5.66,-4.97):
        box("Teaching cabinet stile",x,2.29,1.05,.10,.13,1.12,shelf,.03)
    book_stack(-6.10,2.04,.64,.56)
    book_stack(-5.35,2.04,1.17,.56)
    # Only two student desks remain at the perimeter, preserving the middle.
    desk(-4.74,-1.93,2.08,1.26,1.20)
    desk(4.85,-2.04,2.10,1.26,1.20)
    chair=mat("School chair enamel","69a7aa",.52)
    for x in (-4.70,4.90):
        box("Chair seat",x,-3.60,.74,1.22,1.08,.20,chair,.09)
        box("Chair back rail",x,-4.02,1.39,1.12,.16,1.18,mat("Chair back inset","87b9b2",.58),.12)
        for sx in (-.43,.43):
            stained = mat("Chair leg stained wood", "9a704e", .66)
            for y in (-3.21, -4.02):
                box("Chair leg", x + sx, y, .33, .11, .11, .66, stained, .025)
            box("Chair side stretcher", x + sx, -3.615, .31, .07, .82, .07, stained, .018)
            box("Back support", x + sx, -4.112, 1.22, .085, .095, .98, stained, .02)
    # Reusable classroom blocks in a wooden tray with purpose-based color coding.
    tray=mat("Block sorting tray","ba824d",.60)
    box("Counting block tray",-4.72,-1.90,1.382,1.04,.80,.13,tray,.05)
    colors=["e88b63","66aab0","edc257","83b77a"]
    for index,color in enumerate(colors):
        box("Wood counting cube",-5.07+index*.23,-1.90,1.587,.18,.18,.28,mat("Painted learning block",color,.54),.035)
    book_stack(4.64,-2.12,1.318,.46)
    # An art easel and blank sheet make a secondary learning station.
    oak=mat("Easel frame walnut","9a6746",.63)
    for x in (5.92,6.50):
        line("Easel rear leg",[(x,1.86,.18),(x,2.48,3.70)],.085,oak)
    line("Easel cross brace",[(5.96,2.12,1.10),(6.46,2.12,1.10)],.050,oak)
    box("Easel drawing board",6.22,2.05,2.79,1.68,.22,2.14,mat("Blank drawing paper","fff4d8",.88),.04)
    box("Canvas pad",6.22,1.89,2.79,1.52,.09,1.96,mat("Cotton paper","f9fcf2",.92),.028)
    box("Easel clamp",6.22,1.80,3.77,.54,.13,.18,mat("Clamp metal","51777a",.27,.54),.04)
    box("Chalk ledge",6.22,1.71,1.68,1.91,.42,.13,oak,.04)
    for i, color in enumerate(["ec8159","4f9d8b","f3c54e"]):
        box("Pastel",5.72+i*.43,1.64,1.799,.32,.11,.104,mat("Pastel wax",color,.64),.032)
    frame_rect("Easel board frame",6.22,1.90,2.79,1.84,2.26,.11,.15,oak)
    plant(-6.36,-.88,"e6ad69",[mat("Classroom green leaf","5c9467",.67),mat("Classroom lime leaf","94bd69",.70)],.85)
    basket(-5.40,-3.95,.34,"b7774c",.72)


def shelf_unit(x,y,width,height,surface,boxes=True):
    wood=mat("Shop shelf frame",surface,.61)
    back=mat("Shop shelf backing", "4f8380" if x > 0 else "825541",.78)
    box("Shop shelf back",x,y+.36,height/2,width,.18,height,back,.04)
    for sx in (-1,1):
        box("Shelf upright",x+sx*width/2,y,height/2,.18,.72,height,wood,.045)
    levels=[.18, height*.35, height*.67, height-.18]
    for z in levels:
        box("Thick shop shelf",x,y-.02,z,width+.16,.84,.16,mat("Shop shelf edge","d69d58",.54),.04)
    if not boxes:
        return
    colors=["e28b60","6da6bb","e8c15f","7bb27e","cb88ae","e8d49f"]
    ribbon = mat("Cream twill", "fff0d0", .76)
    cap = mat("Brass cap", "d19938", .37, .48)
    for level, z in enumerate(levels[:-1]):
        count=max(3,round(width/.58))
        for index in range(count):
            bx=x-width*.42+index*(width*.84/max(1,count-1))
            shape = (index + level + (1 if x > 0 else 0)) % 3
            color=mat("Neatly displayed goods",colors[(index+level*2+(3 if x>0 else 0))%len(colors)],.49)
            base = z + .08
            cy = y - .13
            if shape == 0:
                box("Wrapped parcel", bx, cy, base + .22, .39, .44, .44, color, .04)
                box("Fitted lid", bx, cy, base + .46, .43, .48, .10, color, .023)
                box("Parcel ribbon", bx, cy, base + .26, .081, .497, .524, ribbon, .014)
                for side in (-1, 1):
                    loop = [(bx + side * .073 * (1 - cos(t * pi / 8)), cy,
                             base + .574 + .045 * sin(t * pi / 8)) for t in range(17)]
                    line("Ribbon loop", loop, .018, ribbon)
                oval("Knot", (bx, cy, base + .551), (.042, .039, .051), ribbon)
            elif shape == 1:
                loft("Shouldered bottle", [(base, bx, cy, .155, .142),
                     (base + .047, bx, cy, .191, .171), (base + .406, bx, cy, .191, .171),
                     (base + .47, bx, cy, .093, .086), (base + .552, bx, cy, .09, .084)], color, 1)
                box("Screw top", bx, cy, base + .57, .212, .195, .101, cap, .038)
                oval("Foil seal", (bx, cy - .16, base + .245), (.102, .021, .107), ribbon)
            else:
                oval("Toy bear", (bx, cy, base + .196), (.19, .155, .216), color)
                oval("Bear head", (bx, cy, base + .448), (.218, .17, .193), color)
                for side in (-1, 1):
                    oval("Round ear", (bx + side * .142, cy, base + .589), (.078, .067, .082), color)
                    oval("Stitched eye", (bx + side * .075, cy - .16, base + .481), (.019,) * 3, wood)
                    oval("Bear foot", (bx + side * .114, cy - .084, base + .079), (.084, .127, .079), color)
                oval("Muzzle", (bx, cy - .161, base + .402), (.089, .043, .065), ribbon)
                oval("Nose", (bx, cy - .202, base + .429), (.028, .018, .021), wood)
    # Blank price-card holders sit at the shelf lip for front-end labels.
    card=mat("Blank price card enamel","fff4da",.82)
    for index in range(max(3,round(width/.72))):
        bx=x-width*.40+index*(width*.80/max(1,max(3,round(width/.72))-1))
        box("Empty price ticket",bx,y-.48,.22,.40,.08,.22,card,.025)


def market_scene():
    p=wall_and_floor("market")
    # Overhead canopy valance adds a distinct shop entrance silhouette.
    awning=mat("Shop awning coral canvas","e67b5e",.87)
    cream=mat("Shop awning cream stripe","fff0cf",.88)
    box("Awning header",0,4.04,5.56,9.90,.42,.32,mat("Awning frame walnut","875941",.64),.07)
    for index in range(9):
        x=-4.42+index*1.105
        box("Canvas canopy panel",x,3.71,5.16,.98,.74,.28,cream if index%2 else awning,.10,rot=(.08,0,0))
        oval("Scalloped awning hem",(x,3.69,5.02),(.48,.16,.16),cream if index%2 else awning)
    shelf_unit(-5.27,3.15,3.35,3.80,"946449",True)
    shelf_unit(5.23,3.15,3.35,3.80,"946449",True)
    # Center cashier sits behind a generous clear aisle, with the till and drawer.
    wood=mat("Checkout cabinetry","a66f49",.58)
    counter=mat("Checkout stone surface","f4d5a0",.39)
    box("Cashier counter body",0,2.66,1.15,3.65,1.45,2.20,wood,.08)
    box("Counter inset panels",0,1.91,1.12,3.17,.09,1.60,mat("Counter panels","bd8656",.65),.05)
    for x in (-1.10,-.38,.38,1.10):
        box("Counter door stile",x,1.85,1.12,.055,.06,1.52,mat("Counter trim","d2a366",.53),.02)
    box("Broad countertop",0,2.56,2.31,3.93,1.65,.24,counter,.075)
    box("Counter edge inlay",0,1.72,2.30,3.95,.12,.12,mat("Counter bullnose","fff0c5",.43),.035)
    # Register housing, till drawer and blank customer display.
    register=mat("Register sea teal","4f9592",.39)
    box("Register base",-.89,2.35,2.52,.84,.66,.24,register,.05)
    box("Register screen body",-.89,2.64,2.91,.74,.22,.58,mat("Register screen bezel","345d5c",.34),.06,rot=(.12,0,0))
    box("Blank display glass",-.89,2.51,2.92,.55,.07,.39,mat("Register display glow","9cd7d2",.20),.04)
    for index in range(8):
        x=-1.13+(index%4)*.16
        y=2.115+(index//4)*.15
        oval("Register key",(x,y,2.65),(.055,.05,.045),mat("Register key colors",["fff0cc","e78c67","8fc7c1","edbd60"][index%4],.5),segments=12)
    drawer=box("TIll drawer front",.95,1.95,1.20,.82,.10,.35,mat("Till drawer brass","c58b4a",.45),.035)
    box("Drawer pull slot",.95,1.89,1.21,.30,.04,.075,mat("Till slot","684a3c",.55),.02)
    # Center floor remains broad and free for the shopping interaction panel.
    room_rug(mat("Shop aisle runner","d6ad71",.94),0,-1.70,4.85,3.0)
    plant(-6.30,-1.18,"ce8f60",[mat("Market plant green","66946a",.66),mat("Market plant light","9cbe69",.69)],.90)
    basket(6.22,-3.70,.34,"b57849",.74)


def closet_scene():
    p=wall_and_floor("closet")
    window(-.65, p, curtains=True, size=.76)
    oak=mat("Wardrobe warm oak","916044",.62)
    door=mat("Wardrobe blue-grey panels","718bb0",.5)
    trim=mat("Wardrobe panel edge","d4a56d",.55)
    # Full-height wardrobe shows a recessed carcass, thick doors and hanging bay.
    box("Wardrobe shell",4.58,3.05,3.22,4.28,1.55,6.10,oak,.11)
    box("Open wardrobe interior",4.58,2.22,3.26,3.91,.20,5.72,mat("Wardrobe inner shadow","6e513e",.91),.04)
    for x in (2.48,4.58,6.68):
        box("Wardrobe vertical divider",x,2.05,3.22,.17,.35,5.72,trim,.035)
    # Left hanging bay with a thick rod, collars, individual hangers and garments.
    rod=mat("Hanger rail brass","c8944b",.25,.48)
    line("Hanging rail",[(2.70,1.94,5.44),(4.34,1.94,5.44)],.058,rod)
    fabric_colors=["df8b7b","77b8cc","e2b555","8db67a","9f87bc"]
    wood = mat("Hanger maple", "d7aa68", .62)
    binding = mat("Cotton binding", "f8e2c9", .85)
    for index, color_code in enumerate(fabric_colors[:3]):
        x = 2.96 + index * .56
        line("Hanger hook", [(x, 1.83, 5.12), (x, 1.93, 5.5), (x, 2.04, 5.52), (x, 2.08, 5.39)], .022, rod)
        line("Hanger", [(x-.2, 1.83, 5.00), (x, 1.83, 5.19), (x+.2, 1.83, 5.00)], .032, wood)
        color = mat("Coat fabric", color_code, .91)
        hem = 3.05 + .21 * index
        loft("Tailored jacket", [
            (hem, x, 1.79, .24, .15),
            (hem + .06, x, 1.79, .25, .15),
            (4.13, x, 1.79, .18, .12),
            (4.79, x, 1.79, .21, .15),
            (5.10, x, 1.79, .19, .12),
            (5.19, x, 1.79, .09, .08),
        ], color, 1)
        for side in (-1, 1):
            line("Turned lapel", [(x + side * .08, 1.72, 5.18), (x + side * .13, 1.66, 5.02), (x, 1.64, 4.76)], .025, binding)
            line("Sleeve", [(x + side * .13, 1.79, 5.06), (x + side * .21, 1.73, 4.82), (x + side * .22, 1.66, 4.29)], .065, color)
            oval("Cuff", (x + side * .22, 1.66, 4.29), (.073, .074, .05), binding)
        line("Button placket", [(x, 1.635, 4.78), (x, 1.662, 4.12), (x, 1.63, hem)], .014, binding)
        for z in (4.02, 4.26, 4.50):
            oval("Coat button", (x, 1.63, z), (.031, .024, .031), rod, segments=12)
    # Middle shelves show folded outfits with visible edge piping.
    shelf=mat("Closet shelf oak","bd8d5c",.62)
    for z in (1.14,2.00,2.86,3.72):
        box("Wardrobe shelf",5.62,1.95,z,1.86,.44,.17,shelf,.04)
        for index in range(3):
            color=mat("Folded clothing",["8ab9d4","d78583","e5c16f"][index],.91)
            box("Folded garment stack",5.14+index*.49,1.65,z+.25,.40,.43,.27,color,.09)
            line("Folded hem seam",[(4.99+index*.49,1.42,z+.33),(5.29+index*.49,1.42,z+.33)],.010,
                 mat("Garment piping","f7e7d0",.88),curved=False)
    # Right shelf bay includes shoes and hat boxes, each with a stable seat.
    box("Hat shelf",5.62,1.95,4.26,1.86,.66,.16,shelf,.04)
    box("Shoe shelf",5.62,1.74,.49,1.86,.98,.16,shelf,.04)
    box("Hat storage box",6.13,1.82,4.65,.88,.42,.62,mat("Hat box coral","d78267",.63),.07)
    box("Hat box lid",6.13,1.75,4.99,.99,.51,.12,mat("Hat box cream lid","f2d7a4",.57),.04)
    for index in range(3):
        sx=5.10+index*.59
        sole=mat("Shoe sole rubber","74584a",.75)
        upper=mat("Small shoe leather",["e87d68","6ea9ba","dab15a"][index],.48)
        box("Shoe sole",sx,1.54,.63,.55,.83,.12,sole,.04)
        oval("Shoe upper",(sx,1.45,.83),(.28,.39,.25),upper)
        box("Shoe tongue",sx,1.10,.89,.16,.10,.16,mat("Shoe tongue","f0d9b1",.8),.04)
    # Dressing mirror is a thick framed full-body surface; avoid reflective glare.
    frame=mat("Mirror carved frame","936349",.59)
    glass=mat("Mirror cool silver-blue","a7cbd0",.17,.12)
    box("Mirror backing",-4.88,3.52,3.42,2.48,.44,5.08,frame,.15)
    box("Mirror glass inset",-4.88,3.275,3.42,2.17,.08,4.72,glass,.09)
    # Let the opposite side of the room reflect in the glass.
    shader = glass.node_tree.nodes["Principled BSDF"]
    shader.inputs["Metallic"].default_value = .78
    shader.inputs["Roughness"].default_value = .21
    frame_rect("Inset brass trim",-4.88,3.214,3.42,2.18,4.72,.056,.044,
               mat("Mirror liner","dca157",.34,.59))
    for x in (-5.86, -3.90):
        box("Mirror support", x, 3.49, .46, .18, .29, .82, frame, .045)
        box("Mirror foot", x, 3.42, .15, .33, .82, .17, frame, .05)
    box("Mirror foot ledge",-4.88,3.24,.83,2.75,.64,.18,mat("Mirror ledge","b77f56",.55),.06)
    room_rug(mat("Closet dressing rug","9382a5",.94),-.25,-1.46,5.5,3.15)
    # A small upholstered fitting stool sits near the left side of the rug.
    box("Dressing stool legs",-2.82,-2.90,.48,1.52,1.12,.76,mat("Stool legs walnut","845c47",.65),.055)
    box("Stool cushion base",-2.82,-2.90,.95,1.74,1.34,.24,mat("Stool cushion shell","d68e83",.87),.10)
    box("Stool soft top",-2.82,-2.90,1.08,1.64,1.24,.14,mat("Stool cushion fabric","f1b3a0",.95),.08)
    line("Stool cushion piping",[(-3.53,-3.55,1.16),(-2.82,-3.60,1.16),(-2.11,-3.55,1.16)],.018,
         mat("Cushion piping cream","f8e2c8",.88))
    plant(-6.35,-1.1,"b69a82",[mat("Closet plant jade","648e72",.68),mat("Closet plant light","99bb84",.70)],.84)


SCENES={
    "room": room_scene,
    "kitchen": kitchen_scene,
    "bath": bath_scene,
    "classroom": classroom_scene,
    "market": market_scene,
    "closet": closet_scene,
}


def main():
    name = next((arg for arg in sys.argv[1:] if arg in SCENES), None)
    if not name:
        raise SystemExit("Choose one of: " + ", ".join(SCENES))
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = "RGB"
    scene.cycles.samples = 48
    scene.cycles.adaptive_threshold = .02
    SCENES[name]()
    # Keep the 20° room camera consistent across all six backgrounds. The
    # central lower-middle floor area remains clear for the live pet and UI.
    studio((0, -.42, 2.38), 14.1, 24, 4, 28.0, True)
    if name != "kitchen":
        scene.objects["Sky window"].data.energy *= .72
        scene.objects["Honey key"].data.size *= .87
    render("room-" + name, 2560, 1600)


if __name__ == "__main__":
    main()
