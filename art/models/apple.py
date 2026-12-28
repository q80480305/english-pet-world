"""Apple study. Stem pit, calyx and skin share one continuous five-lobed surface."""

from studio import cos, sin, pi, grid, oval, material, painted, linear, line, sweep, shade, studio, render

skin = painted(material("Satin peel", "e22e27", 0.392))
shader = skin.node_tree.nodes["Principled BSDF"]
shader.inputs["Coat Weight"].default_value = 0.133
shader.inputs["Coat Roughness"].default_value = 0.31
wood = material("Warm bark", "774123", 0.71)
grain = material("Exposed medulla", "cd9658", 0.76)
sepal = material("Dried calyx", "7b3820", 0.8)
leaf = painted(material("Leaf cuticle", "549426", 0.46))
vein = material("Midrib", "acc53d", 0.64)
branch = material("Secondary veins", "8eb939", 0.59)


def shape(u, v):
    t, a = pi * u, 2 * pi * v
    lobes = cos(5 * a + 0.42)
    crown = sin(t) ** 0.84
    radius = crown * (1.01 - 0.136 * cos(t) + 0.026 * lobes * (0.52 + cos(t) ** 2))
    # Depress the poles without pinching the shoulders.
    z = 0.876 - 0.88 * cos(t) + 0.141 * (1 - u) ** 23 - 0.523 * u**12
    z += 0.023 * lobes * cos(t) ** 3 * crown * 1.45 + 0.042 * radius * cos(a + 0.3)
    return (radius * cos(a) + 0.043 * cos(t), radius * sin(a), z)


def flush(u, v):
    a = 2 * pi * v
    blush = 0.5 + 0.31 * cos(3 * a + 1.8 * u) + 0.13 * sin(8 * a + 2.9 * u)
    # Sun-facing shoulder and a warmer blush running from the stalk down the flank.
    cheek = max(0, cos(a + 2.2)) ** 4 * sin(pi * u) ** 1.5
    amount = max(
        0,
        min(
            1, 0.38 * u + 0.41 * blush + 0.43 * cheek + 0.055 * cos(13 * a + sin(pi * u)) * sin(pi * u) ** 2
        ),
    )
    # Pigment streaks radiate from the stem and fade down the cheeks.
    shoulder = max(0, sin(pi*(u-0.42)/0.58))**3
    stripe = max(0, cos(33*a+1.6*sin(5*u)+sin(8*a)))**6
    amount = min(1, amount + 0.063 * shoulder * stripe)
    red = linear("910727")
    warm = linear("ff4320")
    rim = max(0, (u - 0.691) * 3.23) ** 2
    return tuple(
        (low * (1 - amount) + hi * amount) * (1 - rim) + sink * rim
        for low, hi, sink in zip(red, warm, linear("f7952c"))
    )


grid("Shoulders and blossom lobes", 166, 512, shape, skin, True, flush)
# A restrained set of natural lenticels adds fruit-skin scale detail without stippling the whole surface.
spots = material("Warm lenticels", "ad3827", 0.78)
for row, u in enumerate((0.31, 0.43, 0.56)):
    for v in (0.66, 0.72, 0.78, 0.84):
        x, y, z = shape(u, v)
        oval("Lenticel", (x, y - 0.008, z), (0.009, 0.006, 0.012), spots)
# Stem follows a bent axis, cut top is visible from the product camera.
stem = [
    (-0.035, 0, 1.156),
    (-0.027, 0, 1.596),
    (-0.068, 0.012, 1.826),
    (-0.17, 0.032, 2.021),
    (-0.185, 0.033, 2.041),
]
sweep("Woody spur", stem, [0.084, 0.061, 0.048, 0.054, 0.05], wood)
for offset in [-0.023, 0.011, 0.031]:
    line("Longitudinal bark", [(x + offset, y - 0.04, z) for x, y, z in stem[1:]], 0.0036, grain)
sweep(
    "Cut",
    [(-0.171, 0.032, 2.024), (-0.183, 0.034, 2.041), (-0.192, 0.034, 2.055)],
    [0.048, 0.046, 0.002],
    grain,
)
for i in range(5):
    a = i * 2 * pi / 5
    sweep(
        "Sepal",
        [(0, 0, 0.166), (0.071 * cos(a), 0.071 * sin(a), 0.102), (0.126 * cos(a), 0.126 * sin(a), 0.077)],
        [0.009, 0.034, 0],
        sepal,
        0.28,
        (0, 0, 1),
    )


def blade(u, v):
    lateral = 2 * v - 1
    half = 0.255 * sin(u * pi) ** 0.78 * (1.21 - 0.38 * u) * (1 + 0.004*sin(36*pi*u))
    width = half * lateral
    curl = 0.054 * sin(u * pi) * abs(lateral) ** 1.45 + 0.028 * sin(2 * pi * u) * lateral
    return (
        -0.061 + 0.831 * u,
        0.013 + 0.112 * u + width * 0.64,
        1.855 + 0.234 * u + 0.104 * sin(pi * u) + width * 0.77 + curl - 0.038 * u**8,
    )


def tint(u, v):
    amount = 0.05 + 0.26 * u + 0.38 * v + 0.07 * cos(7 * pi * u - abs(2 * v - 1) * 3) * sin(pi * v)
    return tuple(a + (b - a) * amount for a, b in zip(linear("185625"), linear("a7d82b")))


blade_mesh = grid("Folded leaf", 216, 44, lambda u, v: blade(u, 1 - v), leaf, paint=tint)
blade_mesh.modifiers.new("Leaf edge", "SOLIDIFY").thickness = 0.011
sweep("Curved petiole", [stem[-1], (-0.132, 0.024, 1.99), (-0.084, 0.016, 1.922), blade(0, 0.5)], [0.038, 0.034, 0.023, 0.012], branch, 0.72)
line("Main vein", [blade(i / 28, 0.5) for i in range(27)], 0.012, vein)
for i in range(1, 6):
    for s in [-1, 1]:
        t = 0.125 * i + 0.024 * s
        # Each secondary vein tapers toward the rolled edge.
        def vein_point(q):
            return blade(t + 0.175*q, 0.5+s*(0.46*q**0.72 - 0.042*q**4))

        sweep("Leaf vein",[vein_point(j/8) for j in range(9)],
              [0.0067*(1-j/9) for j in range(9)],branch,0.78)
        for q in (0.39,0.62):
            start = 0.5+s*(0.46*q**0.72-0.042*q**4)
            sweep("Vein fork",[vein_point(q),blade(t+0.175*q+0.013,start+s*0.067),
                               blade(t+0.175*q+0.022,start+s*0.113)],
                  [0.0031,0.002,0],branch)

ground = min(shape(i / 500, j / 100)[2] for i in range(75) for j in range(100))
shade("Contact", (0.02, 0.028, ground - 0.001), (0.62, 0.6), 0.47)
shade("Short cast", (0.215, 0.125, ground - 0.004), (1.16, 1.04), 0.125)
studio((0.016, 0, 1.098), 2.91, 13, -10)
render("apple", 1024, 1024)
