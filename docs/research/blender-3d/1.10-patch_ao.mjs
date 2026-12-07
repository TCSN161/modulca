// 1.10 — swap the AO image inside a finished GLB, nothing else.
// usage: node 1.10-patch_ao.mjs <in.glb> <ao.png> [out.glb]   (out defaults to in)
// Re-encodes the PNG from 1.10-rebake_ao.py as WebP (EXT_texture_webp, like gltf-transform)
// and rebuilds the BIN chunk: other bufferViews (meshopt-compressed or not) keep their bytes,
// only their offsets move. Geometry, UVs, materials stay identical.
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const sharp = require("sharp");

const [inPath, pngPath, outPath = inPath] = process.argv.slice(2);
const b = fs.readFileSync(inPath);
if (b.readUInt32LE(0) !== 0x46546c67) throw new Error("not a GLB");
const jLen = b.readUInt32LE(12);
const j = JSON.parse(b.subarray(20, 20 + jLen).toString());
const binHdr = 20 + jLen;
const bin = b.subarray(binHdr + 8, binHdr + 8 + b.readUInt32LE(binHdr));

const aoImgs = new Set();
for (const m of j.materials ?? []) {
  if (!m.occlusionTexture) continue;
  const t = j.textures[m.occlusionTexture.index];
  aoImgs.add(t.extensions?.EXT_texture_webp?.source ?? t.source);
}
if (aoImgs.size !== 1) throw new Error(`expected 1 AO image, got ${aoImgs.size}`);
const img = j.images[[...aoImgs][0]];
const isWebp = img.mimeType === "image/webp";
const enc = isWebp
  ? await sharp(pngPath).greyscale().median(3).webp({ quality: 80 }).toBuffer() // median: bake noise off, edges kept (~11 KB)
  : await sharp(pngPath).greyscale().png().toBuffer();

// every slice of buffer 0: plain bufferViews and meshopt payloads
const segs = [];
j.bufferViews.forEach((bv, i) => {
  const ext = bv.extensions?.EXT_meshopt_compression;
  if (ext && ext.buffer === 0) segs.push({ i, ext: true, off: ext.byteOffset ?? 0, len: ext.byteLength });
  else if (bv.buffer === 0) segs.push({ i, ext: false, off: bv.byteOffset ?? 0, len: bv.byteLength });
});
segs.sort((a, c) => a.off - c.off);
const parts = [];
let pos = 0;
for (const s of segs) {
  const bytes = s.i === img.bufferView && !s.ext ? enc : bin.subarray(s.off, s.off + s.len);
  const pad = (4 - (pos % 4)) % 4;
  if (pad) { parts.push(Buffer.alloc(pad)); pos += pad; }
  const bv = j.bufferViews[s.i];
  if (s.ext) { bv.extensions.EXT_meshopt_compression.byteOffset = pos; }
  else { bv.byteOffset = pos; bv.byteLength = bytes.length; }
  parts.push(bytes); pos += bytes.length;
}
const padEnd = (4 - (pos % 4)) % 4;
if (padEnd) parts.push(Buffer.alloc(padEnd));
const newBin = Buffer.concat(parts);
j.buffers[0].byteLength = pos;

let js = Buffer.from(JSON.stringify(j));
js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
const out = Buffer.alloc(12 + 8 + js.length + 8 + newBin.length);
out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(out.length, 8);
out.writeUInt32LE(js.length, 12); out.writeUInt32LE(0x4e4f534a, 16); js.copy(out, 20);
const o2 = 20 + js.length;
out.writeUInt32LE(newBin.length, o2); out.writeUInt32LE(0x004e4942, o2 + 4); newBin.copy(out, o2 + 8);
fs.writeFileSync(outPath, out);
console.log(`${inPath.split(/[\/]/).pop()}: AO ${img.name} ${bin.length}→${newBin.length} bytes bin, file ${b.length}→${out.length}`);
