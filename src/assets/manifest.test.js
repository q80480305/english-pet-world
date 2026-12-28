import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assetManifest,
  assetUrl,
  iconAssets,
  petAnimationStates,
  petAssets,
  petSpecies,
  toyAssets,
  vocabularyAssets,
} from './manifest.js';

const publicDirectory = join(process.cwd(), 'public');

describe('local game art manifest', () => {
  it('resolves every screen asset, including aliases, to a file in public', () => {
    const paths = [
      ...Object.entries(toyAssets).map(([key, url]) => ['toy.' + key, url]),
      ...Object.entries(vocabularyAssets).map(([key, url]) => ['vocabulary.' + key, url]),
      ...Object.entries(iconAssets).map(([key, url]) => ['icon.' + key, url]),
      ...petSpecies.flatMap((species) => petAnimationStates.map((state) => [
        'pet.' + species + '.' + state,
        petAssets[species][state],
      ])),
      ...Object.values(assetManifest).map(({ key, url }) => [key, url]),
    ];

    for (const [key, url] of paths) {
      const localPath = url.replace(/^\//, '');
      expect(existsSync(join(publicDirectory, localPath)), key + ' → ' + localPath).toBe(true);
    }
  });

  it('uses the polished companion art for the first collection cards', () => {
    for (const key of ['tree', 'fish', 'crayon', 'banana', 'shoe', 'sun']) {
      expect(assetUrl(key), key).toBe(toyAssets[key]);
    }
    expect(toyAssets.banana).toMatch(/\/assets\/toys\/banana\.svg$/);
    expect(toyAssets.shoe).toMatch(/\/assets\/toys\/shoe\.svg$/);
    expect(assetUrl('toy.banana')).toBe(toyAssets.banana);
  });

  it('keeps greeting words on their vocabulary artwork', () => {
    for (const key of ['hello', 'goodbye']) {
      expect(toyAssets).not.toHaveProperty(key);
      expect(assetUrl(key), key).toBe(vocabularyAssets[key]);
      expect(assetUrl('vocabulary.' + key)).toBe(vocabularyAssets[key]);
    }
    expect(vocabularyAssets.hello).not.toBe(vocabularyAssets.goodbye);
  });
});
