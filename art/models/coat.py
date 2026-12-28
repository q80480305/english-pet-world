"""Surface finishes for the native Blender character models."""

from mathutils import Vector
from studio import sweep


def mix(a, b, weight):
    t = max(0, min(1, weight))
    return tuple(low + (high - low) * t for low, high in zip(a, b))


def fabric(mat, frequency):
    """Low relief warp and weft with no random variation in colour."""
    tree = mat.node_tree
    coord = tree.nodes.new("ShaderNodeTexCoord")
    weave = tree.nodes.new("ShaderNodeMath")
    weave.operation = "MULTIPLY"
    for index, direction in enumerate(["X", "Z"]):
        rib = tree.nodes.new("ShaderNodeTexWave")
        rib.bands_direction = direction
        rib.inputs["Scale"].default_value = frequency * (1.2 if index else 1)
        tree.links.new(coord.outputs["Object"], rib.inputs["Vector"])
        tree.links.new(rib.outputs["Fac"], weave.inputs[index])
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.17
    bump.inputs["Distance"].default_value = 0.0016
    tree.links.new(weave.outputs[0], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], tree.nodes["Principled BSDF"].inputs["Normal"])


def accent_roll(points, half_width, normal, mat, lift):
    """Four control sections. Sink the root, lift the tip, taper into the silhouette."""
    axis = Vector(normal).normalized()
    path = [Vector(point) + axis * d for point, d in zip(points, (-0.041, -0.012, 0.007, lift))]
    path[-1].z -= lift
    sweep("Swept tufts", path, [0.004, half_width, half_width * 0.79, 0.001], mat, 0.36, axis)
