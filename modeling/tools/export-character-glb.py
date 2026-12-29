import bpy
import os
import sys

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out_path = args[0]

scene = bpy.context.scene
for obj in bpy.data.objects:
    obj.select_set(False)

# Keep renderable character geometry and its armature. Rigify cs_* objects are
# controller shapes/widgets and must not be exported as visible meshes.
keep = []
for obj in scene.objects:
    low = obj.name.lower()
    if low.startswith('cs_'):
        continue
    if obj.type in {'MESH', 'ARMATURE'}:
        obj.hide_render = False
        obj.hide_viewport = False
        obj.select_set(True)
        keep.append(obj)

if not keep:
    raise RuntimeError('No exportable mesh/armature objects')

active_mesh = next((o for o in keep if o.type == 'MESH'), keep[0])
bpy.context.view_layer.objects.active = active_mesh

os.makedirs(os.path.dirname(out_path), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format='GLB',
    use_selection=True,
    export_apply=False,
    export_yup=True,
    export_texcoords=True,
    export_normals=True,
    export_tangents=False,
    export_materials='EXPORT',
    export_image_format='AUTO',
    export_animations=False,
    export_skins=True,
    export_morph=True,
    export_cameras=False,
    export_lights=False,
)
print('EXPORTED_GLB', out_path, os.path.getsize(out_path))
print('EXPORT_OBJECTS', [(o.name, o.type, len(o.data.vertices) if o.type == 'MESH' else len(o.data.bones)) for o in keep[:30]])
