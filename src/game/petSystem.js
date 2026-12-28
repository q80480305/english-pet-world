const MAX_NEED_VALUE = 100;
const MIN_NEED_VALUE = 0;
const ACTIVE_TICK_MS = 6 * 60 * 1000;
const MAX_EVENT_HISTORY = 100;

export const PET_NEED_CONFIG = Object.freeze({
  activeTickMs: ACTIVE_TICK_MS,
  decayPerActiveTick: Object.freeze({
    hunger: 2,
    cleanliness: 1,
    play: 2,
    energy: 1,
    connection: 1,
  }),
  reminderThreshold: 40,
  reminderCooldownMs: 3 * 60 * 1000,
  careRecovery: Object.freeze({
    feed: Object.freeze({ hunger: 30 }),
    clean: Object.freeze({ cleanliness: 28 }),
    play: Object.freeze({ play: 30, connection: 6, energy: -3 }),
    dressUp: Object.freeze({ connection: 8 }),
    rest: Object.freeze({ energy: 32 }),
    companion: Object.freeze({ connection: 12 }),
  }),
});

export const PET_SPECIES = Object.freeze({
  puppy: Object.freeze({
    id: 'puppy', name: 'Puppy', zhName: '小狗', personality: '热情好动',
    preferredActivity: 'play', soundKey: 'pet.puppy.bark', animationKey: 'puppy',
  }),
  cat: Object.freeze({
    id: 'cat', name: 'Cat', zhName: '小猫', personality: '好奇温柔',
    preferredActivity: 'clean', soundKey: 'pet.cat.meow', animationKey: 'cat',
  }),
  rabbit: Object.freeze({
    id: 'rabbit', name: 'Rabbit', zhName: '兔子', personality: '轻柔活泼',
    preferredActivity: 'feed', soundKey: 'pet.rabbit.sniff', animationKey: 'rabbit',
  }),
  hamster: Object.freeze({
    id: 'hamster', name: 'Hamster', zhName: '仓鼠', personality: '活泼爱探索',
    preferredActivity: 'play', soundKey: 'pet.hamster.squeak', animationKey: 'hamster',
  }),
  turtle: Object.freeze({
    id: 'turtle', name: 'Turtle', zhName: '乌龟', personality: '安静慢节奏',
    preferredActivity: 'rest', soundKey: 'pet.turtle.hello', animationKey: 'turtle',
  }),
  bird: Object.freeze({
    id: 'bird', name: 'Bird', zhName: '小鸟', personality: '喜欢歌唱和节奏',
    preferredActivity: 'dressUp', soundKey: 'pet.bird.chirp', animationKey: 'bird',
  }),
});

// The shop, wardrobe, care activities and portrait use the same item IDs and art.
export const PET_COSMETICS = [
  { id: 'hat-blue', name: 'Blue hat', zh: '蓝色帽子', category: 'dress', price: 20, assetKey: 'blue-hat' },
  { id: 'hat-red', name: 'Red hat', zh: '红色帽子', category: 'dress', price: 20, assetKey: 'red-hat' },
];

export function getEquippedCosmetic(pet) {
  const id = pet?.equippedCosmetics?.at(-1);
  return PET_COSMETICS.find((item) => item.id === id) || null;
}

const DEFAULT_NEEDS = Object.freeze({
  hunger: 80,
  cleanliness: 85,
  play: 65,
  energy: 80,
  connection: 50,
});

const CARE_ANIMATIONS = Object.freeze({
  feed: 'eat',
  clean: 'wash',
  play: 'play',
  dressUp: 'happy',
  rest: 'sleep',
  companion: 'happy',
});

let petIdCounter = 0;

function clampNeed(value) {
  return Math.max(MIN_NEED_VALUE, Math.min(MAX_NEED_VALUE, Math.round(value)));
}

