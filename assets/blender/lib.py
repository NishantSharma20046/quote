from math import cos, pi, radians, sin

import bmesh
import bpy
from mathutils import Vector

FONT_BOLD = r"C:\Windows\Fonts\arialbd.ttf"


def linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def material(name, hex_colour, roughness, metallic=0.0):
    found = bpy.data.materials.get(name)
    if found:
        return found
    rgb = [linear(int(hex_colour[i : i + 2], 16) / 255) for i in (1, 3, 5)]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def link(mesh, name, mat):
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    if mat:
        mesh.materials.append(mat)
    return obj


def mesh_object(name, verts, faces, mat, sharp_angle=45):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(v) for v in verts], [], faces)
    mesh.validate()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    shade(mesh, sharp_angle)
    return link(mesh, name, mat)


def shade(mesh, sharp_angle=45):
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=radians(sharp_angle))


def apply_modifier(obj, modifier):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=modifier.name)


def weighted_normals(obj):
    mod = obj.modifiers.new("wn", "WEIGHTED_NORMAL")
    mod.keep_sharp = True
    mod.weight = 100
    apply_modifier(obj, mod)


def loft(name, rings, mat, cap_start=True, cap_end=True, sharp_angle=45):
    n = len(rings[0])
    verts = [v for ring in rings for v in ring]
    faces = []
    for r in range(len(rings) - 1):
        a, b = r * n, (r + 1) * n
        for i in range(n):
            j = (i + 1) % n
            faces.append((a + i, a + j, b + j, b + i))
    if cap_start:
        faces.append(tuple(range(n)))
    if cap_end:
        faces.append(tuple(range((len(rings) - 1) * n, len(rings) * n)))
    return mesh_object(name, verts, faces, mat, sharp_angle)


def ellipsoid(name, centre, radii, mat, segments=16, rings=10):
    centre = Vector(centre)
    rx, ry, rz = radii
    verts = [centre + Vector((0, 0, rz))]
    for r in range(1, rings):
        phi = pi * r / rings
        for s in range(segments):
            theta = 2 * pi * s / segments
            verts.append(centre + Vector((rx * sin(phi) * cos(theta), ry * sin(phi) * sin(theta), rz * cos(phi))))
    verts.append(centre + Vector((0, 0, -rz)))
    faces = []
    for s in range(segments):
        faces.append((0, 1 + s, 1 + (s + 1) % segments))
    for r in range(rings - 2):
        a, b = 1 + r * segments, 1 + (r + 1) * segments
        for s in range(segments):
            t = (s + 1) % segments
            faces.append((a + s, b + s, b + t, a + t))
    last, base = len(verts) - 1, 1 + (rings - 2) * segments
    for s in range(segments):
        faces.append((last, base + (s + 1) % segments, base + s))
    return mesh_object(name, verts, faces, mat, 80)


def tube(name, points, radii, mat, segments=10, cap_rings=3, flatten=None):
    points = [Vector(p) for p in points]
    tangents = []
    for i, p in enumerate(points):
        ahead = points[min(i + 1, len(points) - 1)]
        behind = points[max(i - 1, 0)]
        tangents.append((ahead - behind).normalized())

    seed = Vector((0, 0, 1)) if abs(tangents[0].z) < 0.9 else Vector((1, 0, 0))
    normal = tangents[0].cross(seed).normalized()
    frames = []
    for t in tangents:
        normal = (normal - t * normal.dot(t)).normalized()
        frames.append((normal.copy(), t.cross(normal).normalized()))

    def ring(centre, radius, frame):
        u, v = frame
        out = []
        for s in range(segments):
            a = 2 * pi * s / segments
            offset = (u * cos(a) + v * sin(a)) * radius
            if flatten:
                axis, factor = Vector(flatten[0]).normalized(), flatten[1]
                offset -= axis * offset.dot(axis) * (1 - factor)
            out.append(centre + offset)
        return out

    rings = []
    for k in range(cap_rings, 0, -1):
        a = (pi / 2) * k / (cap_rings + 0.35)
        rings.append(ring(points[0] - tangents[0] * radii[0] * sin(a), radii[0] * cos(a), frames[0]))
    for p, radius, frame in zip(points, radii, frames):
        rings.append(ring(p, radius, frame))
    for k in range(1, cap_rings + 1):
        a = (pi / 2) * k / (cap_rings + 0.35)
        rings.append(ring(points[-1] + tangents[-1] * radii[-1] * sin(a), radii[-1] * cos(a), frames[-1]))
    return loft(name, rings, mat, sharp_angle=80)


def smooth_path(points, radii, steps):
    pts = [Vector(p) for p in points]
    out, out_radii = [], []
    for i in range(len(pts) - 1):
        p0, p1 = pts[max(i - 1, 0)], pts[i]
        p2, p3 = pts[i + 1], pts[min(i + 2, len(pts) - 1)]
        for k in range(steps):
            t = k / steps
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                              + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t))
            out_radii.append(radii[i] + (radii[i + 1] - radii[i]) * t)
    return out + [pts[-1]], out_radii + [radii[-1]]


def rounded_rect(width, height, radius, corner_segments):
    radius = max(min(radius, width / 2 - 1e-4, height / 2 - 1e-4), 1e-4)
    hw, hh = width / 2 - radius, height / 2 - radius
    outline = []
    for cx, cz, start in ((hw, hh, 0), (-hw, hh, 90), (-hw, -hh, 180), (hw, -hh, 270)):
        for k in range(corner_segments + 1):
            a = radians(start + 90 * k / corner_segments)
            outline.append((cx + radius * cos(a), cz + radius * sin(a)))
    return outline


