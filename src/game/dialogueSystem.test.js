import { describe, expect, it } from 'vitest';
import { PetDialogueDirector } from './dialogueSystem.js';
import { createPet } from './petSystem.js';

describe('pet dialogue director', () => {
  it('starts with a greeting and limits invitations per session', () => {
    let now = 1_000_000;
    const director = new PetDialogueDirector({ now: () => now });
    const greeting = director.getNext({ firstVisit: true });
    expect(greeting.trigger).toBe('first_visit');
    now += 120_000;
    expect(director.getNext({ lessonCompleted: true })).not.toBe(null);
    now += 120_000;
    expect(director.getNext({ reviewDue: true })).not.toBe(null);
    now += 120_000;
    expect(director.getNext({ idleMs: 100_000 })).toBe(null);
  });

  it('turns a low need into one gentle care invitation and respects later', () => {
    let now = 1_000_000;
    const director = new PetDialogueDirector({ now: () => now });
    const pet = { ...createPet('puppy', undefined, now), needs: { ...createPet('puppy', undefined, now).needs, hunger: 30 } };
    const node = director.getNext({ pet });
    expect(node.needType).toBe('hunger');
    const response = director.respond(node.id, 'later');
    expect(response.nextAction).toBe('later');
    now += 180_000;
    expect(director.getNext({ pet, now })).toBe(null);
  });

  it('does not interrupt a lesson or busy audio', () => {
    const director = new PetDialogueDirector();
    expect(director.getNext({ firstVisit: true, inLesson: true })).toBe(null);
    expect(director.getNext({ firstVisit: true, audioBusy: true })).toBe(null);
  });
});
