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
terry = material("Terry loop", "b8ebe4", 0.93, velvet=0.08)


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
    seam_thread = material("Cotton topstitch", "d9e6e7", 0.79)
    underside = material("Sweatband lining", "173d63" if color == "167edb" else "702838", 0.87, velvet=0.12)

    def crown(u, v):
        a = v * 2 * pi
        t = u * pi / 2
        radius = 0.898 * cos(t) ** 0.84 * (1 - 0.015 * cos(6 * a))
        return radius * cos(a), radius * sin(a) + 0.15, 0.58 + 0.914 * sin(t)

    grid("Six panel cap", 48, 144, crown, cloth, True)
    for i in range(6):
        seam = [crown(k / 32, i / 6) for k in range(33)]
        line("Crown seam", seam, 0.012, binding)
        for k in range(2, 29, 3):
            a, b = crown(k / 32, i / 6), crown((k + 1) / 32, i / 6)
            line("Crown saddle stitch", [a, b], 0.0058, seam_thread)
        x, y, z = crown(0.53, (i + 0.5) / 6)
        oval("Eyelet", (x, y, z), (0.046, 0.042, 0.04), binding)
        oval("Vent", (x * 1.024, y + (y - 0.15) * 0.024, z + 0.014), (0.026, 0.026, 0.026), navy)
    oval("Covered button", (0, 0.15, 1.501), (0.106, 0.106, 0.063), cloth)
    ring(0, 0.15, 0.589, 0.897, 0.035, binding)
    ring(0, 0.15, 0.568, 0.845, 0.055, underside)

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
        line("Top stitch", [visor(0.84, (i + k) / 42) for k in (0.12, 0.72)], 0.0055, seam_thread)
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
        for j in range(24):
            # Paired stitches sit on the rolled edges, clear of the valve.
            t = 0.09 + j * 0.034
            for v in (0.045, 0.955):
                line("Saddle stitch", [panel(t, v), panel(t + 0.018, v)], 0.006, cream)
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
    oval("Recessed strap socket", (0, -1.058, 0.48), (0.075, 0.075, 0.019), navy)
    ring(0, 0.31, 0.782, 0.524, 0.018, cream, 1.19)
    for j in range(3):
        ring(0, -0.63 - j * 0.072, 0.45 - j * 0.017, 0.151, 0.012, bark, 0.21)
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

    for i in range(4):
        y = (i - 1.5) * 0.486
        block("Spine ribs", (-0.71, y, 0.599), (0.237, 0.047, 0.558), gold, 0.019)
    for x in [-0.42, 0.54]:
        for y in [-0.64, 0.64]:
            oval("Corner embossing", (x, y, 0.944), (0.039, 0.039, 0.013), gold)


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
        film = material("Seafoam film", "8eeade", 0.13)
        film.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value = 0.72
        oval("Suds", (x, y, z), (r,) * 3, film)
        oval("Reflection", (x - r * 0.36, y - r * 0.54, z + r * 0.74), (r * 0.21,) * 3, milk)

    for x, y, z, r in [(-0.69, 0.27, 1.12, 0.218), (-0.42, 0.34, 1.39, 0.145), (-0.82, 0.12, 1.47, 0.088)]:
        line(
            "Soap film rim",
            [(x + r * 0.96 * cos(t * 0.1), y - r * 0.30, z + r * 0.96 * sin(t * 0.1)) for t in range(38, 59)],
            0.008,
            milk,
        )


