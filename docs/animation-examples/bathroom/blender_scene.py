"""EXAMPLE (bathroom renovation) – Blender Cycles scene whose state is one progress value P (0..1).

Esimerkki: aihekohtainen sisältö kuuluu tähän kansioon, ei moottoriin (engine/scroll).
Every P is a physically supported, stable moment (timelapse): nothing floats, nothing flies. Motion in the
final sequence comes from stage-to-stage progress and a slow camera move.

Stages (P):
  0.00–0.10 demolition: old tiles removed in place, top row first
  0.10–0.16 rough-in: water and drain stubs, shower connections, floor drain
  0.16–0.26 waterproofing: corner tapes and penetration collars first, then the liquid membrane lane by lane
  0.26–0.60 wall tiling, all walls at the same height: per row the adhesive is combed on, then whole sheets
  0.60–0.64 wall grout · 0.64–0.72 floor tiles + grout
  0.72–0.78 vanity on trestles at the laser line · 0.78–0.84 vanity fixed to the wall · 0.84–0.88 basin + tap
  0.88–0.92 mirror · 0.92–0.96 bathtub · 0.96–1.00 towel, ceiling lights, tools gone

Run:  KAURIVO_ASSETS=<dir> <venv>/bin/python blender_scene.py OUT.png P [samples] [width] [height]
Assets: Poly Haven CC0 (docs/ASSETS.md). Everything else is modelled here.
"""
import math
import os
import sys
import time

import bpy  # noqa: I001 – bpy must be imported before bmesh/mathutils
import bmesh
from mathutils import Vector

OUT = sys.argv[1]
P = float(sys.argv[2])
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 32
RES = (int(sys.argv[4]) if len(sys.argv) > 4 else 1280, int(sys.argv[5]) if len(sys.argv) > 5 else 800)
ASSETS = os.environ["KAURIVO_ASSETS"]
W, D, H = 2.8, 2.4, 2.5          # room: x width, y depth (back wall at y=D), z height
SHEET, TILE, JOINT = 0.3, 0.1, 0.003
half = math.pi / 2

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def span(a, b):
    return clamp((P - a) / (b - a))


# ---------------- stage state (discrete, stable) ----------------
DEMO = span(0.00, 0.10)
ROUGH_IN = P >= 0.10
WP = span(0.16, 0.26)
TILE_ROWS = span(0.26, 0.60)
WALL_GROUT = P >= 0.60
FLOOR = span(0.64, 0.70)
FLOOR_GROUT = P >= 0.70
VANITY = "none" if P < 0.72 else "trestles" if P < 0.78 else "fixed"
BASIN = P >= 0.84
MIRROR = P >= 0.88
TUB = P >= 0.92
FINISHED = P >= 0.96
TOOLS = 0.10 <= P < 0.96
PROPS = ("none" if P < 0.16 else "membrane" if P < 0.26 else "tiling" if P < 0.60 else "grout" if P < 0.72 else "fitting" if P < 0.96 else "none")
LASER = 0.72 <= P < 0.84
FLOOR_Z = 0.013 if FLOOR >= 1 else 0.0012   # standing surface for tools and trestles: tiles or membrane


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


