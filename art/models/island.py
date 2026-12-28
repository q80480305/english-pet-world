"""Pet garden and the bay. Dimensions in metres, camera looking north."""

from math import atan2, hypot
from studio import (
    cos,
    sin,
    pi,
    radians,
    Vector,
    material,
    painted,
    linear,
    grid,
    scene,
    oval,
    loft,
    line,
    block,
    sweep,
    solid,
    face_disc,
    studio,
    loft,
    render,
)
from mathutils import Matrix

scene.render.film_transparent = False
scene.render.image_settings.color_mode = "RGB"
scene.cycles.samples = 36
scene.cycles.adaptive_threshold = 0.024
cream = material("Bone white lime", "fff0c4")
plaster = material("Peach plaster", "ffc782", 0.82)
blue = material("Lagoon joinery", "227c9e")
paint = material("French blue", "49b4c5")
glazing = material("Ocean glass", "396584", 0.16, 0.26)
sky = material("Reflected sky", "a4e8ed", 0.24)
wood = material("Cypress", "a15c34", 0.77)
oak = material("Oiled oak", "dc9141", 0.59)
cedar = material("Teak end grain", "783e2c", 0.68)
teal = material("Deep green", "225654", 0.76)
brass = material("Brass", "ffba34", 0.31, 0.73)
slate = material("Slate", "495877", 0.67)
tiles = [material("Fired clay", color, 0.76) for color in ("cc4127", "df5234", "ed6741", "e04d29")]
meadow = painted(material("Meadow", "72aa53", 0.91))
under = material("Undergrowth", "337647", 0.84)
leaves = [
    material("Sunlit leaf", color, 0.72) for color in ("1b593d", "2e7445", "4b8e43", "75a74a", "a5c15c")
]
stones = [
    material("Limestone", color, 0.86) for color in ("edbf87", "f7d3a1", "e6b786", "eed0a2", "edc38d")
]
grout = material("Sandy mortar", "af7d55", 0.94)
cliff = [material("Coast granite", color, 0.86) for color in ("91877b", "b49981", "cdb295")]
sand = material("Sand", "f7cf8a", 0.88)
foam = material("Soft foam", "c3f5ec", 0.46)
petals = [material("Petal", code, 0.68) for code in ("fff9de", "ff7878", "ffb837", "ffbcd2")]
water = painted(material("Clear blue shelf", "34b8c8", 0.42))


def seabed(u, v):
    x, y, _ = ocean(u, v)
    angle = atan2((y + 1.43) / 7.44, (x + 0.37) / 9.95)
    radius = hypot((x + 0.37) / 9.95, (y + 1.43) / 7.44)
    shore = 1.09 * (1 + 0.054 * sin(3 * angle) + 0.044 * cos(5 * angle - 0.41) + 0.026 * sin(8 * angle))
    grade = min(1, max(0, (radius - shore) * 1.64))
    return tuple(a + (b - a) * grade for a, b in zip(linear("5bd2c1"), linear("2e92bd")))


def ocean(u, v):
    x, y = 60 * (v - 0.5), 52 * (u - 0.34)
    return x, y, -0.465 + 0.014 * cos(4 * y + sin(2 * x)) + 0.007 * sin(3 * x + 4 * y)


grid("Bay", 300, 360, ocean, water, paint=seabed)


def coast(a, scale, z):
    r = scale * (1 + 0.054 * sin(3 * a) + 0.044 * cos(5 * a - 0.41) + 0.026 * sin(8 * a))
    return (-0.37 + 9.95 * r * cos(a), -1.43 + 7.44 * r * sin(a), z)


def meadow_paint(u, v):
    profile = [(0.951, 0.06), (0.947, 0.19), (0.935, 0.246), (0.87, 0.245), (0, 0.245)]
    x, y, _ = coast(v * 2 * pi, *profile[min(round(u * (len(profile) - 1)), len(profile) - 1)])
    amount = 0.46 + 0.11 * sin(x * 0.31 + y * 0.28) + 0.075 * cos(x * 0.51 - y * 0.22)
    low, high = linear("65984f"), linear("8cbb62")
    return tuple(a + (b - a) * amount for a, b in zip(low, high))


