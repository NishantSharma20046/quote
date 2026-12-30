from math import cos, pi, radians, sin

import bpy
from mathutils import Matrix, Vector

import lib
from lib import ellipsoid, front_hit, loft, material, patch, slab, tube

HEAD_C = Vector((0, 0, 1.40))
HEAD_R = (0.345, 0.31, 0.31)
CHIN = Vector((0, 0, 1.09))
HEAD_SCALE = 0.95
HEAD_RAISE = 0.035
LIFT = 0.085


def palette():
    return {
        "skin": material("skin", "#F7C5A8", 0.55),
        "blush": material("blush", "#F4A592", 0.6),
        "eye": material("eye", "#24130C", 0.12),
        "iris": material("iris", "#7A4421", 0.2),
        "collar": material("collar", "#B4DAFB", 0.65),
        "collar_edge": material("collar_edge", "#3F8FD8", 0.7),
        "white": material("white", "#FFFFFF", 0.3),
        "mouth": material("mouth", "#7A2E2A", 0.6),
        "tongue": material("tongue", "#E8716A", 0.55),
        "hair": material("hair", "#5C3A28", 0.65),
        "shirt": material("shirt", "#7CC0F5", 0.7),
        "denim": material("denim", "#2F6FD6", 0.75),
        "denim_dark": material("denim_dark", "#285FBB", 0.75),
        "brass": material("brass", "#E8B949", 0.35, 0.8),
        "leather": material("leather", "#8B5A3C", 0.6),
        "boot": material("boot", "#6E4730", 0.6),
        "sole": material("sole", "#4A2F20", 0.7),
        "silver": material("silver", "#C9D2DC", 0.3, 0.8),
        "red": material("red", "#E0453A", 0.4),
        "wood": material("wood", "#C98A55", 0.55),
        "paper": material("paper", "#FFFFFF", 0.8),
        "check": material("check", "#38B778", 0.5),
        "line": material("line", "#9AA6B5", 0.7),
    }


def interp(table, t):
    if t <= table[0][0]:
        return table[0][1]
    for (k0, v0), (k1, v1) in zip(table, table[1:]):
        if t <= k1:
            u = (t - k0) / (k1 - k0)
            u = u * u * (3 - 2 * u)
            return v0 + (v1 - v0) * u
    return table[-1][1]


def revolve(name, profile, mat, segments=24):
    rings = [
        [Vector((rx * cos(2 * pi * s / segments), ry * sin(2 * pi * s / segments), z)) for s in range(segments)]
        for z, rx, ry in profile
    ]
    return loft(name, rings, mat)


def head(p):
    obj = ellipsoid("head", HEAD_C, HEAD_R, p["skin"], 28, 18)
    for v in obj.data.vertices:
        for side in (-1, 1):
            anchor = Vector((side * 0.22, -0.21, 1.29))
            d = (v.co - anchor).length
            if d < 0.17:
                push = (v.co - HEAD_C).normalized()
                v.co += push * 0.028 * (1 - (d / 0.17) ** 2) ** 2
    obj.data.update()
    lib.shade(obj.data, 80)
    return obj


def disc_grid(cx, cz, rx, rz, cols=8, rows=5):
    grid = []
    for r in range(rows):
        v = -0.92 + 1.84 * r / (rows - 1)
        half = rx * (1 - v * v) ** 0.5
        grid.append([(cx - half + 2 * half * c / (cols - 1), cz + rz * v) for c in range(cols)])
    return grid


