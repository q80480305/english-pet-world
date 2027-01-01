"""Build the six articulated pets from the portrait sculpts with Blender 4.3's bpy.

    python -B art/models/export_motion.py [puppy cat rabbit hamster turtle bird]

No Blender runtime or third-party model loader is needed by the game. The portrait
studio is an authoring dependency only. Preserve its materials, vertex paint and
relative positions, tessellating the original surfaces at mobile resolution.
"""

import math
from pathlib import Path
import runpy
import struct
import subprocess
import sys

SPECIES = ("puppy", "cat", "rabbit", "hamster", "turtle", "bird")
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "assets" / "pets" / "motion"

# Matching indices in src/game/motion/rig.js. Left/right are in camera order.
BODY, HEAD, TAIL, JAW, TONGUE, NOSE = range(6)
EAR, FOOT, ARM, EYE, PUPIL, LASH = range(6, 18, 2)


def sculpt(species):
    import studio

    original = studio.grid

    def grid(name, rows, columns, point, mat, wrap=False, paint=None, subdiv=0):
        # Keep all control points of lofts and sweeps, including their end caps.
        if not subdiv:
            limit = {
                "Skull cheek and blaze": (48, 80), "Cranium and jowls": (38, 64),
                "Iris and cornea": (22, 40), "Ear root, rolled lobe and underfold": (28, 40),
                "Foreleg and scalloped sock": (32, 18), "Arched paw and toes": (13, 36),
                "Bevelled shield": (6, 18), "Teal collar": (5, 44), "Tongue": (12, 24),
                "Eye rim": (14, 24), "Iris": (14, 24), "Pupil": (14, 24),
            }.get(name, (9, 16))
            rows, columns = min(rows, limit[0]), min(columns, limit[1])
        elif columns == 32:
            columns = 16
        elif columns == 12:
            columns = 8
        return original(name, rows, columns, point, mat, wrap, paint, min(1, subdiv))

    studio.grid = grid
    studio.render = lambda *args: None
    puppy = species == "puppy"
    sys.argv = [sys.argv[0], species, "idle", "--portrait"]
    model = runpy.run_path(str(Path(__file__).with_name("puppy.py" if puppy else "portraits.py")))
    body = model["body_parts" if puppy else "body"]
    scene = studio.scene
    scene.view_layers[0].update()
    # Undo the still portrait head cant. The live neck supplies this rotation.
    if puppy:
        inverse = model["tilt"].inverted()
    else:
        from mathutils import Matrix
        pivot = model["pivot"]
        inverse = Matrix.Translation(pivot) @ model["head_motion"].inverted() @ Matrix.Translation(-pivot)
    for obj in set(scene.objects) - body:
        if obj.type in ("MESH", "CURVE"):
            obj.matrix_world = inverse @ obj.matrix_world

    z = 2.351 if puppy else model["z"] + .04
    for s in (-1, 1):
        studio.line("Blink", [
            (s * .42 + t * .191, (-1.269 if puppy else -1.068) + s*t*.062,
             z + .08 * (1 - t*t)) for t in (-1, -.5, 0, .5, 1)
        ], .026, model["lid" if puppy else "eye"])
    if species not in ("puppy", "bird"):
        y = -1.052 if species == "turtle" else -1.125
        studio.oval("Chatter", (0, y, model["z"] - .413), (.143, .029, .09), model["eye"])
        studio.oval("Tongue tip", (0, y-.024, model["z"] - .463), (.091, .019, .056), model["pink"])
    for obj in scene.objects:
        if obj.type == "CURVE":
            obj.data.resolution_u = 1 if len(obj.data.splines[0].bezier_points) > 12 else 3
            obj.data.bevel_resolution = 0 if obj.data.bevel_depth < .012 else 1
    scene.view_layers[0].update()
    return scene, body, model.get("plumes", set())


