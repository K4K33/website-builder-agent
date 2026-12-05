"""Spike R2: one photoreal test frame with Blender Cycles (bpy), camera inside the room at eye level.

Run: <venv>/bin/python demos/spike/r2/render_test.py OUT.png [samples]
No downloaded assets yet (Poly Haven / ambientCG hosts are not reachable from this environment):
materials are procedural Cycles node setups, fixtures are subdivision-surface models built here.
"""
import math
import os
import sys
import time

import bpy  # noqa: I001 – bpy must be imported before bmesh
import bmesh

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/r2.png"
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 128
ASSETS = os.environ.get("KAURIVO_ASSETS", "")   # Poly Haven CC0 files, see docs/ASSETS.md
W, D, H = 2.4, 2.1, 2.5          # room: x width, y depth (back wall at y=D), z height

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---------- helpers ----------
def mat(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    build(nt, bsdf)
    return m


def principled(color, rough, metal=0.0, **kw):
    def build(nt, b):
        b.inputs["Base Color"].default_value = (*color, 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        for k, v in kw.items():
            b.inputs[k].default_value = v
    return build


def tiles(tw, th, c1, c2, grout, rough, mortar=0.003, noise_scale=6.0):
    """Tile pattern in object space (metres): colour variation per tile, grout, bump, roughness."""
    def build(nt, b):
        N, L = nt.nodes, nt.links
        co = N.new("ShaderNodeTexCoord")
        br = N.new("ShaderNodeTexBrick")
        br.offset = 0.0
        br.inputs["Scale"].default_value = 1.0
        br.inputs["Brick Width"].default_value = tw
        br.inputs["Row Height"].default_value = th
        br.inputs["Mortar Size"].default_value = mortar
        br.inputs["Mortar Smooth"].default_value = 0.4
        br.inputs["Color1"].default_value = (*c1, 1)
        br.inputs["Color2"].default_value = (*c2, 1)
        br.inputs["Mortar"].default_value = (*grout, 1)
        L.new(co.outputs["Object"], br.inputs["Vector"])
        nz = N.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = noise_scale
        nz.inputs["Detail"].default_value = 8
        L.new(co.outputs["Object"], nz.inputs["Vector"])
        mix = N.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "OVERLAY"
        mix.inputs["Factor"].default_value = 0.12
        L.new(br.outputs["Color"], mix.inputs["A"])
        L.new(nz.outputs["Color"], mix.inputs["B"])
        L.new(mix.outputs["Result"], b.inputs["Base Color"])
        rr = N.new("ShaderNodeMapRange")
        rr.inputs["To Min"].default_value = rough
        rr.inputs["To Max"].default_value = 0.9
        L.new(br.outputs["Fac"], rr.inputs["Value"])
        L.new(rr.outputs["Result"], b.inputs["Roughness"])
        bump = N.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.6
        bump.inputs["Distance"].default_value = 0.002
        inv = N.new("ShaderNodeMath")
        inv.operation = "SUBTRACT"
        inv.inputs[0].default_value = 1.0
        L.new(br.outputs["Fac"], inv.inputs[1])
        L.new(inv.outputs["Value"], bump.inputs["Height"])
        L.new(bump.outputs["Normal"], b.inputs["Normal"])
        b.inputs["Coat Weight"].default_value = 0.25
        b.inputs["Coat Roughness"].default_value = 0.08
    return build


def wood_build(nt, b):
    """Oak-like grain: noise stretched along the board (x), plus a slower figure layer."""
    N, L = nt.nodes, nt.links
    co = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.6, 45, 45)
    L.new(co.outputs["Object"], mp.inputs["Vector"])
    grain = N.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 2.0
    grain.inputs["Detail"].default_value = 10
    grain.inputs["Distortion"].default_value = 0.4
    L.new(mp.outputs["Vector"], grain.inputs["Vector"])
    figure = N.new("ShaderNodeTexNoise")
    figure.inputs["Scale"].default_value = 3.0
    L.new(co.outputs["Object"], figure.inputs["Vector"])
    mix = N.new("ShaderNodeMix")
    mix.inputs["Factor"].default_value = 0.35
    L.new(grain.outputs["Fac"], mix.inputs["A"])
    L.new(figure.outputs["Fac"], mix.inputs["B"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (0.30, 0.19, 0.10, 1)
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[1].color = (0.55, 0.38, 0.23, 1)
    L.new(mix.outputs["Result"], ramp.inputs["Fac"])
    L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.5
    bump = N.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.15
    L.new(grain.outputs["Fac"], bump.inputs["Height"])
    L.new(bump.outputs["Normal"], b.inputs["Normal"])


def img(name, prefix, size_m, box=False, coat=0.0, rough_mul=1.0, tint=None):
    """PBR material from Poly Haven maps (diff/nor_gl/rough) in object space at real-world size."""
    def build(nt, b):
        N, L = nt.nodes, nt.links
        co = N.new("ShaderNodeTexCoord")
        mp = N.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / size_m,) * 3
        L.new(co.outputs["Object"], mp.inputs["Vector"])
        def tex(kind, srgb):
            t = N.new("ShaderNodeTexImage")
            t.image = bpy.data.images.load(f"{ASSETS}/{prefix}_{kind}_2k.jpg")
            t.image.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
            if box:
                t.projection = "BOX"
                t.projection_blend = 0.15
            L.new(mp.outputs["Vector"], t.inputs["Vector"])
            return t
        diff = tex("diff", True).outputs["Color"]
        if tint:   # keep the texture's structure, replace its colour
            hs = N.new("ShaderNodeHueSaturation")
            hs.inputs["Saturation"].default_value = 0.0
            L.new(diff, hs.inputs["Color"])
            mx = N.new("ShaderNodeMix")
            mx.data_type = "RGBA"
            mx.blend_type = "MULTIPLY"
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


def obj_from_bm(name, bm, material, subsurf=0, bevel=0.0, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.data.materials.append(material)
    if bevel:
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 4
    if subsurf:
        m = ob.modifiers.new("sub", "SUBSURF")
        m.levels = m.render_levels = subsurf
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def box(name, size, loc, material, bevel=0.0, subsurf=0, taper_front=1.0, taper_bottom=1.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        if v.co.y < 0 and taper_front != 1.0:      # front (-y) narrower: toilet bowl shape
            v.co.x *= taper_front
        if v.co.z < 0 and taper_bottom != 1.0:     # narrower towards the floor
            v.co.x *= taper_bottom
            v.co.y *= 0.5 + taper_bottom / 2
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
        v.co.x += loc[0]
        v.co.y += loc[1]
        v.co.z += loc[2]
    return obj_from_bm(name, bm, material, subsurf, bevel, smooth=bool(subsurf or bevel))


def plane(name, w, h, material, loc, rot):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in bm.verts:
        v.co.x *= w
        v.co.y *= h
    ob = obj_from_bm(name, bm, material, smooth=False)
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def cyl(name, r, depth, loc, material, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=r, radius2=r, depth=depth)
    ob = obj_from_bm(name, bm, material)
    ob.location = loc
    ob.rotation_euler = rot
    m = ob.modifiers.new("bevel", "BEVEL")
    m.width = min(r * 0.3, 0.003)
    m.segments = 3
    m.limit_method = "ANGLE"
    return ob


# ---------- materials ----------
M_wall = mat("wall_tiles", tiles(0.6, 0.3, (0.74, 0.72, 0.68), (0.69, 0.67, 0.63), (0.52, 0.51, 0.48), 0.14))
M_floor = mat("floor_tiles", tiles(0.3, 0.3, (0.20, 0.20, 0.21), (0.17, 0.17, 0.18), (0.12, 0.12, 0.12), 0.45, 0.004, 14))
M_ceiling = mat("ceiling", principled((0.86, 0.86, 0.85), 0.9))
M_ceramic = mat("ceramic", principled((0.92, 0.92, 0.91), 0.08, **{"Coat Weight": 0.6, "Coat Roughness": 0.03}))
M_chrome = mat("chrome", principled((0.95, 0.95, 0.95), 0.08, 1.0))       # metal: colour = reflectance, no diffuse
M_brushed = mat("brushed", principled((0.75, 0.75, 0.74), 0.3, 1.0))
M_black = mat("black_metal", principled((0.03, 0.03, 0.035), 0.35, 0.8))
M_glass = mat("glass", principled((1, 1, 1), 0.0, **{"Transmission Weight": 1.0, "IOR": 1.5}))
M_mirror = mat("mirror", principled((0.92, 0.93, 0.93), 0.02, 1.0))
M_quartz = mat("quartz", principled((0.88, 0.87, 0.85), 0.22, **{"Coat Weight": 0.3}))
M_wood = mat("wood", wood_build)
M_towel = mat("towel", principled((0.30, 0.36, 0.30), 1.0, **{"Sheen Weight": 0.8, "Sheen Roughness": 0.6}))
M_mat = mat("bathmat", principled((0.55, 0.53, 0.49), 1.0, **{"Sheen Weight": 0.6}))
M_led = mat("led", principled((1, 1, 1), 0.5, **{"Emission Color": (1.0, 0.78, 0.55, 1), "Emission Strength": 12.0}))
M_shadow_gap = mat("gap", principled((0.02, 0.02, 0.02), 0.9))

if ASSETS:
    M_wall = img("wall_tiles_ph", "long_white_tiles", 1.27, coat=0.2, rough_mul=0.8)
    M_floor = img("floor_tiles_ph", "large_floor_tiles_02", 1.5)
    M_wood = img("oak_ph", "oak_veneer_01", 1.83, box=True)
    M_towel = img("terry_ph", "terry_cloth", 0.37, tint=(1.6, 1.55, 1.45))

# ---------- room ----------
half = math.pi / 2
plane("floor", W, D, M_floor, (W / 2, D / 2, 0), (0, 0, 0))
plane("ceiling", W, D, M_ceiling, (W / 2, D / 2, H), (math.pi, 0, 0))
plane("back", W, H, M_wall, (W / 2, D, H / 2), (half, 0, math.pi))
# front wall with a doorway (0.8 x 2.05 m) behind the camera: daylight from the HDRI comes in through it
plane("front_l", 0.3, H, M_wall, (0.15, 0, H / 2), (half, 0, 0))
plane("front_r", W - 1.1, H, M_wall, (1.1 + (W - 1.1) / 2, 0, H / 2), (half, 0, 0))
plane("front_top", 0.8, H - 2.05, M_wall, (0.7, 0, 2.05 + (H - 2.05) / 2), (half, 0, 0))
plane("left", D, H, M_wall, (0, D / 2, H / 2), (half, 0, -half))
plane("right", D, H, M_wall, (W, D / 2, H / 2), (half, 0, half))

# ---------- shower (left) ----------
cyl("riser", 0.011, 1.1, (0.42, D - 0.045, 1.55), M_chrome)
cyl("arm", 0.009, 0.32, (0.42, D - 0.2, 2.12), M_chrome, (half, 0, 0))
cyl("head", 0.125, 0.012, (0.42, D - 0.35, 2.105), M_chrome)
box("mixer", (0.2, 0.05, 0.065), (0.42, D - 0.025, 1.05), M_chrome, bevel=0.012)
box("glass", (0.008, 0.9, 2.0), (0.95, D - 0.45, 1.0), M_glass)
box("glass_bar", (0.012, 0.9, 0.014), (0.95, D - 0.45, 2.0), M_black)
box("drain", (0.7, 0.06, 0.004), (0.45, D - 0.62, 0.002), M_brushed)

# ---------- wall-hung toilet (back wall, centre) ----------
tx = 1.28
box("toilet_body", (0.36, 0.54, 0.3), (tx, D - 0.27, 0.26), M_ceramic, bevel=0.05, taper_front=0.86, taper_bottom=0.86)
box("toilet_lid", (0.37, 0.52, 0.04), (tx, D - 0.27, 0.43), M_ceramic, bevel=0.016, taper_front=0.86)
box("flush_plate", (0.22, 0.012, 0.145), (tx, D - 0.006, 1.02), M_brushed, bevel=0.004)
box("flush_gap", (0.002, 0.014, 0.12), (tx, D - 0.006, 1.02), M_shadow_gap)

# ---------- vanity + vessel basin + mirror + LED (back wall, right) ----------
vx = 1.95
box("cabinet", (0.8, 0.46, 0.42), (vx, D - 0.23, 0.62), M_wood, bevel=0.004)
box("drawer_gap", (0.78, 0.004, 0.004), (vx, D - 0.461, 0.62), M_shadow_gap)
box("top", (0.82, 0.48, 0.02), (vx, D - 0.24, 0.84), M_quartz, bevel=0.003)
bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=0.2)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.001], context="VERTS")
for v in bm.verts:
    v.co.z *= 0.55
basin = obj_from_bm("basin", bm, M_ceramic)
basin.location = (vx, D - 0.25, 0.85 + 0.11)
s = basin.modifiers.new("solid", "SOLIDIFY")
s.thickness = 0.008
s2 = basin.modifiers.new("sub", "SUBSURF")
s2.levels = s2.render_levels = 2
cyl("spout", 0.011, 0.2, (vx, D - 0.1, 1.12), M_chrome, (half, 0, 0))
box("spout_plate", (0.06, 0.01, 0.06), (vx, D - 0.005, 1.12), M_chrome, bevel=0.008)
box("mirror", (0.72, 0.012, 0.85), (vx, D - 0.008, 1.65), M_mirror, bevel=0.06)
box("led", (0.6, 0.01, 0.012), (vx, D - 0.03, 2.12), M_led)

# ---------- towel on rail (right wall), bath mat ----------
cyl("rail", 0.008, 0.5, (W - 0.05, 0.95, 1.3), M_chrome, (half, 0, 0))
bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=40, y_segments=40, size=0.5)
for v in bm.verts:
    x, y = v.co.x, v.co.y
    v.co.x, v.co.y = x * 0.45, y * 0.62
    v.co.z = 0.005 * math.sin(x * 16) + 0.003 * math.sin(y * 9 + x * 3)   # soft hanging folds
