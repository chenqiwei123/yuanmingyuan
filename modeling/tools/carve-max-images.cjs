const fs = require('fs');
const path = require('path');
const file = process.argv[2];
const outDir = process.argv[3];
if (!file || !outDir) { console.error('Usage: node carve-max-images.cjs file.max outDir'); process.exit(2); }
fs.mkdirSync(outDir, {recursive:true});
const buf = fs.readFileSync(file);
const images = [];
function findAll(sig) {
  const positions = [];
  let from = 0;
  while (true) {
    const i = buf.indexOf(sig, from);
    if (i < 0) break;
    positions.push(i);
    from = i + 1;
  }
  return positions;
}
for (const start of findAll(Buffer.from([0xFF,0xD8,0xFF]))) {
  let end = buf.indexOf(Buffer.from([0xFF,0xD9]), start + 3);
  if (end < 0) continue;
  end += 2;
  const size = end - start;
  if (size >= 20 * 1024 && size <= 30 * 1024 * 1024) images.push({type:'jpg', start, end, size});
}
for (const start of findAll(Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]))) {
  const iend = buf.indexOf(Buffer.from('IEND', 'ascii'), start);
  if (iend < 0) continue;
  const end = Math.min(buf.length, iend + 8);
  const size = end - start;
  if (size >= 20 * 1024 && size <= 30 * 1024 * 1024) images.push({type:'png', start, end, size});
}
images.sort((a,b)=>b.size-a.size);
const chosen = [];
const seenRanges = [];
for (const img of images) {
  if (chosen.length >= 24) break;
  if (seenRanges.some(r => img.start < r.end && img.end > r.start)) continue;
  seenRanges.push({start:img.start,end:img.end});
  chosen.push(img);
}
const base = path.basename(file).replace(/[^A-Za-z0-9_-]/g,'_');
chosen.forEach((img,i)=>{
  const name = `${base}-${String(i).padStart(2,'0')}-${(img.size/1024).toFixed(0)}k.${img.type}`;
  fs.writeFileSync(path.join(outDir,name), buf.subarray(img.start,img.end));
});
console.log(JSON.stringify({file, candidates:images.length, saved:chosen.map(i=>({type:i.type,kb:Math.round(i.size/1024),start:i.start}))}, null, 2));