def joint(species, obj, center, body, plume):
    x, y, z = center
    side = int(x > 0)
    name = obj.name.split(".")[0]
    if plume or name in ("Tail", "Tail ring", "Tail end", "Cotton tail"):
        return TAIL
    if body:
        if name in ("Haunch", "Rear flipper", "Ankle", "Instep", "Toe", "Horn nail", "Foot scale"):
            return FOOT + side
        if name in ("Forearm", "Mitten", "Digit", "Feathering", "Foreleg and scalloped sock"):
            return ARM + side
        if name in ("Arched paw and toes", "Hock and thigh", "Groomed lock") and abs(x) > .33:
            return (ARM if y < -.1 else FOOT) + side
        return BODY
    if name in ("Ear root, rolled lobe and underfold", "Outer ear", "Concha"):
        return EAR + side
    if name == "Swept tufts" and abs(x) > .98 or name == "Feathering" and species == "bird":
        return EAR + side
    if name in ("Eye rim", "Lid"):
        return EYE + side
    if name in ("Iris and cornea", "Iris", "Pupil", "Catchlight"):
        return PUPIL + side
    if name == "Blink":
        return LASH + side
    if name in ("Lower jaw", "Chatter", "Chin", "Beak opening") or obj.name == "Beak shell":
        return JAW
    if name in ("Tongue", "Tongue tip"):
        return TONGUE
    if name in ("Nose", "Nose leather", "Nostril wing", "Nasal fold", "Nostril", "Naris"):
        return NOSE
    return HEAD


def export(species):
    scene, body, plumes = sculpt(species)
    import bpy
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    deps = bpy.context.evaluated_depsgraph_get()
    points, faces, attributes = [], [], []
    for obj in sorted(scene.objects, key=lambda x: x.name):
        if obj.type not in ("MESH", "CURVE") or obj.hide_render or not obj.visible_shadow:
            continue
        if obj.name.startswith("Running stitch"):
            continue
        evaluated = obj.evaluated_get(deps)
        mesh = evaluated.to_mesh()
        mesh.transform(obj.matrix_world)
        mesh.calc_loop_triangles()
        vertices = [v.co.copy() for v in mesh.vertices]
        center = sum(vertices, Vector()) / len(vertices)
        group = joint(species, obj, center, obj in body, obj in plumes)
        shader = mesh.materials[0].node_tree.nodes["Principled BSDF"].inputs
        paint = mesh.color_attributes.get("Paint")
        base = shader["Base Color"].default_value
        gloss = 1 - shader["Roughness"].default_value
        if obj.name.startswith("Catchlight"):
            gloss = 1
        normals = [v.normal.copy() for v in mesh.vertices]
        # Some parametric grids reverse the winding to lay out their paint.
        if sum((p-center).dot(n) for p, n in zip(vertices, normals)) < 0:
            normals = [-n for n in normals]
        for i, normal in enumerate(normals):
            color = paint.data[i].color if paint else base
            rgb = [round(255 * min(1, max(0, c))**(1/2.2)) for c in color[:3]]
            attributes.append((normal, rgb, group, round(255 * gloss)))
        start = len(points)
        points.extend(vertices)
        faces.extend(tuple(start + i for i in tri.vertices) for tri in mesh.loop_triangles)
        evaluated.to_mesh_clear()

    assert len(points) < 65536, (species, len(points))
    # Short diffuse rays preserve contact shading between sculpted tufts and toes.
    # Do not bake dark eye sockets into fur exposed by blinking.
    tree = BVHTree.FromPolygons(points, [f for f in faces if attributes[f[0]][2] < EYE], all_triangles=True)
    rays = []
    for i in range(28):
        a, r = i * 2.399963, math.sqrt((i+.5)/28)
        rays.append((r*math.cos(a), r*math.sin(a), math.sqrt(1-r*r)))
    buf = bytearray(struct.pack("<4sII", b"PET1", len(points), 3*len(faces)))
    for p, (n, rgb, group, gloss) in zip(points, attributes):
        occluded = 0
        if group < EYE:
            u = n.orthogonal().normalized()
            v = n.cross(u)
            origin = p + .009*n
            for x, y, z in rays:
                d = tree.ray_cast(origin, u*x + v*y + n*z, .39)[3]
                if d is not None:
                    occluded += 1 - d / .39
        buf.extend(struct.pack("<3h3b7B", *(round(c*4096) for c in p), *(round(c*127) for c in n),
                               *rgb, group, gloss, round(255 * (1 - .64*occluded/len(rays))), 0))
    for face in faces:
        buf.extend(struct.pack("<3H", *face))
    OUT.mkdir(exist_ok=True)
    (OUT / (species + ".bin")).write_bytes(buf)
    print(species, len(points), "vertices,", len(faces), "triangles,", len(buf), "bytes", flush=True)


if __name__ == "__main__":
    choices = sys.argv[1:] or SPECIES
    if not set(choices) <= set(SPECIES):
        raise SystemExit("Unknown species")
    if len(choices) == 1:
        export(choices[0])
    else:
        for pet in choices:
            subprocess.run([sys.executable, "-B", __file__, pet], check=True)
