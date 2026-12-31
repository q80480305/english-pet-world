// @vitest-environment node
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { assetUrl, petSpriteAsset } from '../assets/manifest.js';
import { careActivities } from '../content/demoCurriculum.js';
import { CARE_CATEGORIES, PET_COSMETICS, SHOP_ITEMS, careProducts, ownsProduct } from './shopCatalog.js';
import { PET_SPECIES, createPet, getEquippedCosmetic, choosePetCosmetic } from './petSystem.js';

describe('shop and care compatibility', () => {
  it('routes every product to an available activity or companion, with a unique local picture', () => {
    const ids = SHOP_ITEMS.map(item => item.id);
    expect(new Set(ids).size).toBe(28);
    const images = new Set();
    for (const item of SHOP_ITEMS) {
      expect(Number.isInteger(item.price) && item.price > 0).toBe(true);
      if (item.category === 'pet') {
        expect(PET_SPECIES[item.petSpecies]).toBeDefined();
        expect(ownsProduct(item, [], [createPet(item.petSpecies)])).toBe(true);
        images.add(petSpriteAsset(item.petSpecies, 'happy'));
      } else {
        const careId = CARE_CATEGORIES[item.category].careId;
        expect(careActivities.some(activity => activity.id === careId)).toBe(true);
        expect(careProducts(careId, [item.id])).toEqual([item]);
        expect(careProducts(careId, [])).toEqual([]);
        expect(ownsProduct(item, [item.id], [])).toBe(true);
        images.add(assetUrl(item.assetKey));
      }
    }
    expect(images.size).toBe(ids.length);
    for (const url of images) {
      const path = url.slice(url.indexOf('/assets/'));
      expect(path.startsWith('/assets/')).toBe(true);
      expect(existsSync('public' + path), path).toBe(true);
    }
  });

  it('preserves old item IDs and fits all hats without changing other pets', () => {
    const oldItems = ['hat-blue', 'hat-red', 'ball-rainbow', 'bed-cloud'];
    expect(SHOP_ITEMS.filter(item => ownsProduct(item, oldItems, [])).map(i => i.id).sort())
      .toEqual([...oldItems].sort());
    for (const species of Object.keys(PET_SPECIES)) {
      const pet = createPet(species);
      for (const hat of PET_COSMETICS) {
        const dressed = choosePetCosmetic(pet, hat.id);
        expect(getEquippedCosmetic(dressed)).toEqual(hat);
        expect(getEquippedCosmetic(pet)).toBeNull();
      }
    }
  });
});