towel = obj_from_bm("towel", bm, M_towel)
towel.location = (W - 0.06, 0.95, 1.0)
towel.rotation_euler = (half, 0, half)
sub = towel.modifiers.new("sub", "SUBSURF")
sub.levels = sub.render_levels = 1
box("bathmat", (0.75, 0.48, 0.012), (vx - 0.1, D - 0.85, 0.006), M_mat, bevel=0.005, subsurf=1)

# ---------- light: two ceiling downlights, LED, soft light through the (open) door behind camera ----------
for i, (x, y) in enumerate([(0.75, 1.35), (1.75, 1.0)]):
    ld = bpy.data.lights.new(f"spot{i}", "SPOT")
    ld.energy = 55
    ld.spot_size = math.radians(115)
    ld.spot_blend = 0.9
    ld.shadow_soft_size = 0.04
    ld.color = (1.0, 0.93, 0.85)
    ob = bpy.data.objects.new(f"spot{i}", ld)
    ob.location = (x, y, H - 0.02)
    scene.collection.objects.link(ob)
    cyl(f"downlight{i}", 0.04, 0.004, (x, y, H - 0.001), M_led)
door = bpy.data.lights.new("door", "AREA")
door.shape = "RECTANGLE"
door.size, door.size_y = 0.8, 2.0
door.energy = 20 if ASSETS else 70
door.color = (0.95, 0.97, 1.0)
ob = bpy.data.objects.new("door", door)
ob.location = (1.0, 0.03, 1.05)
ob.rotation_euler = (-half, 0, 0)      # faces +y into the room
scene.collection.objects.link(ob)
scene.world = bpy.data.worlds.new("w")
scene.world.color = (0.02, 0.02, 0.02)
if ASSETS:   # HDRI world, seen and lit through the doorway
    scene.world.use_nodes = True
    wn = scene.world.node_tree
    env = wn.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(f"{ASSETS}/bathroom_2k.hdr")
    wn.links.new(env.outputs["Color"], wn.nodes["Background"].inputs["Color"])
    wn.nodes["Background"].inputs["Strength"].default_value = 1.5
    # CC0 props: basket under the floating vanity, plant in the corner
    for gid, loc in (("wicker_basket_02", (1.95, D - 0.27, 0)), ("potted_plant_02", (W - 0.3, 0.75, 0))):
        bpy.ops.import_scene.gltf(filepath=f"{ASSETS}/{gid}/{gid}_1k.gltf")
        for ob in bpy.context.selected_objects:
            if ob.parent is None:
                ob.location = loc

