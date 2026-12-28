"""Individual orthographic product portraits for the V3 review shelf."""

import sys
from studio import (
    material,
    oval,
    block,
    loft,
    sweep,
    line,
    face_disc,
    solid,
    grid,
    studio,
    render,
    scene,
    shade,
    cos,
    sin,
    pi,
)

milk = material("Milk enamel", "fff3d9", 0.32)
navy = material("Ink", "243558", 0.44)
gold = material("Brass", "ffc043", 0.27, 0.58)
sun = material("Marigold", "ffbb22", 0.44)
red = material("Tomato", "e54945", 0.49)
blue = material("Cornflower", "288ada", 0.56)
lake = material("Lagoon", "0c988f", 0.5)
mint = material("Mint", "65e3ca", 0.4)
pink = material("Rose", "f7859b", 0.62, velvet=0.09)
wood = material("Ash", "dc9354", 0.69)
bark = material("Walnut", "874424", 0.73)
leaf = material("Fresh leaf", "73bb40", 0.62)
cream = material("Vanilla", "ffe497", 0.58)


def ring(x, y, z, r, thickness, mat, depth=1):
    line(
        "Binding",
        [(x + r * cos(i * pi / 16), y + r * depth * sin(i * pi / 16), z) for i in range(32)],
        thickness,
        mat,
        True,
    )