def noisy(color, rough, scale, bump, var=0.06, metal=0.0):
    """Flat colour with fine noise in colour and height – brushed membrane, cardboard, plastic, concrete."""
    def build(nt, b):
        N, L = nt.nodes, nt.links
        co = N.new("ShaderNodeTexCoord")
        nz = N.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = scale
        nz.inputs["Detail"].default_value = 8
        L.new(co.outputs["Object"], nz.inputs["Vector"])
        mx = N.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        mx.inputs["Factor"].default_value = var
        mx.inputs["A"].default_value = (*color, 1)
        L.new(nz.outputs["Color"], mx.inputs["B"])
        L.new(mx.outputs["Result"], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        bp = N.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        L.new(nz.outputs["Fac"], bp.inputs["Height"])
        L.new(bp.outputs["Normal"], b.inputs["Normal"])
    return build


def tiles_on_sheet(base, joint_color, rough, joint_open):
    """10 x 10 cm tiles on a 30 x 30 sheet, in the sheet's own space: joints align across sheets."""
    def build(nt, b):
        N, L = nt.nodes, nt.links
        co = N.new("ShaderNodeTexCoord")
        mp = N.new("ShaderNodeMapping")
        mp.inputs["Location"].default_value = (TILE / 2, TILE / 2, 0)   # sheet edges fall on joints
        L.new(co.outputs["Object"], mp.inputs["Vector"])
        br = N.new("ShaderNodeTexBrick")
        br.offset = 0.0
        for k, v in (("Scale", 1.0), ("Brick Width", TILE), ("Row Height", TILE), ("Mortar Size", JOINT), ("Mortar Smooth", 0.25), ("Bias", 0.0)):
            br.inputs[k].default_value = v
        br.inputs["Color1"].default_value = (*base, 1)
        br.inputs["Color2"].default_value = (*(c * 0.965 for c in base), 1)
        br.inputs["Mortar"].default_value = (*joint_color, 1)
        L.new(mp.outputs["Vector"], br.inputs["Vector"])
        nz = N.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 40
        L.new(co.outputs["Object"], nz.inputs["Vector"])
        mx = N.new("ShaderNodeMix")
        mx.data_type, mx.blend_type = "RGBA", "OVERLAY"
        mx.inputs["Factor"].default_value = 0.06
        L.new(br.outputs["Color"], mx.inputs["A"])
        L.new(nz.outputs["Color"], mx.inputs["B"])
        L.new(mx.outputs["Result"], b.inputs["Base Color"])
        rr = N.new("ShaderNodeMapRange")
        rr.inputs["To Min"].default_value = rough
        rr.inputs["To Max"].default_value = 0.95
        L.new(br.outputs["Fac"], rr.inputs["Value"])
        L.new(rr.outputs["Result"], b.inputs["Roughness"])
        inv = N.new("ShaderNodeMath")
        inv.operation = "SUBTRACT"
        inv.inputs[0].default_value = 1.0
        L.new(br.outputs["Fac"], inv.inputs[1])
        bp = N.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = 1.0 if joint_open else 0.4   # open joints are deep, grouted shallow
        bp.inputs["Distance"].default_value = 0.003
        L.new(inv.outputs["Value"], bp.inputs["Height"])
        L.new(bp.outputs["Normal"], b.inputs["Normal"])
        b.inputs["Coat Weight"].default_value = 0.3
        b.inputs["Coat Roughness"].default_value = 0.06
    return build


def image_mat(name, prefix, size_m, box=False, tint=None):
    def build(nt, b):
        N, L = nt.nodes, nt.links
        co = N.new("ShaderNodeTexCoord")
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
        L.new(tex("rough", False).outputs["Color"], b.inputs["Roughness"])
        nm = N.new("ShaderNodeNormalMap")
        L.new(tex("nor_gl", False).outputs["Color"], nm.inputs["Color"])
        L.new(nm.outputs["Normal"], b.inputs["Normal"])
    return mat(name, build)


M_seam = mat("seam", flat((0.60, 0.60, 0.58) if WALL_GROUT else (0.50, 0.50, 0.48), 0.95))
WALL_TILE = mat("wall_tile", tiles_on_sheet((0.82, 0.81, 0.78), (0.60, 0.60, 0.58) if WALL_GROUT else (0.38, 0.38, 0.37), 0.1, not WALL_GROUT))
FLOOR_TILE = mat("floor_tile", noisy((0.18, 0.18, 0.19), 0.5, 30, 0.15, 0.12))
M_grout_floor = mat("floor_joint", flat((0.42, 0.42, 0.41) if FLOOR_GROUT else (0.33, 0.33, 0.32), 0.95))
M_oak = image_mat("oak", "oak_veneer_01", 1.83, box=True)
M_towel = image_mat("towel", "terry_cloth", 0.37, tint=(1.55, 1.5, 1.4))
M_concrete = mat("concrete", noisy((0.40, 0.40, 0.39), 0.95, 25, 0.3, 0.15))
M_old = mat("old_tiles", tiles_on_sheet((0.66, 0.62, 0.50), (0.52, 0.5, 0.46), 0.25, False))
def membrane_build(nt, b):
    """Liquid membrane rolled on: vertical roller streaks, uneven gloss, two-coat colour variation."""
    N, L = nt.nodes, nt.links
    co = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (30, 2.5, 30)        # stretched along local y = up the wall
    L.new(co.outputs["Object"], mp.inputs["Vector"])
    streak = N.new("ShaderNodeTexNoise")
    streak.inputs["Scale"].default_value = 3
    streak.inputs["Detail"].default_value = 6
    L.new(mp.outputs["Vector"], streak.inputs["Vector"])
    fine = N.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 140
    L.new(co.outputs["Object"], fine.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.13, 0.23, 0.34, 1)
    ramp.color_ramp.elements[1].color = (0.22, 0.34, 0.46, 1)
    L.new(streak.outputs["Fac"], ramp.inputs["Fac"])
    L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    rr = N.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value, rr.inputs["To Max"].default_value = 0.3, 0.7
    L.new(streak.outputs["Fac"], rr.inputs["Value"])
    L.new(rr.outputs["Result"], b.inputs["Roughness"])
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.35
    L.new(fine.outputs["Fac"], bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])


def fabric_under_membrane(nt, b):
    """Reinforcement fleece seen through the membrane: weave + slightly lighter, matte."""
    N, L = nt.nodes, nt.links
    co = N.new("ShaderNodeTexCoord")
    wave = N.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 260
    L.new(co.outputs["Object"], wave.inputs["Vector"])
    b.inputs["Base Color"].default_value = (0.26, 0.38, 0.50, 1)
    b.inputs["Roughness"].default_value = 0.75
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.5
    L.new(wave.outputs["Fac"], bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])


