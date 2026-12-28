"""Species studies in a shared camera and lighting rig. Run with species and pose."""

from objects import *
from studio import painted, linear
from math import exp
from mathutils import Matrix, Vector

species, pose = sys.argv[1:3]
sleep = pose == "sleep"
closed = pose in ("happy", "sleep", "wash", "celebrate")
surprise = pose == "surprised"


def activity():
    # Props stay low and outside the face and hat area.
    if pose == "eat":
        loft(
            "Snack bowl",
            [
                (0.041, 0.41, -1, 0, 0),
                (0.062, 0.41, -1, 0.509, 0.5),
                (0.42, 0.41, -1, 0.424, 0.412),
                (0.433, 0.41, -1, 0.389, 0.375),
                (0.29, 0.41, -1, 0, 0),
            ],
            blue,
        )
        ring(0.41, -1, 0.413, 0.415, 0.035, milk)
        for i in range(7):
            a = i * 2 * pi / 7
            block(
                "Kibble",
                (0.41 + 0.261 * cos(a), -1 + 0.261 * sin(a), 0.417),
                (0.19, 0.172, 0.144),
                wood,
                0.058,
                (0, 0.21, a),
            )
        badge(0.41, -1.473, 0.246, 0.121, sun)
    if pose == "wash":
        foam = material("Pearl foam", "98e3e8", .16)
        film = foam.node_tree.nodes["Principled BSDF"].inputs
        film["Coat Weight"].default_value = .65
        film["Transmission Weight"].default_value = .32
        film["IOR"].default_value = 1.33
        for j in range(10):
            x = (1 if j % 2 else -1) * (1.121 + 0.29 * sin(j * 2.46))
            r = 0.123 + 0.081 * cos(j * 3.54)
            z = 0.367 + 0.281 * j
            oval("Foam", (x, -0.65, z), (r,) * 3, foam)
            oval("Glint", (x - r * 0.27, -0.65 - r * 0.75, z + r * 0.59), (r * 0.214,) * 3, milk)
    if pose == "play":
        oval("Ball", (0.968, -0.977, 0.444), (0.41,) * 3, blue)
        for i in range(3):
            a = pi * i / 3
            line(
                "Seam",
                [
                    (
                        0.968 + 0.414 * cos(a) * sin(t * pi / 16),
                        -0.977 + 0.414 * sin(a) * sin(t * pi / 16),
                        0.444 + 0.414 * cos(t * pi / 16),
                    )
                    for t in range(32)
                ],
                0.018,
                cream,
                True,
            )
        shade("Ball contact", (0.968, -0.977, 0.019), (0.51, 0.387), 0.41)
    if pose == "comfort":
        badge(0.794, -1.258, 1.021, 0.426, red, True)
        badge(0.794, -1.286, 1.021, 0.34, pink, True)
    if pose == "celebrate":
        for i in range(6):
            badge(
                (-1 if i % 2 else 1) * (1.367 + 0.058 * sin(i)),
                0,
                0.843 + 0.412 * i,
                0.166 if i % 3 else 0.194,
                sun if i % 2 else red,
            )


if species == "puppy":
    sys.argv.extend(["--portrait", "--" + pose])
    if closed:
        sys.argv.append("--closed")
    import puppy

    activity()
    scene.cycles.samples = 24
    render("pet-puppy-" + pose, 1024, 1024)
    sys.exit()

cat = species == "cat"
bunny = species == "rabbit"
hamster = species == "hamster"
bird = species == "bird"
turtle = species == "turtle"
fur = material(
    "Coat",
    {"cat": "b6afbd", "rabbit": "f4dccb", "hamster": "f29a36", "bird": "ffd13c", "turtle": "9dd346"}[species],
    0.48 if turtle else 0.79,
    velvet=0 if turtle else 0.19,
)
accent = material(
    "Markings",
    {"cat": "55465b", "rabbit": "ffb5b6", "hamster": "be6129", "bird": "f19915", "turtle": "569b47"}[species],
    0.69,
)
white = material("Underside", "fff4d9", 0.72, velvet=0.13)
eye = material("Pupil", "211628", 0.18)
iris = material("Amber iris", "864525", 0.28)
shine = material("Catchlight", "ffffff", 0.15)
shine.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 1, 1, 1)
shine.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.65


def lock(path, width, mat):
    sweep("Feathering", path, [0.02, width, width * 0.84, 0.006], mat, 0.49)


