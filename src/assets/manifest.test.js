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

  it('maps vocabulary words to the clearest matching available art', () => {
    for (const key of ['tree', 'fish', 'crayon', 'banana', 'shoe', 'sun']) {
      expect(assetUrl(key), key).toBe(toyAssets[key]);
    }
    for (const [word, toy] of Object.entries({
      ball: 'ball',
      book: 'book',
      'blue-hat': 'blue-hat',
      brush: 'brush',
      coin: 'coin',
      crayon: 'crayon',
      fish: 'fish',
      hat: 'hat',
      heart: 'heart',
      'pet-food': 'pet-food',
      'red-hat': 'red-hat',
      soap: 'soap',
      star: 'star',
      sun: 'sun',
      towel: 'towel',
      tree: 'tree',
    })) {
      expect(vocabularyAssets[word], word).toBe(toyAssets[toy]);
    }
    for (const [word, species] of Object.entries({
      cat: 'cat',
      dog: 'puppy',
      rabbit: 'rabbit',
      turtle: 'turtle',
      bird: 'bird',
      hamster: 'hamster',
    })) {
      expect(vocabularyAssets[word], word).toContain('/assets/pets/sprites/' + species + '-idle.png');
    }
    expect(vocabularyAssets.happy).toContain('/assets/pets/sprites/puppy-happy.png');
    expect(vocabularyAssets.sleep).toContain('/assets/pets/sprites/puppy-sleep.png');
    expect(vocabularyAssets.apple).toContain('/assets/raster/vocabulary/apple.webp');
    expect(vocabularyAssets.food).toContain('/assets/raster/vocabulary/food.webp');
    expect(vocabularyAssets.water).toContain('/assets/raster/vocabulary/water.webp');
    expect(assetUrl('water')).toBe(vocabularyAssets.water);
    expect(assetUrl('toy.water')).toBe(toyAssets.water);
    expect(vocabularyAssets.toy).toContain('/assets/raster/vocabulary/toy.webp');
    expect(vocabularyAssets.food).not.toBe(vocabularyAssets['pet-food']);
    expect(vocabularyAssets.toy).not.toBe(vocabularyAssets.ball);
    expect(toyAssets.banana).toMatch(/\/assets\/raster\/toys\/banana\.webp$/);
    expect(toyAssets.shoe).toMatch(/\/assets\/raster\/toys\/shoe\.webp$/);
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