for label, mat, profile in [
    ("Sand bar", sand, [(1.1, -0.54), (1.06, -0.33), (0.988, -0.12), (0.92, -0.06), (0, -0.05)]),
    ("Root shelf", under, [(0.963, -0.14), (0.957, 0.065), (0.94, 0.186), (0, 0.18)]),
    ("Sod", meadow, [(0.951, 0.06), (0.947, 0.19), (0.935, 0.246), (0.87, 0.245), (0, 0.245)]),
]:
    grid(
        label,
        len(profile) - 1,
        160,
        lambda u, v: coast(v * 2 * pi, *profile[round(u * (len(profile) - 1))]),
        mat,
        True,
        paint=meadow_paint if label == "Sod" else None,
        subdiv=1,
    )
for start, length in [
    (-1.25, 0.46),
    (-0.54, 0.27),
    (0.08, 0.42),
    (0.68, 0.58),
    (1.45, 0.48),
    (2.05, 0.63),
    (3.12, 0.37),
]:
    line(
        "Wash",
        [coast(start + length * i / 23, 1.098 + 0.008 * sin(i * 0.61), -0.451) for i in range(24)],
        0.029,
        foam,
    )
for i in range(36):
    x = 10.7 * cos(i * 2.22)
    y = 6.41 + 3.27 * sin(i * 3.73)
    if hypot(x, (y + 1.43) * 1.35) < 11.5:
        continue
    line("Wave crest", [(x - 0.38, y, -0.47), (x, y + 0.047, -0.444), (x + 0.294, y, -0.478)], 0.034, foam)


def rock(x, y, z, r, num):
    profile = [(0, 0.87), (0.13, 1), (0.61, 0.85), (0.84, 0.52), (0.89, 0.01)]

    def facet(u, v):
        h, w = profile[round(4 * u)]
        a = 2 * pi * v
        size = r * w * (1 + 0.14 * sin(3 * a + num))
        return x + size * cos(a) + 0.2 * r * h, y + 0.81 * size * sin(a), z + r * h

    grid("Granite ledge", 4, 8, facet, cliff[num % 3], True, subdiv=1)


for i, a in enumerate([-0.53, -0.43, 0.29, 0.92, 1.02, 1.3, 2.38, 2.52, 3.24, 3.41, 3.84]):
    x, y, z = coast(a, 1.029, -0.48)
    rock(x, y, z, 0.61 + 0.28 * cos(2 * i), i)
    rock(x + 0.43, y - 0.31, z, 0.4, i + 1)


def paving(outline, h, mat):
    cx = sum(p[0] for p in outline) / len(outline)
    cy = sum(p[1] for p in outline) / len(outline)
    bed = [(x, y, z) for z in [0.183, 0.257] for x, y in outline]
    solid("Lime mortar", bed, grout, 0.009)
    vertices = [(cx + (x - cx) * 0.965, cy + (y - cy) * 0.966, z) for z in [0.194, h] for x, y in outline]
    solid("Chamfered paver", vertices, mat, 0.049)


# Staggered flagstone lanes from the door to the bench. Shared edges avoid overlaps.
edges = [
    (-1.29, 2.34),
    (-3.45, 3.63),
    (-4.35, 4.37),
    (-4.46, 4.9),
    (-4.22, 4.86),
    (-5.22, 4.54),
    (-5.31, 3.49),
]


def lane(row, t):
    left, right = edges[row]
    x = left + (right - left) * t
    return x, -6.06 + 0.846 * row + 0.09 * sin(x * 1.78 + row * 0.76)


