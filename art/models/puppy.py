"""Honey — front three-quarter standing identity study, separate from the atlas."""

import sys
from studio import (
    cos,
    sin,
    pi,
    sqrt,
    radians,
    material,
    linear,
    grid,
    painted,
    loft,
    oval,
    sweep,
    line,
    face_disc,
    shade,
    scene,
    studio,
    render,
)
from mathutils import Matrix, Vector
from math import exp

honey = material("Warm undercoat", "ea8f26", 0.78, velvet=0.13)
caramel = material("Caramel ear", "b45018", 0.74, velvet=0.13)
tip = material("Sunlit guard clumps", "ffb653", 0.73, velvet=0.14)
ear_ridge = material("Ginger highlights", "d27125", 0.75, velvet=0.12)
cream = material("Cream bib", "fff1cc", 0.76, velvet=0.16)
cream_tip = material("Ivory tuft", "fff6e4", 0.8, velvet=0.15)
shadow_fur = material("Honey in folds", "ae5424", 0.79)
dark = material("Mouth cavity", "47192a", 0.62)
lip = material("Lip", "59292a", 0.47)
tongue = material("Rose tongue", "f47c83", 0.4)
nostril = material("Nostril", "1c1116", 0.57)
nose = material("Satin nose", "38252b", 0.32)
lid = material("Lid edge", "572922", 0.57)
cornea = painted(material("Chocolate iris and limbus", "321b14", 0.28))
glint = material("Corneal lights", "ffffff", 0.19)
glint_shader = glint.node_tree.nodes["Principled BSDF"]
glint_shader.inputs["Emission Color"].default_value = (1, 0.945, 0.89, 1)
glint_shader.inputs["Emission Strength"].default_value = 1.4
webbing = material("Lagoon cotton", "038e90", 0.84, velvet=0.06)
binding = material("Bound rolled edge", "006c71", 0.64)
thread = material("Turquoise thread", "88e3ce", 0.73)
gold = material("Brushed brass", "ffbe39", 0.29, 0.62)
satin = material("Die struck face", "c97516", 0.44, 0.43)
bright = material("Polished bevels", "ffe197", 0.25, 0.66)


def tuft(points, width, mat, normal=(0, -1, 0)):
    # Each lock tapers to a single point, its broad section follows the skin.
    sweep("Groomed lock", points, [width * 0.12, width, width * 0.72, 0.001], mat, 0.48, normal)


def paw(x, y):
    # The three digits and the ankle form one continuous arch, grooved only at the front.
    def arch(u, v):
        t = pi * (u - 0.5)
        angle = 2 * pi * v
        radius = cos(t) ** 0.78
        dx = 0.251 * radius * cos(angle)
        forward = max(0, -sin(angle))
        cleft = exp(-(((abs(dx) - 0.09) / 0.022) ** 2)) * forward**4
        dy = radius * (0.284 * sin(angle) - 0.048 - 0.058 * forward**2 + 0.052 * cleft)
        height = 0.158 * (1 + sin(t)) ** 1.15
        height *= 1 - 0.38 * forward * radius - 0.148 * cleft
        return x + dx, y + dy, height

    grid("Arched paw and toes", 42, 144, arch, cream_tip, True)
    shade("Toe contact", (x, y - 0.114, -0.001), (0.42, 0.53), 0.55)


# Tail arcs out from the left hip. The tip turns slightly toward the camera.
sweep(
    "Tail plume",
    [(-0.18, 1, 1), (-0.69, 1.32, 1.1), (-1.1, 1.38, 1.45), (-1.16, 1.33, 1.77), (-1.034, 1.23, 1.89)],
    [0.08, 0.17, 0.219, 0.18, 0],
    honey,
    0.87,
)
sweep(
    "Ivory tail turn",
    [(-1.1, 1.38, 1.45), (-1.235, 1.33, 1.704), (-1.129, 1.24, 1.98), (-0.952, 1.14, 2.005)],
    [0.08, 0.208, 0.14, 0],
    cream,
    0.92,
)
for i in range(3):
    x = -0.73 - 0.13 * i
    tuft(
        [
            (x, 1.24, 1.2 + 0.12 * i),
            (x - 0.21, 1.24, 1.22 + 0.14 * i),
            (x - 0.36, 1.27, 1.35 + 0.16 * i),
            (x - 0.39, 1.26, 1.5 + 0.17 * i),
        ],
        0.11,
        honey if i < 2 else cream,
    )

