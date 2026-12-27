const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.inspect.log'))) {
  const text = fs.readFileSync(path.join(dir, file), 'utf8');
  const start = text.indexOf('BLEND_INSPECT_JSON_BEGIN');
  const end = text.indexOf('BLEND_INSPECT_JSON_END');
  console.log('\n=== ' + file + ' ===');
  if (start < 0 || end < 0) {
    console.log(text.slice(-2000));
    continue;
  }
  try {
    const json = JSON.parse(text.slice(start + 25, end).trim());
    console.log(JSON.stringify({
      file: json.file,
      objects: json.objects.map(o => ({name:o.name,type:o.type,verts:o.vertices,polys:o.polygons,bones:o.bones,shapeKeys:o.shape_keys,modifiers:o.modifiers,parent:o.parent,dim:o.dimensions})),
      armatures: json.armatures.map(a => ({name:a.name,bones:a.bones,sample:a.bone_names.slice(0,25)})),
      actions: json.actions,
      materials: json.materials.map(m => ({name:m.name,textures:m.textures})),
      images: json.images.map(i => ({name:i.name,path:i.filepath,size:i.size,packed:i.packed,source:i.source})),
      collections: json.collections
    }, null, 2));
  } catch (e) {
    console.log('PARSE_ERROR', e.message);
    console.log(text.slice(start, start + 3000));
  }
}
const objPath = path.join(dir, 'obj-inspect.json');
if (fs.existsSync(objPath)) console.log('\n=== OBJ ===\n' + fs.readFileSync(objPath, 'utf8'));
