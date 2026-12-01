"""EXAMPLE (bathroom renovation) – Blender Cycles scene whose state is a single progress value P (0..1).

Esimerkki: aihekohtainen sisältö kuuluu tähän kansioon, ei moottoriin (engine/scroll).
Timeline (P): demolition 0.00–0.14 · waterproofing 0.14–0.24 · wall tiling 0.24–0.62 · floor tiling 0.62–0.70
· vanity 0.70–0.80 · mirror 0.80–0.85 · bathtub 0.85–0.94 · towel + light 0.94–1.00.
Physical rules: old tiles vanish in place, top row first; mortar is combed on a row before the tile sheets
are pressed onto it; fixtures are carried in low, lifted to a red laser line, pushed to the wall.

Run:  KAURIVO_ASSETS=<dir> <venv>/bin/python blender_scene.py OUT.png P [samples] [width] [height]
Assets: Poly Haven CC0 (docs/ASSETS.md).
"""
import math
import os
import sys
import time

import bpy  # noqa: I001 – bpy must be imported before bmesh
import bmesh

OUT = sys.argv[1]
P = float(sys.argv[2])
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 32
RES = (int(sys.argv[4]) if len(sys.argv) > 4 else 1280, int(sys.argv[5]) if len(sys.argv) > 5 else 800)
ASSETS = os.environ["KAURIVO_ASSETS"]
W, D, H = 2.8, 2.4, 2.5            # room: x width, y depth (back wall at y=D), z height
SHEET = 0.3                         # mesh-backed tile sheets, 30 x 30 cm
half = math.pi / 2

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def span(t, a, b):
    return clamp((t - a) / (b - a))


def ease(x):
    return x * x * (3 - 2 * x)