if cat:
    points = [
        (-0.3, 0.5, 0.57),
        (-0.84, 0.53, 0.49),
        (-1.31, 0.23, 0.78),
        (-1.36, 0.09, 1.36),
        (-1.105, 0.06, 1.49),
    ]
    sweep("Tail", points, [0.14, 0.165, 0.17, 0.146, 0.079], fur)
    for i in range(3):
        oval(
            "Tail ring",
            (-1.277 + 0.047 * abs(i - 1), 0.19 - 0.052 * i, 0.87 + 0.193 * i),
            (0.149, 0.152, 0.071),
            accent,
        )
    oval("Tail end", points[-1], (0.131, 0.126, 0.099), accent)
if bunny:
    oval("Cotton tail", (-0.731, 0.29, 0.603), (0.315, 0.294, 0.309), white)
if turtle:
    oval("Carapace", (-0.15, 0.37, 1.014), (1.15, 1.01, 0.998), lake)
    # Bevel the shields individually and leave the dark shell visible in the seams.
    jade = material("Jade scutes", "328c65", .34)
    moss = material("Moss scutes", "76ac3c", .39)
    for j in range(8):
        a = j * pi / 4
        def shield(u, v):
            t = 2*pi*v
            edge = cos(pi/6) / cos(t % (pi/3) - pi/6)
            azimuth = a + .431*u*edge*cos(t)
            elevation = .38 + .61*u*edge*sin(t)
            radius = 1.105 - .064*u**6
            return (-.15 + radius*1.15*cos(azimuth)*cos(elevation),
                    .37 + radius*1.01*sin(azimuth)*cos(elevation),
                    1.014 + radius*sin(elevation))

        plate = grid("Bevelled shield", 18, 48, shield, jade if j%2 else moss, True)
        plate.modifiers.new("Shell thickness", "SOLIDIFY").thickness = .04
    ring(-.15, .37, 1.044, 1.225, .042, jade, .91)
    ring(-0.15, 0.37, 0.886, 1.214, 0.076, cream, 0.91)
    ring(-0.15, 0.37, 0.968, 1.222, 0.048, lake, 0.91)
    oval("Plastron", (-0.15, 0.37, 0.723), (1.086, 0.97, 0.49), cream)
    sweep("Neck", [(0, 0, 1.08), (0.05, -0.453, 1.151), (0.124, -0.69, 1.538)], [0.43, 0.385, 0.326], fur)
else:
    loft(
        "Pear torso",
        [
            (0.17, 0, 0.12, 0, 0),
            (0.23, 0, 0.13, 0.628, 0.539),
            (0.59, 0, 0.1, 0.804, 0.627),
            (1.12, 0, 0.071, 0.729, 0.594),
            (1.61, 0, 0.019, 0.469, 0.412),
            (1.714, 0, 0, 0, 0),
        ],
        fur,
    )
    oval("Bib", (0, -0.371, 0.822), (0.56, 0.321, 0.652), white if not bird else cream)
for side in (-1, 1):
    x = side * (0.74 if turtle else 0.418)
    if turtle:
        oval("Rear flipper", (x, 0.855, 0.329), (0.374, 0.286, 0.279), fur)
    if not bird:
        oval("Haunch", (x, 0.139, 0.47), (0.347, 0.457, 0.429), fur)
    foot = wood if bird else fur if turtle else pink if hamster else white
    if bird:
        line("Ankle", [(x, 0, 0.145), (x, 0, 0.476)], 0.072, wood)
    oval("Instep", (x, -0.303, 0.223), (0.31, 0.399, 0.205), foot)
    for j in range(3):
        oval(
            "Toe",
            (x + (j - 1) * 0.14, -0.606 + 0.041 * abs(j - 1), 0.154),
            (0.102, 0.21 if bird else 0.129, 0.114),
            foot,
        )
    if turtle:
        for toe in (-1, 0, 1):
            offset = .041 * abs(toe)
            oval("Horn nail", (x + toe*.14, -.71 + offset, .135), (.048,.085,.044), cream)
            oval("Foot scale", (x + toe*.14, -.526 + offset, .313), (.062,.081,.024), leaf, (.42,0,0))
    shade("Paw shadow", (x, -0.283, 0.012), (0.49, 0.711), 0.53)
    if bird:
        for j in range(4):
            lock(
                [
                    (side * 0.44, 0, 1.18),
                    (side * (0.641 + 0.059 * j), -0.074, 1.053),
                    (side * (0.842 + 0.087 * j), -0.19, 0.849),
                    (side * (0.883 + 0.083 * j), -0.29, 0.459 + 0.095 * j),
                ],
                0.214,
                accent if j == 0 else fur,
            )
    elif not turtle:
        palm = (side * 0.415, -0.678, 0.914 if hamster else 0.52)
        sweep(
            "Forearm",
            [(side * 0.36, -0.168, 1.166), (side * 0.598, -0.403, 1.072), palm],
            [0.172, 0.214, 0.139],
            fur,
        )
        oval("Mitten", palm, (0.198, 0.168, 0.196), pink if hamster else white)
        for j in range(3):
            oval(
                "Digit",
                (palm[0] + (j - 1) * 0.085, -0.786, palm[2] - 0.086),
                (0.064, 0.062, 0.082),
                pink if hamster else white,
            )