def towel():
    towel_colors = [
        material("Terry blue", "288ada", 0.96, velvet=0.12),
        material("Terry cream", "fff3d9", 0.96, velvet=0.1),
        material("Terry mint", "65e3ca", 0.96, velvet=0.12),
    ]
    for i, color in enumerate(towel_colors):
        nodes, links = color.node_tree.nodes, color.node_tree.links
        coords = nodes.new("ShaderNodeTexCoord")
        warp = nodes.new("ShaderNodeTexWave")
        weft = nodes.new("ShaderNodeTexWave")
        warp.wave_type = weft.wave_type = "BANDS"
        warp.bands_direction = "X"
        weft.bands_direction = "Y"
        warp.inputs["Scale"].default_value = 120
        weft.inputs["Scale"].default_value = 148
        weave = nodes.new("ShaderNodeMath")
        weave.operation = "MULTIPLY"
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.055
        bump.inputs["Distance"].default_value = 0.012
        shader = nodes.get("Principled BSDF")
        links.new(coords.outputs["Generated"], warp.inputs["Vector"])
        links.new(coords.outputs["Generated"], weft.inputs["Vector"])
        links.new(warp.outputs["Color"], weave.inputs[0])
        links.new(weft.outputs["Color"], weave.inputs[1])
        links.new(weave.outputs["Value"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], shader.inputs["Normal"])
        z = .308 + i * .342
        # Cross-section follows the lower layer into the front fold and back over the top.
        def fold(u, v):
            x = (v - .5) * 1.79
            if u < .4:
                y, height = .54 - 2.52 * u, -.086
            elif u <= .6:
                angle = (u - .4) * 5 * pi
                y, height = -.468 - .119 * sin(angle), -.086 * cos(angle)
            else:
                y, height = -.468 + 2.46 * (u - .6), .086
            relief = .024 * sin(6 * x + i) * cos(y * 3) - .035 * (2 * v - 1) ** 6
            return x + .037 * (i - 1), y + .037 * sin(4 * x + i), z + height + relief

        cloth = grid("Doubled terry", 100, 48, fold, color)
        shell = cloth.modifiers.new("Terry pile", "SOLIDIFY")
        shell.thickness = .154
        shell.offset = 0
        bevel = cloth.modifiers.new("Soft selvedge", "BEVEL")
        bevel.width = .055
        bevel.segments = 5
        for v in (.105, .143, .857, .895):
            stripe = []
            for j in range(81):
                u = j / 80
                x, y, h = fold(u, v)
                angle = min(pi, max(0, (u - .4) * 5 * pi))
                stripe.append((x, y - .076 * sin(angle), h - .076 * cos(angle)))
            line("Woven border", stripe, .015 if v in (.105, .895) else .009, lake if i == 1 else milk)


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

        line(
            "Paper overlap",
            [(x - 0.133, -0.133, 0.344 + offset), (x - 0.133, -0.133, 1.308 + offset)],
            0.007,
            wood,
        )
        for level in (0.445, 1.178):
            ring(x, 0, level + offset, 0.186, 0.006, c)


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
    oval("Straw bore", (0.529, 0, 1.958), (0.009, 0.046, 0.046), navy, (0, -0.363, 0))
    ring(0.104, 0, 1.466, 0.095, 0.016, lake)
    for j in range(3):
        ring(0, 0, 0.356 + j * 0.052, 0.523 + 0.007 * j, 0.009, mint)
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
        amber = material("Amber enamel", "ff8a16", .26)
        honey = material("Honey glaze", "ffca26", .22)
        for i in range(12):
            angle = i * pi / 6
            def ray(u, v):
                length = .42 if i % 2 else .568
                radius = .51 + u * length
                width = .119 * (1 - u ** 1.4) ** .68
                offset = width * cos(2 * pi * v)
                depth = width * .74 * sin(2 * pi * v)
                return (radius * sin(angle) + offset * cos(angle), depth,
                        1 + radius * cos(angle) - offset * sin(angle))

            grid("Tapered sunbeam", 24, 32, ray, amber if i % 2 else sun, True)
            line("Inlaid ray", [ray(.12 + j * .031, .75) for j in range(22)], .012, gold)
        face_disc("Brass bezel", (0, 0, 1), .612, .17, gold)
        oval("Amber lip", (0, -.075, 1), (.577, .196, .577), amber)
        oval("Glazed centre", (0, -.125, 1), (.53, .22, .53), honey)
        for radius, start, stop in [(.412, -.99, -.31), (.422, -.18, -.1)]:
            depth = -.125 - .22 * (1 - (radius / .53) ** 2) ** .5
            line("Glaze reflection", [(radius * sin(a), depth, 1 + radius * cos(a))
                  for a in [start + (stop - start) * j / 16 for j in range(17)]], .016, cream)
    else:
        heart = key == "heart"
        for r, y, c in [(0.927, 0, gold), (0.822, -0.049, milk), (0.736, -0.101, red if heart else sun)]:
            badge(0, y, 1, r, c, heart)

        # Raised enamel with a curved face following the border.
        def enamel(u, v):
            a = 2 * pi * v
            if heart:
                dx = sin(a) ** 3
                dz = (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16
            else:
                sector = (a * 5 / pi) % 10
                k = int(sector)
                f = sector - k

                def corner(i):
                    radius = 0.54 if i % 2 else 1
                    return radius * sin(i * pi / 5), radius * cos(i * pi / 5)

                x, z = corner(k)
                X, Z = corner(k + 1)
                dx, dz = x + (X - x) * f, z + (Z - z) * f
            return 0.705 * u * dx, -0.194 - 0.144 * (1 - u * u), 1 + 0.705 * u * dz

        glaze = material("Domed enamel", "ef4252" if heart else "ffb519", 0.235)
        grid("Cloisonne", 32, 160, enamel, glaze, True)


def bow():
    from math import sin, cos, pi
    satin = material("Rose silk", "ed4169", .31, velvet=.22)
    selvedge = material("Woven blush border", "ff9b9c", .39, velvet=.15)

    def cloth(name, surface):
        fabric = grid(name, 80, 36, surface, satin)
        shell = fabric.modifiers.new("Double weave", "SOLIDIFY")
        shell.thickness = .021
        for edge in (.035, .965):
            line("Woven edge", [surface(i / 80, edge) for i in range(81)], .009, selvedge)

    for side in (-1, 1):
        def loop(u, v):
            # Return the cloth behind the front fold, pinching both ends at the knot.
            spread = sin(pi * u)
            across = 2 * v - 1
            radius = .09 + .87 * spread - .08 * across ** 4 * spread
            width = .114 + .298 * spread
            pleat = .082 * cos(2 * pi * across) * (1 - spread ** 3)
            depth = -.26 * sin(2 * pi * u) + pleat - .035 * spread
            return side * radius, depth, .97 + .2 * spread + width * across

        def tail(u, v):
            across = 2 * v - 1
            drop = u - .15 * (1 - abs(across)) * u ** 5
            radius = .06 + .56 * drop + (.09 + .1 * u) * across
            depth = .13 * sin(2 * pi * drop) + .04 * across ** 2
            return side * radius, depth, .97 - .79 * drop + .11 * across

        cloth("Looped silk", loop)
        cloth("Swallowtail", tail)

    def wrap(u, v):
        angle = 2 * pi * u + pi
        across = 2 * v - 1
        roll = .205 + .02 * cos(2 * pi * v) - .023 * across ** 6
        return .164 * across + .044 * sin(angle), -.046 - roll * cos(angle), .967 + roll * sin(angle)

    cloth("Bias cut knot", wrap)


def fish():
    scales = material("Tangerine scales", "ff8827", .26)
    membrane = material("Coral membrane", "f44935", .48, velvet=.18)
    belly = material("Pearl belly", "ffe6a1", .34)

    def flank(u, v):
        longitude = pi * (u - .5)
        angle = 2 * pi * v
        radius = cos(longitude) * (1 - .12 * sin(longitude))
        return .769 * sin(longitude), .32 * radius * cos(angle), .95 + .542 * radius * sin(angle)

    grid("Streamlined flank", 80, 72, flank, scales, True)
    def underside(u, v):
        x, y, z = flank(u, .615 + .27 * v)
        return x, y * 1.009, z - .004
    grid("Pearl belly", 72, 32, underside, belly)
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
            membrane,
            0.34,
        )
    sweep(
        "Dorsal fin",
        [(-0.38, 0, 1.27), (-0.151, 0, 1.61), (0.139, 0, 1.556), (0.41, 0, 1.34)],
        [0.017, 0.169, 0.119, 0.021],
        membrane,
        0.35,
    )
    for x in [-0.182, 0.353]:
        r = (1 - (x / 0.769) ** 2) ** 0.5 * (1 - .12 * x / .769)
        line(
            "Ivory band",
            [(x, 0.321 * r * cos(a * pi / 20), 0.95 + 0.542 * r * sin(a * pi / 20)) for a in range(40)],
            0.036,
            milk,
            True,
        )
    for side in [-1, 1]:
        oval("Fin", (0.149, 0.318 * side, 0.827), (0.226, 0.079, 0.116), membrane, (0, 0.38, 0))
        oval("Iris", (-0.483, side * 0.246, 1.042), (0.104, 0.047, 0.119), navy)
        oval("Glint", (-0.51, side * 0.283, 1.081), (0.033,) * 3, milk)
    def cheek(x, z):
        radius = (1 - (x / .769) ** 2) ** .5 * (1 - .12 * x / .769)
        depth = .32 * (radius ** 2 - ((z - .95) / .542) ** 2) ** .5
        return x, -depth - .006, z

    line("Smile", [cheek(-.73 + .174 * j / 16, .901 - .062 * sin(pi * j / 16))
                   for j in range(17)], .016, bark)

    for side in (-1, 1):
        for i in range(3):
            line(
                "Fin rays",
                [
                    (0.648, -0.052, 0.96),
                    (0.81, -0.063, 0.96 + side * (0.08 + i * 0.06)),
                    (0.96, -0.036, 0.96 + side * (0.207 + i * 0.07)),
                ],
                0.009,
                sun,
            )
        line(
            "Fin membrane fold",
            [(0.12, 0.34 * side, 0.83), (0.23, 0.35 * side, 0.84 + 0.07 * side),
             (0.33, 0.35 * side, 0.83 + 0.11 * side)],
            0.007,
            milk,
        )
    line(
        "Gill cover",
        [cheek(-.371 + .061 * sin(pi * j / 16), 1.147 - .354 * j / 16) for j in range(17)],
        0.014,
        cream,
    )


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
        # Fine longitudinal ridges follow the fruit surface and clarify the peel seams.
        for phase in (2.18, 3.14, 4.10):
            points = []
            for k in range(25):
                u = 0.11 + 0.78 * k / 24
                a = phase + 0.045 * sin(pi * u)
                radius = 0.189 * sin(pi * u) ** 0.41 * (1 + 0.045 * cos(5 * a))
                points.append((1.72 * u - 0.85, radius * cos(a) + i * 0.237,
                               0.48 + i * 0.112 + 1.97 * (u - 0.431) ** 2 + radius * sin(a)))
            line("Peel rib", points, 0.009, cream if phase == 3.14 else sun)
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

    for i in (-1, 0, 1):
        line(
            "Stem fibre",
            [
                (0.873 + i * 0.048, -0.125, 1.325),
                (0.837 + i * 0.046, -0.129, 1.482),
                (0.766 + i * 0.045, -0.084, 1.602),
            ],
            0.008,
            cream,
        )
    shade("Peel contact", (0, 0, 0.158), (0.917, 0.615), 0.34)


