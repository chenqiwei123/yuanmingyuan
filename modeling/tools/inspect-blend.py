import bpy
import json
import os
import sys
from mathutils import Vector

result = {
    "file": bpy.data.filepath,
    "objects": [],
    "meshes": [],
    "armatures": [],
    "actions": [],
    "materials": [],
    "images": [],
    "collections": [],
}

for obj in bpy.data.objects:
    item = {
        "name": obj.name,
        "type": obj.type,
        "parent": obj.parent.name if obj.parent else None,
        "visible": not obj.hide_render,
        "location": [round(v, 4) for v in obj.location],
        "scale": [round(v, 4) for v in obj.scale],
        "dimensions": [round(v, 4) for v in obj.dimensions],
    }
    if obj.type == 'MESH':
        item.update({
            "vertices": len(obj.data.vertices),
            "polygons": len(obj.data.polygons),
            "materials": [m.name if m else None for m in obj.data.materials],
            "modifiers": [(m.name, m.type) for m in obj.modifiers],
            "vertex_groups": len(obj.vertex_groups),
            "shape_keys": len(obj.data.shape_keys.key_blocks) if obj.data.shape_keys else 0,
        })
    if obj.type == 'ARMATURE':
        item["bones"] = len(obj.data.bones)
    result["objects"].append(item)

for mesh in bpy.data.meshes:
    result["meshes"].append({
        "name": mesh.name,
        "vertices": len(mesh.vertices),
        "polygons": len(mesh.polygons),
        "materials": [m.name if m else None for m in mesh.materials],
    })

for arm in bpy.data.armatures:
    result["armatures"].append({
        "name": arm.name,
        "bones": len(arm.bones),
        "bone_names": [b.name for b in arm.bones][:120],
    })

for action in bpy.data.actions:
    result["actions"].append({
        "name": action.name,
        "frame_range": [round(action.frame_range[0], 2), round(action.frame_range[1], 2)],
        "fcurves": len(action.fcurves),
    })

for mat in bpy.data.materials:
    textures = []
    if mat.use_nodes:
        for node in mat.node_tree.nodes:
            if node.type == 'TEX_IMAGE' and node.image:
                textures.append({
                    "name": node.image.name,
                    "filepath": node.image.filepath,
                    "size": list(node.image.size),
                    "packed": bool(node.image.packed_file),
                })
    result["materials"].append({"name": mat.name, "textures": textures})

for image in bpy.data.images:
    result["images"].append({
        "name": image.name,
        "filepath": image.filepath,
        "size": list(image.size),
        "packed": bool(image.packed_file),
        "source": image.source,
    })

for col in bpy.data.collections:
    result["collections"].append({"name": col.name, "objects": len(col.objects)})

print("BLEND_INSPECT_JSON_BEGIN")
print(json.dumps(result, ensure_ascii=False, indent=2))
print("BLEND_INSPECT_JSON_END")