if cat or hamster or bunny:
    for z, r in [(1.254, 0.603), (1.319, 0.602), (1.394, 0.58)]:
        ring(0, -0.103, z, r, 0.069, pink if cat else red)
    if cat:
        face_disc("Loop", (0, -0.805, 1.24), 0.081, 0.046, gold)
        oval("Bell", (0, -0.862, 1.101), (0.165, 0.156, 0.17), gold)
        ring(0, -0.862, 1.091, 0.163, 0.014, cream)
        line("Bell slit", [(0, -1.022, 1.09), (0, -0.992, 1.005)], 0.012, navy)
    else:
        for s in (-1, 1):
            sweep(
                "Folded kerchief",
                [
                    (0, -0.791, 1.301),
                    (s * 0.181, -0.861, 1.256),
                    (s * 0.321, -0.852, 1.11),
                    (s * 0.413, -0.761, 1.064),
                ],
                [0.061, 0.162, 0.174, 0.115],
                red,
                0.45,
            )
        block("Knot", (0, -0.845, 1.265), (0.24, 0.214, 0.23), pink, 0.082)
if bird:
    for side in (-1, 1):
        for j in range(3):
            lock(
                [
                    (side * 0.281, -0.251, 1.228),
                    (side * (0.482 + 0.115 * j), -0.461, 1.162),
                    (side * (0.678 + 0.093 * j), -0.437, 0.912),
                    (side * (0.756 + 0.127 * j), -0.26, 0.734 + 0.085 * j),
                ],
                0.158,
                fur if j % 2 else sun,
            )
if turtle:
    for j in range(3):
        ring(0.07, -0.571, 1.139 + 0.071 * j, 0.371, 0.024, accent, 0.78)
if sleep:
    scene.view_layers[0].update()
    for part in list(scene.objects):
        if part.name.startswith(('Tail', 'Forearm', 'Mitten', 'Digit')):
            part.hide_render = True
        elif not turtle and not part.name.startswith('Paw shadow'):
            part.matrix_world = Matrix.Diagonal((1.06, 1.18, .57, 1)) @ part.matrix_world
    if cat:
        sweep('Curled tail', [(-.38,.51,.26),(-.96,.41,.22),(-1.22,-.21,.18),
                              (-1.04,-.75,.16),(-.64,-.94,.14)], [.15,.17,.17,.15,.07],fur)
        for x,y in [(-1.15,-.55),(-1.04,-.75),(-.85,-.86)]:
            oval('Resting tail ring',(x,y,.16),(.066,.151,.147),accent,(0,0,-.55))
    if not bird and not turtle:
        for side in (-1,1):
            paw_color = pink if hamster else white
            sweep('Folded foreleg',[(side*.45,-.1,.49),(side*.58,-.57,.25),
                                   (side*.42,-.96,.17)],[.21,.19,.135],fur)
            oval('Resting paw',(side*.42,-1.04,.164),(.244,.27,.161),paw_color)
            for toe in (-1,0,1):
                oval('Resting toe',(side*.42+toe*.117,-1.24,.122),(.086,.11,.094),paw_color)
            shade('Resting contact',(side*.42,-1.04,.01),(.32,.38),.41)

body = set(scene.objects)
z = 2.13
if turtle:
    z = 1.974
