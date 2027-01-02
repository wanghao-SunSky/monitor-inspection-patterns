const gray = n => n * 0x010101;
const white = 0xffffff;
const rgb = [0xff0000, 0x00ff00, 0x0000ff];

export function corners(x, y) {
  const u = Math.min(x, 1919 - x), v = Math.min(y, 1079 - y);
  return (u === 16 && v >= 16 && v < 80) || (v === 16 && u >= 16 && u < 80)
    ? gray(160) : white;
}

// Five columns of five-bit rows, drawn without font smoothing.
const glyphs = {
  ' ': [0,0,0,0,0,0,0], '.': [0,0,0,0,0,6,6],
  0: [14,17,19,21,25,17,14], 1: [4,12,4,4,4,4,14],
  2: [14,17,1,2,4,8,31], 3: [30,1,1,14,1,1,30],
  4: [2,6,10,18,31,2,2], 5: [31,16,16,30,1,1,30],
  6: [14,16,16,30,17,17,14], 7: [31,1,2,4,8,8,8],
  8: [14,17,17,14,17,17,14], 9: [14,17,17,15,1,1,14],
  A: [14,17,17,31,17,17,17], B: [30,17,17,30,17,17,30],
  E: [31,16,16,30,16,16,31], G: [14,17,16,23,17,17,14],
  H: [17,17,17,31,17,17,17], I: [14,4,4,4,4,4,14],
  M: [17,27,21,21,17,17,17], P: [30,17,17,30,16,16,16],
  R: [30,17,17,30,20,18,17], X: [17,17,10,4,10,17,17],
};

function ink(x, y, text, scale) {
  if (y < 0 || y >= 7 * scale) return false;
  const col = Math.floor((x + (text.length * 6 - 1) * scale / 2) / scale);
  if (col < 0 || col >= text.length * 6 || col % 6 === 5) return false;
  return glyphs[text[Math.floor(col / 6)]][Math.floor(y / scale)] & (16 >> (col % 6));
}

const levels = [0.25, 0.5, 0.75].map(f => Math.round(255 * f ** (1 / 2.2)));
export function gamma(x, y) {
  const u = x - 96;
  if (u < 0 || u >= 1728) return gray(40);
  if (y < 108) return ink(x - 960, y - 44, 'GAMMA 2.2', 5) ? white : gray(40);
  if (y < 516) {
    const i = Math.floor(u / 576), dx = u % 576 - 288;
    if (y >= 460) return ink(dx, y - 478, String(levels[i]), 3) ? white : gray(40);
    if (Math.abs(dx + 0.5) < 272) {
      if (Math.abs(dx + 0.5) < 128 && y >= 188 && y < 380) return gray(levels[i]);
      return ((y * (i + 1)) % 4 < i + 1) ? white : 0;
    }
  }
  const v = (y - 540) % 252;
  if (y >= 540 && y < 1044) {
    const code = Math.floor(u / 108) + (y < 792 ? 0 : 240);
    if (v < 188) return gray(code);
    if (ink(u % 108 - 54, v - 18, String(code), 3)) return white;
  }
  return gray(40);
}

export function clarity(x, y) {
  const u = x - 96;
  if (u < 0 || u >= 1728) return gray(112);
  if (y < 360) {
    const i = Math.floor(u / 432), size = i < 2 ? 1 : 2;
    if (y < 96) return ink(u % 432 - 216, y - 40, size + ' PX', 4) ? white : gray(112);
    if (y < 328 && u % 432 >= 8 && u % 432 < 424)
      return Math.floor((i % 2 ? y : x) / size) % 2 ? white : 0;
    return gray(112);
  }
  const dx = u % 288 - 144;
  if (y < 800) {
    const v = (y - 360) % 220, bg = y < 580 ? white : 0;
    for (const [top, size] of [[32, 1], [70, 2], [120, 4]])
      if (ink(dx, v - top, 'HI 018 RGB', size)) return white - bg;
    return bg;
  }
  if (y >= 832 && y < 1012) {
    const bg = y < 922 ? 0 : white;
    const channel = rgb[Math.floor(u / 576)];
    const v = (y - 832) % 90;
    if (ink(dx, v - 22, 'RGB 018', 3) || (v >= 56 && v < 72 && x % 4 === 0))
      return channel;
    return bg;
  }
  return gray(112);
}

const steps = [3, 5, 13].map(gray);
export function nearBlack(x, y) {
  return y < 1000 ? 0 : steps[Math.floor(x / 640)];
}

const patches = [
  0x735244, 0xc29682, 0x627a9d, 0x576c43, 0x8580b1, 0x67bdaa,
  0xd67e2c, 0x505ba6, 0xc15a63, 0x5e3c6c, 0x9dbc40, 0xe0a32e,
  0x383d96, 0x469449, 0xaf363c, 0xe7c71f, 0xbb5695, 0x0885a1,
  0xf3f3f2, 0xc8c8c8, 0xa0a0a0, 0x7a7a79, 0x555555, 0x343434,
];
const channels = [0x10000, 0x100, 1, 0x010101];
export function colorReference(x, y) {
  if (y >= 800) return channels[Math.floor((y - 800) / 70)] * Math.round(x * 255 / 1919);
  const u = x % 320, v = y % 200;
  if (u < 10 || u >= 310 || v < 10 || v >= 190) return 0;
  return patches[6 * Math.floor(y / 200) + Math.floor(x / 320)];
}