def badge(x, y, z, r, mat, heart=False):
    path = []
    for i in range(80 if heart else 10):
        if heart:
            a = i * pi / 40
            dx = sin(a) ** 3
            dz = (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16
        else:
            a = i * pi / 5
            dx, dz = sin(a), cos(a)
            if i % 2:
                dx *= 0.54
                dz *= 0.54
        path.append((x + r * dx, z + r * dz))
    solid("Embossed charm", [(a, y + d, b) for d in (0.13 * r, -0.13 * r) for a, b in path], mat, 0.085 * r)


def cap(color):
    cloth = material("Cotton twill", color, 0.84, velvet=0.16)
    binding = material("Piping", "154b92" if color == "167edb" else "9e2035", 0.63)

    def crown(u, v):
        a = v * 2 * pi
        t = u * pi / 2
        radius = 0.898 * cos(t) ** 0.84 * (1 - 0.015 * cos(6 * a))
        return radius * cos(a), radius * sin(a) + 0.15, 0.58 + 0.914 * sin(t)

    grid("Six panel cap", 48, 144, crown, cloth, True)
    for i in range(6):
        seam = [crown(k / 32, i / 6) for k in range(33)]
        line("Crown seam", seam, 0.012, binding)
        x, y, z = crown(0.53, (i + 0.5) / 6)
        oval("Eyelet", (x, y, z), (0.046, 0.042, 0.04), binding)
        oval("Vent", (x * 1.024, y + (y - 0.15) * 0.024, z + 0.014), (0.026, 0.026, 0.026), navy)
    oval("Covered button", (0, 0.15, 1.501), (0.106, 0.106, 0.063), cloth)
    ring(0, 0.15, 0.589, 0.897, 0.035, binding)

    def visor(u, v):
        a = (v - 0.5) * 2.72
        return (
            (0.854 + 0.13 * u) * sin(a),
            0.15 - (0.831 + 0.783 * u) * cos(a),
            0.601 - 0.127 * u * sin(a) ** 2 - 0.17 * u * cos(a),
        )

    mesh = grid("Curved peak", 24, 80, visor, cloth)
    mesh.modifiers.new("Felt core", "SOLIDIFY").thickness = 0.048
    line("Turned brim", [visor(1, i / 72) for i in range(73)], 0.03, binding)
    for i in range(42):
        line("Top stitch", [visor(0.85, (i + k) / 42) for k in (0.1, 0.76)], 0.006, milk)
    badge(0, -0.747, 1.009, 0.264, red if color == "f7ad27" else sun)


def ball():
    shade("Contact", (0, 0, 0.012), (0.65, 0.55), 0.46)
    for i, color in enumerate([red, sun, milk, blue, lake, mint]):

        def panel(u, v):
            t = (u - 0.5) * pi
            a = (i + v) * pi / 3 + 0.59 * sin(t)
            r = 0.881 - 0.019 * cos(2 * pi * v) ** 9
            return r * cos(a) * cos(t), r * sin(a) * cos(t), 0.9 + r * sin(t)

        grid("Spiral leather panel", 64, 32, panel, color)
        line("Inset seam", [panel(j / 32, 0) for j in range(33)], 0.009, milk)
    oval("Valve patch", (0, 0, 1.758), (0.15, 0.15, 0.04), milk)
    ring(0, 0, 1.792, 0.044, 0.012, navy)


def brush():
    oval("Beech paddle", (0, 0.31, 0.62), (0.61, 0.72, 0.195), wood)
    oval("Rubber cushion", (0, 0.31, 0.755), (0.547, 0.674, 0.126), lake)
    sweep(
        "Grip",
        [(0, -1.24, 0.34), (0, -1.21, 0.34), (0, -1, 0.36), (0, -0.53, 0.48), (0, -0.19, 0.6)],
        [0.03, 0.223, 0.23, 0.115, 0.301],
        wood,
        0.58,
        (0, 0, 1),
    )
    ring(0, -1.058, 0.489, 0.071, 0.018, bark)
    for i in range(-3, 4):
        for j in range(-4, 5):
            d = (i / 3.5) ** 2 + (j / 4.5) ** 2
            if d > 0.88:
                continue
            x, y = i * 0.14, 0.31 + j * 0.136
            point = (x * 1.085, y + 0.011 * j, 1.17 - 0.091 * d)
            line("Pin", [(x, y, 0.765), point], 0.018, cream)
            oval("Round pin tip", point, (0.039,) * 3, red)


def book():
    for z in (0.37, 0.826):
        block("Cloth cover", (0, 0, z), (1.56, 1.97, 0.092), lake, 0.045)
    block("Page block", (0.035, 0, 0.595), (1.394, 1.838, 0.386), milk, 0.04)
    for j in range(6):
        block("Gathering", (0.04, 0, 0.459 + j * 0.054), (1.402, 1.848, 0.013), cream, 0.006)
    block("Spine", (-0.71, 0, 0.598), (0.22, 1.98, 0.547), mint, 0.1)
    block("Bookmark", (0.35, -0.958, 0.59), (0.186, 0.56, 0.019), red, 0.007)
    for w, c in [(0.59, gold), (0.55, lake)]:
        block("Cover border", (0.061, 0, 0.881 + (0.59 - w)), (2 * w, 2 * w + 0.44, 0.045), c, 0.022)
    for j, c in enumerate([gold, sun]):
        oval("Cover stamp", (0.06, 0, 0.949 + j * 0.031), (0.397 - j * 0.042, 0.397 - j * 0.042, 0.045), c)
    for i in range(4):
        oval(
            "Paw toe",
            (0.06 + 0.19 * sin(i - 0.15 - 1.35), 0.065 + 0.116 * cos(i - 1.5), 1.027),
            (0.055, 0.066, 0.031),
            milk,
        )
    oval("Paw pad", (0.06, -0.064, 1.026), (0.133, 0.095, 0.032), milk)


def bowl():
    loft(
        "Stoneware",
        [
            (0.22, 0, 0, 0, 0),
            (0.23, 0, 0, 0.862, 0.862),
            (0.28, 0, 0, 0.934, 0.934),
            (0.36, 0, 0, 0.934, 0.934),
            (0.85, 0, 0, 0.743, 0.743),
            (0.86, 0, 0, 0.676, 0.676),
            (0.44, 0, 0, 0.61, 0.61),
            (0.44, 0, 0, 0, 0),
        ],
        blue,
    )
    ring(0, 0, 0.264, 0.868, 0.049, navy)
    ring(0, 0, 0.821, 0.725, 0.051, milk)
    for j in range(3):
        count = 14 - 5 * j
        for i in range(count):
            a = 2 * pi * i / count + j
            r = 0.511 - 0.173 * j
            block(
                "Biscuit",
                (r * cos(a), r * sin(a), 0.795 + j * 0.128),
                (0.212, 0.206, 0.166),
                bark if i % 2 else wood,
                0.066,
                (0.21, 0.17, a),
            )
    badge(0, -0.883, 0.553, 0.186, sun)


def soap():
    block("Soap tray", (0, 0, 0.351), (1.96, 1.37, 0.258), lake, 0.12)
    block("Lip", (0, 0, 0.471), (1.91, 1.324, 0.11), mint, 0.05)
    block("Rose soap", (0, 0, 0.761), (1.57, 1.056, 0.543), pink, 0.254)
    for i in range(4):
        oval(
            "Pressed paw",
            (0.22 * sin(i - 1.5), 0.04 + 0.19 * cos(i - 1.5), 1.027),
            (0.071, 0.09, 0.024),
            milk,
        )
    oval("Paw pad", (0, -0.092, 1.027), (0.173, 0.121, 0.029), milk)
    for x, y, z, r in [(-0.69, 0.27, 1.12, 0.218), (-0.42, 0.34, 1.39, 0.145), (-0.82, 0.12, 1.47, 0.088)]:
        oval("Suds", (x, y, z), (r,) * 3, mint)
        oval("Reflection", (x - r * 0.36, y - r * 0.54, z + r * 0.74), (r * 0.21,) * 3, milk)


def towel():
    for i, color in enumerate([blue, milk, mint]):
        z = 0.356 + i * 0.342
        block("Folded terry", (0, 0, z), (1.91, 1.237, 0.368), color, 0.166)
        for j in range(16):
            x = -0.42 + 0.056 * j
            line(
                "Edge loop",
                [(x, -0.603, z - 0.072), (x - 0.011, -0.621, z - 0.053), (x, -0.617, z - 0.031)],
                0.007,
                color,
            )
        line("Hem", [(-0.74, -0.626, z), (0.736, -0.626, z)], 0.014, lake)
        for side in [-1, 1]:
            x = side * 0.566
            line(
                "Woven stripe",
                [(x, -0.628, z - 0.046), (x, -0.59, z + 0.128), (x, -0.48, z + 0.183), (x, 0.48, z + 0.183)],
                0.025,
                sun,
            )


def pencil():
    for i, c in enumerate([red, sun, blue]):
        x = (i - 1) * 0.427
        offset = 0.09 * (1 - abs(i - 1))
        for z, h, r, mat in [
            (0.134, 1.363, 0.181, c),
            (0.297, 1.043, 0.186, cream),
            (0.352, 0.067, 0.19, c),
            (1.225, 0.061, 0.19, c),
        ]:
            loft("Wax and wrap", [(z + offset, x, 0, r, r), (z + h + offset, x, 0, r, r)], mat, 0)
        loft(
            "Wax point",
            [
                (1.49 + offset, x, 0, 0.18, 0.18),
                (1.508 + offset, x, 0, 0.18, 0.18),
                (1.877 + offset, x, 0, 0.048, 0.048),
                (1.88 + offset, x, 0, 0, 0),
            ],
            c,
        )
        oval("Heel", (x, 0, 0.136 + offset), (0.182, 0.182, 0.041), c)
        badge(x, -0.191, 0.824, 0.116, c)


def drink():
    loft(
        "Cup",
        [
            (0.138, 0, 0, 0, 0),
            (0.142, 0, 0, 0.457, 0.457),
            (0.186, 0, 0, 0.503, 0.503),
            (1.33, 0, 0, 0.672, 0.672),
            (1.36, 0, 0, 0.64, 0.64),
        ],
        blue,
    )
    for z, r, c in [(0.238, 0.504, navy), (1.282, 0.649, mint), (1.385, 0.664, milk)]:
        ring(0, 0, z, r, 0.046, c)
    oval("Lid", (0, 0, 1.39), (0.69, 0.69, 0.083), mint)
    line("Straw", [(0.104, 0, 1.46), (0.135, 0, 1.776), (0.209, 0, 1.836), (0.526, 0, 1.956)], 0.067, red)
    for i in range(4):
        ring(0.125, 0, 1.63 + i * 0.036, 0.068, 0.009, milk)
    badge(0, -0.627, 0.768, 0.269, milk, True)


def charm(key):
    if key == "coin":
        face_disc("Reeded blank", (0, 0, 0.95), 0.875, 0.221, gold)
        for r, c in [(0.776, sun), (0.698, gold)]:
            face_disc("Raised border", (0, -0.137 - (0.776 - r) * 0.42, 0.95), r, 0.054, c)
        for i in range(32):
            a = pi * i / 16
            oval("Rim bead", (0.743 * sin(a), -0.177, 0.95 + 0.743 * cos(a)), (0.021,) * 3, milk)
        badge(0, -0.23, 0.95, 0.568, cream)
    elif key == "sun":
        for i in range(12):
            a = i * pi / 6
            oval("Ray", (0.798 * sin(a), 0, 1 + 0.798 * cos(a)), (0.073, 0.081, 0.18), sun, (0, a, 0))
        face_disc("Halo", (0, 0, 1), 0.586, 0.133, red)
        oval("Sunlight", (0, -0.09, 1), (0.56, 0.244, 0.56), sun)
    else:
        heart = key == "heart"
        for r, y, c in [(0.927, 0, gold), (0.822, -0.049, milk), (0.736, -0.101, red if heart else sun)]:
            badge(0, y, 1, r, c, heart)


def bow():
    for side in [-1, 1]:
        sweep(
            "Ribbon end",
            [(0, 0, 0.96), (0.26 * side, 0.1, 0.74), (0.36 * side, 0.09, 0.5), (0.631 * side, -0.04, 0.213)],
            [0.08, 0.168, 0.15, 0.233],
            red,
            0.27,
        )
        for sign in [-1, 1]:
            sweep(
                "Loop",
                [
                    (0.04 * side, 0, 0.95),
                    (0.45 * side, sign * 0.25, 1.04),
                    (0.826 * side, sign * 0.17, 1.14),
                    (0.877 * side, 0, 1.14),
                ],
                [0.127, 0.29, 0.452, 0.367],
                pink,
                0.18,
            )
        oval("Rolled fold", (0.864 * side, 0, 1.14), (0.067, 0.136, 0.364), red)
        line(
            "Pleat",
            [(0.16 * side, -0.157, 0.95), (0.442 * side, -0.263, 1.032), (0.669 * side, -0.225, 1.114)],
            0.013,
            red,
        )
    block("Knotted band", (0, -0.076, 0.939), (0.418, 0.581, 0.515), red, 0.16)


def fish():
    oval("Flank", (0, 0, 0.95), (0.769, 0.32, 0.542), sun)
    for side in (-1, 1):
        sweep(
            "Forked tail",
            [
                (0.55, 0, 0.93),
                (0.702, 0, 0.96),
                (0.966, 0, 0.94 + side * 0.263),
                (1.069, 0, 0.933 + side * 0.451),
            ],
            [0.09, 0.125, 0.226, 0.021],
            red,
            0.34,
        )
    sweep(
        "Dorsal fin",
        [(-0.38, 0, 1.27), (-0.151, 0, 1.61), (0.139, 0, 1.556), (0.41, 0, 1.34)],
        [0.017, 0.169, 0.119, 0.021],
        red,
        0.35,
    )
    for x in [-0.182, 0.353]:
        r = (1 - (x / 0.769) ** 2) ** 0.5
        line(
            "Ivory band",
            [(x, 0.321 * r * cos(a * pi / 20), 0.95 + 0.542 * r * sin(a * pi / 20)) for a in range(40)],
            0.048,
            milk,
            True,
        )
    for side in [-1, 1]:
        oval("Fin", (0.149, 0.318 * side, 0.827), (0.226, 0.079, 0.116), red, (0, 0.38, 0))
        oval("Iris", (-0.483, side * 0.246, 1.042), (0.104, 0.047, 0.119), navy)
        oval("Glint", (-0.51, side * 0.283, 1.081), (0.033,) * 3, milk)
    line("Smile", [(-0.724, -0.111, 0.89), (-0.671, -0.144, 0.837), (-0.58, -0.19, 0.86)], 0.014, bark)


def banana():
    for i in (-1, 0, 1):

        def peel(u, v):
            a = 2 * pi * v
            r = 0.189 * sin(pi * u) ** 0.41 * (1 + 0.045 * cos(5 * a))
            return (
                1.72 * u - 0.85,
                r * cos(a) + i * 0.237,
                0.48 + i * 0.112 + 1.97 * (u - 0.431) ** 2 + r * sin(a),
            )

        grid("Ribbed banana", 88, 50, peel, [sun, cream, sun][i + 1], True)
        oval("Blossom end", (-0.84, i * 0.237, 0.848 + i * 0.112), (0.052, 0.073, 0.069), bark)
        sweep(
            "Tapered neck",
            [
                (0.68, i * 0.237, 0.94 + i * 0.112),
                (0.851, i * 0.22, 1.181 + i * 0.112),
                (0.839, i * 0.053, 1.41),
            ],
            [0.131, 0.115, 0.081],
            sun,
        )
    sweep("Stem", [(0.841, 0, 1.329), (0.83, 0, 1.5), (0.725, 0, 1.63)], [0.206, 0.128, 0.119], leaf)
    oval("Cut end", (0.734, 0, 1.627), (0.099, 0.104, 0.06), bark)


def shoe():
    block("Rubber outsole", (0, 0, 0.351), (2.011, 0.953, 0.329), milk, 0.16)
    block("Tread", (0, 0, 0.241), (1.942, 0.904, 0.146), navy, 0.068)
    block("Vamp", (0, 0, 0.599), (1.964, 0.934, 0.562), blue, 0.26)
    block("Toe guard", (-0.734, 0, 0.551), (0.593, 0.929, 0.488), milk, 0.218)
    block("Quarter", (0.461, 0, 0.864), (0.989, 0.913, 0.968), blue, 0.229)
    oval("Throat", (0.497, 0, 1.33), (0.356, 0.322, 0.052), navy)
    ring(0.497, 0, 1.333, 0.37, 0.055, mint, 0.876)
    for i in range(3):
        x, z = -0.383 + 0.155 * i, 0.848 + 0.115 * i
        line(
            "Lace", [(x, -0.371, z - 0.09), (x, -0.214, z), (x, 0.214, z), (x, 0.371, z - 0.09)], 0.039, milk
        )
    badge(0.521, -0.474, 0.842, 0.229, sun)


def tree():
    sweep(
        "Trunk",
        [(0, 0, 0.038), (0.01, 0, 0.102), (-0.074, 0, 0.732), (0.101, 0, 1.453)],
        [0.29, 0.191, 0.126, 0.079],
        bark,
    )
    for side in (-1, 1):
        sweep(
            "Branch",
            [(0, 0, 0.5), (side * 0.201, 0, 0.872), (side * 0.535, 0, 1.004)],
            [0.118, 0.089, 0.045],
            wood,
        )
    for i, (x, z, r) in enumerate([(-0.478, 1.222, 0.492), (0.469, 1.261, 0.466), (0.018, 1.634, 0.566)]):

        def canopy(u, v):
            a = 2 * pi * v
            b = pi * (u - 0.5)
            w = r * cos(b) * (1 + 0.083 * cos(5 * a + 2 * b))
            return x + w * cos(a), w * sin(a), z + r * sin(b) + 0.051 * cos(4 * a) * cos(b)

        grid("Leaf cluster", 40, 64, canopy, [lake, leaf, leaf][i], True)
        for j in (-1, 1):
            px = x + j * 0.214
            oval("Apple", (px, -r * 0.918, z + 0.086 * j), (0.11, 0.109, 0.113), red)
            oval(
                "Leaf",
                (px + 0.055, -r * 0.922, z + 0.086 * j + 0.107),
                (0.089, 0.035, 0.04),
                mint,
                (0, -0.54, 0),
            )


def shop():
    block("Plinth", (0, 0, 0.191), (2, 0.956, 0.211), wood, 0.076)
    block("Facade", (0, 0, 0.905), (1.778, 0.836, 1.367), cream, 0.067)
    block("Frame", (-0.418, -0.426, 0.804), (0.659, 0.083, 1.166), lake, 0.031)
    block("Door pane", (-0.418, -0.491, 0.962), (0.49, 0.057, 0.546), mint, 0.026)
    face_disc("Door knob", (-0.206, -0.51, 0.592), 0.052, 0.07, gold)
    block("Display", (0.381, -0.432, 0.884), (0.739, 0.085, 0.743), blue, 0.023)
    block("Sill", (0.381, -0.517, 0.485), (0.874, 0.273, 0.121), wood, 0.024)
    badge(0.381, -0.494, 0.894, 0.222, sun)
    for i in range(7):
        c = milk if i % 2 else red
        x = (i - 3) * 0.287
        block("Canopy", (x, -0.106, 1.604), (0.29, 1.248, 0.107), c, 0.038, (0.251, 0, 0))
        oval("Scalloped valance", (x, -0.71, 1.407), (0.145, 0.064, 0.161), c)


key = sys.argv[1]
models = {
    "fish": fish,
    "shop": shop,
    "shoe": shoe,
    "tree": tree,
    "banana": banana,
    "ball": ball,
    "book": book,
    "soap": soap,
    "water": drink,
    "brush": brush,
    "crayon": pencil,
    "pet-food": bowl,
    "towel": towel,
    "ribbon": bow,
}
if key in models:
    models[key]()
elif key in ["blue-hat", "red-hat", "hat"]:
    cap({"blue-hat": "167edb", "red-hat": "dd3043", "hat": "f7ad27"}[key])
else:
    assert key in ["coin", "sun", "heart", "star"]
    charm(key)
angle = {"shoe": 22, "banana": 29, "book": 53, "soap": 39, "brush": 47, "pet-food": 31, "towel": 28}.get(
    key, 16
)
studio(
    (0, 0, 1.1 if key == "tree" else (0.91 if angle < 25 else 0.682)),
    3.09 if key in ["book", "brush"] else 2.68,
    angle,
    -23 if angle > 25 else -13,
)
scene.cycles.samples = 16
render("object-" + key, 1024, 1024)
