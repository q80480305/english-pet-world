import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { iconAssets, toyAssets, vocabularyAssets } from '../src/assets/manifest.js';

const root = fileURLToPath(new URL('../public/assets/', import.meta.url));
const check = process.argv.includes('--check');
const paths = new Set([iconAssets, toyAssets, vocabularyAssets].flatMap(Object.values));
const outputs = [];
for (const url of paths) {
  if (!url.startsWith('/assets/raster/')) continue;
  const name = url.slice('/assets/raster/'.length, -'.webp'.length);
  const icon = name.startsWith('icons/');
  const size = icon ? 144 : 400;
  const inset = icon ? 10 : 24;
  const source = join(root, name + '.svg');
  const target = join(root, 'raster', name + '.webp');
  // Render the vector at high density before fitting its visible bounds.
  const svg = await readFile(source);
  const image = sharp(svg, { density: 432 }).ensureAlpha();
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  let left = info.width, top = info.height, right = -1, bottom = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] < 3) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left) throw new Error('Empty source ' + source);
  const side = size - inset * 2;
  const pixels = await sharp(data, { raw: info })
    .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .resize(side, side, { fit: 'contain', position: 'centre', background: '#00000000' })
    .extend({ top: inset, bottom: inset, left: inset, right: inset, background: '#00000000' })
    .webp({ quality: 94, alphaQuality: 100, smartSubsample: true })
    .toBuffer();
  const meta = await sharp(pixels).metadata();
  if (meta.width !== size || meta.height !== size || !meta.hasAlpha) throw new Error(name);
  if (check && !pixels.equals(await readFile(target))) throw new Error('Regenerate ' + name);
  outputs.push({ target, pixels });
}
// Preserve the portrait canvas so the shoe baseline stays at y=341 of 360.
const companion = await sharp(fileURLToPath(new URL('./companion.svg', import.meta.url)), { density: 288 })
  .resize(520, 720)
  .webp({ quality: 95, alphaQuality: 100 })
  .toBuffer();
const companionPath = join(root, 'world/companion.webp');
if (check && !companion.equals(await readFile(companionPath))) throw new Error('Regenerate companion');
outputs.push({ target: companionPath, pixels: companion });
if (!check) {
  for (const { target, pixels } of outputs) {
    await mkdir(dirname(target), { recursive: true });
    const temp = target + '.' + process.pid + '.tmp';
    await writeFile(temp, pixels);
    await rename(temp, target);
  }
}
console.log(check ? 'Verified' : 'Generated', outputs.length, 'transparent WebP assets');