for row, count in enumerate((4, 6, 5, 7, 6, 5)):
    for i in range(count):
        a = i / count
        b = (i + 1) / count
        outline = [lane(row, a), lane(row, b), lane(row + 1, b), lane(row + 1, a)]
        paving(outline, 0.333 + 0.014 * sin(4 * i + row), stones[(2 * i + row * 3) % 5])
for i in (0, 1):
    paving(
        [
            lane(6, 0.1 * i),
            lane(6, 0.1 * (i + 1)),
            (-5.32 + 0.93 * (i + 1), -0.315),
            (-5.32 + 0.93 * i, -0.239),
        ],
        0.328,
        stones[1 + i],
    )
for i, (x, y, r) in enumerate(
    [(3.81, -0.45, 0.38), (4.41, 0.29, 0.421), (5.12, 0.8, 0.399), (5.59, 1.49, 0.36), (5.85, 2.31, 0.54)]
):
    paving(
        [(x + r * cos(j * pi / 5), y + 0.82 * r * sin(j * pi / 5)) for j in range(10)], 0.288, stones[i % 5]
    )


def flower(x, y, z, r, k, ground=1.284):
    line("Stem", [(x - 0.26 * r, y, ground), (x, y, z)], 0.016, under)
    oval("Sepal", (x, y, z - 0.015), (r * 0.55, r * 0.52, r * 0.26), leaves[1], segments=10)
    count = (5, 6, 8, 5)[k % 4]
    for j in range(count):
        a = 2 * pi * j / count + k * 0.5
        oval(
            "Petal",
            (x + r * 0.58 * cos(a), y + r * 0.52 * sin(a), z + 0.15 * r * sin(a)),
            (r * 0.55, r * (0.255 if count == 8 else 0.363), r * 0.194),
            petals[k % 4],
            (0.1, -0.12 - 0.17 * (k % 3), a),
            12,
        )
    oval(
        "Pollen",
        (x, y - 0.015, z + 0.023),
        (r * 0.38, r * 0.38, r * 0.33),
        oak if k % 4 == 2 else petals[2],
        segments=10,
    )


def frond(x, y, z, angle, length, width, slope, mat, veins=False):
    def point(u, v):
        side = (v - 0.5) * width * 2 * sin(pi * u) ** 0.71 * (1.19 - 0.38 * u)
        dx = length * u
        return (
            x + dx * cos(angle) - side * sin(angle),
            y + dx * sin(angle) + side * cos(angle),
            z + dx * slope + length * 0.204 * sin(u * pi) + 0.24 * abs(side),
        )

    grid("Leaf blade", 9, 6, point, mat)
    if veins:
        line("Leaf vein", [point(i / 7, 0.5) for i in range(7)], 0.008, leaves[4])


def bed(x, y, z, r, k):
    for i in range(12):
        a = i * 2.4 + k
        frond(
            x + 0.4 * r * cos(a),
            y + 0.41 * r * sin(a),
            z - 0.038,
            a,
            r * (0.55 + 0.22 * cos(i * 3)),
            r * 0.19,
            0.38 + 0.44 * (i % 3),
            leaves[1 + i % 3],
            i % 5 == 0,
        )
    for j in range(2 + k % 3):
        a = j * 2.4 + k
        flower(
            x + 0.51 * r * cos(a),
            y + 0.49 * r * sin(a),
            z + (0.43 + 0.22 * (j % 2)) * r,
            r * (0.17 + 0.03 * (j % 3)),
            j + k,
            z - 0.035,
        )