# ---------- camera: inside, eye level, level horizon (vertical lines stay vertical) ----------
cd = bpy.data.cameras.new("cam")
cd.lens = 17
cd.sensor_width = 36
cd.shift_y = -0.16
cam = bpy.data.objects.new("cam", cd)
cam.location = (1.45, 0.12, 1.5)
cam.rotation_euler = (half, 0, math.radians(-4))
scene.collection.objects.link(cam)
scene.camera = cam

# ---------- render settings ----------
scene.render.engine = "CYCLES"
c = scene.cycles
c.device = "CPU"
c.samples = SAMPLES
c.use_adaptive_sampling = True
c.adaptive_threshold = 0.02
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 8, 4, 4, 8
c.caustics_reflective = c.caustics_refractive = False
c.sample_clamp_indirect = 10
scene.render.threads_mode = "AUTO"
scene.render.resolution_x, scene.render.resolution_y = 1280, 800
scene.render.film_transparent = False
vs = scene.view_settings
vs.view_transform = "AgX"
try:
    vs.look = "AgX - Medium High Contrast"
except TypeError:
    pass
vs.exposure = -0.15 if ASSETS else -0.55
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT

t0 = time.time()
bpy.ops.render.render(write_still=True)
print(f"RENDER_SECONDS {time.time() - t0:.1f} samples={SAMPLES}")