function makeId(prefix) {
  petIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${petIdCounter.toString(36)}`;
}

function copyPet(pet) {
  return {
    ...pet,
    needs: { ...pet.needs },
    lastSatisfiedAt: { ...(pet.lastSatisfiedAt || {}) },
    dressUpInterest: { ...(pet.dressUpInterest || { state: 'none' }) },
    needEvents: [...(pet.needEvents || [])],
  };
}

function appendNeedEvent(pet, event) {
  pet.needEvents.push(event);
  if (pet.needEvents.length > MAX_EVENT_HISTORY) {
    pet.needEvents.splice(0, pet.needEvents.length - MAX_EVENT_HISTORY);
  }
}

export function createPet(speciesId = 'puppy', name = undefined, now = Date.now()) {
  const species = PET_SPECIES[speciesId];
  if (!species) {
    throw new RangeError(`Unknown pet species: ${speciesId}`);
  }

  return {
    id: makeId('pet'),
    species: speciesId,
    name: name || species.name,
    createdAt: now,
    needs: { ...DEFAULT_NEEDS },
    needAccumulatorMs: 0,
    lastSatisfiedAt: {},
    dressUpInterest: { state: 'none', lastPromptAt: null },
    affection: 0,
    mood: 'happy',
    animationState: 'idle',
    equippedCosmetics: [],
    needEvents: [],
    lastInteractionAt: now,
  };
}

export function getNeedBand(value) {
  if (value >= 70) return 'satisfied';
  if (value >= 40) return 'ordinary';
  if (value >= 20) return 'gentle_reminder';
  return 'needs_attention';
}

export function getPetMood(pet) {
  const needs = pet?.needs || DEFAULT_NEEDS;
  const minimum = Math.min(...Object.values(needs));
  if (minimum < 20) return 'needs_gentle_attention';
  if (needs.energy < 40) return 'sleepy';
  if (minimum < 40) return 'asking_for_help';
  return 'happy';
}

export function getPetNeedSummary(pet, { parentView = false } = {}) {
  const needs = pet?.needs || DEFAULT_NEEDS;
  const summary = Object.entries(needs).map(([type, value]) => {
    const item = { type, band: getNeedBand(value), iconKey: `need.${type}` };
    if (parentView) item.value = value;
    return item;
  });

  summary.push({
    type: 'dressUp',
    band: pet?.dressUpInterest?.state === 'wants_to_choose' ? 'gentle_reminder' : 'ordinary',
    iconKey: 'need.dressUp',
    ...(parentView ? { state: pet?.dressUpInterest?.state || 'none' } : {}),
  });
  return summary;
}

function normalizePetNeeds(pet) {
  const next = copyPet(pet);
  next.needs = { ...DEFAULT_NEEDS, ...(pet.needs || {}) };
  next.needAccumulatorMs = Math.max(0, Number(pet.needAccumulatorMs) || 0);
  return next;
}

export function tickPetNeeds(pet, elapsedMs, { active = true, paused = false, visible = true, now = Date.now() } = {}) {
  if (!pet || !Number.isFinite(elapsedMs) || elapsedMs <= 0 || !active || paused || !visible) {
    return pet;
  }

  const next = normalizePetNeeds(pet);
  next.needAccumulatorMs += elapsedMs;
  const ticks = Math.floor(next.needAccumulatorMs / PET_NEED_CONFIG.activeTickMs);
  if (ticks < 1) return next;

  next.needAccumulatorMs %= PET_NEED_CONFIG.activeTickMs;
  for (const [needType, amount] of Object.entries(PET_NEED_CONFIG.decayPerActiveTick)) {
    const beforeValue = next.needs[needType];
    const afterValue = clampNeed(beforeValue - amount * ticks);
    if (beforeValue === afterValue) continue;
    next.needs[needType] = afterValue;
    appendNeedEvent(next, {
      id: makeId('need'), needType, beforeValue, afterValue, cause: 'active_play', createdAt: now,
    });
  }
  next.mood = getPetMood(next);
  return next;
}

export function satisfyPetNeed(pet, needType, now = Date.now()) {
  const careActionByNeed = {
    hunger: 'feed',
    cleanliness: 'clean',
    play: 'play',
    energy: 'rest',
    connection: 'companion',
    dressUp: 'dressUp',
  };
  const careAction = careActionByNeed[needType] || needType;
  const recovery = PET_NEED_CONFIG.careRecovery[careAction];
  if (!recovery) {
    throw new RangeError(`Unknown pet care action: ${needType}`);
  }

  const next = normalizePetNeeds(pet);
  for (const [type, amount] of Object.entries(recovery)) {
    const beforeValue = next.needs[type];
    const afterValue = clampNeed(beforeValue + amount);
    next.needs[type] = afterValue;
    if (amount > 0) next.lastSatisfiedAt[type] = now;
    appendNeedEvent(next, {
      id: makeId('need'), needType: type, beforeValue, afterValue, cause: careAction, createdAt: now,
    });
  }

  if (careAction === 'dressUp') {
    next.dressUpInterest = { state: 'casual', lastPromptAt: now };
  }
  next.affection = Math.min(100, (Number(next.affection) || 0) + (careAction === 'companion' ? 4 : 2));
  next.animationState = CARE_ANIMATIONS[careAction];
  next.lastInteractionAt = now;
  next.mood = getPetMood(next);
  return next;
}

export function triggerDressUpInterest(pet, now = Date.now()) {
  const next = copyPet(pet);
  next.dressUpInterest = { state: 'wants_to_choose', lastPromptAt: now };
  next.animationState = 'look_at_wardrobe';
  return next;
}

export function choosePetCosmetic(pet, cosmeticId, now = Date.now()) {
  if (!cosmeticId) throw new TypeError('cosmeticId is required');
  const next = changeOutfit(pet, [cosmeticId], now);
  next.affection = Math.min(100, (Number(next.affection) || 0) + 2);
  return next;
}

export function removePetCosmetic(pet, now = Date.now()) {
  return changeOutfit(pet, [], now);
}

function changeOutfit(pet, equippedCosmetics, now) {
  const next = copyPet(pet);
  next.equippedCosmetics = equippedCosmetics;
  next.dressUpInterest = { state: 'casual', lastPromptAt: now };
  next.animationState = 'happy';
  next.lastInteractionAt = now;
  return next;
}

export function getPetInteractionNeed(pet, { now = Date.now(), remindersEnabled = true, threshold = PET_NEED_CONFIG.reminderThreshold, skippedNeeds = [] } = {}) {
  if (!pet || !remindersEnabled) return null;
  const skipped = new Set(skippedNeeds);
  const candidates = Object.entries(pet.needs || {})
    .filter(([type, value]) => value < threshold && !skipped.has(type))
    .filter(([type]) => {
      const lastSatisfied = pet.lastSatisfiedAt?.[type] || 0;
      return now - lastSatisfied >= PET_NEED_CONFIG.reminderCooldownMs;
    })
    .sort((left, right) => left[1] - right[1]);

  if (candidates.length > 0) return candidates[0][0];
  if (pet.dressUpInterest?.state === 'wants_to_choose' && !skipped.has('dressUp')) return 'dressUp';
  return null;
}

export function migratePetRecord(rawPet) {
  if (!rawPet || typeof rawPet !== 'object') {
    throw new TypeError('Pet record must be an object');
  }
  const species = PET_SPECIES[rawPet.species] ? rawPet.species : 'puppy';
  return {
    ...createPet(species, rawPet.name || PET_SPECIES[species].name, rawPet.createdAt || Date.now()),
    ...rawPet,
    species,
    needs: { ...DEFAULT_NEEDS, ...(rawPet.needs || {}) },
    needAccumulatorMs: Math.max(0, Number(rawPet.needAccumulatorMs) || 0),
    lastSatisfiedAt: { ...(rawPet.lastSatisfiedAt || {}) },
    dressUpInterest: { state: 'none', ...(rawPet.dressUpInterest || {}) },
    equippedCosmetics: Array.isArray(rawPet.equippedCosmetics) ? [...rawPet.equippedCosmetics] : [],
    needEvents: Array.isArray(rawPet.needEvents) ? rawPet.needEvents.slice(-MAX_EVENT_HISTORY) : [],
  };
}