def face(p, skull):
    for side in (-1, 1):
        x, z = side * 0.115, 1.405
        point, _ = front_hit(skull, x, z)
        eye_c = point + Vector((0, 0.006, 0))
        ellipsoid("eye", eye_c, (0.058, 0.028, 0.074), p["eye"], 14, 10)
        ellipsoid("iris", eye_c + Vector((0, -0.020, -0.010)), (0.041, 0.012, 0.052), p["iris"], 10, 6)
        ellipsoid("pupil", eye_c + Vector((0, -0.029, -0.004)), (0.024, 0.008, 0.033), p["eye"], 8, 6)
        ellipsoid("glint", eye_c + Vector((0.018, -0.037, 0.027)), (0.018, 0.007, 0.021), p["white"], 8, 6)
        ellipsoid("glint2", eye_c + Vector((-0.016, -0.036, -0.028)), (0.009, 0.005, 0.009), p["white"], 6, 4)
        brow = []
        for i in range(4):
            bx = side * (0.07 + 0.03 * i)
            bz = 1.510 + (0.006, 0.016, 0.016, 0.004)[i]
            bp, _ = front_hit(skull, bx, bz)
            brow.append(bp + Vector((0, -0.004, 0)))
        tube("brow", brow, [0.010, 0.013, 0.013, 0.008], p["hair"], 8, 2)

        patch("blush", skull, disc_grid(side * 0.205, 1.305, 0.05, 0.027), p["blush"], 0.0005, 0.002)

        ellipsoid("ear", (side * 0.34, 0.015, 1.375), (0.045, 0.04, 0.07), p["skin"], 12, 8)

    nose, _ = front_hit(skull, 0, 1.333)
    ellipsoid("nose", nose + Vector((0, 0.004, 0)), (0.036, 0.032, 0.028), p["skin"], 12, 8)

    def smile(half, top, bottom, cols=13, rows=5):
        grid = []
        for r in range(rows):
            v = r / (rows - 1)
            row = []
            for c in range(cols):
                u = -1 + 2 * c / (cols - 1)
                upper = top(u)
                lower = min(bottom(u), upper - 0.002)
                row.append((half * u, lower + (upper - lower) * v))
            grid.append(row)
        return grid

    top = lambda u: 1.272 + 0.028 * u * u
    bottom = lambda u: 1.192 + 0.108 * u * u
    patch("mouth", skull, smile(0.108, top, bottom), p["mouth"], 0.001, 0.003)
    patch("teeth", skull, smile(0.082, lambda u: top(u * 0.74) - 0.003, lambda u: top(u * 0.74) - 0.019, 11, 3),
          p["white"], 0.004, 0.003)
    patch("tongue", skull, disc_grid(0, 1.215, 0.050, 0.019, 8, 4), p["tongue"], 0.004, 0.003)


def hair(p):
    centre = Vector((0, 0.008, 1.412))
    rx, ry, rz = 0.368, 0.338, 0.335
    segments, rows = 30, 9
    hairline = [(0, 1.585), (30, 1.575), (55, 1.535), (75, 1.45), (95, 1.445), (120, 1.30), (180, 1.22)]

    def point(theta, phi, scale=1.0):
        return centre + Vector((rx * sin(phi) * sin(theta), -ry * sin(phi) * cos(theta), rz * cos(phi))) * scale

    thetas = [2 * pi * s / segments for s in range(segments)]
    limits = []
    for theta in thetas:
        degrees = abs((theta * 180 / pi + 180) % 360 - 180)
        z = interp(hairline, degrees)
        limits.append(__import__("math").acos(max(-1, min(1, (z - centre.z) / rz))))
    rings = [[point(t, limit * r / rows) for t, limit in zip(thetas, limits)] for r in range(1, rows + 1)]
    rings.append([point(t, limit, 0.91) for t, limit in zip(thetas, limits)])
    loft("hair_cap", rings, p["hair"], cap_start=True, cap_end=False, sharp_angle=70)

    def lock(name, points, radii, segments=11):
        tube(name, *lib.smooth_path(points, radii, 2), p["hair"], segments, 2)

    lock("wave", [(-0.27, -0.17, 1.585), (-0.17, -0.275, 1.630), (-0.04, -0.325, 1.665),
                  (0.09, -0.305, 1.705), (0.19, -0.245, 1.755), (0.235, -0.185, 1.800),
                  (0.215, -0.165, 1.835)],
         [0.024, 0.060, 0.086, 0.084, 0.060, 0.032, 0.014])
    lock("wave2", [(-0.24, -0.12, 1.660), (-0.12, -0.21, 1.735), (0.02, -0.21, 1.775),
                   (0.14, -0.15, 1.770), (0.21, -0.09, 1.725)], [0.030, 0.070, 0.076, 0.060, 0.026])
    lock("fringe", [(-0.02, -0.300, 1.640), (-0.13, -0.285, 1.590), (-0.23, -0.230, 1.545)],
         [0.050, 0.035, 0.012], 10)
    for side in (-1, 1):
        lock("sideburn", [(side * 0.315, -0.11, 1.56), (side * 0.335, -0.10, 1.47),
                          (side * 0.330, -0.095, 1.40)], [0.038, 0.028, 0.010], 8)