def shoe():
    block("Rubber outsole", (0, 0, 0.351), (2.011, 0.953, 0.329), milk, 0.16)
    block("Tread", (0, 0, 0.241), (1.942, 0.904, 0.146), navy, 0.068)
    block("Vamp", (0, 0, 0.599), (1.964, 0.934, 0.562), blue, 0.26)
    # A rounded toe cap sits over the vamp with a clean stitched join.
    oval("Padded toe cap", (-0.712, 0, 0.601), (0.356, 0.474, 0.256), milk)
    block("Quarter", (0.461, 0, 0.864), (0.989, 0.913, 0.968), blue, 0.229)
    oval("Padded tongue", (0.028, 0, 1.08), (0.319, 0.237, 0.49), lake, (0, -0.18, 0))
    oval("Tongue label patch", (0.031, -0.225, 1.265), (0.199, 0.03, 0.1), milk)
    oval("Throat lining", (0.497, 0, 1.33), (0.356, 0.322, 0.052), navy)
    ring(0.497, 0, 1.333, 0.37, 0.055, mint, 0.876)
    for i in range(3):
        x, z = -0.383 + 0.155 * i, 0.848 + 0.115 * i
        line(
            "Lace", [(x, -0.371, z - 0.09), (x, -0.214, z), (x, 0.214, z), (x, 0.371, z - 0.09)], 0.039, milk
        )
        for side in [-1, 1]:
            oval("Lace eyelet", (x, side * 0.391, z - 0.094), (0.064, 0.024, 0.064), gold)
            oval("Lace opening", (x, side * 0.417, z - 0.094), (0.032, 0.012, 0.031), navy)
    line(
        "Upper seam",
        [(-0.73, -0.437, 0.588), (-0.47, -0.462, 0.489), (-0.08, -0.476, 0.614),
         (0.22, -0.462, 1.118), (0.72, -0.433, 1.175)],
        0.018,
        mint,
    )
    for i in range(12):
        x = -0.66 + i * 0.117
        z = 0.562 + 0.048 * sin(i * pi / 11)
        oval("Toe-cap saddle stitch", (x, -0.456, z), (0.015, 0.009, 0.01), gold)
    # Thin raised welt defines the upper-to-sole construction.
    line("Perimeter welt",
         [(-0.92, -0.421, 0.438), (-0.64, -0.48, 0.427), (-0.12, -0.49, 0.443),
          (0.46, -0.463, 0.52), (0.93, -0.398, 0.595)], 0.018, gold)
    for j in range(13):
        x = -0.803 + 0.126 * j
        block("Grip pad", (x, 0, 0.184), (0.076, 0.798, 0.069), navy, 0.018)
    block("Heel pull", (0.874, 0, 1.269), (0.126, 0.214, 0.337), mint, 0.05, (0, 0.32, 0))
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
    foliage = [material("Shade leaves", "237956", .61), material("Spring foliage", "74bd42", .55),
               material("Sunlit tips", "b2d74c", .52), material("Orchard green", "419946", .59)]
    for side in (-1, 1):
        sweep("Root flare", [(0, 0, .34), (.115 * side, -.05, .112), (.372 * side, -.11, .035)],
              [.102, .096, .015], bark)
    sprays = [(-.51, 1.19, .39), (.47, 1.26, .44), (-.21, 1.58, .47),
              (.18, 1.76, .41), (-.02, 1.29, .39)]
    for i, (x, z, length) in enumerate(sprays):
        sweep("Fruit spur", [(0, 0, .84), (x * .68, 0, z - .2), (x, 0, z)], [.065, .05, .021], bark)
        for layer in range(3):
            for j in range(9):
                angle = (j + .39 * layer) * 2 * pi / 9 + .25 * i
                reach = length * (1.14 - .21 * layer) * (1 + .11 * cos(3 * angle))
                def blade(u, v):
                    width = .157 * sin(pi * u) ** .71 * (2 * v - 1)
                    arch = .113 * sin(pi * u) + .045 * u - .25 * abs(width)
                    return (x + reach * u * sin(angle) + width * cos(angle),
                            -.115 * layer - arch - .042 * i,
                            z + reach * u * cos(angle) - width * sin(angle) - .055 * u ** 3)
                color = foliage[0 if layer == 0 else (2 if cos(angle) > .58 and layer == 2 else 1 + 2 * (j % 2))]
                grid("Curved blade", 18, 10, blade, color)
                if layer == 2:
                    line("Leaf rib", [blade(j / 16, .5) for j in range(2, 14)], .005, foliage[2])
        px, pz = x + .064 * (-1) ** i, z - .04
        py = -.35 - .042 * i
        oval("Apple", (px, py, pz), (.113, .104, .107), red)
        line("Stem", [(px, py, pz + .087), (px + .024, py, pz + .148)], .012, bark)
        oval("Fruit leaf", (px + .075, py, pz + .126), (.073, .024, .033), foliage[2], (0, -.36, 0))


