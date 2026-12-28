"""Shared Blender 4.3 Cycles studio for the three V3 review models."""

from math import cos, sin, pi, sqrt, radians
from pathlib import Path
import sys

import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parents[1] / "candidates"
OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 2
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.017
scene.render.threads_mode = "FIXED"
scene.render.threads = 8
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Khronos PBR Neutral"
scene.view_settings.look = "None"
scene.world = bpy.data.worlds.new("Skylight")
scene.world.use_nodes = True
background = scene.world.node_tree.nodes["Background"]
background.inputs[0].default_value = (0.64, 0.81, 1, 1)
background.inputs[1].default_value = 0.36


def linear(code):
    return tuple((int(code[i : i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))


def material(name, color, rough=0.6, metal=0, velvet=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*linear(color), 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Sheen Weight"].default_value = velvet
    return mat


def painted(mat):
    tree = mat.node_tree
    attr = tree.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Paint"
    tree.links.new(attr.outputs["Color"], tree.nodes["Principled BSDF"].inputs["Base Color"])
    return mat


def mesh(name, vertices, faces, mat, smooth=True, colors=None, subdiv=0):
    geo = bpy.data.meshes.new(name)
    geo.from_pydata(vertices, [], faces)
    geo.update()
    obj = bpy.data.objects.new(name, geo)
    scene.collection.objects.link(obj)
    geo.materials.append(mat)
    if smooth:
        geo.polygons.foreach_set("use_smooth", [True] * len(geo.polygons))
    if colors:
        layer = geo.color_attributes.new("Paint", "FLOAT_COLOR", "POINT")
        layer.data.foreach_set("color", [c for color in colors for c in (*color, 1)])
    if subdiv:
        mod = obj.modifiers.new("Surface finish", "SUBSURF")
        mod.render_levels = subdiv
    return obj


def grid(name, rows, columns, point, mat, wrap=False, paint=None, subdiv=0):
    vertices, faces, colors = [], [], []
    for i in range(rows + 1):
        for j in range(columns if wrap else columns + 1):
            u, v = i / rows, j / columns
            vertices.append(point(u, v))
            if paint:
                colors.append(paint(u, v))
    stride = columns if wrap else columns + 1
    for i in range(rows):
        for j in range(columns):
            a = i * stride + j
            b = i * stride + (j + 1) % stride
            faces.append((a, b, b + stride, a + stride))
    return mesh(name, vertices, faces, mat, colors=colors, subdiv=subdiv)


def oval(name, loc, size, mat, rot=(0, 0, 0), segments=32):
    def shape(u, v):
        angle, turn = (u - 0.5) * pi, 2 * pi * v
        return (size[0] * cos(angle) * cos(turn), size[1] * cos(angle) * sin(turn), size[2] * sin(angle))

    obj = grid(name, segments // 2, segments, shape, mat, True)
    obj.location, obj.rotation_euler = loc, rot
    return obj


def loft(name, sections, mat, subdiv=2, warp=None):
    # Cross sections (height, center x/y, half width/depth) ordered bottom up.
    def point(u, v):
        z, x, y, rx, ry = sections[round(u * (len(sections) - 1))]
        t = 2 * pi * v
        p = x + rx * cos(t), y + ry * sin(t), z
        return warp(p, t) if warp else p

    return grid(name, len(sections) - 1, 32, point, mat, True, subdiv=subdiv)


def sweep(name, path, widths, mat, flatten=1, axis=(0, -1, 0), subdiv=2):
    """Tapered, curved cross sections with a controlled broad face."""
    path = list(map(Vector, path))

    def section(u, v):
        i = round(u * (len(path) - 1))
        tangent = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        side = Vector(axis).cross(tangent)
        if side.length < 0.001:
            side = tangent.orthogonal()
        side.normalize()
        normal = tangent.cross(side)
        return path[i] + widths[i] * (cos(2 * pi * v) * side + sin(2 * pi * v) * flatten * normal)

    return grid(name, len(path) - 1, 12, section, mat, True, subdiv=subdiv)


def line(name, coords, radius, mat, cyclic=False, curved=True):
    geometry = bpy.data.curves.new(name, "CURVE")
    geometry.dimensions = "3D"
    geometry.resolution_u = 5
    geometry.bevel_depth = radius
    geometry.bevel_resolution = 3
    geometry.use_fill_caps = True
    spline = geometry.splines.new("BEZIER" if curved else "POLY")
    pts = spline.bezier_points if curved else spline.points
    pts.add(len(coords) - 1)
    for p, co in zip(pts, coords):
        if curved:
            p.co = co
            p.handle_left_type = p.handle_right_type = "AUTO"
        else:
            p.co = (*co, 1)
    spline.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, geometry)
    scene.collection.objects.link(obj)
    geometry.materials.append(mat)
    return obj


def block(name, center, size, mat, bevel=0.025, rot=(0, 0, 0)):
    x, y, z = (v / 2 for v in size)
    vertices = [(a, b, c) for c in [-z, z] for a, b in [(-x, -y), (x, -y), (x, y), (-x, y)]]
    return solid(name, vertices, mat, bevel, center, rot)


def solid(name, vertices, mat, bevel, loc=(0, 0, 0), rot=(0, 0, 0)):
    n = len(vertices) // 2
    faces = [tuple(reversed(range(n))), tuple(range(n, n * 2))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, j + n, i + n))
    obj = mesh(name, vertices, faces, mat, False)
    obj.location, obj.rotation_euler = loc, rot
    if bevel:
        mod = obj.modifiers.new("Rounded edges", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.harden_normals = True
        obj.modifiers.new("Planar faces", "WEIGHTED_NORMAL")
    return obj


def face_disc(name, loc, radius, thickness, mat):
    vertices = [
        (radius * cos(i * pi / 32), radius * sin(i * pi / 32), z)
        for z in [-thickness / 2, thickness / 2]
        for i in range(64)
    ]
    return solid(name, vertices, mat, thickness * 0.22, loc, (pi / 2, 0, 0))


def shade(name, loc, extent, strength):
    # Deterministic transmittance avoids stochastic holes at the soft edges.
    mat = material(name, "5b3443")
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    fade = nodes.new("ShaderNodeVertexColor")
    fade.layer_name = "Paint"
    invert = nodes.new("ShaderNodeInvert")
    links.new(fade.outputs[0], invert.inputs["Color"])
    transparent = nodes.new("ShaderNodeBsdfTransparent")
    links.new(invert.outputs[0], transparent.inputs["Color"])
    tint = nodes.new("ShaderNodeEmission")
    tint.inputs["Color"].default_value = (*linear("573743"), 1)
    links.new(fade.outputs[0], tint.inputs["Strength"])
    combine = nodes.new("ShaderNodeAddShader")
    links.new(transparent.outputs[0], combine.inputs[0])
    links.new(tint.outputs[0], combine.inputs[1])
    links.new(combine.outputs[0], nodes["Material Output"].inputs[0])

    def ring(u, v):
        return (loc[0] + extent[0] * u * cos(2 * pi * v), loc[1] + extent[1] * u * sin(2 * pi * v), loc[2])

    shadow = grid(name, 24, 64, ring, mat, True, lambda u, v: (strength * (1 - u**2) ** 3,) * 3)
    shadow.visible_diffuse = False
    shadow.visible_glossy = False
    shadow.visible_shadow = False


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def studio(target, width, elevation, azimuth, distance=18, perspective=False):
    camera = bpy.data.cameras.new("Framing")
    obj = bpy.data.objects.new("Camera", camera)
    scene.collection.objects.link(obj)
    scene.camera = obj
    a, e = radians(azimuth), radians(elevation)
    obj.location = Vector(target) + distance * Vector((sin(a) * cos(e), -cos(a) * cos(e), sin(e)))
    aim(obj, target)
    camera.type = "PERSP" if perspective else "ORTHO"
    camera.lens = distance * camera.sensor_width / width
    camera.ortho_scale = width

    def area(name, offset, energy, size, color):
        light = bpy.data.lights.new(name, "AREA")
        light.energy = energy * width * width
        light.shape = "DISK"
        light.size = size * width
        light.color = color
        lamp = bpy.data.objects.new(name, light)
        scene.collection.objects.link(lamp)
        lamp.location = Vector(target) + width * Vector(offset)
        aim(lamp, target)

    area("Honey key", (-0.95, -1.15, 1.33), 43, 0.74, (1, 0.85, 0.67))
    area("Sky window", (0.95, -0.4, 0.64), 8, 1.2, (0.58, 0.78, 1))
    area("Garden bounce", (0.32, 0.688, 1.06), 32, 0.68, (1, 0.88, 0.64))
    if not perspective:
        area("Warm reflector", (-0.08, -0.86, -0.19), 3.8, 1.02, (1, 0.82, 0.68))


def render(name, width, height):
    name += "-r2"
    preview = "--preview" in sys.argv
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 25 if preview else 100
    if preview:
        scene.cycles.samples = 6
    path = (OUT.parent / "reviews" if preview else OUT) / (name + ("-proof" if preview else "") + ".png")
    scene.render.filepath = str(path)
    print("Render", path, len(scene.objects), "objects", flush=True)
    bpy.ops.render.render(write_still=True)