def tree(x, y, h, seed):
    def local(dx, dy, dz):
        return x + h * dx, y + h * dy, 0.194 + h * dz

    sweep(
        "Forked trunk",
        [
            local(0.01, 0, 0),
            local(-0.045, 0, 0.09),
            local(0.012, 0, 0.39),
            local(-0.08, 0.017, 0.61),
            local(0.05, 0, 0.916),
        ],
        [h * 0.128, h * 0.086, h * 0.059, h * 0.046, 0.015],
        wood,
    )
    for i, (dx, dy, dz) in enumerate(
        [
            (-0.255, -0.015, 0.635),
            (0.219, 0.069, 0.744),
            (-0.083, 0.131, 0.92),
            (0.025, -0.162, 0.779),
            (0.136, -0.038, 0.988),
        ]
    ):
        dx *= 1 + 0.18 * cos(seed * 2.2)
        dz += 0.046 * sin(seed * 2 + i)
        sweep(
            "Bough",
            [local(-0.014, 0, 0.31), local(0.026, 0, 0.469), local(dx, dy, dz - 0.129), local(dx, dy, dz)],
            [0.043 * h, 0.052 * h, 0.024 * h, 0.01],
            wood,
        )
        base = Vector(local(dx, dy, dz))

        def clump(u, v):
            t, a = (u - 0.5) * pi, v * 2 * pi
            r = (
                h
                * (0.225 + 0.042 * cos(i * 3 + seed))
                * cos(t) ** 0.8
                * (1 + 0.088 * cos(5 * a + 2 * t + i) + 0.063 * sin(9 * a + 4 * t + seed) - 0.11 * sin(t))
            )
            return base + Vector(
                (
                    r * cos(a) + dx * 0.176 * h * sin(t),
                    0.86 * r * sin(a),
                    (0.151 + 0.009 * i) * h * sin(t) + 0.117 * r * sin(a * 3 + i),
                )
            )

        grid("Leaf mass", 18, 36, clump, leaves[1 + (i + seed) % 2], True)
        # Layered sprays follow the orientation of each bough. Seat the roots within the crown.
        for j in range(16):
            a = 2.4 * j + seed * 0.69 + i * 0.7
            level = 0.24 + 0.038 * j
            start = base.lerp(clump(level, a / (2 * pi)), 0.88)
            for k in (-1, 0, 1):
                frond(
                    *start,
                    a + (0.39+0.14*sin(j+seed))*k,
                    h * (0.109 - 0.019 * abs(k)),
                    h * 0.037,
                    level - 0.74 + 0.19*k + 0.17*sin(j*1.78+seed),
                    leaves[min(3, int(level * 3) + (i + seed) % 2)],
                    k == 0 and j == 2
                )
    for a in (0.9, 3.5, 5.2):
        sweep(
            "Root",
            [
                local(-0.018, 0, 0.161),
                local(0.013 * cos(a), 0.04 * sin(a), 0.055),
                local(0.172 * cos(a), 0.17 * sin(a), 0.012),
            ],
            [h * 0.051, h * 0.073, 0.002],
            wood,
        )


for i, (x, y) in enumerate([(-4.3, -3.51), (-4.16, -2.64), (4.45, -1.92), (3.6, -5.16), (-1.24, -6.06)]):
    for k in (-1, 0, 1):
        frond(x, y, 0.237, i + k * 0.66, 0.227, 0.037, 0.57 + 0.24 * k, leaves[1 + k % 2])

# Porch centered on the far left third. All trim and tiles are separate solids.
garden = set(scene.objects)
X = -4.09
block("Lime walls", (X, 2.407, 1.755), (5.04, 3.46, 2.94), plaster, 0.094)
block("Stone plinth", (X, 2.407, 0.47), (5.14, 3.51, 0.45), stones[1], 0.047)
for dx in [-2.43, 2.43]:
    block("Corner board", (X + dx, 0.63, 1.853), (0.176, 0.171, 2.64), cream)
for y in (1.657, 3.112):
    block("Side jamb", (X + 2.503, y, 1.951), (0.16, 1.015, 1.419), blue, 0.046)
    block("Recessed pane", (X + 2.585, y, 1.951), (0.038, 0.861, 1.22), glazing, 0.017)
    block("Side sill", (X + 2.598, y, 1.251), (0.309, 1.13, 0.149), cream)
    block("Side mullion", (X + 2.61, y, 1.951), (0.066, 0.072, 1.302), paint)
    block("Side rail", (X + 2.61, y, 1.967), (0.066, 0.929, 0.091), paint)
