import json
import os
import struct
import sys
from math import radians

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.normpath(os.path.join(HERE, "..", "..", "frontend", "public", "models"))
NAMES = ["handyman-mascot", "aed-coin", "quote-bubble-blue", "quote-bubble-coral", "clipboard"]


def gltf_stats(path):
    with open(path, "rb") as handle:
        data = handle.read()
    length = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20 : 20 + length])
    vertices = triangles = 0
    low, high = [1e9] * 3, [-1e9] * 3
    for mesh in doc["meshes"]:
        for primitive in mesh["primitives"]:
            position = doc["accessors"][primitive["attributes"]["POSITION"]]
            vertices += position["count"]
            triangles += doc["accessors"][primitive["indices"]]["count"] // 3
            low = [min(a, b) for a, b in zip(low, position["min"])]
            high = [max(a, b) for a, b in zip(high, position["max"])]
    return {
        "bytes": len(data),
        "vertices": vertices,
        "triangles": triangles,
        "min": [round(v, 3) for v in low],
        "max": [round(v, 3) for v in high],
        "draco": "KHR_draco_mesh_compression" in doc.get("extensionsRequired", []),
        "materials": len(doc.get("materials", [])),
        "textures": len(doc.get("textures", [])),
    }


def render(name, out_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, f"{name}.glb"))
    scene = bpy.context.scene
    meshes = [o for o in scene.objects if o.type == "MESH"]
    triangles = 0
    for o in meshes:
        o.data.calc_loop_triangles()
        triangles += len(o.data.loop_triangles)
    corners = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    low = Vector(min(c[i] for c in corners) for i in range(3))
    high = Vector(max(c[i] for c in corners) for i in range(3))
    centre, size = (low + high) / 2, max(high - low)

    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = scene.render.resolution_y = 800
    scene.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("w")
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = (0.8, 0.76, 0.73, 1)
    background.inputs["Strength"].default_value = 0.65
    for direction, strength in (((-0.5, -1.0, 0.9), 2.0), ((1.0, -0.3, 0.3), 0.6)):
        sun = bpy.data.lights.new("sun", "SUN")
        sun.energy = strength
        sun.angle = radians(20)
        lamp = bpy.data.objects.new("sun", sun)
        lamp.rotation_euler = Vector(direction).to_track_quat("Z", "Y").to_euler()
        scene.collection.objects.link(lamp)
    camera_data = bpy.data.cameras.new("cam")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = size * 1.12
    camera = bpy.data.objects.new("cam", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    for view, direction in (("front", (0, -1, 0)), ("quarter", (0.7, -1, 0.35)), ("back", (-0.5, 1, 0.25))):
        d = Vector(direction).normalized()
        camera.location = centre + d * 10
        camera.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        scene.render.filepath = os.path.join(out_dir, f"{name}-{view}.png")
        bpy.ops.render.render(write_still=True)
    return triangles


def main():
    args = sys.argv[sys.argv.index("--") + 1 :]
    out_dir, names = args[0], args[1:] or NAMES
    os.makedirs(out_dir, exist_ok=True)
    for name in names:
        stats = gltf_stats(os.path.join(MODELS, f"{name}.glb"))
        stats["reimported_triangles"] = render(name, out_dir)
        print(f"STATS {name} {json.dumps(stats)}")


main()
