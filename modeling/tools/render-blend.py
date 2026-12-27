import bpy
import sys
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out_path = args[0] if args else r'D:\code\AI\yuanmingyuan\qa\asset-preview.png'
frame = int(args[1]) if len(args) > 1 else 1

scene = bpy.context.scene
scene.frame_set(frame)

# Hide rig controller widgets; keep character meshes and deform bones.
for obj in scene.objects:
    low = obj.name.lower()
    if low.startswith('cs_') or obj.type in {'EMPTY', 'ARMATURE'}:
        obj.hide_render = True
    if obj.type == 'MESH':
        if low.startswith('cs_'):
            obj.hide_viewport = True
        else:
            obj.hide_render = False
            obj.hide_viewport = False

bpy.context.view_layer.update()
meshes = [o for o in scene.objects if o.type == 'MESH' and not o.hide_render and not o.name.lower().startswith('cs_')]
if not meshes:
    meshes = [o for o in scene.objects if o.type == 'MESH']

mins = Vector((1e9, 1e9, 1e9))
maxs = Vector((-1e9, -1e9, -1e9))
for obj in meshes:
    for corner in obj.bound_box:
        p = obj.matrix_world @ Vector(corner)
        for i in range(3):
            mins[i] = min(mins[i], p[i])
            maxs[i] = max(maxs[i], p[i])
height = max(maxs.z - mins.z, 0.001)
center = (mins + maxs) * 0.5
center.z = mins.z + height * 0.5

world = bpy.data.worlds.new('PreviewWorld') if not scene.world else scene.world
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.76, 0.80, 0.84, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.75

def area(name, loc, energy, size, color):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy * max(1.0, (height / 1.6) ** 2)
    data.shape = 'DISK'
    data.size = size * max(1.0, height / 1.6)
    data.color = color
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (center - obj.location).to_track_quat('-Z', 'Y').to_euler()

area('Key', center + Vector((2.4, -3.4, 2.8)), 950, 3.2, (1, .91, .82))
area('Fill', center + Vector((-2.4, -1.8, 1.7)), 430, 2.8, (.78, .88, 1))
area('Rim', center + Vector((.8, 2.2, 2.4)), 700, 2.2, (1, .86, .68))

cam_data = bpy.data.cameras.new('PreviewCamera')
cam = bpy.data.objects.new('PreviewCamera', cam_data)
scene.collection.objects.link(cam)
cam.location = center + Vector((0, -height * 2.55, height * .18))
cam.rotation_euler = (center + Vector((0, 0, height * .03)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam_data.lens = 62
cam_data.clip_start = 0.01
cam_data.clip_end = max(100000, height * 100)
scene.camera = cam

scene.render.engine = 'CYCLES'
scene.cycles.samples = 40
scene.cycles.use_denoising = True
scene.render.resolution_x = 760
scene.render.resolution_y = 1000
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = out_path
scene.view_settings.view_transform = 'AgX'
try:
    scene.view_settings.look = 'AgX - Medium High Contrast'
except TypeError:
    pass
bpy.ops.render.render(write_still=True)
print('RENDERED', out_path)