M_membrane = mat("membrane", membrane_build)
M_tape = mat("tape", fabric_under_membrane)
M_mortar = mat("mortar", noisy((0.52, 0.52, 0.50), 0.85, 80, 0.5, 0.08))   # fresh light-grey adhesive
M_ceiling = mat("ceiling", noisy((0.85, 0.85, 0.84), 0.9, 20, 0.1, 0.03))
M_ceramic = mat("ceramic", flat((0.92, 0.92, 0.91), 0.06, **{"Coat Weight": 0.6, "Coat Roughness": 0.03}))
M_chrome = mat("chrome", flat((0.95, 0.95, 0.95), 0.08, 1.0))
M_brass = mat("brass", flat((0.85, 0.65, 0.35), 0.25, 1.0))
M_pvc = mat("pvc_white", flat((0.85, 0.85, 0.84), 0.4))
M_cap_blue, M_cap_red = mat("cap_blue", flat((0.05, 0.15, 0.6), 0.5)), mat("cap_red", flat((0.6, 0.05, 0.04), 0.5))
M_black = mat("black_metal", flat((0.03, 0.03, 0.035), 0.4, 0.6))
M_alu = mat("aluminium", flat((0.8, 0.8, 0.8), 0.35, 1.0))
M_glass = mat("glass", flat((1, 1, 1), 0.0, **{"Transmission Weight": 1.0, "IOR": 1.5}))
M_mirror = mat("mirror", flat((0.92, 0.93, 0.93), 0.02, 1.0))
M_quartz = mat("quartz", flat((0.88, 0.87, 0.85), 0.22, **{"Coat Weight": 0.3}))
M_wood = mat("trestle_wood", noisy((0.55, 0.42, 0.28), 0.7, 6, 0.2, 0.15))
M_card = mat("cardboard", noisy((0.50, 0.37, 0.24), 0.85, 50, 0.2, 0.08))
M_bucket = mat("bucket", noisy((0.12, 0.12, 0.13), 0.55, 30, 0.1, 0.05))
M_sponge = mat("sponge", noisy((0.85, 0.65, 0.15), 0.95, 200, 0.8, 0.1))
M_bulb = mat("bulb", flat((1, 1, 1), 0.3, **{"Emission Color": (1.0, 0.82, 0.6, 1), "Emission Strength": 40.0}))
M_cord = mat("cord", flat((0.05, 0.05, 0.05), 0.6))
M_vial = mat("vial", flat((0.6, 0.85, 0.2), 0.1, **{"Transmission Weight": 0.6}))
M_silicone = mat("silicone", flat((0.93, 0.93, 0.92), 0.35))
M_yellow = mat("tool_housing", flat((0.75, 0.55, 0.05), 0.45))
M_laser = mat("laser", flat((1, 0, 0), 0.5, **{"Emission Color": (1.0, 0.03, 0.02, 1), "Emission Strength": 6.0}))
M_worklight = mat("worklight_lens", flat((1, 1, 1), 0.3, **{"Emission Color": (0.95, 0.97, 1.0, 1), "Emission Strength": 30.0}))
M_led = mat("led", flat((1, 1, 1), 0.5, **{"Emission Color": (1.0, 0.78, 0.55, 1), "Emission Strength": 12.0 if FINISHED else 0.0}))

STATIC = set()     # room shell objects excluded from the collision check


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


def box(name, size, loc, material, bevel=0.0, segments=3, rot=(0, 0, 0), parent=None):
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


def cyl(name, r, depth, loc, material, rot=(0, 0, 0), r2=None, caps=True, parent=None, segs=40):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, segments=segs, radius1=r, radius2=r if r2 is None else r2, depth=depth)
    ob = link(name, bm, material, smooth=True)
    ob.location, ob.rotation_euler = loc, rot
    if parent:
        ob.parent = parent
    return ob


def plane(name, w, h, material, loc, rot):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    bmesh.ops.scale(bm, vec=(w, h, 1), verts=bm.verts)
    ob = link(name, bm, material)
    ob.location, ob.rotation_euler = loc, rot
    STATIC.add(name)
    return ob