def collar_flap(p, side):

    def flap(name, outline, y_shift, thickness, mat):
        front = [Vector((side * x, y + y_shift, z)) for x, y, z in outline]
        back = [v + Vector((0, thickness, 0)) for v in front]
        loft(name, [front, back], mat, sharp_angle=40)

    outline = [(0.006, -0.108, 1.100), (0.092, -0.088, 1.106), (0.136, -0.176, 1.020),
               (0.076, -0.188, 0.975), (0.028, -0.172, 1.035)]
    cx = sum(x for x, _, _ in outline) / len(outline)
    cz = sum(z for _, _, z in outline) / len(outline)
    rim = [(cx + (x - cx) * 1.16, y, cz + (z - cz) * 1.16) for x, y, z in outline]
    flap("collar_edge", rim, 0.004, 0.016, p["collar_edge"])
    flap("collar", outline, -0.010, 0.018, p["collar"])

def body(p):
    torso = revolve("torso", [
        (0.56, 0.175, 0.135), (0.62, 0.205, 0.158), (0.76, 0.212, 0.164), (0.90, 0.208, 0.158),
        (1.00, 0.190, 0.142), (1.055, 0.150, 0.120), (1.085, 0.095, 0.090), (1.095, 0.06, 0.06),
    ], p["shirt"])
    tube("neck", [(0, 0, 1.06), (0, 0, 1.14)], [0.072, 0.072], p["skin"], 14, 2)
    revolve("hips", [
        (0.47, 0.13, 0.11), (0.50, 0.195, 0.148), (0.56, 0.220, 0.170), (0.66, 0.224, 0.175),
        (0.735, 0.222, 0.173), (0.75, 0.210, 0.160),
    ], p["denim"])

    def rect_grid(half_bottom, half_top, z0, z1, cols=8, rows=6):
        grid = []
        for r in range(rows):
            v = r / (rows - 1)
            half = half_bottom + (half_top - half_bottom) * v
            grid.append([(-half + 2 * half * c / (cols - 1), z0 + (z1 - z0) * v) for c in range(cols)])
        return grid

    patch("bib", torso, rect_grid(0.145, 0.122, 0.70, 0.952), p["denim"], 0.006, 0.020)
    patch("pocket", torso, rect_grid(0.072, 0.078, 0.745, 0.855, 7, 4), p["denim_dark"], 0.027, 0.008)
    patch("pocket_hem", torso, rect_grid(0.078, 0.078, 0.855, 0.870, 7, 2), p["denim"], 0.028, 0.012)

    for side in (-1, 1):
        path = []
        for x, z in ((0.103, 0.935), (0.122, 0.985), (0.138, 1.025)):
            point, _ = front_hit(torso, side * x, z)
            path.append(point + Vector((0, -0.020, 0)))
        path += [Vector((side * 0.142, -0.068, 1.078)), Vector((side * 0.138, 0.0, 1.090)),
                 Vector((side * 0.120, 0.085, 1.070)), Vector((side * 0.09, 0.140, 0.99)),
                 Vector((side * 0.05, 0.170, 0.86)), Vector((0, 0.178, 0.72))]
        tube("strap", path, [0.027] * len(path), p["denim"], 10, 2, flatten=((0, 1, 0.55), 0.55))

        button, _ = front_hit(torso, side * 0.098, 0.925)
        ellipsoid("button", button + Vector((0, -0.043, 0)), (0.024, 0.012, 0.024), p["brass"], 10, 6)
        collar_flap(p, side)



def legs(p):
    for side in (-1, 1):
        tube("leg", [(side * 0.105, 0, 0.54 + LIFT), (side * 0.115, 0, 0.40), (side * 0.12, 0, 0.21)],
             [0.108, 0.096, 0.090], p["denim"], 14, 1)
        revolve_at("cuff", side * 0.12, [(0.19, 0.098), (0.20, 0.104), (0.235, 0.104), (0.245, 0.096)], p["denim_dark"])
        revolve_at("ankle", side * 0.12, [(0.09, 0.088), (0.17, 0.092), (0.205, 0.090)], p["boot"])
        boot = ellipsoid("boot", (side * 0.123, -0.042, 0.098), (0.118, 0.165, 0.092), p["boot"], 18, 10)
        for v in boot.data.vertices:
            v.co.z = max(v.co.z, 0.028)
        boot.data.update()
        sole_rings = []
        for z, s in ((0.0, 0.93), (0.008, 1.0), (0.036, 1.0), (0.046, 0.95)):
            sole_rings.append([Vector((side * 0.123 + 0.122 * s * cos(2 * pi * i / 20),
                                       -0.042 + 0.170 * s * sin(2 * pi * i / 20), z)) for i in range(20)])
        loft("sole", sole_rings, p["sole"])


