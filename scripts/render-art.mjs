import { readFile, readdir, writeFile, rename } from 'node:fs/promises';
import { basename, extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { iconAssets, petSpecies, toyAssets, vocabularyAssets } from '../src/assets/manifest.js';

const project = fileURLToPath(new URL('../', import.meta.url));
const check = process.argv.includes('--check');
const iconSources = { clean: 'soap', feed: 'pet-food', learn: 'book' };
const petWords = { dog: 'puppy-idle', happy: 'puppy-happy', sleep: 'puppy-sleep' };
const petMaster = pose => pose === 'puppy-idle' ? 'puppy-master' : 'pet-' + pose;

function sourceFor(path) {
  const key = basename(path, extname(path));
  if (path.startsWith('world/') && key !== 'cove') return 'room-' + key;
  if (/^(world|scenes)\//.test(path)) return 'island';
  if (path.startsWith('pets/')) return petMaster(petSpecies.includes(key) ? key + '-idle' : key);
  if (path.includes('icons/')) {
    if (!iconAssets[key]) throw Error(path);
    if (iconSources[key]) return 'object-' + iconSources[key];
    return (toyAssets[key] ? 'object-' : 'card-') + key;
  }
  if (path.includes('toys/')) return 'object-' + key;
  if (!vocabularyAssets[key]) throw Error(path);
  if (key === 'apple') return 'apple';
  if (petWords[key]) return petMaster(petWords[key]);
  if (petSpecies.includes(key)) return petMaster(key + '-idle');
  return (toyAssets[key] && key !== 'water' ? 'object-' : 'card-') + key;
}

const register = await readFile(join(project, 'art/reviews/redraw.csv'), 'utf8');
const files = register.trim().split(/\r?\n/).slice(1).map(row => row.split(',')[0]);
if (files.length !== 215 || new Set(files).size !== files.length) throw Error('Check the 215 legacy asset paths');
for (const room of ['room', 'kitchen', 'bath', 'classroom', 'market', 'closet']) {
  files.push('public/assets/world/' + room + '.webp');
}
if (check) {
  const registered = new Set(files);
  // These two directories contain separately sourced, local assets that are
  // referenced by the curriculum and shop catalog. They are checked by their
  // own manifest and integration tests, rather than the legacy redraw.csv.
  const separatelyManaged = path => path.startsWith('public/assets/shop/') ||
    path.startsWith('public/assets/study/');
  const entries = await readdir(join(project, 'public'), { recursive: true });
  const unlisted = entries
    .filter(name => /[.](svg|png|webp|jpe?g|gif|avif|ico)$/i.test(name))
    .map(name => 'public/' + name.split(sep).join('/'))
    .filter(path => !registered.has(path) && !separatelyManaged(path));
  if (unlisted.length) throw Error('Unlisted images: ' + unlisted.sort().join(', '));
}

const masters = new Map();
const outputs = [];
for (const file of files) {
  if (!/^public\/assets\/[a-z0-9/-]+\.(svg|png|webp)$/.test(file)) throw Error(file);
  const path = file.slice('public/assets/'.length);
  const key = sourceFor(path);
  if (process.argv.includes('--list')) {
    console.log(file + ',' + key);
    continue;
  }
  if (!masters.has(key)) {
    const source = await readFile(join(project, 'art/candidates', key + '-r4.png'));
    const { width, height, hasAlpha } = await sharp(source).metadata();
    if (key.startsWith('room-')) {
      if (width !== 2560 || height !== 1600 || hasAlpha) throw Error(key);
    } else if (key === 'island') {
      if (width !== 2560 || height !== 1440) throw Error(key);
    } else {
      if (!hasAlpha || width !== height || width < 1024) throw Error(key);
      const alpha = await sharp(source).extractChannel('alpha').raw().toBuffer();
      if (!alpha.includes(0) || !alpha.includes(255)) throw Error('Empty or opaque ' + key);
      for (let i = 0; i < alpha.length; i++) {
        if (alpha[i] >= 8 && (i < width || i >= alpha.length-width || i%width === 0 || i%width === width-1)) throw Error('Clipping ' + key);
      }
    }
    masters.set(key, source);
  }
  const width = key === 'island' || key.startsWith('room-') ? 1920 : path.includes('icons/') ? 192 : path.includes('pets/') ? 512 : 480;
  const height = key === 'island' ? 1080 : key.startsWith('room-') ? 1200 : width;
  const image = sharp(masters.get(key)).resize(width,height);
  let pixels;
  if (file.endsWith('.png')) pixels = await image.png({compressionLevel:9}).toBuffer();
  else if (file.endsWith('.svg')) {
    // Preserve standalone legacy URLs for older clients and save files.
    const png = await image.png({palette:true,quality:95}).toBuffer();
    pixels = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'"><image width="'+width+'" height="'+height+'" href="data:image/png;base64,'+png.toString('base64')+'"/></svg>\n');
  } else pixels = await image.webp({quality:93,alphaQuality:100,smartSubsample:true}).toBuffer();
  if(check && !pixels.equals(await readFile(join(project,file)))) throw Error('Regenerate '+path);
  outputs.push({file,key,pixels});
}
if (process.argv.includes("--list")) process.exit(0);
if (!check) {
  for (const {file,pixels} of outputs) {
    const target = join(project,file);
    const temp = target+'.'+process.pid+'.tmp';
    await writeFile(temp,pixels);
    await rename(temp,target);
  }
}
console.log(check?'Verified':'Rendered',outputs.length,'paths from',masters.size,'originals');
