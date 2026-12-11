// 164x314 24-bit BMP sidebar for the NSIS installer (dark green + EA logo)
const fs = require('fs'), path = require('path');
const W = 164, H = 314, row = Math.ceil(W * 3 / 4) * 4, buf = Buffer.alloc(54 + row * H);
buf.write('BM'); buf.writeUInt32LE(buf.length, 2); buf.writeUInt32LE(54, 10); buf.writeUInt32LE(40, 14);
buf.writeInt32LE(W, 18); buf.writeInt32LE(H, 22); buf.writeUInt16LE(1, 26); buf.writeUInt16LE(24, 28); buf.writeUInt32LE(row * H, 34);
const rect = (x, y, a, b, c, d) => x >= a && x < c && y >= b && y < d;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let c = [18 + (y / H) * 10, 30 + (y / H) * 12, 24 + (y / H) * 8];
  const Y = y - 90; // logo area
  if (rect(x, y, 32, 90, 132, 190)) c = [26, 42, 34];
  if (rect(x, Y, 52, 60, 62, 100) || rect(x, Y, 52, 60, 82, 68) || rect(x, Y, 52, 76, 76, 84) || rect(x, Y, 52, 92, 82, 100)) c = [255, 255, 255];
  if (rect(x, Y, 92, 60, 102, 100) || rect(x, Y, 112, 60, 122, 100) || rect(x, Y, 92, 60, 122, 68) || rect(x, Y, 92, 78, 122, 86)) c = [61, 220, 132];
  const o = 54 + (H - 1 - y) * row + x * 3; buf[o] = c[2]; buf[o + 1] = c[1]; buf[o + 2] = c[0];
}
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'sidebar.bmp'), buf);
