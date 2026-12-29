import bpy
import json
import sys
import os
import addon_utils

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
max_path, blend_out, json_out = args[0], args[1], args[2]

bpy.ops.wm.read_factory_settings(use_empty=True)
try:
    import io_scene_max
except ImportError:
    extension_root = os.path.expanduser(r'~\AppData\Roaming\Blender Foundation\Blender\4.5\extensions\user_default')
    if extension_root not in sys.path:
        sys.path.insert(0, extension_root)
    import io_scene_max
io_scene_max.register()
try:
    result = bpy.ops.import_scene.max(filepath=max_path)
except Exception as exc:
    result = {'ERROR': repr(exc)}

summary = {
    'max': max_path,
    'result': str(result),
    'objects': [],
    'meshes': 0,
    'vertices': 0,
    'polygons': 0,
    'materials': [],
    'images': [],
}
for obj in bpy.data.objects:
    if obj.type == 'MESH':
        summary['meshes'] += 1
        summary['vertices'] += len(obj.data.vertices)
        summary['polygons'] += len(obj.data.polygons)
        if len(summary['objects']) < 300:
            summary['objects'].append({
                'name': obj.name,
                'verts': len(obj.data.vertices),
                'polys': len(obj.data.polygons),
                'materials': [m.name if m else None for m in obj.data.materials],
                'dimensions': [round(v, 3) for v in obj.dimensions],
            })
for mat in bpy.data.materials:
    textures = []
    if mat.use_nodes:
        for node in mat.node_tree.nodes:
            if node.type == 'TEX_IMAGE' and node.image:
                textures.append({'name': node.image.name, 'path': node.image.filepath, 'packed': bool(node.image.packed_file)})
    summary['materials'].append({'name': mat.name, 'textures': textures})
for image in bpy.data.images:
    if image.source == 'FILE':
        summary['images'].append({'name': image.name, 'path': image.filepath, 'size': list(image.size), 'packed': bool(image.packed_file)})

os.makedirs(os.path.dirname(blend_out), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=blend_out)
with open(json_out, 'w', encoding='utf-8') as f:
    json.dump(summary, f, ensure_ascii=False, indent=2)
print('MAX_IMPORT_SUMMARY', json.dumps({k:v for k,v in summary.items() if k not in {'objects','materials','images'}}, ensure_ascii=False))
print('SAVED_BLEND', blend_out)
