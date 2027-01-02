import { corners, gamma, clarity, nearBlack, colorReference } from './detail.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../patterns/', import.meta.url));
mkdirSync(out, { recursive: true });
const width = 1920, height = 1080;
const gray = n => n * 0x010101;
const bars = [0xffffff, 0xffff00, 0x00ffff, 0x00ff00, 0xff00ff, 0xff0000, 0x0000ff];

function chart(x, y) {
  if (x < 16 || x >= 1904 || y < 16 || y >= 1064)
    return gray((Math.floor(x / 32) + Math.floor(y / 32)) % 2 * 255);
  const dx = x - 960, dy = y - 540;
  const r = Math.hypot(dx, dy);
  if (y >= 380 && y < 700 && x >= 120 && x < 1800) return bars[Math.floor((x - 120) / 240)];
  if (Math.abs(r - 480) < 2) return gray(255);
  if (r > 480) return gray(dx % 120 === 0 || dy % 120 === 0 ? 210 : 69);
  if (y >= 280 && y < 360 && Math.abs(dx + 0.5) < 400) {
    const stripe = [16, 8, 4, 2, 1][Math.floor((x - 560) / 160)];
    return gray(Math.floor(x / stripe) % 2 * 255);
  }
  if (y >= 720 && y < 800 && Math.abs(dx + 0.5) < 400) return gray(Math.floor((x - 560) / 50) * 17);
  if (y >= 810 && y < 870 && Math.abs(dx + 0.5) < 320) return gray(Math.round((x - 640) * 255 / 639));
  return gray(Math.abs(dx) < 2 || Math.abs(dy) < 2 ? 255 : 16);
}

function uint(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([uint(data.length), body, uint(crc32(body))]);
}

function render(name, color) {
  const pixel = typeof color === "function" ? color : () => color;
  const pixels = Buffer.alloc(height * (1 + width * 3));
  let offset = 0;
  for (let y = 0; y < height; y++) {
    offset++; // Filter 0 on every scanline.
    for (let x = 0; x < width; x++) {
      offset = pixels.writeUIntBE(pixel(x, y), offset, 3);
    }
  }
  const header = Buffer.concat([uint(width), uint(height), Buffer.from([8, 2, 0, 0, 0])]);
  writeFileSync(resolve(out, name + '.png'), Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('sRGB', Buffer.from([0])), chunk('IDAT', deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]));
}

for (const p of [5, 10, 20, 50]) render('gray-' + p, gray(Math.round(255 * p / 100)));
for (const [name, color] of Object.entries({ black: 0, white: 0xffffff, red: 0xff0000, green: 0xff00, blue: 0xff }))
  render(name, color);
render('broadcast', chart);
render('11-white-screen-clean', corners);
render('12-contrast-gamma-22', gamma);
render('13-text-clarity-subpixel', clarity);
render('14-black-screen-near-black', nearBlack);
render('15-color-reference-24patch', colorReference);
