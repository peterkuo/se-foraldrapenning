// Nordic blue & warm gold icon for se-foraldrapenning (Sweden Föräldrapenning 2026).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}
mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const nx = (x + 0.5) / n;
    const ny = (y + 0.5) / n;
    // Nordic cross-inspired badge: deep Swedish blue background with warm gold asymmetric cross
    const inHoriz = Math.abs(ny - 0.5) < 0.085 && nx > 0.14 && nx < 0.86;
    const inVert = Math.abs(nx - 0.40) < 0.085 && ny > 0.14 && ny < 0.86;
    const inBorder = (Math.abs(nx - 0.5) > 0.42 || Math.abs(ny - 0.5) > 0.42);
    const color = (inHoriz || inVert) ? 0xe8be3c : (inBorder ? 0x13385b : 0x1b4d7a);
    data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
