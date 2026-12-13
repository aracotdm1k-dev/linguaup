// Dependency-free 256x256 PNG icon generator (rounded green tile with "EA" blocks)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const N = 256, px = Buffer.alloc(N * N * 4);
const inRound = (x, y, r) => {
  const cx = Math.min(Math.max(x, r), N - 1 - r), cy = Math.min(Math.max(y, r), N - 1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};
const rect = (x, y, a, b, c, d) => x >= a && x < c && y >= b && y < d;
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  let c = [0, 0, 0, 0];
  if (inRound(x, y, 48)) {
    c = [18, 28, 24, 255];
    const t = y / N; c = [Math.round(18 + 10 * t), Math.round(32 + 10 * t), Math.round(26 + 8 * t), 255];
    // "E"
    if (rect(x, y, 52, 70, 76, 186) || rect(x, y, 52, 70, 122, 92) || rect(x, y, 52, 116, 112, 138) || rect(x, y, 52, 164, 122, 186)) c = [255, 255, 255, 255];
    // "A"
    if (rect(x, y, 138, 70, 162, 186) || rect(x, y, 182, 70, 206, 186) || rect(x, y, 138, 70, 206, 92) || rect(x, y, 138, 124, 206, 146)) c = [61, 220, 132, 255];
  }
  px.set(c, (y * N + x) * 4);
}
const raw = Buffer.alloc((N * 4 + 1) * N);
for (let y = 0; y < N; y++) { raw[y * (N * 4 + 1)] = 0; px.copy(raw, y * (N * 4 + 1) + 1, y * N * 4, (y + 1) * N * 4); }
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cr]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 6;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
const out = path.join(__dirname, '..', 'assets', 'icon.png');
fs.writeFileSync(out, png); console.log('wrote', out);

// icon.ico (PNG-in-ICO) for the Inno Setup installer
const icoHdr = Buffer.alloc(22);
icoHdr.writeUInt16LE(1, 2); icoHdr.writeUInt16LE(1, 4);
icoHdr[6] = 0; icoHdr[7] = 0; icoHdr.writeUInt16LE(1, 10); icoHdr.writeUInt16LE(32, 12);
icoHdr.writeUInt32LE(png.length, 14); icoHdr.writeUInt32LE(22, 18);
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'icon.ico'), Buffer.concat([icoHdr, png]));