for y in [0.707, 4.081]:
    solid(
        "Gable",
        [(X + x, y + dy, z) for dy in [0.11, -0.11] for x, z in [(-2.52, 3.12), (2.52, 3.12), (0, 4.86)]],
        cream,
        0.025,
    )
face_disc("Attic trim", (X, 0.568, 3.83), 0.451, 0.131, oak)
face_disc("Porthole surround", (X, 0.509, 3.83), 0.39, 0.083, paint)
face_disc("Porthole glazing", (X, 0.461, 3.83), 0.312, 0.048, glazing)
for angle in (0, pi / 2):
    block("Attic sash", (X, 0.433, 3.83), (0.688, 0.052, 0.059), cream, 0.014, (0, angle, 0))
block("Lintel", (X, 0.497, 3.109), (4.96, 0.26, 0.19), wood, 0.045)
for s in [-1, 1]:
    angle = s * atan2(1.89, 2.83)
    block("Roof boards", (X + 1.406 * s, 2.4, 4.023), (3.48, 4.22, 0.193), cedar, 0.042, (0, angle, 0))
    block("Painted fascia", (X + 1.419 * s, 0.26, 4.04), (3.52, 0.17, 0.218), cream, 0.044, (0, angle, 0))
    block(
        "Ochre fascia bead", (X + 1.418 * s, 0.159, 4.064), (3.512, 0.084, 0.051), oak, 0.019, (0, angle, 0)
    )
    for y in (0.56, 1.492, 2.424, 3.356, 4.159):
        block("Rafter tail", (X + 2.574 * s, y, 3.068), (0.631, 0.139, 0.166), wood, 0.037, (0, angle, 0))
    for i in range(7):
        for j in range(10):
            # Raised half-round lips shadow the joint between adjacent tiles.
            start = X+s*(0.22+0.405*i)
            height = 5.102-0.27*i
            line("Barrel joint",[(start+s*d,0.302+0.426*j,height+0.075-0.59*d)
                                  for d in (-0.211,0,0.211)],0.043,tiles[(i+j)%3])
            block(
                "Overlapping pantile",
                (X + s * (0.22 + 0.405 * i), 0.496 + 0.426 * j, 5.102 - 0.27 * i),
                (0.566, 0.423, 0.177),
                tiles[(i + j * 3 + i * j) % 4],
                0.072,
                (0.025 * cos(j), angle * 0.86, 0),
            )
    line("Copper gutter", [(X + 2.875 * s, 0.26, 3.093), (X + 2.875 * s, 4.52, 3.093)], 0.078, blue)
    line(
        "Downpipe",
        [
            (X + 2.875 * s, 0.47, 3.093),
            (X + 2.621 * s, 0.54, 2.789),
            (X + 2.612 * s, 0.54, 0.62),
            (X + 2.741 * s, 0.46, 0.366),
        ],
        0.052,
        blue,
    )
for j in range(9):
    block("Ridge tile", (X, 0.51 + 0.466 * j, 5.128), (0.39, 0.491, 0.264), tiles[j % 3], 0.117)
block("Chimney", (X + 1.566, 3.36, 4.46), (0.615, 0.71, 1.53), plaster, 0.05)
for course in range(3):
    block("Brick course",(X+1.566,3.36,4.54+0.188*course),(0.63,0.724,0.168),tiles[(course+1)%3],0.022)