loft(
    "Rib cage to rump",
    [
        (0.42, 0, 0.3, 0, 0),
        (0.52, 0, 0.28, 0.42, 0.72),
        (0.8, 0, 0.28, 0.605, 1.02),
        (1.19, 0, 0.29, 0.653, 1.03),
        (1.49, 0, 0.22, 0.55, 0.91),
        (1.7, 0, -0.11, 0.47, 0.57),
        (1.82, 0, -0.3, 0, 0),
    ],
    honey,
)
loft(
    "Throat",
    [
        (1, 0, -0.34, 0, 0),
        (1.24, 0, -0.36, 0.57, 0.55),
        (1.66, 0, -0.44, 0.55, 0.54),
        (1.96, 0, -0.4, 0, 0),
    ],
    cream,
)
for sign in (-1, 1):
    # Thigh and hock change direction before the ankle, unlike the foreleg.
    x = sign * 0.448
    loft(
        "Hock and thigh",
        [
            (0.11, x, 0.86, 0, 0),
            (0.22, x, 0.89, 0.17, 0.19),
            (0.44, x, 1.04, 0.163, 0.18),
            (0.63, x, 1.05, 0.21, 0.24),
            (0.9, x, 0.87, 0.31, 0.42),
            (1.21, x, 0.85, 0.27, 0.38),
            (1.43, x, 0.88, 0, 0),
        ],
        honey,
    )
    # Blend the cream sock into a tapered wrist above the toes.
    def foreleg(u, v):
        a = v * 2 * pi
        z = 0.155 + 1.26 * u
        shoulder = exp(-((u - 0.717) / 0.228)**2)
        r = 0.167 + 0.122 * shoulder + 0.043 * exp(-((u-0.08)/0.094)**2)
        r *= min(1, (1-u)*8, u*17)**0.5
        return x + r*cos(a), -0.493 + 0.19*sin(u*pi/2) + r*sin(a), z

    def sock(u, v):
        a = 2*pi*v
        edge = 0.163 + 0.017*cos(5*a) + 0.009*sin(9*a) - 0.024*sin(a)
        weight = min(1, max(0, (u-edge)*38+0.5))
        return tuple(lo+(hi-lo)*weight for lo,hi in zip(linear('fff6e4'),linear('e99137')))

    grid('Foreleg and scalloped sock', 104, 80, foreleg,
         painted(material('Fawn to ivory', 'ffe0ba', 0.79, velvet=0.15)), True, sock)
    for z, y in [(1.21, -0.32), (1.01, -0.31), (1.04, 0.87), (0.87, 0.93)]:
        tuft(
            [
                (sign * 0.596, y, z + 0.14),
                (sign * 0.70, y, z),
                (sign * 0.736, y + 0.025, z - 0.109),
                (sign * 0.715, y + 0.095, z - 0.19),
            ],
            0.116,
            honey,
            (sign, 0, 0),
        )
    for y in [0.85, -0.484]:
        paw(x, y)
    for j in range(3):
        y = 0.09 + j * 0.196
        tuft(
            [
                (sign * 0.47, y, 1.41),
                (sign * 0.587, y + 0.077, 1.29),
                (sign * 0.65, y + 0.13, 1.138),
                (sign * 0.61, y + 0.151, 1.025),
            ],
            0.125,
            honey,
            (sign, 0, 0),
        )
shade("Cast beneath barrel", (0.115, 0.324, -0.004), (1.22, 1.704), 0.12)
# Neck ruff flows down between the forelegs.
loft(
    "Bib",
    [
        (0.438, 0, -0.613, 0, 0),
        (0.54, 0, -0.627, 0.27, 0.141),
        (0.78, 0, -0.637, 0.394, 0.244),
        (1.02, 0, -0.57, 0.49, 0.318),
        (1.27, 0, -0.534, 0.474, 0.33),
        (1.409, 0, -0.432, 0.34, 0.199),
        (1.5, 0, -0.456, 0, 0),
    ],
    cream,
)
for i in range(-4, 5):
    x = i*0.079
    z = 0.497 + 0.017*i*i
    depth = -0.84 + 0.006*i*i
    tuft([(x*0.63,depth+0.19,z+0.36), (x*0.81,depth-0.012,z+0.24),
          (x,depth-0.019,z+0.117), (x*1.12+0.019,depth+0.07,z+0.032*sin(i*2))],
         0.087,cream)


# Woven collar with rolled rims, contrasted stitches, slide buckle and pendant.
def collar(t, z, offset=0):
    return ((0.596 + offset) * sin(t), -0.386 - (0.603 + offset) * cos(t), z - 0.06 * cos(t))


