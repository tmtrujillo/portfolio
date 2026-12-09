// Reads an image's size from its file under public/ at build time, so <img>
// tags can carry width and height and the page doesn't shift as they load.
// Handles the formats the site uses: WebP, PNG, JPEG and SVG.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Size = { width: number; height: number };

const cache = new Map<string, Size | undefined>();

function webp(b: Buffer): Size | undefined {
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8L') {
    const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]];
    return { width: 1 + (((b1 & 0x3f) << 8) | b0), height: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) };
  }
  if (chunk === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
}

function jpeg(b: Buffer): Size | undefined {
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    const length = b.readUInt16BE(i + 2);
    // Start-of-frame markers hold the size; skip DHT, JPG and DAC.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
    }
    i += 2 + length;
  }
}

function svg(text: string): Size | undefined {
  const box = text.match(/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/);
  if (box) return { width: Math.round(+box[1]), height: Math.round(+box[2]) };
  const w = text.match(/<svg[^>]*\swidth="([\d.]+)"/);
  const h = text.match(/<svg[^>]*\sheight="([\d.]+)"/);
  if (w && h) return { width: Math.round(+w[1]), height: Math.round(+h[1]) };
}

/** The size of an image at a site path such as /images/slug/file.webp. */
export function imageSize(src: string | undefined): Size | undefined {
  if (!src || !src.startsWith('/')) return undefined;
  if (cache.has(src)) return cache.get(src);
  let size: Size | undefined;
  try {
    const file = readFileSync(join(process.cwd(), 'public', decodeURIComponent(src)));
    if (src.endsWith('.svg')) size = svg(file.toString('utf8'));
    else if (file.toString('ascii', 0, 4) === 'RIFF') size = webp(file);
    else if (file[0] === 0x89 && file.toString('ascii', 1, 4) === 'PNG') size = { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
    else if (file[0] === 0xff && file[1] === 0xd8) size = jpeg(file);
  } catch {
    size = undefined;
  }
  cache.set(src, size);
  return size;
}