def lathe(name, profile, material, loc, parent=None, steps=96):
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in profile]
    for a, b in zip(vs, vs[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=steps)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    ob = link(name, bm, material, smooth=True)
    ob.location = loc
    if parent:
        ob.parent = parent
    sub = ob.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1
    return ob


class Wall:
    """A wall surface: u along the wall, v up, n into the room (all in metres)."""
    def __init__(self, origin, u, length, name):
        self.o, self.u, self.v = Vector(origin), Vector(u), Vector((0, 0, 1))
        self.n = self.v.cross(self.u) * -1 if name != "x" else None
        self.n = Vector((-self.u.y, self.u.x, 0))        # rotate u by +90° in plan: points into the room
        self.length, self.name = length, name
        self.rot = (half, 0, math.atan2(self.u.y, self.u.x))

    def at(self, u, v, off):
        return self.o + self.u * u + self.v * v + self.n * off


# u runs so that n = left-perpendicular of u points into the room
BACK = Wall((W, D, 0), (-1, 0, 0), W, "back")      # from the right corner to the left
LEFT = Wall((0, D, 0), (0, -1, 0), D, "left")      # from the back corner towards the doorway
RIGHT = Wall((W, 0.0, 0), (0, 1, 0), D, "right")   # from the front towards the back corner
WALLS = (BACK, LEFT, RIGHT)

# ---------------- room shell ----------------
plane("room_ceiling", W, D, M_ceiling, (W / 2, D / 2, H), (math.pi, 0, 0))
plane("room_floor", W, D, M_concrete, (W / 2, D / 2, 0), (0, 0, 0))
for wl in WALLS:
    mid = wl.at(wl.length / 2, H / 2, 0)
    plane(f"room_{wl.name}", wl.length, H, M_concrete, mid, wl.rot)
plane("room_front_l", 0.3, H, M_concrete, (0.15, 0, H / 2), (half, 0, 0))   # doorway behind the camera
plane("room_front_r", W - 1.1, H, M_concrete, (1.1 + (W - 1.1) / 2, 0, H / 2), (half, 0, 0))
plane("room_front_top", 0.8, H - 2.05, M_concrete, (0.7, 0, 2.05 + (H - 2.05) / 2), (half, 0, 0))

ROWS = math.ceil(H / SHEET)
VX = 0.6            # vanity centre, measured along the back wall from its right corner (u)
SHOWER_U = 2.2      # shower connections along the back wall (left part)
FINISH = 0.0175     # membrane + adhesive + sheet thickness in front of the concrete

# ---------------- 1. demolition: old tiles, top row first, piece by piece within a row ----------------
if DEMO < 1:
    gone_rows = DEMO * ROWS
    for wl in WALLS:
        cols = math.ceil(wl.length / SHEET)
        for r in range(ROWS):
            from_top = ROWS - 1 - r
            for c in range(cols):
                if from_top < int(gone_rows) or (from_top == int(gone_rows) and c / cols < gone_rows % 1):
                    continue
                w_, h_ = min(SHEET, wl.length - c * SHEET) - 0.002, min(SHEET, H - r * SHEET) - 0.002
                box(f"old_{wl.name}_{r}_{c}", (w_, h_, 0.008), wl.at(c * SHEET + w_ / 2, r * SHEET + h_ / 2, 0.005), M_old, rot=wl.rot)

# ---------------- 2. rough-in: stubs come through the wall before waterproofing ----------------
STUBS = []          # (wall, u, v, radius) – also used for membrane collars
if ROUGH_IN:
    for du, cap in ((-0.075, M_cap_blue), (0.075, M_cap_red)):             # wall tap cold/hot at tap height
        if BASIN:
            break                                                          # covered by the tap rosette
        p = BACK.at(VX + du, 1.12, 0.035)
        cyl(f"stub_{du}", 0.009, 0.07, p, M_brass, rot=(half, 0, 0))
        cyl(f"cap_{du}", 0.012, 0.02, BACK.at(VX + du, 1.12, 0.075), cap, rot=(half, 0, 0))
        STUBS.append((BACK, VX + du, 1.12, 0.012))
    cyl("drain_stub", 0.02, 0.08, BACK.at(VX, 0.42, 0.04), M_pvc, rot=(half, 0, 0))
    STUBS.append((BACK, VX, 0.42, 0.02))
    for du in (-0.075, 0.075):                                             # shower mixer elbows
        cyl(f"shower_stub_{du}", 0.009, 0.06, BACK.at(SHOWER_U + du, 1.0, 0.03), M_brass, rot=(half, 0, 0))
        STUBS.append((BACK, SHOWER_U + du, 1.0, 0.012))
    cyl("floor_drain_ring", 0.1, 0.008, (W - SHOWER_U, D - 0.5, 0.004), M_chrome)       # clamping ring
    cyl("floor_drain_hole", 0.06, 0.009, (W - SHOWER_U, D - 0.5, 0.0046), M_black)

# ---------------- 3. waterproofing: tape and collars first, then membrane lanes ----------------
if WP > 0:
    for wl in WALLS:                                                       # wall/floor junction tape
        box(f"tape_floor_{wl.name}", (wl.length, 0.07, 0.0012), wl.at(wl.length / 2, 0.035, 0.0015), M_tape, rot=wl.rot)
    for wl, u in ((BACK, 0.035), (BACK, W - 0.035), (LEFT, 0.035), (RIGHT, D - 0.035)):   # vertical corner tape, both sides
        box(f"tape_corner_{wl.name}_{u}", (0.07, H, 0.0012), wl.at(u, H / 2, 0.0015), M_tape, rot=wl.rot)
    for i, (wl, u, v, r) in enumerate(STUBS):
        cyl(f"collar{i}", r + 0.035, 0.0015, wl.at(u, v, 0.0016), M_tape, rot=(half, 0, wl.rot[2]))
    lanes = [(wl, i) for wl in WALLS for i in range(math.ceil(wl.length / 0.6))]
    done = WP * len(lanes)
    for k, (wl, i) in enumerate(lanes):
        if k >= int(done) and not (k == int(done) and done % 1 > 0.5):
            break
        lw = min(0.6, wl.length - i * 0.6)
        box(f"membrane_{wl.name}_{i}", (lw, H, 0.001), wl.at(i * 0.6 + lw / 2, H / 2, 0.001), M_membrane, rot=wl.rot)
    if WP > 0.3:
        box("membrane_floor", (W, D, 0.001), (W / 2, D / 2, 0.0006), M_membrane)
        cyl("drain_collar", 0.16, 0.0012, (W - SHOWER_U, D - 0.5, 0.0012), M_tape)

# ---------------- 4. wall tiling: whole rows on all walls; adhesive combed on the current row ----------------
rows_done = TILE_ROWS * ROWS
for wl in WALLS:
    cols = math.ceil(wl.length / SHEET)
    for r in range(min(ROWS, math.ceil(rows_done))):
        h_ = min(SHEET, H - r * SHEET)
        frac = rows_done - r                                              # >= 1: row complete
        sheets = cols if frac >= 1 else int(frac * cols * 1.3 - 0.3)      # adhesive leads, sheets follow
        if frac < 1:                                                       # current row: combed adhesive, full row length
            reach = wl.length
            box(f"adh_base_{wl.name}_{r}", (reach, h_ - 0.006, 0.002), wl.at(reach / 2, r * SHEET + h_ / 2, 0.0025), M_mortar, rot=wl.rot)
            ridge = box(f"adh_ridges_{wl.name}_{r}", (reach, 0.005, 0.005), wl.at(reach / 2, r * SHEET + 0.008, 0.006),
                        M_mortar, bevel=0.0015, segments=2, rot=wl.rot)
            ar = ridge.modifiers.new("ridges", "ARRAY")              # notched-trowel ridges as real geometry
            ar.use_relative_offset, ar.use_constant_offset = False, True
            ar.constant_offset_displace = (0, 0.011, 0)
            ar.count = int((h_ - 0.012) / 0.011)
            ridge.modifiers.move(1, 0)                               # array before bevel
        if sheets > 0:   # what shows in the sheet seams: adhesive, later the same grout as the tile joints
            done_w = min(wl.length, sheets * SHEET)
            box(f"seam_bed_{wl.name}_{r}", (done_w, h_, 0.004), wl.at(done_w / 2, r * SHEET + h_ / 2, FINISH - 0.007),
                M_seam, rot=wl.rot)
        for c in range(max(0, sheets)):
            w_ = min(SHEET, wl.length - c * SHEET)
            j = ((r * 31 + c * 17 + len(wl.name)) % 7 - 3) * 0.0003          # hand-set sheets are never perfect
            box(f"sheet_{wl.name}_{r}_{c}", (w_ - JOINT, h_ - JOINT, 0.008), wl.at(c * SHEET + w_ / 2 + j, r * SHEET + h_ / 2 - j, FINISH - 0.004),
                WALL_TILE, rot=(half, j * 3, wl.rot[2]))
for i, (wl, u, v, r) in enumerate(STUBS):                                  # cut holes round the stubs once tiled
    if TILE_ROWS * ROWS > v / SHEET + 1:
        cyl(f"cutout{i}", r + 0.012, 0.0006, wl.at(u, v, FINISH + 0.0003), M_tape if not WALL_GROUT else M_silicone, rot=(half, 0, wl.rot[2]))

# ---------------- 5. floor tiles from the back wall towards the door, joints, drain grate ----------------
if FLOOR > 0:
    FT = 0.3
    fr, fc = math.ceil(D / FT), math.ceil(W / FT)
    laid = FLOOR * fr
    box("floor_joint_bed", (W, D - max(0, D - laid * FT), 0.004), (W / 2, D - min(D, laid * FT) / 2, 0.002), M_grout_floor)
    for r in range(min(fr, math.ceil(laid))):
        for c in range(fc):
            if r == int(laid) and c / fc >= laid % 1:
                break
            w_, d_ = min(FT, W - c * FT), min(FT, D - r * FT)
            box(f"ftile_{r}_{c}", (w_ - JOINT, d_ - JOINT, 0.009), (c * FT + w_ / 2, D - r * FT - d_ / 2, 0.0085), FLOOR_TILE, bevel=0.0015, segments=2)
    if FLOOR >= 1:
        box("drain_grate", (0.15, 0.15, 0.002), (W - SHOWER_U, D - 0.5, 0.0135), M_chrome)

# ---------------- 6. vanity: on trestles at the laser line → fixed → basin and tap ----------------
CAB_W, CAB_D, CAB_H, TOP_Z = 0.8, 0.46, 0.4, 0.85
if VANITY != "none":
    cx, cy = W - VX, D - FINISH - CAB_D / 2
    box("cabinet", (CAB_W, CAB_D, CAB_H), (cx, cy, TOP_Z - 0.02 - CAB_H / 2), M_oak, bevel=0.004)
    box("drawer_gap", (CAB_W - 0.02, 0.003, 0.004), (cx, cy - CAB_D / 2 - 0.0005, TOP_Z - 0.02 - CAB_H / 2), M_black)
    box("countertop", (CAB_W + 0.02, CAB_D + 0.02, 0.02), (cx, cy - 0.01, TOP_Z - 0.01), M_quartz, bevel=0.003)
    if VANITY == "trestles":                                    # two sawhorses carry it exactly at the line
        bottom = TOP_Z - 0.02 - CAB_H
        for i, dx in enumerate((-0.28, 0.28)):
            box(f"trestle_beam{i}", (0.07, 0.4, 0.05), (cx + dx, cy - 0.02, bottom - 0.025), M_wood, bevel=0.003)
            for sy in (-0.15, 0.15):
                for sx in (-1, 1):
                    leg_h = bottom - 0.05 - FLOOR_Z
                    box(f"trestle_leg{i}{sy}{sx}", (0.035, 0.035, leg_h / math.cos(0.18) - 0.012), (cx + dx + sx * leg_h * math.tan(0.18) / 2, cy - 0.02 + sy, FLOOR_Z + leg_h / 2),
                        M_wood, rot=(0, -sx * 0.18, 0))
if BASIN:
    lathe("basin", [(0, 0), (0.07, 0), (0.15, 0.025), (0.195, 0.1), (0.2, 0.125), (0.193, 0.131), (0.185, 0.12),
                    (0.14, 0.04), (0.06, 0.016), (0, 0.016)], M_ceramic, (W - VX, D - FINISH - 0.25, TOP_Z))
    cyl("basin_waste", 0.022, 0.003, (W - VX, D - FINISH - 0.25, TOP_Z + 0.018), M_chrome)
    cyl("silicone_bead", 0.003, CAB_W + 0.02, (W - VX, D - FINISH - 0.002, TOP_Z + 0.001), M_silicone, rot=(0, half, 0))
    box("tap_plate", (0.22, 0.07, 0.012), BACK.at(VX, 1.12, FINISH + 0.006), M_chrome, bevel=0.01, rot=BACK.rot)
    cyl("tap_spout", 0.011, 0.19, BACK.at(VX, 1.12, FINISH + 0.1), M_chrome, rot=(half, 0, 0))

# ---------------- 7. mirror, bathtub, towel ----------------
if MIRROR:
    box("mirror", (0.7, 0.012, 0.85), (W - VX, D - FINISH - 0.008, 1.62), M_mirror, bevel=0.05, segments=8)
    box("mirror_led", (0.6, 0.012, 0.012), (W - VX, D - FINISH - 0.03, 2.1), M_led)
if TUB:
    tx, ty = W - SHOWER_U + 0.15, D - FINISH - 0.42
    outer = box("tub_outer", (1.6, 0.76, 0.56), (tx, ty, 0.28 + 0.0135), M_ceramic, bevel=0.14, segments=10)
    cutter = box("tub_cutter", (1.5, 0.66, 0.6), (tx, ty, 0.36 + 0.0135), M_ceramic, bevel=0.16, segments=10)
    cutter.hide_render = cutter.hide_viewport = True
    STATIC.add("tub_cutter")
    bo = outer.modifiers.new("cut", "BOOLEAN")
    bo.object, bo.operation, bo.solver = cutter, "DIFFERENCE", "EXACT"
    rim = outer.modifiers.new("rim", "BEVEL")
    rim.width, rim.segments, rim.limit_method = 0.012, 4, "ANGLE"
    box("mixer", (0.2, 0.065, 0.05), BACK.at(SHOWER_U, 1.0, FINISH + 0.025), M_chrome, bevel=0.012, rot=BACK.rot)
    cyl("shower_rail", 0.012, 0.9, BACK.at(SHOWER_U + 0.3, 1.5, FINISH + 0.03), M_chrome)
if FINISHED:
    cyl("towel_rail", 0.008, 0.55, RIGHT.at(1.0, 1.25, FINISH + 0.05), M_chrome, rot=(half, 0, 0))
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=36, y_segments=60, size=0.5)
    for vtx in bm.verts:
        u, s = vtx.co.x + 0.5, vtx.co.y + 0.5
        depth = (s - 0.5) * 1.2
        hang = abs(depth)
        vtx.co.x = (u - 0.5) * 0.5
        vtx.co.y = (0.018 if depth > 0 else -0.018) * min(1, hang * 12) + (0.004 + 0.02 * hang) * math.sin(u * math.pi * 5 + s * 2)
        vtx.co.z = -hang
    towel = link("towel", bm, M_towel, smooth=True)
    towel.location, towel.rotation_euler = RIGHT.at(1.0, 1.25, FINISH + 0.05), (0, 0, half)
    for kind, attr in (("SOLIDIFY", ("thickness", 0.008)), ("BEVEL", ("width", 0.003)), ("SUBSURF", ("levels", 1))):
        m = towel.modifiers.new(kind.lower(), kind)
        setattr(m, *attr)