band = grid(
    "Teal collar",
    12,
    160,
    lambda u, v: collar(2 * pi * v, 1.238 + u * 0.239, 0.01 * sin(u * pi)),
    webbing,
    True,
)
band.modifiers.new("Double cotton", "SOLIDIFY").thickness = 0.025
for z in (1.24, 1.471):
    line("Bound edge", [collar(i * pi / 18, z) for i in range(36)], 0.017, binding, True)
for z in (1.276, 1.432):
    for i in range(68):
        t = 2 * pi * i / 68
        line(
            "Running stitch",
            [collar(t - 0.029, z, 0.003), collar(t, z, 0.011), collar(t + 0.029, z, 0.003)],
            0.0065,
            thread,
        )
line(
    "Slide buckle",
    [collar(t, z, 0.028) for t, z in [(-0.98, 1.44), (-1, 1.27), (-0.69, 1.27), (-0.69, 1.44)]],
    0.024,
    gold,
    True,
    False,
)
line("Tongue", [collar(-1, 1.351, 0.036), collar(-0.69, 1.351, 0.036)], 0.012, bright)
line("Keeper", [collar(-0.565, 1.234, 0.026), collar(-0.565, 1.47, 0.026)], 0.027, binding)
line(
    "Loop",
    [(0, -0.979 + 0.068 * cos(t * pi / 12), 1.177 + 0.089 * sin(t * pi / 12)) for t in range(24)],
    0.018,
    bright,
    True,
)
face_disc("Medallion", (0, -1.016, 0.995), 0.193, 0.069, gold)
face_disc("Recessed center", (0, -1.05, 0.995), 0.158, 0.012, satin)
line(
    "Rolled rim",
    [(0.17 * cos(i * pi / 16), -1.052, 0.995 + 0.17 * sin(i * pi / 16)) for i in range(32)],
    0.011,
    bright,
    True,
)
oval("Raised paw heel", (0, -1.067, 0.951), (0.077, 0.021, 0.054), bright)
for k in [-1.5, -0.5, 0.5, 1.5]:
    oval(
        "Raised pad",
        (k * 0.059, -1.066, 1.049 - 0.019 * k * k),
        (0.025, 0.018, 0.035),
        bright,
        (0, 0.29 * k, 0),
    )

# The skull, ears and face turn as a unit about the neck, independently of the collar.
body_parts = set(scene.objects)
head = painted(material("Crown and blaze", "ffe0a7", 0.75, velvet=0.13))


def skull(u, v):
    lat, turn = (u - 0.5) * pi, 2 * pi * v
    cheek = 1 + 0.097 * cos((u - 0.34) * pi * 2)
    x = 0.967 * cos(lat) * cheek * sin(turn)
    z = 2.297 + 0.921 * sin(lat)
    # A shallow socket, brow shelf and rounded zygoma lay beneath each lid.
    distance = ((abs(x) - 0.427) / 0.307) ** 2 + ((z - 2.37) / 0.33) ** 2
    socket = 0.062 * max(0, 1 - distance) ** 2
    ridge = 0.047 * max(0, 1 - abs(distance - 1.04) / 1.04) ** 2
    # Swept cheek ridges grow from the actual surface and taper below the eyes.
    flow = exp(-(((abs(x) - 0.772) / 0.206) ** 2) - ((z - 2.06) / 0.235) ** 2)
    lock = flow * (0.021 + 0.022 * cos(38 * (z + 0.29 * abs(x)) + 0.8 * sin(9 * x)))
    return (
        x * (1 + lock),
        -0.448 - 0.82 * cos(lat) * cos(turn) + (socket - ridge - lock) * max(0, cos(turn)),
        z,
    )


def pattern(u, v):
    x, y, z = skull(u, v)
    border = (
        0.123
        + 0.108 * max(0, z - 2.5)
        + max(0, 2.31 - z) * 1.35
        + 0.013 * sin(25 * z)
        + 0.008 * sin(59 * z + x * 6)
    )
    mask = min(1, max(0, (border - abs(x + 0.023 * sin(z * 9))) * 26 + 0.5))
    mask *= min(1, max(0, (-0.29 - y) * 8, (1.94 - z) * 6))
    warm = max(0, 1 - ((abs(x) - 0.6) / 0.35) ** 2 - ((z - 2.12) / 0.25) ** 2) * max(0, -y)
    base = tuple(a * mask + b * (1 - mask) for a, b in zip(linear("fff2d6"), linear("e78c2b")))
    return tuple(a + 0.23 * warm * (b - a) for a, b in zip(base, linear("ef7340")))