for s in [-1, 1]:
    if cat or bunny or hamster:
        length = 1.456 if bunny else 0.798 if cat else 0.437
        base = 0.411 if bunny else 0.682
        for inner in [False, True]:
            sections = []
            for j in range(17):
                t = j / 16
                width = (0.273 if bunny else 0.412 if cat else 0.318) * sin(pi * t) ** 0.59
                if cat:
                    width *= 1.31 - t
                sections.append(
                    (
                        z + 0.424 + length * (t if not inner else 0.13 + 0.742 * t),
                        s * (base + (0.321 if bunny else 0.224) * t),
                        -0.283 if inner else -0.102,
                        width * (0.643 if inner else 1),
                        width * (0.242 if inner else 0.696),
                    )
                )
            loft("Concha" if inner else "Outer ear", sections, pink if inner else fur)
        for i in range(3):
            x = s * (base + 0.056 * i)
            lock(
                [
                    (x, -0.315, z + 0.31),
                    (x, -0.441, z + 0.487),
                    (x, -0.416, z + 0.616),
                    (x + s * 0.079, -0.323, z + 0.747 + 0.044 * i),
                ],
                0.088,
                white,
            )
    if bird:
        for j in range(2):
            lock(
                [
                    (0, 0, z + 0.52),
                    (s * 0.121, -0.04, z + 0.774),
                    (s * (0.173 + j * 0.101), 0, z + 0.95),
                    (s * 0.283, 0.19, z + 1.054 - j * 0.142),
                ],
                0.128,
                accent if j else fur,
            )


def skull(u, v):
    a = 2 * pi * v
    t = (u - 0.5) * pi
    r = cos(t) * (1 + 0.122 * cos(2 * pi * (u - 0.317)))
    return r * cos(a), -0.199 + 0.881 * cos(t) * sin(a), z + 0.862 * sin(t)


def face_color(u, v):
    x, y, height = skull(u, v)
    cheek = exp(-((abs(x) - .64)/.18)**2 - ((height - z + .21)/.107)**2)
    weight = .65 * cheek if y < -.5 else 0
    return tuple(a + (b - a)*weight for a, b in zip(coat_color, linear("f87572")))


coat_color = fur.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value[:3]
if cat:
    grid("Cranium and jowls", 64, 112, skull, fur, True)
else:
    grid("Cranium and jowls", 112, 192, skull, painted(fur.copy()), True, face_color)
for s in [-1, 1]:
    if cat:
        for j in range(2):
            lock(
                [
                    (s * (0.024 + 0.157 * j), -0.582, z + 0.756),
                    (s * (0.106 + 0.177 * j), -0.763, z + 0.664),
                    (s * (0.096 + 0.186 * j), -0.913, z + 0.508),
                    (s * (0.167 + 0.193 * j), -0.965, z + 0.311),
                ],
                0.071,
                accent,
            )
            lock(
                [
                    (s * 0.957, -0.395, z + 0.164 - j * 0.16),
                    (s * 0.858, -0.66, z + 0.073 - j * 0.14),
                    (s * 0.767, -0.814, z + 0.07 - j * 0.132),
                    (s * 0.679, -0.866, z + 0.088 - j * 0.131),
                ],
                0.064,
                accent,
            )
    if not turtle and not bird:
        for j in range(3):
            x = s * (0.844 - 0.058 * j)
            lock(
                [
                    (x * 0.79, -0.473, z - 0.04),
                    (x, -0.61, z - 0.124 - j * 0.105),
                    (x + s * 0.12, -0.559, z - 0.22 - j * 0.111),
                    (x + s * 0.21, -0.386, z - 0.225 - j * 0.132),
                ],
                0.11,
                fur if j == 0 else white,
            )
    if cat:
        oval("Blush", (s * 0.642, -0.908, z - 0.215), (0.132, 0.044, 0.068), pink)
    x = s * 0.419
    if surprise:
        line("Raised brow", [(x + s*t, -1.005 + t*.39, z + .391 - 1.9*t*t)
                             for t in (-.121,-.064,0,.064,.121)], .025, bark)
    if closed:
        line(
            "Lash",
            [
                (
                    x + 0.185 * t,
                    -1.044 + 0.071 * s * t,
                    z + 0.022 + (-1 if sleep else 1) * 0.088 * (1 - t * t),
                )
                for t in (-1, -0.5, 0, 0.5, 1)
            ],
            0.031,
            eye,
        )
    else:
        size = 0.239 if surprise else 0.214
        oval("Eye rim", (x, -0.981, z + 0.038), (size + 0.027, 0.128, size + 0.052), white)
        oval("Iris", (x, -1.062, z + 0.048), (size, 0.113, size + 0.024), iris)
        oval("Pupil", (x, -1.108, z + 0.066), (size * 0.859, 0.094, size * 0.89), eye)
        for dx, dz, r in [(-0.064, 0.152, 0.051), (0.072, -0.017, 0.021)]:
            oval("Catchlight", (x + dx, -1.196, z + dz), (r, 0.018, r), shine)
        line(
            "Lid",
            [
                (x + size * sin(t), -1.064, z + 0.053 + (size + 0.016) * cos(t))
                for t in (-1.3, -0.7, 0, 0.7, 1.3)
            ],
            0.022,
            accent,
        )
    if not bird and not turtle:
        oval("Muzzle", (s * 0.146, -1.053, z - 0.23), (0.235, 0.133, 0.167), white)
        for j in range(3):
            oval(
                "Whisker root",
                (s * (0.181 + 0.042 * j), -1.177, z - 0.228 + 0.042 * (j % 2)),
                (0.011,) * 3,
                bark,
            )