# ---------------- 8. tools on the floor, laser on a tripod, work light ----------------
def tripod(name, x, y, top):
    for k in range(3):
        a = k * 2 * math.pi / 3
        lean = 0.15                     # feet outwards, tops meet under the column
        cyl(f"{name}_leg{k}", 0.008, top / math.cos(lean) - 0.01, (x + math.cos(a) * top * math.tan(lean) / 2, y + math.sin(a) * top * math.tan(lean) / 2, FLOOR_Z + top / 2),
            M_alu, rot=(math.sin(a) * lean, -math.cos(a) * lean, 0), segs=12)
    cyl(f"{name}_column", 0.012, 0.12, (x, y, top + 0.06), M_alu, segs=16)


if PROPS != "none":   # what lies on the floor changes with the stage, nothing stays from a finished stage
    BX, BY = 1.85, 1.8
    if PROPS in ("membrane", "tiling", "grout"):
        cyl("bucket", 0.15, 0.3, (BX, BY, FLOOR_Z + 0.15), M_bucket, r2=0.13, caps=False)
        cyl("bucket_floor", 0.13, 0.004, (BX, BY, FLOOR_Z + 0.002), M_bucket)
        fill = {"membrane": M_membrane, "tiling": M_mortar, "grout": M_seam}[PROPS]
        cyl("bucket_fill", 0.145, 0.01, (BX, BY, FLOOR_Z + 0.24), fill)
    if PROPS == "membrane":   # roller resting in a tray
        box("tray", (0.32, 0.36, 0.05), (BX - 0.45, BY + 0.1, FLOOR_Z + 0.025), M_bucket, bevel=0.01)
        box("tray_fill", (0.28, 0.2, 0.004), (BX - 0.45, BY + 0.03, FLOOR_Z + 0.03), M_membrane)
        cyl("roller", 0.025, 0.18, (BX - 0.45, BY + 0.17, FLOOR_Z + 0.075), M_membrane, rot=(0, half, 0))
        box("roller_handle", (0.02, 0.35, 0.02), (BX - 0.45, BY - 0.05, FLOOR_Z + 0.09), M_black, rot=(0.15, 0, 0))
    if PROPS == "tiling":     # notched trowel on the rim, boxes of sheets, level on the floor
        box("trowel_blade", (0.28, 0.12, 0.002), (BX, BY, FLOOR_Z + 0.305), M_alu, rot=(0, 0.08, 0.6))
        box("trowel_handle", (0.12, 0.03, 0.03), (BX, BY, FLOOR_Z + 0.335), M_wood, bevel=0.008, rot=(0, 0.08, 0.6))
        for i in range(3):
            box(f"tile_box{i}", (0.32, 0.32, 0.1), (BX + 0.42 + (0.02 if i == 1 else 0), BY + 0.05, FLOOR_Z + 0.05 + i * 0.1), M_card, bevel=0.004)
        box("spirit_level", (1.0, 0.06, 0.025), (1.0, 1.75, FLOOR_Z + 0.0125), M_alu, bevel=0.003)
        for k, dx in enumerate((-0.35, 0.0)):
            cyl(f"level_vial{k}", 0.008, 0.04, (1.0 + dx, 1.75, FLOOR_Z + 0.026), M_vial, rot=(0, half, 0))
    if PROPS == "grout":      # grout float and sponge on the bucket
        box("grout_float", (0.24, 0.1, 0.02), (BX, BY, FLOOR_Z + 0.31), M_sponge, rot=(0, 0, 0.4))
        box("sponge", (0.17, 0.11, 0.06), (BX + 0.25, BY - 0.05, FLOOR_Z + 0.03), M_sponge, bevel=0.01)
    if PROPS == "fitting":    # drill and screws on the floor
        box("drill_body", (0.2, 0.06, 0.09), (BX - 0.2, BY - 0.1, FLOOR_Z + 0.045), M_yellow, bevel=0.01)
        box("drill_grip", (0.05, 0.05, 0.14), (BX - 0.27, BY - 0.1, FLOOR_Z + 0.07), M_black, bevel=0.01)
        box("screw_box", (0.1, 0.07, 0.04), (BX + 0.05, BY - 0.1, FLOOR_Z + 0.02), M_card, bevel=0.003)
    # work light on a tripod, visible in the left of the frame, aimed at the back wall
    # work light in the back-left corner, grazing the back wall and lighting the room (lens faces right/front)
    WLX, WLY, WLYAW = 0.4, 1.95, math.radians(-107)
    tripod("worklight", WLX, WLY, 1.45)
    box("worklight_housing", (0.24, 0.07, 0.18), (WLX, WLY, 1.62), M_yellow, bevel=0.01, rot=(0, 0, WLYAW))
    box("worklight_lens", (0.2, 0.004, 0.14), (WLX - 0.036 * math.sin(WLYAW), WLY + 0.036 * math.cos(WLYAW), 1.62), M_worklight, rot=(0, 0, WLYAW))
    wl_light = bpy.data.lights.new("worklight", "AREA")
    wl_light.shape, wl_light.size, wl_light.size_y, wl_light.energy, wl_light.spread = "RECTANGLE", 0.2, 0.14, 40, math.radians(110)
    wl_light.color = (0.95, 0.97, 1.0)
    ob = bpy.data.objects.new("worklight", wl_light)
    ob.location, ob.rotation_euler = (WLX - 0.05 * math.sin(WLYAW), WLY + 0.05 * math.cos(WLYAW), 1.62), (half - 0.1, 0, WLYAW)   # area light emits along local -z: aim it like the lens
    scene.collection.objects.link(ob)
