import bpy
import math
import sys
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
glb_path = args[0] if args else r'D:\code\AI\yuanmingyuan\assets\avatar\qing-visitor.glb'
out_path = args[1] if len(args) > 1 else r'D:\code\AI\yuanmingyuan\qa\ara-preview.png'
frame = int(args[2]) if len(args) > 2 else None

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
    for block in list(datablocks):
        if block.users == 0:
            datablocks.remove(block)

bpy.ops.import_scene.gltf(filepath=glb_path)
if frame is None:
    for obj in bpy.context.scene.objects:
        if obj.animation_data:
            obj.animation_data_clear()
for obj in bpy.context.scene.objects:
    if 'parcel' in obj.name.lower():
        obj.hide_render = True
        obj.hide_viewport = True

bpy.context.scene.frame_set(frame or 1)
bpy.context.view_layer.update()

# Normalize imported dimensions and put feet at z=0.
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.hide_render]
if meshes:
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for obj in meshes:
        for corner in obj.bound_box:
            p = obj.matrix_world @ Vector(corner)
            for i in range(3):
                mins[i] = min(mins[i], p[i])
                maxs[i] = max(maxs[i], p[i])
    height = maxs.z - mins.z
    scale = 1.62 / max(height, 0.001)
    root = bpy.data.objects.new('NormalizedRoot', None)
    bpy.context.scene.collection.objects.link(root)
    for obj in list(bpy.context.scene.objects):
        if obj != root and obj.parent is None:
            obj.parent = root
    root.scale = (scale, scale, scale)
    root.location.z = -mins.z * scale

world = bpy.data.worlds.new('PreviewWorld')
bpy.context.scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.78, 0.82, 0.86, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.7

def area(name, location, energy, size, color):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy
    data.shape = 'DISK'
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    return obj

key = area('Key', (2.4, -3.2, 3.0), 850, 3.0, (1.0, 0.91, 0.82))
fill = area('Fill', (-2.2, -1.4, 1.8), 420, 2.5, (0.78, 0.88, 1.0))
rim = area('Rim', (0.8, 2.0, 2.5), 650, 2.0, (1.0, 0.86, 0.68))

cam_data = bpy.data.cameras.new('Camera')
cam = bpy.data.objects.new('Camera', cam_data)
bpy.context.collection.objects.link(cam)
cam.location = (0.0, -3.05, 1.28)
target = Vector((0, 0, 0.88))
direction = target - Vector(cam.location)
cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
cam_data.lens = 70
cam_data.sensor_width = 36
bpy.context.scene.camera = cam

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.render.resolution_x = 760
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = out_path
scene.render.film_transparent = False
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.ops.render.render(write_still=True)
print('RENDERED', out_path)