def revolve_at(name, x, profile, mat, segments=18):
    rings = [[Vector((x + r * cos(2 * pi * s / segments), r * sin(2 * pi * s / segments), z)) for s in range(segments)]
             for z, r in profile]
    loft(name, rings, mat)


def belt(p):
    revolve("belt", [(0.575, 0.222, 0.172), (0.585, 0.240, 0.192), (0.645, 0.240, 0.192), (0.655, 0.222, 0.172)],
            p["leather"])
    lib.frame("buckle", (0, -0.200, 0.615), (0.092, 0.072), 0.015, 0.024, p["silver"], 0.016)
    slab("prong", (0.012, -0.203, 0.615), (0.046, 0.012, 0.012), p["silver"], 0.005, 0.003, 2, 1)

    def holder(angle):
        out = Vector((sin(angle) / 0.240, -cos(angle) / 0.192, 0)).normalized()
        return Vector((0.240 * sin(angle), -0.192 * cos(angle), 0.615)), out

    def rotate_parts(objects, origin, angle):
        turn = Matrix.Rotation(angle, 4, "Z")
        for obj in objects:
            obj.data.transform(Matrix.Translation(origin) @ turn)
            obj.data.update()

    angle = radians(46)
    origin, _ = holder(angle)
    parts = [
        slab("loop_w", (0, -0.014, -0.012), (0.058, 0.075, 0.030), p["leather"], 0.01, 0.006, 2, 1),
        slab("wrench_grip", (0, -0.034, -0.055), (0.030, 0.155, 0.016), p["silver"], 0.014, 0.004, 3, 1),
    ]
    jaw = [Vector((0.030 * sin(a), -0.034, -0.150 - 0.030 * cos(a)))
           for a in [radians(d) for d in range(38, 323, 35)]]
    parts.append(tube("wrench_jaw", jaw, [0.012] * len(jaw), p["silver"], 8, 2, flatten=((0, 1, 0), 0.65)))
    parts.append(ellipsoid("wrench_end", (0, -0.034, 0.028), (0.022, 0.009, 0.022), p["silver"], 10, 6))
    rotate_parts(parts, origin, angle)

    angle = radians(-48)
    origin, _ = holder(angle)
    parts = [
        tube("sd_handle", [(0, -0.036, 0.0), (0, -0.036, 0.075)], [0.026, 0.028], p["red"], 12, 2),
        tube("sd_collar", [(0, -0.036, -0.028), (0, -0.036, -0.016)], [0.019, 0.019], p["silver"], 10, 1),
        tube("sd_shaft", [(0, -0.036, -0.165), (0, -0.036, -0.02)], [0.009, 0.009], p["silver"], 8, 1),
        slab("loop_s", (0, -0.028, -0.040), (0.060, 0.036, 0.052), p["leather"], 0.01, 0.008, 2, 1),
    ]
    rotate_parts(parts, origin, angle)


def waving_arm(p):
    shoulder, elbow, wrist = Vector((0.175, 0, 1.00)), Vector((0.430, -0.015, 0.935)), Vector((0.585, -0.045, 1.115))
    tube("sleeve_l", [shoulder, shoulder.lerp(elbow, 0.5), elbow], [0.082, 0.070, 0.062], p["shirt"], 14, 3)
    tube("cuff_l", [elbow.lerp(wrist, 0.02), elbow.lerp(wrist, 0.16)], [0.064, 0.064], p["shirt"], 14, 2)
    tube("forearm_l", [elbow, wrist], [0.052, 0.046], p["skin"], 12, 2)

    up = (wrist - elbow).normalized().lerp(Vector((0, 0, 1)), 0.45).normalized()
    across = up.cross(Vector((0, -1, 0))).normalized()
    if across.x < 0:
        across.negate()
    palm = wrist + up * 0.072
    tube("palm", [wrist + up * 0.030, palm + up * 0.012], [0.052, 0.068], p["skin"], 14, 4,
         flatten=((0, 1, 0), 0.52))
    for i, (offset, length) in enumerate(((-0.049, 0.070), (-0.016, 0.084), (0.018, 0.080), (0.050, 0.062))):
        spread = across * offset * 1.9
        base = palm + across * offset + up * 0.040
        tip = base + (up * length + spread * 0.35)
        tube(f"finger{i}", [base, base.lerp(tip, 0.55), tip], [0.020, 0.019, 0.017], p["skin"], 8, 3)
    base = palm - across * 0.050 - up * 0.022
    tube("thumb", [base, base - across * 0.040 + up * 0.026, base - across * 0.056 + up * 0.066],
         [0.026, 0.021, 0.018], p["skin"], 8, 3)


