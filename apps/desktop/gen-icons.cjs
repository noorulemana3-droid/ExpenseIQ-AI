const fs = require("fs");
const path = require("path");

const iconsDir = path.join(
  "C:",
  "Users",
  "HP",
  "OneDrive",
  "Desktop",
  "AI Expense tracker",
  "apps",
  "desktop",
  "src-tauri",
  "icons",
);

/** Classic ICO with 32bpp BMP (AND mask) — compatible with RC.EXE */
function bmpIconEntry(size, rgb) {
  const xorStride = size * 4; // 32bpp, already DWORD aligned
  const andRow = Math.ceil(size / 32) * 4;
  const xorSize = xorStride * size;
  const andSize = andRow * size;
  const headerSize = 40;
  const imageSize = headerSize + xorSize + andSize;

  const dib = Buffer.alloc(imageSize);
  dib.writeUInt32LE(40, 0); // biSize
  dib.writeInt32LE(size, 4); // biWidth
  dib.writeInt32LE(size * 2, 8); // biHeight = xor+and
  dib.writeUInt16LE(1, 12); // planes
  dib.writeUInt16LE(32, 14); // bitCount
  dib.writeUInt32LE(0, 16); // compression
  dib.writeUInt32LE(xorSize + andSize, 20);

  // XOR bitmap bottom-up
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = (x + 0.5) / size - 0.5;
      const cy = (y + 0.5) / size - 0.5;
      const d = Math.hypot(cx, cy);
      const inside = d < 0.45;
      const row = size - 1 - y;
      const i = headerSize + row * xorStride + x * 4;
      if (inside) {
        dib[i] = rgb[2]; // B
        dib[i + 1] = rgb[1]; // G
        dib[i + 2] = rgb[0]; // R
        dib[i + 3] = 255; // A
      } else {
        dib[i] = 0;
        dib[i + 1] = 0;
        dib[i + 2] = 0;
        dib[i + 3] = 0;
      }
    }
  }
  // AND mask = 0 (use alpha)
  return dib;
}

function writeIco(sizes, rgb, outPath) {
  const images = sizes.map((size) => ({ size, data: bmpIconEntry(size, rgb) }));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + 16 * images.length;
  const entries = [];
  for (const img of images) {
    const e = Buffer.alloc(16);
    e[0] = img.size >= 256 ? 0 : img.size;
    e[1] = img.size >= 256 ? 0 : img.size;
    e[2] = 0;
    e[3] = 0;
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(img.data.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += img.data.length;
  }

  fs.writeFileSync(
    outPath,
    Buffer.concat([header, ...entries, ...images.map((i) => i.data)]),
  );
}

/** Simple opaque PNG for tauri.conf bundle list */
function writePng(size, rgb, outPath) {
  const zlib = require("zlib");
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
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const i = y * (size * 4 + 1) + 1 + x * 4;
      const cx = (x + 0.5) / size - 0.5;
      const cy = (y + 0.5) / size - 0.5;
      const d = Math.hypot(cx, cy);
      const a = d < 0.45 ? 255 : 0;
      raw[i] = rgb[0];
      raw[i + 1] = rgb[1];
      raw[i + 2] = rgb[2];
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  fs.writeFileSync(
    outPath,
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", ihdr),
      chunk("IDAT", zlib.deflateSync(raw)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

fs.mkdirSync(iconsDir, { recursive: true });
const rgb = [99, 102, 241];
writeIco([16, 32, 48, 256], rgb, path.join(iconsDir, "icon.ico"));
writePng(32, rgb, path.join(iconsDir, "32x32.png"));
writePng(128, rgb, path.join(iconsDir, "128x128.png"));
writePng(256, rgb, path.join(iconsDir, "128x128@2x.png"));
console.log("icon.ico bytes", fs.statSync(path.join(iconsDir, "icon.ico")).size);
console.log(fs.readdirSync(iconsDir).join(", "));
