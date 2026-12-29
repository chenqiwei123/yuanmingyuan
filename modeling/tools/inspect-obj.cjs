const fs = require('fs');
const file = process.argv[2];
if (!file) { console.error('Usage: node inspect-obj.cjs model.obj'); process.exit(2); }
const text = fs.readFileSync(file, 'utf8');
const lines = text.split(/\r?\n/);
const counts = {v:0, vt:0, vn:0, f:0, o:0, g:0, usemtl:0};
const objects = [];
const materials = new Set();
let current = null;
for (const line of lines) {
  const parts = line.trim().split(/\s+/);
  const key = parts[0];
  if (key in counts) counts[key]++;
  if (key === 'o' || key === 'g') {
    current = {type:key, name:parts.slice(1).join(' '), faces:0, materials:new Set()};
    objects.push(current);
  }
  if (key === 'usemtl') {
    materials.add(parts[1]);
    if (current) current.materials.add(parts[1]);
  }
  if (key === 'f' && current) current.faces++;
}
const mtlPath = file.replace(/\.obj$/i, '.mtl');
let mtl = null;
if (fs.existsSync(mtlPath)) {
  const mtlText = fs.readFileSync(mtlPath, 'utf8');
  const refs = [...mtlText.matchAll(/^map_\w+\s+(.+)$/gim)].map(m => m[1].trim());
  mtl = {path:mtlPath, bytes:fs.statSync(mtlPath).size, textureRefs:refs};
}
console.log(JSON.stringify({
  file, bytes:fs.statSync(file).size, counts,
  materials:[...materials],
  objects:objects.slice(0,100).map(o=>({...o, materials:[...o.materials]})),
  mtl
}, null, 2));