def clipboard_arm(p):
    shoulder, elbow, wrist = Vector((-0.175, 0, 1.00)), Vector((-0.385, -0.035, 0.80)), Vector((-0.475, -0.215, 0.755))
    tube("sleeve_r", [shoulder, shoulder.lerp(elbow, 0.5), elbow], [0.082, 0.070, 0.062], p["shirt"], 14, 3)
    tube("cuff_r", [elbow.lerp(wrist, 0.02), elbow.lerp(wrist, 0.18)], [0.064, 0.064], p["shirt"], 14, 2)
    tube("forearm_r", [elbow, wrist], [0.052, 0.046], p["skin"], 12, 2)

    centre = Vector((-0.355, -0.270, 0.845))
    tilt = Matrix.Translation(centre) @ Matrix.Scale(1.12, 4) @ Matrix.Rotation(radians(-7), 4, "Y") @ Matrix.Rotation(radians(8), 4, "Z")
    parts = [
        slab("board", (0, 0, 0), (0.230, 0.295, 0.026), p["wood"], 0.028, 0.008),
        slab("sheet", (0, -0.015, -0.012), (0.192, 0.235, 0.008), p["paper"], 0.012, 0.002, 2, 1),
        slab("clip", (0, -0.022, 0.125), (0.092, 0.040, 0.024), p["silver"], 0.012, 0.007, 3, 1),
        slab("clip_top", (0, -0.014, 0.150), (0.042, 0.026, 0.020), p["silver"], 0.012, 0.006, 3, 1),
    ]
    for row in range(3):
        z = 0.062 - row * 0.064
        tick = [(-0.074, -0.0215, z), (-0.060, -0.0215, z - 0.014), (-0.035, -0.0215, z + 0.018)]
        parts.append(tube("tick", tick, [0.0065] * 3, p["check"], 8, 2))
        parts.append(slab("line_a", (0.030, -0.020, z + 0.010), (0.092, 0.012, 0.004), p["line"], 0.005, 0.001, 2, 1))
        parts.append(slab("line_b", (0.014, -0.020, z - 0.012), (0.060, 0.010, 0.004), p["line"], 0.004, 0.001, 2, 1))
    for obj in parts:
        obj.data.transform(tilt)
        obj.data.update()

    grip = tilt @ Vector((-0.112, 0.040, -0.085))
    tube("palm_r", [wrist, grip], [0.044, 0.050], p["skin"], 12, 3, flatten=((0, 1, 0), 0.65))
    for i in range(3):
        start = tilt @ Vector((-0.118, 0.034, -0.055 - 0.034 * i))
        end = tilt @ Vector((-0.050, 0.030, -0.055 - 0.034 * i))
        tube(f"grip{i}", [start, end], [0.019, 0.017], p["skin"], 8, 3)
    tube("thumb_r", [tilt @ Vector((-0.135, 0.022, -0.085)), tilt @ Vector((-0.128, -0.020, -0.082)),
                     tilt @ Vector((-0.092, -0.030, -0.062))], [0.026, 0.023, 0.020], p["skin"], 10, 3)


def transform_meshes(matrix):
    for obj in bpy.context.scene.collection.objects:
        if obj.type == "MESH":
            obj.data.transform(matrix)
            obj.data.update()


def build():
    p = palette()
    skull = head(p)
    face(p, skull)
    hair(p)
    transform_meshes(Matrix.Translation(CHIN + Vector((0, 0, HEAD_RAISE))) @ Matrix.Scale(HEAD_SCALE, 4)
                     @ Matrix.Translation(-CHIN))
    body(p)
    belt(p)
    waving_arm(p)
    clipboard_arm(p)
    transform_meshes(Matrix.Translation((0, 0, LIFT)))
    legs(p)
    obj = lib.join("handyman-mascot")
    lib.set_origin(obj, at_base=True)
    return obj