if LASER:   # cross-line laser on its own tripod, line at the countertop height on every wall it faces
    tripod("laser", 1.3, 1.65, TOP_Z - 0.16)
    box("laser_body", (0.08, 0.08, 0.1), (1.3, 1.65, TOP_Z - 0.03), M_yellow, bevel=0.008)
    cyl("laser_window", 0.022, 0.004, (1.3, 1.65 + 0.041, TOP_Z), M_laser, rot=(half, 0, 0))
    for wl in WALLS:
        box(f"laser_line_{wl.name}", (wl.length, 0.0015, 0.0005), wl.at(wl.length / 2, TOP_Z, FINISH + 0.0005), M_laser, rot=wl.rot)

# ---------------- light: ceiling downlights only when finished; daylight through the doorway ----------------
if not FINISHED:   # temporary bare bulb hanging from the ceiling box during the works
    cyl("bulb_cord", 0.003, 0.3, (W / 2, 1.75, H - 0.15), M_cord, segs=8)
    bulb = bpy.data.lights.new("bulb", "POINT")
    bulb.energy, bulb.shadow_soft_size, bulb.color = 60, 0.03, (1.0, 0.85, 0.65)
    ob = bpy.data.objects.new("bulb", bulb)
    ob.location = (W / 2, 1.75, H - 0.33)
    scene.collection.objects.link(ob)
    cyl("bulb_glass", 0.03, 0.07, (W / 2, 1.75, H - 0.33), M_bulb, segs=16)