# ---------------- materials ----------------
def mat(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    build(m.node_tree, m.node_tree.nodes["Principled BSDF"])
    return m


def flat(color, rough, metal=0.0, **kw):
    def build(nt, b):
        b.inputs["Base Color"].default_value = (*color, 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        for k, v in kw.items():
            b.inputs[k].default_value = v
    return build


def image_mat(name, prefix, size_m, ref=None, box=False, coat=0.0, rough_mul=1.0, tint=None):
    """PBR maps at real-world size; ref = an object whose space keeps the pattern continuous across pieces."""
    def build(nt, b):
        N, L = nt.nodes, nt.links
        co = N.new("ShaderNodeTexCoord")
        if ref:
            co.object = ref
        mp = N.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / size_m,) * 3
        L.new(co.outputs["Object"], mp.inputs["Vector"])

        def tex(kind, srgb):
            t = N.new("ShaderNodeTexImage")
            t.image = bpy.data.images.load(f"{ASSETS}/{prefix}_{kind}_2k.jpg", check_existing=True)
            t.image.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
            if box:
                t.projection, t.projection_blend = "BOX", 0.15
            L.new(mp.outputs["Vector"], t.inputs["Vector"])
            return t
        diff = tex("diff", True).outputs["Color"]
        if tint:
            hs = N.new("ShaderNodeHueSaturation")
            hs.inputs["Saturation"].default_value = 0.0
            L.new(diff, hs.inputs["Color"])
            mx = N.new("ShaderNodeMix")
            mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"
            mx.inputs["Factor"].default_value = 1.0
            mx.inputs["B"].default_value = (*tint, 1)
            L.new(hs.outputs["Color"], mx.inputs["A"])
            diff = mx.outputs["Result"]
        L.new(diff, b.inputs["Base Color"])
        r = N.new("ShaderNodeMath")
        r.operation = "MULTIPLY"
        r.inputs[1].default_value = rough_mul
        L.new(tex("rough", False).outputs["Color"], r.inputs[0])
        L.new(r.outputs["Value"], b.inputs["Roughness"])
        nm = N.new("ShaderNodeNormalMap")
        L.new(tex("nor_gl", False).outputs["Color"], nm.inputs["Color"])
        L.new(nm.outputs["Normal"], b.inputs["Normal"])
        b.inputs["Coat Weight"].default_value = coat
    return mat(name, build)


def mortar_build(nt, b):
    """Grey tile adhesive combed with a notched trowel: horizontal ridges."""
    N, L = nt.nodes, nt.links
    co = N.new("ShaderNodeTexCoord")
    wave = N.new("ShaderNodeTexWave")
    wave.wave_type, wave.bands_direction = "BANDS", "Z"
    wave.inputs["Scale"].default_value = 90
    wave.inputs["Distortion"].default_value = 1.5
    wave.inputs["Detail"].default_value = 3
    L.new(co.outputs["Object"], wave.inputs["Vector"])
    nz = N.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 60
    L.new(co.outputs["Object"], nz.inputs["Vector"])
    b.inputs["Base Color"].default_value = (0.42, 0.42, 0.41, 1)
    b.inputs["Roughness"].default_value = 0.95
    bump = N.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.9
    mx = N.new("ShaderNodeMath")
    mx.operation = "ADD"
    L.new(wave.outputs["Fac"], mx.inputs[0])
    L.new(nz.outputs["Fac"], mx.inputs[1])
    L.new(mx.outputs["Value"], bump.inputs["Height"])
    L.new(bump.outputs["Normal"], b.inputs["Normal"])


def empty(name, loc, rot):
    e = bpy.data.objects.new(name, None)
    e.location, e.rotation_euler = loc, rot
    scene.collection.objects.link(e)
    return e


# Reference spaces: local x along the surface, local y up the surface (walls) / into the room (floor).
REF_BACK = empty("ref_back", (0, D, 0), (half, 0, 0))
REF_RIGHT = empty("ref_right", (W, D, 0), (half, 0, -half))      # local z must point into the room
REF_FLOOR = empty("ref_floor", (0, 0, 0), (0, 0, 0))

M_tile_back = image_mat("tiles_back", "long_white_tiles", 1.27, REF_BACK, coat=0.2, rough_mul=0.8)
M_tile_right = image_mat("tiles_right", "long_white_tiles", 1.27, REF_RIGHT, coat=0.2, rough_mul=0.8)
M_floor = image_mat("floor", "large_floor_tiles_02", 1.5, REF_FLOOR)
M_oak = image_mat("oak", "oak_veneer_01", 1.83, box=True)
M_towel = image_mat("towel", "terry_cloth", 0.37, tint=(1.55, 1.5, 1.4))
M_concrete = mat("concrete", flat((0.36, 0.36, 0.35), 0.95))
M_old = mat("old_tiles", flat((0.62, 0.58, 0.47), 0.3, **{"Coat Weight": 0.3}))
M_membrane = mat("membrane", flat((0.20, 0.30, 0.40), 0.55))
M_mortar = mat("mortar", mortar_build)
M_ceiling = mat("ceiling", flat((0.86, 0.86, 0.85), 0.9))
M_ceramic = mat("ceramic", flat((0.92, 0.92, 0.91), 0.06, **{"Coat Weight": 0.6, "Coat Roughness": 0.03}))
M_chrome = mat("chrome", flat((0.95, 0.95, 0.95), 0.08, 1.0))
M_black = mat("black_metal", flat((0.03, 0.03, 0.035), 0.35, 0.8))
M_glass = mat("glass", flat((1, 1, 1), 0.0, **{"Transmission Weight": 1.0, "IOR": 1.5}))
M_mirror = mat("mirror", flat((0.92, 0.93, 0.93), 0.02, 1.0))
M_quartz = mat("quartz", flat((0.88, 0.87, 0.85), 0.22, **{"Coat Weight": 0.3}))
M_laser = mat("laser", flat((1, 0, 0), 0.5, **{"Emission Color": (1.0, 0.02, 0.01, 1), "Emission Strength": 25.0}))
led_strength = 12.0 * ease(span(P, 0.94, 1.0))
M_led = mat("led", flat((1, 1, 1), 0.5, **{"Emission Color": (1.0, 0.78, 0.55, 1), "Emission Strength": led_strength}))


# ---------------- geometry helpers ----------------
def link(name, bm, material, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.data.materials.append(material)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def box(name, size, loc, material, bevel=0.0, segments=4, parent=None, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    ob = link(name, bm, material, smooth=bool(bevel))
    ob.location, ob.rotation_euler = loc, rot
    if parent:
        ob.parent = parent
    if bevel:
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width, m.segments = bevel, segments
    return ob


def plane(name, w, h, material, loc, rot):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    bmesh.ops.scale(bm, vec=(w, h, 1), verts=bm.verts)
    ob = link(name, bm, material)
    ob.location, ob.rotation_euler = loc, rot
    return ob


def cyl(name, r, depth, loc, material, rot=(0, 0, 0), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=r, radius2=r, depth=depth)
    ob = link(name, bm, material, smooth=True)
    ob.location, ob.rotation_euler = loc, rot
    if parent:
        ob.parent = parent
    return ob


def lathe(name, profile, material, steps=96):
    """Solid of revolution from an (r, z) profile – basins, rims."""
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in profile]
    for a, b in zip(vs, vs[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=steps)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    ob = link(name, bm, material, smooth=True)
    sub = ob.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1
    return ob


def on_wall(ref, u, v, off):
    """World point on a wall reference space: u along, v up, off out of the wall."""
    return ref.matrix_world @ __import__("mathutils").Vector((u, v, off))


bpy.context.view_layer.update()

# ---------------- room shell ----------------
plane("ceiling", W, D, M_ceiling, (W / 2, D / 2, H), (math.pi, 0, 0))
plane("floor_slab", W, D, M_concrete, (W / 2, D / 2, -0.001), (0, 0, 0))
plane("back_wall", W, H, M_concrete, (W / 2, D, H / 2), (half, 0, math.pi))
plane("left_wall", D, H, M_tile_right, (0, D / 2, H / 2), (half, 0, -half))      # already finished, outside the work area
plane("right_wall", D, H, M_concrete, (W, D / 2, H / 2), (half, 0, half))
plane("front_l", 0.3, H, M_concrete, (0.15, 0, H / 2), (half, 0, 0))             # doorway behind the camera
plane("front_r", W - 1.1, H, M_concrete, (1.1 + (W - 1.1) / 2, 0, H / 2), (half, 0, 0))
plane("front_top", 0.8, H - 2.05, M_concrete, (0.7, 0, 2.05 + (H - 2.05) / 2), (half, 0, 0))

# ---------------- wall surfaces: old tiles → membrane → mortar → sheets ----------------
WALLS = [(REF_BACK, W, M_tile_back), (REF_RIGHT, D, M_tile_right)]
ROWS = math.ceil(H / SHEET)
t_demo = span(P, 0.0, 0.14)
t_wp = span(P, 0.14, 0.24)
t_tile = span(P, 0.24, 0.62) * len(WALLS) * ROWS      # rows laid so far, back wall first

for wi, (ref, length, mtile) in enumerate(WALLS):
    cols = math.ceil(length / SHEET)
    # old tiles: whole rows vanish in place from the top; within the current row piece by piece
    rows_gone = t_demo * ROWS
    for r in range(ROWS):
        top_index = ROWS - 1 - r                       # 0 = top row
        for c in range(cols):
            gone = top_index < math.floor(rows_gone) or (top_index == math.floor(rows_gone) and c / cols < rows_gone % 1)
            if gone:
                continue
            w_ = min(SHEET, length - c * SHEET) - 0.002
            h_ = min(SHEET, H - r * SHEET) - 0.002
            box(f"old{wi}_{r}_{c}", (w_, h_, 0.008), on_wall(ref, c * SHEET + w_ / 2, r * SHEET + h_ / 2, 0.005), M_old,
                rot=ref.rotation_euler)
    # waterproofing membrane rolled on in vertical lanes
    if t_wp > 0:
        lane = 0.6
        for i in range(math.ceil(length / lane)):
            k = clamp(t_wp * math.ceil(length / lane) - i)
            if k <= 0:
                break
            wl = min(lane, length - i * lane)
            hh = H * ease(k)
            box(f"membrane{wi}_{i}", (wl, hh, 0.001), on_wall(ref, i * lane + wl / 2, H - hh / 2, 0.002), M_membrane,
                rot=ref.rotation_euler)
    # tiling: per row, mortar is combed ahead, then the sheets are pressed on one by one
    for r in range(ROWS):
        k = t_tile - (wi * ROWS + r)                   # 0..1 progress of this row
        if k <= 0:
            break
        h_ = min(SHEET, H - r * SHEET)
        mortar_reach = clamp(k * 1.6) * length
        if k < 1:
            box(f"mortar{wi}_{r}", (mortar_reach, h_ - 0.004, 0.005), on_wall(ref, mortar_reach / 2, r * SHEET + h_ / 2, 0.0045),
                M_mortar, rot=ref.rotation_euler)
        placed = k * cols * 1.15 - 0.15                # sheets lag behind the mortar
        for c in range(cols):
            s = clamp(placed - c)
            if s <= 0:
                break
            w_ = min(SHEET, length - c * SHEET)
            press = (1 - ease(s)) * 0.03               # last sheet still being pressed in
            box(f"sheet{wi}_{r}_{c}", (w_ - 0.0015, h_ - 0.0015, 0.007),
                on_wall(ref, c * SHEET + w_ / 2, r * SHEET + h_ / 2, 0.0105 + press), mtile, rot=ref.rotation_euler)

# ---------------- floor: membrane then 60 x 60 tiles from the back wall forwards ----------------
if t_wp > 0:
    box("membrane_floor", (W, D * ease(t_wp), 0.001), (W / 2, D - D * ease(t_wp) / 2, 0.001), M_membrane)
t_floor = span(P, 0.62, 0.70)
FT = 0.6
frows, fcols = math.ceil(D / FT), math.ceil(W / FT)
for r in range(frows):
    for c in range(fcols):
        s = clamp(t_floor * frows * fcols - (r * fcols + c))
        if s <= 0:
            continue
        w_, d_ = min(FT, W - c * FT), min(FT, D - r * FT)
        box(f"ftile{r}_{c}", (w_ - 0.003, d_ - 0.003, 0.01),
            (c * FT + w_ / 2, D - r * FT - d_ / 2, 0.007 + (1 - ease(s)) * 0.02), M_floor)


# ---------------- fixtures ----------------
def install(t, wall_pos, mount_z, carry_from, laser_ref=None, laser_u=None, laser_w=1.0):
    """Carry in low and turned → lift to the laser line → push to the wall → fixed. Returns (loc, yaw, visible)."""
    if t <= 0:
        return None
    carry, lift, push = ease(clamp(t / 0.45)), ease(clamp((t - 0.45) / 0.3)), ease(clamp((t - 0.75) / 0.25))
    x = carry_from[0] + (wall_pos[0] - carry_from[0]) * carry
    y_out = 0.35 * (1 - push)
    z = wall_pos[2] - 0.35 * (1 - lift)
    if laser_ref is not None and 0.3 < t < 1.0:
        box("laser_line", (laser_w, 0.0025, 0.001), on_wall(laser_ref, laser_u, mount_z, 0.02), M_laser, rot=laser_ref.rotation_euler)
    return (x, wall_pos[1] - y_out, z), (1 - carry) * 0.5


# vanity on the back wall, right
VX = 2.25
t_van = span(P, 0.70, 0.80)
inst = install(t_van, (VX, D - 0.02, 0.0), 0.85, (VX - 0.9, 0, 0), REF_BACK, VX, 1.4)
if inst:
    (x, y, z), yaw = inst
    van = empty("vanity", (x, y, z), (0, 0, yaw))
    box("cabinet", (0.8, 0.46, 0.4), (0, -0.23, 0.63), M_oak, bevel=0.004, parent=van)
    box("drawer_gap", (0.78, 0.004, 0.004), (0, -0.461, 0.63), M_black, parent=van)
    box("top", (0.82, 0.48, 0.02), (0, -0.24, 0.84), M_quartz, bevel=0.003, parent=van)
    basin = lathe("basin", [(0, 0), (0.07, 0), (0.15, 0.025), (0.195, 0.1), (0.2, 0.125), (0.193, 0.131),
                            (0.185, 0.12), (0.14, 0.04), (0.06, 0.016), (0, 0.016)], M_ceramic)
    basin.parent, basin.location = van, (0, -0.25, 0.85)
if t_van >= 1:
    cyl("spout", 0.011, 0.2, (VX, D - 0.11, 1.12), M_chrome, (half, 0, 0))
    box("spout_plate", (0.06, 0.012, 0.06), (VX, D - 0.006, 1.12), M_chrome, bevel=0.01)

t_mir = span(P, 0.80, 0.85)
inst = install(t_mir, (VX, D - 0.01, 0.0), 1.62, (VX - 0.6, 0, 0), REF_BACK, VX, 1.0)
if inst:
    (x, y, z), yaw = inst
    mir = empty("mirror_g", (x, y, z), (0, 0, yaw))
    box("mirror", (0.7, 0.012, 0.85), (0, 0, 1.62), M_mirror, bevel=0.05, segments=8, parent=mir)
    box("led", (0.6, 0.012, 0.012), (0, -0.02, 2.1), M_led, parent=mir)

# freestanding bathtub, left: outer shell minus a rounded inner volume, rounded rim
t_tub = span(P, 0.85, 0.94)
if t_tub > 0:
    carry, lower = ease(clamp(t_tub / 0.7)), ease(clamp((t_tub - 0.7) / 0.3))
    tub = empty("tub", (0.9 + 0.6 * (1 - carry), D - 0.47 - 0.4 * (1 - carry), 0.06 * (1 - lower)), (0, 0, 0.3 * (1 - carry)))
    outer = box("tub_outer", (1.6, 0.76, 0.56), (0, 0, 0.28), M_ceramic, bevel=0.14, segments=10, parent=tub)
    cutter = box("tub_cutter", (1.5, 0.66, 0.6), (0, 0, 0.36), M_ceramic, bevel=0.16, segments=10, parent=tub)
    cutter.hide_render = cutter.hide_viewport = True
    bo = outer.modifiers.new("cut", "BOOLEAN")
    bo.object, bo.operation, bo.solver = cutter, "DIFFERENCE", "EXACT"
    rim = outer.modifiers.new("rim", "BEVEL")
    rim.width, rim.segments, rim.limit_method = 0.012, 4, "ANGLE"
if t_tub >= 1:
    cyl("hand_shower_hose_holder", 0.012, 0.9, (0.5, D - 0.03, 1.25), M_chrome)
    box("mixer", (0.2, 0.05, 0.065), (0.5, D - 0.025, 0.8), M_chrome, bevel=0.012)

# towel: folded over a rail on the right wall – real thickness, rounded hems, folds that grow towards the hem
if P >= 0.94:
    cyl("rail", 0.008, 0.55, (W - 0.06, 1.0, 1.25), M_chrome, (half, 0, 0))
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=36, y_segments=60, size=0.5)
    for v in bm.verts:
        u, s = v.co.x + 0.5, v.co.y + 0.5            # u across, s along the hanging length (0 = top fold)
        depth = (s - 0.5) * 1.2                          # -0.6 .. 0.6 m: front and back panels over the rail
        hang = abs(depth)
        fold = (0.004 + 0.02 * hang) * math.sin(u * math.pi * 5 + s * 2)
        v.co.x = (u - 0.5) * 0.5
        v.co.y = (0.018 if depth > 0 else -0.018) * min(1, hang * 12) + fold
        v.co.z = -hang
    towel = link("towel", bm, M_towel, smooth=True)
    towel.location, towel.rotation_euler = (W - 0.06, 1.0, 1.25), (0, 0, half)
    so = towel.modifiers.new("thick", "SOLIDIFY")
    so.thickness = 0.008
    bv = towel.modifiers.new("hem", "BEVEL")
    bv.width, bv.segments = 0.003, 2
    sub = towel.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1

# ---------------- light ----------------
for i, (x, y) in enumerate([(0.9, 1.5), (2.0, 1.2)]):
    ld = bpy.data.lights.new(f"spot{i}", "SPOT")
    ld.energy, ld.spot_size, ld.spot_blend, ld.shadow_soft_size = 55, math.radians(115), 0.9, 0.04
    ld.color = (1.0, 0.93, 0.85)
    ob = bpy.data.objects.new(f"spot{i}", ld)
    ob.location = (x, y, H - 0.02)
    scene.collection.objects.link(ob)
door = bpy.data.lights.new("door", "AREA")
door.shape, door.size, door.size_y, door.energy = "RECTANGLE", 0.8, 2.0, 20
ob = bpy.data.objects.new("door", door)
ob.location, ob.rotation_euler = (0.7, 0.03, 1.05), (-half, 0, 0)
scene.collection.objects.link(ob)
scene.world = bpy.data.worlds.new("w")
scene.world.use_nodes = True
wn = scene.world.node_tree
env = wn.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(f"{ASSETS}/bathroom_2k.hdr")
wn.links.new(env.outputs["Color"], wn.nodes["Background"].inputs["Color"])
wn.nodes["Background"].inputs["Strength"].default_value = 1.5

# ---------------- camera: inside, eye level, level horizon ----------------
cd = bpy.data.cameras.new("cam")
cd.lens, cd.sensor_width, cd.shift_y = 18, 36, -0.12
cam = bpy.data.objects.new("cam", cd)
cam.location, cam.rotation_euler = (1.55, 0.2, 1.5), (half, 0, math.radians(-6))
scene.collection.objects.link(cam)
scene.camera = cam

# ---------------- render ----------------
scene.render.engine = "CYCLES"
c = scene.cycles
c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = "CPU", SAMPLES, True, 0.02
c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 8, 4, 4, 8
c.caustics_reflective = c.caustics_refractive = False
c.sample_clamp_indirect = 10
scene.render.resolution_x, scene.render.resolution_y = RES
vs = scene.view_settings
vs.view_transform = "AgX"
try:
    vs.look = "AgX - Medium High Contrast"
except TypeError:
    pass
vs.exposure = -0.15
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT
t0 = time.time()
bpy.ops.render.render(write_still=True)
print(f"RENDER_SECONDS {time.time() - t0:.1f} P={P} samples={SAMPLES} res={RES}")