block("Chimney cap", (X + 1.566, 3.36, 5.2), (0.786, 0.84, 0.246), tiles[0], 0.048)
for viz in [-1, 1]:
    x = X + viz * 1.554
    block("Casing", (x, 0.599, 1.984), (1.229, 0.24, 1.46), blue, 0.091)
    block("Insulated glass", (x, 0.475, 1.984), (0.982, 0.05, 1.247), glazing, 0.041)
    for u in [-0.266, 0.221]:
        line("Pane reflection", [(x + u - 0.134, 0.432, 2.236), (x + u + 0.055, 0.432, 2.51)], 0.029, sky)
    block("Mullion", (x, 0.426, 1.984), (0.082, 0.116, 1.291), paint)
    block("Cross rail", (x, 0.421, 2.008), (1.01, 0.125, 0.094), paint)
    block("Sill", (x, 0.439, 1.267), (1.389, 0.465, 0.152), cream)
    block("Sill moulding", (x, 0.424, 1.159), (1.267, 0.381, 0.096), wood)
    for d in [-0.354, 0.354]:
        block("Box bracket", (x + d, 0.386, 1.014), (0.102, 0.522, 0.117), cedar)
    block("Planter", (x, 0.174, 1.166), (1.187, 0.366, 0.311), oak)
    block("Planter rim", (x, 0.166, 1.29), (1.249, 0.396, 0.084), wood)
    for i in range(5):
        flower(x - 0.463 + 0.225 * i, 0.215, 1.424 + 0.037 * sin(i * 4), 0.121, i)
block("Door jamb", (X, 0.514, 1.641), (1.426, 0.265, 2.297), cream, 0.122)
block("Door leaf", (X, 0.348, 1.641), (1.232, 0.177, 2.112), blue, 0.079)
for h in [1.18, 2.106]:
    for s in [-1, 1]:
        block("Door panel", (X + s * 0.265, 0.234, h), (0.434, 0.072, 0.744), paint, 0.042)
face_disc("Round handle", (X + 0.456, 0.166, 1.598), 0.092, 0.149, brass)
face_disc("Knocker plate", (X, 0.168, 2.136), 0.19, 0.114, brass)
line(
    "Door ring",
    [(X + 0.17 * cos(i * pi / 16), 0.095, 2.002 + 0.17 * sin(i * pi / 16)) for i in range(32)],
    0.027,
    brass,
    True,
)
for k in [-1, 0, 1]:
    face_disc("Paw toe", (X + 0.178 * k, 0.194, 2.379 - 0.065 * k * k), 0.066, 0.145, brass)
for i in range(2):
    block(
        "Threshold",
        (X, -0.083 + i * 0.38, 0.322 + 0.181 * i),
        (1.902 - 0.167 * i, 0.512, 0.223),
        stones[2],
        0.046,
    )

scene.view_layers[0].update()
pivot = Vector((X, 1.45, 0))
turn = Matrix.Translation(pivot) @ Matrix.Rotation(radians(-13), 4, "Z") @ Matrix.Translation(-pivot)
for part in set(scene.objects) - garden:
    part.matrix_world = turn @ part.matrix_world

# Framing foliage. Clear the centre to leave room for the separate pet.
for i, (x, y, h) in enumerate(
    [
        (-7.61, 1.8, 4.36),
        (-7.64, -2.95, 3.39),
        (7.07, 0.624, 3.71),
        (8.12, -2.09, 4.58),
        (-3.05, 4.36, 3.53),
        (7.46, 3.87, 2.78),
        (6.25, -5.444, 2.27),
        (-6.52, -6.45, 2.65),
    ]
):
    tree(x, y, h, i)
for i, (x, y) in enumerate(
    [
        (-7.11, -1.416),
        (-5.811, -1.573),
        (-2.14, 0.031),
        (-1.061, 1.331),
        (5.67, -2.75),
        (6.214, -3.67),
        (4.64, -5.26),
        (-4.174, -5.614),
        (-2.964, -6.406),
    ]
):
    bed(x, y, 0.246, 0.695 + 0.207 * sin(i * 2), i)