def eye(sign):
    # One continuous corneal dome. Paint the rim, iris and pupil under the same highlight.
    def surface(u, v):
        angle = 2 * pi * v
        radius = sin(u * pi * 0.5)
        x = 0.206 * radius * cos(angle)
        z = 0.235 * radius * sin(angle)
        return (sign * 0.424 + x, -1.186 + sign * 0.305 * x - 0.163 * cos(u * pi * 0.5), 2.351 + z)

    def colour(u, v):
        x, _, z = surface(u, v)
        x = (x - sign * 0.424 + 0.008) / 0.206
        z = (z - 2.351) / 0.235
        radius = sqrt(x * x + (z - 0.071) ** 2)
        if radius < 0.60:
            return linear("1a0f19")
        if radius > 0.962:
            return linear("faeacf")
        if radius > 0.884:
            return linear("321923")
        bounce = max(0, -z) ** 1.25
        return tuple(a * (1 - bounce) + b * bounce for a, b in zip(linear("482120"), linear("d88838")))

    grid(
        "Iris and cornea",
        80,
        112,
        lambda u, v: surface(u, 1 - v),
        cornea,
        True,
        lambda u, v: colour(u, 1 - v),
    )
    for direction in [-1, 1]:
        path = []
        for t in [-1.66, -1.29, -0.8, -0.38, 0, 0.38, 0.8, 1.29, 1.66]:
            dx = 0.205 * sin(t)
            path.append(
                (
                    sign * 0.424 + dx,
                    -1.212 + sign * 0.305 * dx - 0.035 * cos(t),
                    2.35 + direction * 0.228 * cos(t),
                )
            )
        widths = [0.003, 0.022, 0.029, 0.034, 0.036, 0.034, 0.029, 0.022, 0.003]
        if direction < 0:
            widths = [w * 0.68 for w in widths]
        sweep("Lid", path, widths, lid if direction > 0 else honey, 1.18)
    for dx, dz, r in [(-0.052, 0.081, 0.045), (0.065, -0.05, 0.018)]:
        depth = 0.163 * sqrt(1 - (dx / 0.206) ** 2 - (dz / 0.235) ** 2)
        oval(
            "Catchlight",
            (sign * 0.424 + dx, -1.186 + sign * 0.305 * dx - depth, 2.351 + dz),
            (r, r * 0.35, r * 1.06),
            glint,
        )


grid("Skull cheek and blaze", 148, 224, skull, head, True, pattern)
for s in [-1, 1]:
    loft(
        "Ear root, fold and broad lobe",
        [
            (1.835, s * 1.155, -0.409, 0, 0),
            (1.89, s * 1.18, -0.414, 0.223, 0.134),
            (2.112, s * 1.178, -0.446, 0.314, 0.218),
            (2.415, s * 1.115, -0.42, 0.292, 0.247),
            (2.728, s * 0.99, -0.352, 0.29, 0.303),
            (2.944, s * 0.775, -0.321, 0.277, 0.257),
            (3.041, s * 0.667, -0.307, 0, 0),
        ],
        caramel,
    )
    sweep(
        "Ear fold",
        [
            (s * 0.811, -0.511, 2.93),
            (s * 0.967, -0.65, 2.755),
            (s * 1.05, -0.697, 2.467),
            (s * 1.09, -0.627, 2.195),
        ],
        [0.018, 0.079, 0.053, 0],
        shadow_fur,
        0.5,
    )
    for i in range(4):
        x = 0.921 + 0.09 * i
        z = 2.681 - 0.089 * i
        tuft(
            [
                (s * x, -0.46, z + 0.15),
                (s * (x + 0.111), -0.636, z),
                (s * (x + 0.17), -0.617, z - 0.191),
                (s * (x + 0.147), -0.511, z - 0.34),
            ],
            0.106,
            ear_ridge,
        )
    for i in range(4):
        z = 2.474 - 0.102 * i
        x = 1.33 - 0.017 * i
        tuft(
            [
                (s * (x - 0.128), -0.39, z + 0.217),
                (s * (x + 0.095), -0.434, z),
                (s * (x + 0.138), -0.46, z - 0.137),
                (s * (x + 0.108), -0.454, z - 0.21 - 0.04 * sin(i * 4)),
            ],
            0.105,
            caramel,
            (s, 0, 0),
        )
    # Cheek fringe sweeps from the zygoma into the jowl, with buried roots.
    for i in range(6):
        level = 0.458 - 0.02 * i
        points = []
        for j, (phase, offset) in enumerate([(0.068,-0.082),(0.097,-0.024),(0.137,0.009),(0.172,0.029 + 0.017*cos(2*i))]):
            x, y, z = skull(level - (0,0.012,0.041,0.068 + 0.012*sin(i))[j], phase)
            points.append((s*(x+offset), y+0.004, z))
        tuft(points, 0.035 if i%2 else 0.046, honey if i<4 else cream)
    # Ear feathering runs along the fold, narrowing to the lower edge.
    for j in range(6):
        x = 0.904 + j * 0.078
        arc = (j - 2.6)**2
        tuft([(s*(x-0.118),-0.49,2.755), (s*x,-0.625+0.016*arc,2.46),
              (s*(x+0.067),-0.649+0.015*arc,2.21), (s*(x+0.046),-0.57,1.856+arc*0.031)],
             0.073, caramel)
    eye(s)
    tuft(
        [
            (s * 0.248, -1.101, 2.708),
            (s * 0.35, -1.126, 2.749),
            (s * 0.517, -1.034, 2.747),
            (s * 0.601, -0.933, 2.644),
        ],
        0.049,
        shadow_fur,
    )
    for i in range(3):
        z = 2.618 + i * 0.131
        y = -0.448 - 0.82 * sqrt(1 - ((z - 2.297) / 0.921) ** 2)
        tuft(
            [
                (s * 0.096, y + 0.133, z - 0.084),
                (s * 0.153, y - 0.021, z),
                (s * 0.17, y + 0.025, z + 0.063),
                (s * 0.212, y + 0.096, z + 0.124),
            ],
            0.031,
            cream,
        )