def shop():
    block("Plinth", (0, 0, 0.191), (2, 0.956, 0.211), wood, 0.076)
    block("Facade", (0, 0, 0.905), (1.778, 0.836, 1.367), cream, 0.067)
    block("Frame", (-0.418, -0.426, 0.804), (0.659, 0.083, 1.166), lake, 0.031)
    glass = material("Sea-glass display", "8dded3", 0.19)
    glass.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value = 0.16
    block("Door glass", (-0.418, -0.496, 1.142), (0.462, 0.041, 0.454), glass, 0.023)
    block("Door crossbar", (-0.418, -0.523, 0.887), (0.49, 0.058, 0.064), wood, 0.015)
    for x in (-0.639, -0.197):
        block("Door stile", (x, -0.523, 1.141), (0.052, 0.058, 0.53), lake, 0.012)
    line("Door glass glint", [(-0.58, -0.529, 1.073), (-0.49, -0.529, 1.237)], 0.014, milk)
    face_disc("Door knob", (-0.206, -0.558, 0.592), 0.052, 0.07, gold)
    for x in (-0.733, -0.102):
        block("Display mullion", (x, -0.494, 0.897), (0.048, 0.072, 0.765), wood, 0.012)
    block("Display transom", (0.381, -0.495, 1.267), (0.721, 0.071, 0.048), wood, 0.012)
    block("Display backdrop", (0.381, -0.405, 0.891), (0.679, 0.028, 0.682), blue, 0.018)
    block("Display glass", (0.381, -0.468, 0.891), (0.679, 0.028, 0.682), glass, 0.018)
    block("Display shelf", (0.381, -0.517, 0.701), (0.701, 0.13, 0.075), wood, 0.015)
    line("Display glass glint", [(0.12, -0.493, 0.954), (0.23, -0.493, 1.164)], 0.014, milk)
    block("Sill", (0.381, -0.517, 0.485), (0.874, 0.273, 0.121), wood, 0.024)
    for x in [-0.768, -0.067, 0.794]:
        block("Window casing", (x, -0.471, 0.859), (0.063, 0.096, 1.154), wood, 0.014)
    for x in [-0.586, -0.484, 0.113, 0.209]:
        line("Sky reflection", [(x, -0.531, 1.004), (x + 0.139, -0.531, 1.181)], 0.014, milk)
    block("Threshold", (-0.427, -0.604, 0.228), (0.769, 0.293, 0.134), bark, 0.031)
    block("Door panel", (-0.42, -0.527, 0.483), (0.396, 0.057, 0.231), mint, 0.026)
    for x in (-0.702, -0.134):
        block("Hinge", (x, -0.531, 0.895), (0.043, 0.062, 0.126), gold, 0.01)
    block("Window middle mullion", (0.381, -0.515, 0.897), (0.047, 0.082, 0.708), wood, 0.01)
    block("Window cross mullion", (0.381, -0.518, 0.889), (0.724, 0.08, 0.051), wood, 0.01)
    badge(0.381, -0.446, 0.894, 0.222, sun)
    for i in range(7):
        c = milk if i % 2 else red
        x = (i - 3) * 0.287
        block("Canopy", (x, -0.106, 1.604), (0.29, 1.248, 0.107), c, 0.038, (0.251, 0, 0))
        oval("Scalloped valance", (x, -0.71, 1.407), (0.145, 0.064, 0.161), c)


if __name__ == "__main__":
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
    scene.cycles.samples = 32
    render("object-" + key, 1024, 1024)