def fence(x, y, n, angle):
    for i in range(n):
        xx, yy = x + 1.12 * i * cos(angle), y + 1.12 * i * sin(angle)
        for z, w, h in [(0.658, 0.174, 0.853), (1.111, 0.246, 0.112), (0.346, 0.225, 0.193)]:
            block("Capped post", (xx, yy, z), (w, w, h), cream, 0.031, (0, 0, angle))
        if i:
            for z in (0.528, 0.894):
                block(
                    "Tenoned rail",
                    (xx - 0.56 * cos(angle), yy - 0.56 * sin(angle), z),
                    (1.119, 0.104, 0.172),
                    cream,
                    0.023,
                    (0, 0, angle),
                )


fence(2.32, 2.206, 3, -0.124)
fence(5.65, 1.794, 4, -1.32)
fence(-7.31, -3.04, 4, -0.884)
# Slatted garden bench and mail post.
for i in range(3):
    block("Seat slat", (3.962, 0.82 + 0.187 * i, 0.758), (2.217, 0.167, 0.106), oak)
    block("Back slat", (3.962, 1.372, 1.06 + i * 0.205), (2.217, 0.112, 0.173), oak)
for x in (3.094, 4.838):
    for z in (1.06,1.265,1.47):
        face_disc("Slat fastener", (x,1.307,z),0.029,0.018,brass)
    block("Seat bearer", (x, 1.085, 0.663), (0.147, 0.817, 0.14), wood)
    for y in (0.85, 1.26):
        block("Bench support", (x, y, 0.482), (0.139, 0.143, 0.538), cedar)
    block("Back support", (x, 1.441, 1.078), (0.128, 0.132, 0.981), wood)
# Grain follows the long axis of the sawn boards and arches round the knot.
grain = material("Amber growth rings", "c47739",0.83)
for row in range(3):
    for strand in (-1,1):
        points=[]
        for j in range(25):
            t=j/24
            ripple = 0.009*sin(13*t+row)+0.004*sin(27*t+row)
            points.append((2.922+2.08*t,1.315,1.06+row*0.205+strand*0.041+ripple))
        line("Slat grain",points,0.004,grain)
block("Post", (-2.344, -1.147, 0.829), (0.141, 0.132, 1.158), wood)
block("Letter box", (-2.344, -1.147, 1.537), (0.691, 0.67, 0.586), tiles[1], 0.15)
block("Slot", (-2.344, -1.49, 1.604), (0.386, 0.032, 0.053), cedar)
block("Mail hatch",(-2.344,-1.475,1.456),(0.476,0.047,0.167),tiles[2],0.022)
block("Hinge",(-2.344,-1.509,1.385),(0.361,0.028,0.031),brass,0.012)
face_disc("Latch",(-2.344,-1.508,1.489),0.032,0.025,brass)
block("Flag", (-1.99, -1.13, 1.732), (0.045, 0.062, 0.456), brass)
# Garden tools by the left window.
for x in [-6.65, -6.021]:
    for y in [-0.659, -0.096]:
        block("Crate upright", (x, y, 0.498), (0.133, 0.14, 0.549), cedar)
for z in (0.331, 0.529, 0.727):
    for x in [-6.765, -5.901]:
        block("Crate side", (x, -0.374, z), (0.094, 0.754, 0.181), wood)
    for y in [-0.741, -0.019]:
        block("Crate board", (-6.338, y, z), (0.952, 0.083, 0.179), oak)
loft(
    "Watering can",
    [
        (0.245, -5.436, -0.84, 0, 0),
        (0.25, -5.436, -0.84, 0.365, 0.268),
        (0.791, -5.436, -0.84, 0.346, 0.242),
        (0.873, -5.436, -0.84, 0.294, 0.19),
    ],
    paint,
    1,
)
line(
    "Hoop",
    [(-5.733, -0.84, 0.71), (-5.736, -0.84, 1.031), (-5.42, -0.84, 1.185), (-5.16, -0.84, 0.821)],
    0.046,
    blue,
)
line("Spout", [(-5.265, -0.93, 0.462), (-4.977, -0.91, 0.682), (-4.832, -0.91, 0.927)], 0.067, paint)
# Distant lighthouse and a single sailing dinghy.
beacon_x = 6.49
boat = (3.72, 9.184)
rock(beacon_x, 8.372, -0.619, 1.428, 3)
for i in range(4):
    r = 0.53 - i * 0.055
    loft(
        "Lighthouse band",
        [(0.52 + i * 0.55, beacon_x, 8.372, r, r), (1.07 + i * 0.55, beacon_x, 8.372, r - 0.055, r - 0.055)],
        cream if i % 2 == 0 else tiles[2],
        0,
    )
    if i:
        line(
            "Mortar join",
            [
                (beacon_x + r * cos(a * pi / 12), 8.372 + r * sin(a * pi / 12), 0.52 + i * 0.55)
                for a in range(24)
            ],
            0.015,
            cream,
            True,
        )
