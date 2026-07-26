/**
 * Generates Expo Go–compatible icons (1024 app icon + adaptive + splash).
 * Tiny 128px placeholders caused missing logos in Expo Go.
 */

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const assetsDir = path.join(__dirname, "..", "assets");

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function writePng(filePath, w, h, paint) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const i = y * (w * 4 + 1) + 1 + x * 4;
      const [r, g, b, a] = paint(x, y, w, h);
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  fs.writeFileSync(
    filePath,
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", ihdr),
      chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

/** Rounded indigo square with white wallet glyph (simple geometry). */
function paintIcon(x, y, w, h) {
  const nx = (x + 0.5) / w;
  const ny = (y + 0.5) / h;
  const cx = nx - 0.5;
  const cy = ny - 0.5;
  const radius = 0.42;
  const d = Math.hypot(cx, cy);
  // soft rounded rect via circle mask for adaptive icon safe zone
  if (d > radius) return [0, 0, 0, 0];

  // indigo fill
  let r = 99,
    g = 102,
    b = 241,
    a = 255;

  // white wallet body
  const inWallet =
    nx > 0.28 && nx < 0.72 && ny > 0.38 && ny < 0.68;
  const inFlap =
    nx > 0.28 && nx < 0.72 && ny > 0.32 && ny < 0.42;
  const inSpark =
    Math.hypot(nx - 0.72, ny - 0.3) < 0.06;

  if (inWallet || inFlap) {
    r = 248;
    g = 250;
    b = 252;
  }
  if (inSpark) {
    r = 6;
    g = 182;
    b = 212;
  }
  return [r, g, b, a];
}

function paintSplash(x, y, w, h) {
  // slate background
  const bg = [15, 23, 42, 255];
  const size = Math.min(w, h) * 0.22;
  const left = (w - size) / 2;
  const top = (h - size) / 2;
  if (x >= left && x < left + size && y >= top && y < top + size) {
    const lx = ((x - left) / size) * 1024;
    const ly = ((y - top) / size) * 1024;
    return paintIcon(lx, ly, 1024, 1024);
  }
  return bg;
}

fs.mkdirSync(assetsDir, { recursive: true });
writePng(path.join(assetsDir, "icon.png"), 1024, 1024, paintIcon);
writePng(path.join(assetsDir, "adaptive-icon.png"), 1024, 1024, paintIcon);
writePng(path.join(assetsDir, "splash.png"), 1284, 2778, paintSplash);
writePng(path.join(assetsDir, "splash-icon.png"), 512, 512, paintIcon);

console.log("Expo assets written:");
for (const f of ["icon.png", "adaptive-icon.png", "splash.png", "splash-icon.png"]) {
  const p = path.join(assetsDir, f);
  console.log(`  ${f}: ${fs.statSync(p).size} bytes`);
}
