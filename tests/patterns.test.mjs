import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync, crc32 } from 'node:zlib';

const expected = {
  'gray-5': 0x0d0d0d, 'gray-10': 0x1a1a1a, 'gray-20': 0x333333, 'gray-50': 0x808080,
  black: 0, white: 0xffffff, red: 0xff0000, green: 0xff00, blue: 0xff, broadcast: 0x00ff00,
};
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
  if (name === 'broadcast') {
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
