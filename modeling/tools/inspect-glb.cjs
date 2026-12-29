const fs = require('fs');
const file = process.argv[2];
const buf = fs.readFileSync(file);
if (buf.toString('ascii', 0, 4) !== 'glTF') throw new Error('Not a GLB');
const version = buf.readUInt32LE(4);
let offset = 12;
let json = null;
while (offset < buf.length) {
  const len = buf.readUInt32LE(offset);
  const type = buf.toString('ascii', offset + 4, offset + 8);
  if (type === 'JSON') json = JSON.parse(buf.toString('utf8', offset + 8, offset + 8 + len));
  offset += 8 + len;
}
if (!json) throw new Error('No JSON chunk');
const nodes = json.nodes || [];
const bones = nodes.filter(n => n.mesh === undefined && (n.children || n.translation || n.rotation || n.scale || n.matrix));
const skins = json.skins || [];
const joints = new Set();
for (const s of skins) for (const j of s.joints || []) joints.add(j);
const meshes = json.meshes || [];
let primitives = 0;
let vertices = 0;
let triangles = 0;
for (const m of meshes) for (const p of m.primitives || []) {
  primitives++;
  const acc = p.attributes?.POSITION;
  if (acc !== undefined) vertices += json.accessors[acc]?.count || 0;
  if (p.indices !== undefined) triangles += (json.accessors[p.indices]?.count || 0) / 3;
}
console.log(JSON.stringify({
  file,
  gltfVersion: version,
  generator: json.asset?.generator,
  nodes: nodes.length,
  meshes: meshes.length,
  primitives,
  vertices,
  triangles: Math.round(triangles),
  materials: (json.materials || []).map(m => m.name),
  images: (json.images || []).map(i => ({name:i.name,mime:i.mimeType,bufferView:i.bufferView})),
  skins: skins.map(s => ({name:s.name,joints:(s.joints||[]).length})),
  jointNames: [...joints].slice(0, 90).map(i => nodes[i]?.name),
  animations: (json.animations || []).map(a => ({name:a.name,channels:a.channels?.length,samplers:a.samplers?.length}))
}, null, 2));
