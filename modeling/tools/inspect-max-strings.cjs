const fs = require('fs');
const file = process.argv[2];
if (!file) { console.error('Usage: node inspect-max-strings.cjs file.max'); process.exit(2); }
const buf = fs.readFileSync(file);
const ascii = buf.toString('latin1');
const utf16 = buf.toString('utf16le');
const patterns = [
  /[A-Za-z0-9_\-./\\:]+\.(?:jpg|jpeg|png|tga|tif|tiff|dds|exr|hdr|fbx|obj|max|mat)/gi,
  /[\u4e00-\u9fffA-Za-z0-9_\-]{2,40}(?:人|女|男|衣|裙|袍|发|头|建筑|殿|亭|廊|桥|船|树|石|桌|椅|灯|门|窗|墙|瓦|水|喷泉|动物|鸟|鱼)[\u4e00-\u9fffA-Za-z0-9_\-]{0,40}/g,
  /(?:girl|woman|man|male|female|character|people|person|rig|bone|walk|run|idle|qing|chinese|ancient|palace|temple|house|tree|boat|lamp|chair|table)[A-Za-z0-9_\-./\\:]{0,80}/gi
];
const found = new Map();
for (const text of [ascii, utf16]) {
  for (const re of patterns) {
    for (const m of text.matchAll(re)) {
      const value = m[0].trim();
      if (value.length < 3 || /^[A-Z]:\\Windows|Microsoft|Adobe|Autodesk\\3ds Max/.test(value)) continue;
      found.set(value, (found.get(value) || 0) + 1);
    }
  }
}
const values = [...found.entries()].sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0])).slice(0,300);
console.log(JSON.stringify({file, mb:(buf.length/1048576).toFixed(1), matches:values}, null, 2));
