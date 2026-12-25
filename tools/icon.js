'use strict';
// Ikonkani kerakli joylarga qo'yadi. icon/icon.png bo'lsa o'shani ishlatadi,
// bo'lmasa oddiy ko'k ikonka (chat pufagi ichida telefon) chizadi.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.join(__dirname, '..');
const own = path.join(root, 'icon', 'icon.png');

function crc(buf) {
  let c = ~0;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); }
  return ~c >>> 0;
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
}
// Burchagi yumaloq to'rtburchakkacha masofa
function box(x, y, cx, cy, hw, hh, r) {
  const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}
function draw(S) {
  const raw = Buffer.alloc(S * (S * 4 + 1));
  const cover = (d) => Math.min(1, Math.max(0, 0.5 - d * S));
  for (let py = 0; py < S; py++) {
    for (let px = 0; px < S; px++) {
      const x = (px + 0.5) / S, y = (py + 0.5) / S;
      let c = [55 - 13 * y, 187 - 39 * y, 254 - 23 * y];
      const mix = (to, a) => { c = c.map((v, i) => v + (to[i] - v) * a); };
      const bubble = box(x, y, 0.5, 0.47, 0.29, 0.25, 0.13);
      const inTail = y > 0.66 && y < 0.82 && x > 0.30 && x < 0.30 + (0.82 - y) * 1.1;
      mix([255, 255, 255], Math.max(cover(bubble), inTail ? 1 : 0));
      mix([42, 148, 231], cover(box(x, y, 0.5, 0.47, 0.085, 0.16, 0.03)));
      mix([255, 255, 255], cover(box(x, y, 0.5, 0.455, 0.063, 0.115, 0.01)));
      mix([255, 255, 255], cover(Math.hypot(x - 0.5, y - 0.6) - 0.012));
      const o = py * (S * 4 + 1) + 1 + px * 4;
      raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2];
      raw[o + 3] = 255 * cover(box(x, y, 0.5, 0.5, 0.5, 0.5, 0.22));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const png = fs.existsSync(own) ? fs.readFileSync(own) : draw(512);
for (const f of ['ui/icon.png', 'desktop/build/icon.png', 'site/icon.png',
  'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png']) {
  const p = path.join(root, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, png);
}
console.log('Ikonka tayyor');
