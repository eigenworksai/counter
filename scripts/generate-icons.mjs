// Generates the PWA icons (icon-192, icon-512, apple-touch-icon) procedurally.
// Runs automatically before every build via the "prebuild" npm script.
// Pure Node — no dependencies: draws rounded-square + coral disc + "1+" glyph
// at 4x supersampling, box-downsamples, and encodes PNG with zlib (built-in).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, "public", "icons");
mkdirSync(outDir, { recursive: true });

// palette
const CREAM = [0xf7, 0xf6, 0xf2];
const CORAL = [0xf7, 0x4c, 0x25];
const WHITE = [0xff, 0xff, 0xff];

// geometry as fractions of final size S
const RADIUS = 0.225; // rounded-corner radius of the app-icon square
const DISC = 0.385; // coral disc radius
const STEM = [0.42, 0.28, 0.51, 0.7]; // "1" stem: x0,y0,x1,y1
const BASE = [0.365, 0.655, 0.555, 0.72]; // "1" base slab
const CAP = [
  [0.36, 0.42],
  [0.435, 0.27],
  [0.435, 0.36],
  [0.36, 0.5],
]; // "1" angled top-left cap (quad)
const PLUS = { cx: 0.645, cy: 0.595, arm: 0.078, half: 0.029 }; // "+"

const SS = 4; // supersample factor

function inRoundedRect(u, v, r) {
  // u,v in [0,1]; outside if beyond rounded corners
  const dx = Math.max(0, Math.max(-u, u - 1));
  const dy = Math.max(0, Math.max(-v, v - 1));
  return dx * dx + dy * dy <= r * r;
}

function inQuad(u, v, quad) {
  // ray-cast point-in-polygon
  let inside = false;
  for (let i = 0, j = quad.length - 1; i < quad.length; j = i++) {
    const [xi, yi] = quad[i];
    const [xj, yj] = quad[j];
    if (yi > v !== yj > v && u < ((xj - xi) * (v - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function glyph(u, v) {
  // white "1+" — fractions of S
  if (u >= STEM[0] && u <= STEM[2] && v >= STEM[1] && v <= STEM[3]) return true;
  if (u >= BASE[0] && u <= BASE[2] && v >= BASE[1] && v <= BASE[3]) return true;
  if (inQuad(u, v, CAP)) return true;
  const dx = Math.abs(u - PLUS.cx);
  const dy = Math.abs(v - PLUS.cy);
  if (dx <= PLUS.half && dy <= PLUS.arm) return true;
  if (dy <= PLUS.half && dx <= PLUS.arm) return true;
  return false;
}

function render(size) {
  const W = size * SS;
  const px = new Float64Array(W * W * 4); // supersampled RGBA accumulators
  for (let y = 0; y < W; y++) {
    const v = (y + 0.5) / W;
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W;
      let c = null;
      if (inRoundedRect(u, v, RADIUS)) {
        c = CREAM;
        const dx = u - 0.5;
        const dy = v - 0.5;
        if (dx * dx + dy * dy <= DISC * DISC) c = CORAL;
        if (glyph(u, v)) c = WHITE;
      }
      const o = (y * W + x) * 4;
      if (c) {
        px[o] = c[0];
        px[o + 1] = c[1];
        px[o + 2] = c[2];
        px[o + 3] = 255;
      }
    }
  }
  // box downsample SS x SS -> size x size
  const out = Buffer.alloc(size * size * 4);
  const n = SS * SS;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0,
        g = 0,
        b = 0,
        a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const o = ((y * SS + sy) * W + (x * SS + sx)) * 4;
          const alpha = px[o + 3] / 255;
          r += px[o] * alpha;
          g += px[o + 1] * alpha;
          b += px[o + 2] * alpha;
          a += alpha;
        }
      }
      const oo = (y * size + x) * 4;
      if (a > 0) {
        out[oo] = Math.round(r / a);
        out[oo + 1] = Math.round(g / a);
        out[oo + 2] = Math.round(b / a);
      }
      out[oo + 3] = Math.round((a / n) * 255);
    }
  }
  return out;
}

// minimal PNG encoder ------------------------------------------------------
const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function encodePng(size, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const [name, size] of [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon.png", 180],
]) {
  const png = encodePng(size, render(size));
  writeFileSync(join(outDir, name), png);
  console.log(`generated public/icons/${name} (${png.length} bytes)`);
}