for i in range(3):
    x = -0.215 + i * 0.137
    tuft(
        [
            (x - 0.125, -0.631, 3.052),
            (x - 0.099, -0.557, 3.216),
            (x + 0.008, -0.431, 3.304),
            (x + 0.15, -0.335, 3.282 - 0.042 * i),
        ],
        0.104,
        tip if i == 0 else cream,
    )

loft(
    "Lower jaw",
    [
        (1.577, 0, -1.052, 0, 0),
        (1.617, 0, -1.131, 0.24, 0.217),
        (1.781, 0, -1.108, 0.394, 0.255),
        (1.927, 0, -1.032, 0.418, 0.192),
        (2.05, 0, -0.962, 0, 0),
    ],
    cream,
)
oval("Smile", (0, -1.268, 1.913), (0.349, 0.158, 0.202), dark)
oval("Tongue", (0, -1.398, 1.783), (0.147, 0.078, 0.136), tongue, (0.39, 0, 0))
line("Tongue groove", [(0, -1.481, 1.797), (0, -1.47, 1.847)], 0.006, lip)
for s in [-1, 1]:
    oval("Muzzle pad", (s * 0.188, -1.253, 2.077), (0.309, 0.257, 0.21), cream_tip, (0, -s * 0.095, 0), 48)
    line(
        "Smile corner",
        [(s * 0.118, -1.403, 1.884), (s * 0.284, -1.371, 1.893), (s * 0.394, -1.323, 1.959)],
        0.014,
        lip,
    )
loft(
    "Nose leather",
    [
        (2.042, 0, -1.485, 0, 0),
        (2.075, 0, -1.49, 0.096, 0.076),
        (2.196, 0, -1.48, 0.224, 0.136),
        (2.268, 0, -1.46, 0.153, 0.093),
        (2.287, 0, -1.46, 0, 0),
    ],
    nose,
)
for s in [-1, 1]:
    oval("Nostril wing", (s * 0.102, -1.579, 2.17), (0.051, 0.022, 0.03), nostril, (0, s * 0.38, s * 0.46))
    sweep(
        "Nasal fold",
        [
            (s * 0.051, -1.602, 2.16),
            (s * 0.072, -1.61, 2.206),
            (s * 0.149, -1.574, 2.201),
            (s * 0.162, -1.538, 2.156),
        ],
        [0, 0.017, 0.016, 0],
        nose,
    )
line("Philtrum", [(0, -1.484, 2.078), (0, -1.473, 2.002), (0, -1.425, 1.938)], 0.012, lip)
scene.view_layers[0].update()
neck = Vector((0, -0.4, 1.46))
tilt = Matrix.Translation(neck) @ Matrix.Rotation(radians(-6), 4, "Y") @ Matrix.Translation(-neck)
for part in set(scene.objects) - body_parts:
    part.matrix_world = tilt @ part.matrix_world

studio((-0.105, 0, 1.56), 4.08, 5, -15)
if "--turnaround" in sys.argv:
    for name, angle in [("front", 0), ("side", -90), ("back", 180)]:
        scene.camera.rotation_euler = (radians(83), 0, radians(angle))
        scene.camera.location = Vector((0, 0, 1.56)) + scene.camera.rotation_euler.to_matrix() @ Vector(
            (0, 0, 18)
        )
        render("puppy-" + name, 768, 768)
else:
    render("puppy-master", 2048, 2048)
