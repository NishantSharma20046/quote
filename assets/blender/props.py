from math import cos, pi, sin

import bpy
from mathutils import Matrix, Vector

import lib
from lib import loft, material, slab, tube


def coin():
    gold = material("gold", "#FFCE45", 0.28, 0.6)
    inner = material("gold_inner", "#DB991A", 0.32, 0.6)
    lettering = material("gold_light", "#FFF2AE", 0.35, 0.25)
    segments = 40
    half = [(0.226, -0.030), (0.236, -0.044), (0.250, -0.050), (0.272, -0.050), (0.289, -0.044),
            (0.298, -0.032), (0.300, -0.018)]

    def ring(r, y):
        return [Vector((r * cos(2 * pi * s / segments), y, r * sin(2 * pi * s / segments))) for s in range(segments)]

    profile = half + [(r, -y) for r, y in reversed(half)]
    loft("rim", [ring(r, y) for r, y in profile], gold, cap_start=False, cap_end=False, sharp_angle=50)
    for sign in (-1, 1):
        loft("face", [ring(0.001, sign * 0.030), ring(0.226, sign * 0.030)], inner,
             cap_start=True, cap_end=False)

    front = lib.text_mesh("aed", "AED", lib.FONT_BOLD, 0.400, 0.024, lettering, resolution=2, bevel=0.0035)
    front.data.transform(Matrix.Translation((0, -0.038, 0)))
    back = bpy.data.objects.new("aed_back", front.data.copy())
    bpy.context.scene.collection.objects.link(back)
    back.data.transform(Matrix.Rotation(pi, 4, "Z"))
    obj = lib.join("aed-coin")
    lib.set_origin(obj)
    return obj


def comma(r):

    def bezier(p0, p1, p2, p3, steps):
        for k in range(steps):
            t = k / steps
            a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
            yield (a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1])

    points = list(bezier((0.62, 2.08), (-0.45, 1.80), (-1.0, 1.0), (-1.0, 0.0), 6))
    points += [(cos(pi + 1.5 * pi * k / 14), sin(pi + 1.5 * pi * k / 14)) for k in range(15)]
    points += list(bezier((0.0, 1.0), (0.05, 1.25), (0.35, 1.45), (0.88, 1.58), 6))[1:]
    points += [(0.88, 1.58), (0.98, 1.80), (0.86, 2.04)]
    return [(x * r, (z - 0.54) * r) for x, z in points]


def bubble(name, hex_colour, tail_side):
    colour = material(name, hex_colour, 0.35)
    white = material("quote_white", "#FFFFFF", 0.3)

    def signed(value, exponent):
        return (abs(value) ** exponent) * (1 if value >= 0 else -1)

    rings, segments = [], 64
    for i in range(1, 32):
        v = -pi / 2 + pi * i / 32
        ring = []
        for s in range(segments):
            u = 2 * pi * s / segments
            ring.append(Vector((0.350 * signed(cos(v), 0.75) * signed(cos(u), 0.55),
                                0.110 * signed(sin(v), 0.9),
                                0.208 * signed(cos(v), 0.75) * signed(sin(u), 0.55))))
        rings.append(ring)
    body = loft("body", rings, colour)
    tail = tube("tail", [(tail_side * 0.110, 0, -0.090), (tail_side * 0.195, 0, -0.185),
                         (tail_side * 0.268, 0, -0.268)], [0.095, 0.062, 0.022], colour, 24, 4,
                flatten=((0, 1, 0), 0.68))
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    tail.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()

    remesh = body.modifiers.new("remesh", "REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = 0.009
    lib.apply_modifier(body, remesh)
    smooth = body.modifiers.new("smooth", "SMOOTH")
    smooth.factor = 0.6
    smooth.iterations = 10
    lib.apply_modifier(body, smooth)
    body.data.calc_loop_triangles()
    decimate = body.modifiers.new("decimate", "DECIMATE")
    decimate.ratio = 1500 / len(body.data.loop_triangles)
    lib.apply_modifier(body, decimate)
    lib.shade(body.data, 60)

    marks = []
    for x, flip in ((-0.150, 1), (-0.064, 1), (0.064, -1), (0.150, -1)):
        outline = [(x + flip * px, 0.012 + flip * pz) for px, pz in comma(0.037)]
        marks.append(lib.extruded_outline("mark", outline, 0.032, 0.006, white))
    for mark in marks:
        for v in mark.data.vertices:
            surface, _ = lib.front_hit(body, v.co.x, v.co.z)
            v.co.y += surface.y - 0.003
        mark.data.update()
    obj = lib.join(name)
    lib.set_origin(obj)
    return obj


def clipboard():
    oak = material("oak", "#C88A56", 0.55)
    silver = material("clip_silver", "#CBD5E1", 0.25, 0.85)
    paper = material("paper_offwhite", "#F8FAFC", 0.8)
    grey = material("slate", "#94A3B8", 0.6)

    parts = [
        slab("board", (0, 0, 0), (0.65, 0.85, 0.050), oak, 0.065, 0.016, 5, 2),
        slab("paper", (0, -0.028, -0.030), (0.540, 0.690, 0.016), paper, 0.028, 0.005, 3, 1),
        slab("clip_plate", (0, -0.043, 0.350), (0.270, 0.096, 0.040), silver, 0.028, 0.014, 3, 2),
        slab("clip_lip", (0, -0.046, 0.300), (0.230, 0.026, 0.030), silver, 0.012, 0.009, 3, 2),
    ]
    loop = [Vector((0.062 * cos(pi - pi * i / 8), -0.040, 0.392 + 0.046 * sin(pi * i / 8))) for i in range(9)]
    parts.append(tube("clip_loop", loop, [0.015] * len(loop), silver, 8, 2))

    for row in range(3):
        z = 0.150 - row * 0.185
        parts.append(lib.frame("box", (-0.160, -0.043, z), (0.100, 0.100), 0.020, 0.018, grey, 0.026, 3, 0.005))
        parts.append(slab("bar", (0.078, -0.040, z + 0.018), (0.260, 0.032, 0.012), grey, 0.016, 0.004, 2, 1))
        parts.append(slab("bar_short", (0.038, -0.040, z - 0.030), (0.180, 0.024, 0.012), grey, 0.012, 0.004, 2, 1))

    obj = lib.join("clipboard")
    lib.weighted_normals(obj)
    lib.set_origin(obj)
    return obj