def slab(name, centre, size, mat, corner=0.02, edge=0.006, corner_segments=4, edge_segments=2):
    centre = Vector(centre)
    width, height, depth = size
    edge = min(edge, depth / 2 - 1e-4, width / 2 - 1e-3, height / 2 - 1e-3)
    profile = []
    for k in range(edge_segments + 1):
        a = (pi / 2) * k / edge_segments
        profile.append((-depth / 2 + edge * (1 - cos(a)), edge * (1 - sin(a))))
    profile += [(-y, inset) for y, inset in reversed(profile)]
    rings = []
    for y, inset in profile:
        outline = rounded_rect(width - 2 * inset, height - 2 * inset, corner - inset, corner_segments)
        rings.append([centre + Vector((x, y, z)) for x, z in outline])
    return loft(name, rings, mat)


def frame(name, centre, size, thickness, depth, mat, corner=0.02, corner_segments=3, edge=0.004):
    centre = Vector(centre)
    width, height = size
    sections = [
        (0.0, depth / 2),
        (0.0, -depth / 2 + edge),
        (edge, -depth / 2),
        (thickness - edge, -depth / 2),
        (thickness, -depth / 2 + edge),
        (thickness, depth / 2),
    ]
    rings = []
    for inset, y in sections:
        outline = rounded_rect(width - 2 * inset, height - 2 * inset, corner - inset * 0.6, corner_segments)
        rings.append([centre + Vector((x, y, z)) for x, z in outline])
    rings.append(rings[0])
    return loft(name, rings, mat, cap_start=False, cap_end=False)


def front_hit(target, x, z):
    hit, location, normal, _ = target.ray_cast(Vector((x, -5, z)), Vector((0, 1, 0)))
    if not hit:
        raise ValueError(f"no surface on {target.name} at x={x:.3f} z={z:.3f}")
    return location.copy(), normal.copy()


def patch(name, target, grid, mat, lift, thickness):
    rows, cols = len(grid), len(grid[0])
    front, back = [], []
    for row in grid:
        for x, z in row:
            point, _ = front_hit(target, x, z)
            front.append(point + Vector((0, -(lift + thickness), 0)))
            back.append(point + Vector((0, -lift, 0)))
    verts = front + back
    n = len(front)
    faces = []
    for r in range(rows - 1):
        for c in range(cols - 1):
            a = r * cols + c
            quad = (a, a + 1, a + cols + 1, a + cols)
            faces.append(quad)
            faces.append(tuple(i + n for i in reversed(quad)))
    border = (
        list(range(cols))
        + [r * cols + cols - 1 for r in range(1, rows)]
        + [(rows - 1) * cols + c for c in range(cols - 2, -1, -1)]
        + [r * cols for r in range(rows - 2, 0, -1)]
    )
    for i, a in enumerate(border):
        b = border[(i + 1) % len(border)]
        faces.append((a, b, b + n, a + n))
    return mesh_object(name, verts, faces, mat, 50)


def text_mesh(name, body, font_path, width, depth, mat, resolution=3, bevel=0.0):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.font = bpy.data.fonts.load(font_path, check_existing=True)
    curve.align_x = "CENTER"
    curve.resolution_u = resolution
    curve.size = 1.0
    temp = bpy.data.objects.new(name + "_curve", curve)
    bpy.context.scene.collection.objects.link(temp)

    def evaluate():
        graph = bpy.context.evaluated_depsgraph_get()
        return bpy.data.meshes.new_from_object(temp.evaluated_get(graph))

    flat = evaluate()
    xs = [v.co.x for v in flat.vertices]
    zs = [v.co.y for v in flat.vertices]
    scale = width / (max(xs) - min(xs))
    cx, cz = (max(xs) + min(xs)) / 2, (max(zs) + min(zs)) / 2
    bpy.data.meshes.remove(flat)

    curve.extrude = max(depth / 2 - bevel, 0.0) / scale
    curve.bevel_depth = bevel / scale
    curve.bevel_resolution = 0
    mesh = evaluate()
    bpy.data.objects.remove(temp)
    for v in mesh.vertices:
        x, y, z = v.co
        v.co = ((x - cx) * scale, -z * scale, (y - cz) * scale)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.clear()
    shade(mesh, 40)
    return link(mesh, name, mat)


def extruded_outline(name, points, depth, bevel, mat):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for target, (x, z) in zip(spline.points, points):
        target.co = (x, z, 0, 1)
    spline.use_cyclic_u = True
    curve.extrude = depth / 2 - bevel
    curve.bevel_depth = bevel
    curve.bevel_resolution = 0
    curve.offset = -bevel
    temp = bpy.data.objects.new(name + "_curve", curve)
    bpy.context.scene.collection.objects.link(temp)
    graph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(graph))
    bpy.data.objects.remove(temp)
    for v in mesh.vertices:
        x, y, z = v.co
        v.co = (x, -z, y)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.clear()
    shade(mesh, 50)
    return link(mesh, name, mat)


def join(name):
    meshes = [o for o in bpy.context.scene.collection.objects if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = obj.data.name = name
    return obj


def set_origin(obj, at_base=False):
    cos_ = [v.co for v in obj.data.vertices]
    low = Vector(min(c[i] for c in cos_) for i in range(3))
    high = Vector(max(c[i] for c in cos_) for i in range(3))
    shift = (low + high) / 2
    if at_base:
        shift = Vector((0, 0, low.z))
    for v in obj.data.vertices:
        v.co -= shift


def export_glb(obj, path):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=False,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
    )
