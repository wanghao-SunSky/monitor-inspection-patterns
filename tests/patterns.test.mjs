import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { inflateSync, crc32 } from 'node:zlib';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const expected = {
  '11-white-screen-clean': 0xffffff,
  '12-contrast-gamma-22': 0x080808,
  '13-text-clarity-subpixel': 0xffffff,
  'gray-5': 0x0d0d0d, 'gray-10': 0x1a1a1a, 'gray-20': 0x333333, 'gray-50': 0x808080,
  black: 0, white: 0xffffff, red: 0xff0000, green: 0xff00, blue: 0xff, broadcast: 0x00ff00,
};
test('exact PNG inventory and SHA-256 manifest', () => {
  const names = Object.keys(expected).map(name => name + '.png').sort();
  assert.deepEqual(readdirSync(new URL('../patterns/', import.meta.url)).sort(), names);
  const lines = names.map(name => {
    const path = 'patterns/' + name;
    const bytes = read(path);
    assert.ok(bytes.length > 0);
    return createHash('sha256').update(bytes).digest('hex') + '  ' + path;
  });
  assert.equal(read('SHA256SUMS.txt').toString(), lines.join('\n') + '\n');
});

test('13 browser tools and Firefox listing', () => {
  const doc = read('README.md').toString();
  const tools = ['used-monitor', 'dead-pixel', 'oled-burn-in', 'white-screen', 'backlight-bleed',
    'black-level', 'contrast-gamma', 'color-banding', 'text-clarity', 'refresh-rate',
    '144hz', 'monitor-ghosting', 'touch-screen'];
  const links = [...doc.matchAll(/^\| \[[^\]]+\]\((https:[^)]+)\) \|/gm)].map(m => m[1]);
  assert.deepEqual(links.sort(), tools.map(t => 'https://checkmymonitor.com/' + t + '-test/').sort());
  assert.ok(doc.includes('](https://addons.mozilla.org/en-US/firefox/addon/checkmymonitor/)'));
});

for (const [name, color] of Object.entries(expected)) test(name, () => {
  const png = readFileSync(new URL('../patterns/' + name + '.png', import.meta.url));
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  const chunks = {};
  for (let i = 8; i < png.length;) {
    const end = i + 8 + png.readUInt32BE(i);
    assert.equal(crc32(png.subarray(i + 4, end)), png.readUInt32BE(end));
    chunks[png.toString('ascii', i + 4, i + 8)] = png.subarray(i + 8, end);
    i = end + 4;
  }
  assert.equal(chunks.IHDR.readUInt32BE(), 1920);
  assert.equal(chunks.IHDR.readUInt32BE(4), 1080);
  assert.deepEqual([...chunks.IHDR.subarray(8)], [8, 2, 0, 0, 0]);
  assert.deepEqual([...chunks.sRGB], [0]);
  assert.equal(chunks.IEND.length, 0);
  const pixels = inflateSync(chunks.IDAT);
  const stride = 5761;
  assert.equal(pixels.length, stride * 1080);
  const sample = (x, y) => pixels.readUIntBE(y * stride + 1 + x * 3, 3);
  assert.equal(sample(960, 540), color);
  for (let y = 0; y < 1080; y++) assert.equal(pixels[y * stride], 0);
  if (name === '11-white-screen-clean') {
    const row = Buffer.alloc(stride, 255);
    row[0] = 0;
    for (let y = 0; y < 1080; y++) {
      row.fill(255, 1);
      const v = Math.min(y, 1079 - y);
      if (v >= 16 && v < 80) {
        const len = v === 16 ? 64 : 1;
        for (const x of [16, 1904 - len]) row.fill(160, 1 + 3*x, 1 + 3*(x + len));
      }
      assert.ok(row.equals(pixels.subarray(y * stride, (y + 1) * stride)));
    }
  } else if (name === '12-contrast-gamma-22') {
    for (const [i, code] of [136, 186, 224].entries()) {
      const x = 384 + i * 576;
      assert.equal(sample(x, 280), code * 0x010101);
      const lines = Array.from({length: 4}, (_, j) => sample(x - 200, 280 + j));
      assert.equal(lines.filter(c => c === 0xffffff).length, i + 1);
      assert.equal(lines.filter(c => c === 0).length, 3 - i);
    }
    for (let i = 0; i < 16; i++) {
      assert.equal(sample(150 + i * 108, 620), i * 0x010101);
      assert.equal(sample(150 + i * 108, 880), (240 + i) * 0x010101);
    }
  } else if (name === '13-text-clarity-subpixel') {
    for (const [i, size] of [1, 1, 2, 2].entries()) {
      for (let k = 0; k < 32; k++) {
        const x = 112 + 432*i;
        assert.equal(i % 2 ? sample(x, 128+k) : sample(x+k, 128),
          Math.floor(k / size) % 2 * 0xffffff);
      }
    }
    const text = new Set();
    for (let x = 96; x < 384; x++) {
      text.add(sample(x, 392));
      assert.equal(sample(x, 392) + sample(x, 612), 0xffffff);
    }
    assert.equal(text.size, 2);
    for (const y of [890, 980])
      assert.deepEqual([128, 704, 1280].map(x => sample(x, y)), [0xff0000, 0xff00, 0xff]);
  } else if (name === 'broadcast') {
    assert.deepEqual(Array.from({length: 7}, (_, i) => sample(240 + 240*i, 540)),
      [0xffffff, 0xffff00, 0xffff, 0xff00, 0xff00ff, 0xff0000, 0xff]);
    assert.equal(sample(640, 820), 0);
    assert.equal(sample(1279, 820), 0xffffff);
    assert.notEqual(sample(1300, 300), sample(1301, 300));
  } else {
    const rgb = Buffer.alloc(3);
    rgb.writeUIntBE(color, 0, 3);
    const row = Buffer.alloc(stride, rgb);
    row.fill(rgb, 1);
    row[0] = 0;
    for (let i = 0; i < pixels.length; i += stride)
      assert.ok(pixels.subarray(i, i + stride).equals(row));
  }
});