for z, w, h, m in [(2.72, 0.947, 0.163, slate), (3.016, 0.546, 0.478, sky), (3.29, 0.864, 0.124, tiles[1])]:
    block("Lantern", (beacon_x, 8.372, z), (w, w, h), m, 0.046)
block("Hull", (*boat, -0.374), (1.254, 0.515, 0.324), oak, 0.13)
block("Gunwale", (*boat, -0.242), (1.276, 0.52, 0.097), cream, 0.044)
line("Mast", [(*boat, -0.36), (*boat, 1.093)], 0.032, wood)
for s in [-1, 1]:
    solid(
        "Sail",
        [
            (boat[0] + s * x, boat[1] + y, z)
            for y in [0.02, -0.02]
            for x, z in [(0.019, -0.099), (0.576, -0.099), (0.019, 1.018)]
        ],
        cream if s < 0 else petals[1],
        0.014,
    )

# Low foamy currents break around the beacon and the sailboat.
for cx, cy, radius in [(beacon_x,8.372,1.49),(*boat,0.93)]:
    for band in range(3):
        for start, length in [(3.43,1.02),(4.64,1.26),(0.27,1.19)]:
            arc = []
            for k in range(13):
                a = start + 0.19 * band + length*k/12
                r = radius + band*0.226 + 0.052*sin(5*a)
                arc.append((cx+r*cos(a),cy+r*sin(a)*0.79,-0.435))
            sweep("Wake",arc,[0.028*sin(pi*i/12) for i in range(13)],foam,0.33,(0,0,1))
# Fruit is seated on outward facing sprays below the canopy.
for obj in list(scene.objects):
    if not obj.name.startswith("Leaf mass"):
        continue
    for index in (276, 354):
        p = obj.data.vertices[index].co
        if p.z<2.0:
            continue
        q = p + Vector((0,-0.058,-0.083))
        line("Spur",[p,q],0.012,wood)
        oval("Orchard fruit",q-Vector((0,0,0.099)),(0.112,0.11,0.116),tiles[0])
# Gallery railing and lantern mullions.
for i in range(8):
    a = i*pi/4
    x, y = beacon_x+0.411*cos(a), 8.372+0.411*sin(a)
    line('Gallery post',[(x,y,2.77),(x,y,2.97)],0.018,slate)
line('Gallery rim',[(beacon_x+0.411*cos(i*pi/12),8.372+0.411*sin(i*pi/12),2.97)
                    for i in range(24)],0.021,slate,True)
for dx in [-0.25,0.25]:
    for dy in [-0.25,0.25]:
        block('Lantern stile',(beacon_x+dx,8.372+dy,3.042),(0.056,0.056,0.45),slate,0.009)
loft('Beacon roof',[(3.32,beacon_x,8.372,0.468,0.468),(3.38,beacon_x,8.372,0.422,0.422),
                     (3.605,beacon_x,8.372,0.106,0.106),(3.65,beacon_x,8.372,0,0)],tiles[1])
oval('Finial',(beacon_x,8.372,3.684),(0.069,0.069,0.104),brass)
studio((0, -0.35, 1.52), 21.3, 28, 0, 33, True)
render("island", 2560, 1440)