if FINISHED:
    for i, (x, y) in enumerate([(0.9, 1.5), (2.0, 1.2)]):
        ld = bpy.data.lights.new(f"spot{i}", "SPOT")
        ld.energy, ld.spot_size, ld.spot_blend, ld.shadow_soft_size, ld.color = 55, math.radians(115), 0.9, 0.04, (1.0, 0.93, 0.85)
        ob = bpy.data.objects.new(f"spot{i}", ld)
        ob.location = (x, y, H - 0.02)
        scene.collection.objects.link(ob)
        cyl(f"downlight{i}", 0.04, 0.004, (x, y, H - 0.002), M_led)
door = bpy.data.lights.new("door", "AREA")
door.shape, door.size, door.size_y, door.energy = "RECTANGLE", 0.8, 2.0, 25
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

# ---------------- camera: inside, eye level, slow dolly over the whole timeline ----------------
cd = bpy.data.cameras.new("cam")
cd.lens, cd.sensor_width, cd.shift_y = 14, 36, -0.04   # interior-photographer wide lens: floor and ceiling both in frame
cam = bpy.data.objects.new("cam", cd)
KEYS = [(0.0, 1.50, 0.25, -2), (0.26, 1.45, 0.35, 0), (0.40, 1.35, 0.75, 4), (0.58, 1.40, 0.55, 0),
        (0.72, 1.70, 0.65, -8), (0.90, 1.65, 0.45, -6), (1.0, 1.50, 0.25, -2)]   # (P, x, y, yaw deg) – slow dolly