if bird:
    bill = material("Amber keratin", "ff9b28", .34)
    gape = .185 if surprise else .052 if pose == "happy" else .018
    for side in (-1, 1):
        def mandible(u, v):
            arch = sin(pi * v)
            span = (.242 if side > 0 else .205) * (1 - u**1.7)**.6
            ridge = (.155 if side > 0 else .094) * arch * (1 - u)**.7
            return span*cos(pi*v), -1.01 - .38*u, z - .23 + side*(ridge + gape*u) - .036*u*u

        shell = grid("Beak shell", 32, 24, mandible, bill)
        shell.modifiers.new("Horn thickness", "SOLIDIFY").thickness = .016
        if side > 0:
            for sign in (-1, 1):
                oval("Naris", (.093*sign,-1.136,z-.117), (.022,.039,.012), bark)
    oval("Beak opening", (0,-1.17,z-.24), (.176,.178,gape*.64), bark)
else:
    if turtle:
        for side in (-1, 1):
            oval("Nostril", (side*.082, -1.063, z-.149), (.024,.016,.032), accent)
        oval("Chin", (0, -.92, z-.463), (.289,.118,.129), material("Lime jaw", "b6dc68", .55))
    if not turtle:
        oval("Nose", (0, -1.177, z - 0.141), (0.096, 0.067, 0.065), pink)
    if surprise:
        oval("Gasp", (0, -1.137, z - 0.381), (0.086, 0.04, 0.092), eye)
    else:
        y = -1.047 if turtle else -1.126
        line(
            "Smile",
            [(t * 0.236, y + 0.047 * t * t, z - 0.411 + 0.078 * t * t) for t in (-1, -0.5, 0, 0.5, 1)],
            0.018,
            eye,
        )
        if pose == "happy":
            oval("Tongue", (0, y, z - 0.431), (0.086, 0.041, 0.084), pink)
scene.view_layers[0].update()
pivot = Vector((0, 0, z))
head_motion = Matrix.Rotation(0.177 if sleep else -0.066, 4, "Y")
if sleep:
    drop = .32 if turtle else .57
    head_motion = Matrix.Translation((0,-.35 if turtle else -.22,-drop)) @ head_motion
if pose in ("play", "comfort"):
    # Look toward the ball or heart without rotating the planted feet.
    pitch = .22 if pose == "play" else .11
    head_motion = Matrix.Rotation(.26, 4, "Z") @ Matrix.Rotation(pitch, 4, "X") @ head_motion
if pose == "eat":
    # Lower the muzzle toward the near rim, leaving the neck seated in the chest.
    head_motion = (
        Matrix.Translation((.075, -.105, -.105))
        @ Matrix.Rotation(.14, 4, "Z")
        @ Matrix.Rotation(.245, 4, "X")
        @ head_motion
    )
for obj in set(scene.objects) - body:
    obj.matrix_world = (
        Matrix.Translation(pivot)
        @ head_motion
        @ Matrix.Translation(-pivot)
        @ obj.matrix_world
    )
activity()
studio((0, -0.04, (1.77 if turtle else 2.041 if bunny else 1.556)), 4.81 if bunny else 4.09, 7, -16)
if not cat:
    scene.objects["Sky window"].data.energy *= .65
    scene.objects["Warm reflector"].data.energy *= .55
    scene.objects["Honey key"].data.size *= .81
scene.cycles.samples = 20
render("pet-" + species + "-" + pose, 1024, 1024)
