#!/usr/bin/env node
// Remove mesh primitives whose material names match a regex. Buffer views are
// left in the BIN chunk; this only rewrites JSON and preserves all animations.
const fs = require('fs');

const [input, output, pattern = 'parcel'] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node clean-glb.cjs input.glb output.glb [name-regex]');
  process.exit(2);
}

const source = fs.readFileSync(input);
if (source.toString('ascii', 0, 4) !== 'glTF') throw new Error('Input is not a GLB');

let offset = 12;
let jsonChunk = null;
let binChunk = null;
while (offset < source.length) {
  const length = source.readUInt32LE(offset);
  const type = source.toString('ascii', offset + 4, offset + 8);
  const start = offset + 8;
  if (type === 'JSON') jsonChunk = source.subarray(start, start + length);
  if (type === 'BIN\0') binChunk = source.subarray(start, start + length);
  offset = start + length;
}
if (!jsonChunk) throw new Error('GLB has no JSON chunk');

const gltf = JSON.parse(jsonChunk.toString('utf8'));
const re = new RegExp(pattern, 'i');
const materialName = index => gltf.materials?.[index]?.name || '';
let removed = 0;
let kept = 0;
const removedMaterials = new Set();

for (const mesh of gltf.meshes || []) {
  const before = mesh.primitives?.length || 0;
  mesh.primitives = (mesh.primitives || []).filter(primitive => {
    const name = materialName(primitive.material);
    if (re.test(name)) {
      removed++;
      removedMaterials.add(name);
      return false;
    }
    kept++;
    return true;
  });
  if (!mesh.primitives.length) {
    throw new Error(`Mesh ${mesh.name || ''} would have no primitives after filtering`);
  }
  if (before !== mesh.primitives.length) {
    console.log(`${mesh.name || 'mesh'}: ${before} -> ${mesh.primitives.length}`);
  }
}

const jsonText = JSON.stringify(gltf);
const jsonBuffer = Buffer.from(jsonText, 'utf8');
const jsonPadding = (4 - (jsonBuffer.length % 4)) % 4;
const paddedJson = Buffer.concat([jsonBuffer, Buffer.alloc(jsonPadding, 0x20)]);
const binPadding = binChunk ? (4 - (binChunk.length % 4)) % 4 : 0;
const paddedBin = binChunk ? Buffer.concat([binChunk, Buffer.alloc(binPadding, 0)]) : null;
const totalLength = 12 + 8 + paddedJson.length + (paddedBin ? 8 + paddedBin.length : 0);
const header = Buffer.alloc(12);
header.write('glTF', 0, 'ascii');
header.writeUInt32LE(2, 4);
header.writeUInt32LE(totalLength, 8);
const jsonHeader = Buffer.alloc(8);
jsonHeader.writeUInt32LE(paddedJson.length, 0);
jsonHeader.write('JSON', 4, 'ascii');
const parts = [header, jsonHeader, paddedJson];
if (paddedBin) {
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(paddedBin.length, 0);
  binHeader.write('BIN\0', 4, 'ascii');
  parts.push(binHeader, paddedBin);
}
fs.mkdirSync(require('path').dirname(output), {recursive: true});
fs.writeFileSync(output, Buffer.concat(parts));
console.log(JSON.stringify({output, removed, kept, removedMaterials: [...removedMaterials], bytes: totalLength}, null, 2));