for (pa, *ka), (pb, *kb) in zip(KEYS, KEYS[1:]):
    if pa <= P <= pb:
        t = (P - pa) / (pb - pa)
        t = t * t * (3 - 2 * t)
        cx_, cy_, yaw = (a_ + (b_ - a_) * t for a_, b_ in zip(ka, kb))
cam.location = (cx_, cy_, 1.5)
cam.rotation_euler = (half, 0, math.radians(yaw))
scene.collection.objects.link(cam)
scene.camera = cam

# ---------------- collision check: nothing may poke through the finished wall/floor surfaces ----------------
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
problems = []
for ob in scene.objects:
    if ob.type != "MESH" or ob.name in STATIC or ob.hide_render:
        continue
    ev = ob.evaluated_get(deps)
    pts = [ev.matrix_world @ Vector(c) for c in ev.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    if lo.x < -1e-4 or hi.x > W + 1e-4 or hi.y > D + 1e-4 or lo.z < -1e-4 or hi.z > H + 1e-4:
        problems.append(f"{ob.name} outside room {tuple(round(v, 3) for v in lo)}..{tuple(round(v, 3) for v in hi)}")
print("COLLISIONS", len(problems))
for p_ in problems[:20]:
    print("  ", p_)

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
vs.exposure = -0.1
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT
t0 = time.time()
bpy.ops.render.render(write_still=True)
print(f"RENDER_SECONDS {time.time() - t0:.1f} P={P} samples={SAMPLES} res={RES}")
