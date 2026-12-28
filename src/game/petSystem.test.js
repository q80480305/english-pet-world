import { describe, expect, it } from 'vitest';
import { choosePetCosmetic, createPet, getPetInteractionNeed, removePetCosmetic, satisfyPetNeed, tickPetNeeds } from './petSystem.js';

describe('pet needs', () => {
  it('changes only during active, visible play', () => {
    const pet = createPet('puppy', undefined, 0);
    const unchanged = tickPetNeeds(pet, 20 * 60 * 1000, { active: false, now: 20 * 60 * 1000 });
    expect(unchanged.needs.hunger).toBe(80);
    const hidden = tickPetNeeds(pet, 20 * 60 * 1000, { visible: false, now: 20 * 60 * 1000 });
    expect(hidden.needs.hunger).toBe(80);
    const active = tickPetNeeds(pet, 6 * 60 * 1000, { active: true, visible: true, now: 6 * 60 * 1000 });
    expect(active.needs.hunger).toBe(78);
    expect(active.needs.cleanliness).toBe(84);
  });

  it('restores one care need gently and invites at the threshold', () => {
    const now = 1_000_000;
    const pet = createPet('cat', undefined, 0);
    const hungry = { ...pet, needs: { ...pet.needs, hunger: 32 } };
    expect(getPetInteractionNeed(hungry, { now })).toBe('hunger');
    const fed = satisfyPetNeed(hungry, 'hunger', now + 2_000);
    expect(fed.needs.hunger).toBe(62);
    expect(fed.needs.cleanliness).toBe(85);
    expect(getPetInteractionNeed(fed, { now: now + 3_000 })).toBe(null);
  });

  it('treats dress-up interest as an event without decaying needs', () => {
    const pet = createPet('bird', undefined, 0);
    const dressed = satisfyPetNeed(pet, 'dressUp', 10_000);
    expect(dressed.dressUpInterest.state).toBe('casual');
    expect(dressed.needs.hunger).toBe(pet.needs.hunger);
  });

  it('replaces the worn accessory when switching back to a previously equipped item', () => {
    const pet = createPet('puppy', undefined, 0);
    const withBlueHat = choosePetCosmetic(pet, 'hat-blue', 1);
    const withRedHat = choosePetCosmetic(withBlueHat, 'hat-red', 2);
    const backToBlueHat = choosePetCosmetic(withRedHat, 'hat-blue', 3);

    expect(withRedHat.equippedCosmetics).toEqual(['hat-red']);
    expect(backToBlueHat.equippedCosmetics).toEqual(['hat-blue']);
  });

  it('removes a worn accessory while preserving the pet record', () => {
    const pet = createPet('puppy', undefined, 0);
    const dressed = choosePetCosmetic(pet, 'hat-blue', 1);
    const undressed = removePetCosmetic(dressed, 2);

    expect(undressed.equippedCosmetics).toEqual([]);
    expect(undressed.id).toBe(pet.id);
    expect(undressed.species).toBe('puppy');
    expect(undressed.animationState).toBe('happy');
  });
});
