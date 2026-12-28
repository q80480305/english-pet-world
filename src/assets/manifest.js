/** Curated game-art manifest. All asset URLs resolve locally. */
export const petSpecies = ['puppy', 'cat', 'rabbit', 'hamster', 'turtle', 'bird'];
export const petAnimationStates = ['idle', 'happy', 'comfort', 'eat', 'sleep', 'play', 'wash', 'celebrate'];

const vocabularyKeys = [
  'book', 'ball', 'teacher', 'boy', 'girl', 'chair', 'table', 'tree', 'fish', 'crayon',
  'banana', 'shoe', 'hello', 'sleep', 'jump', 'cat', 'apple', 'pet-food', 'water', 'brush',
  'towel', 'soap', 'hat', 'blue-hat', 'red-hat', 'bed', 'blanket', 'toy', 'star', 'heart',
  'coin', 'food', 'happy', 'sad', 'wave', 'school', 'sun', 'dog', 'rabbit', 'turtle', 'bird',
  'hamster', 'yes', 'no', 'name', 'goodbye', 'clap',
];

// Illustrated play objects are kept in the same local manifest as the
// vocabulary cards so screens can swap artwork without changing game logic.
const toyKeys = ['ball', 'book', 'blue-hat', 'crayon', 'fish', 'hat', 'heart', 'pet-food', 'red-hat', 'ribbon', 'shop', 'soap', 'star', 'sun', 'towel', 'tree', 'water', 'brush', 'coin', 'banana', 'shoe'];
const vectorToyKeys = new Set(['banana', 'shoe']);

const vocabularyIllustrations = {
  cat: '/assets/pets/sprites/cat-idle.png',
  dog: '/assets/pets/sprites/puppy-idle.png',
  rabbit: '/assets/pets/sprites/rabbit-idle.png',
  turtle: '/assets/pets/sprites/turtle-idle.png',
  bird: '/assets/pets/sprites/bird-idle.png',
  hamster: '/assets/pets/sprites/hamster-idle.png',
  happy: '/assets/pets/sprites/puppy-happy.png',
  sleep: '/assets/pets/sprites/puppy-sleep.png',
};

const iconKeys = [
  'paw', 'feed', 'clean', 'play', 'dress', 'learn', 'home', 'wardrobe', 'shop', 'collection',
  'parents', 'speaker', 'pause', 'back', 'close', 'check', 'heart', 'energy', 'connection',
  'sleep', 'coin', 'star',
];

const assetBaseUrl = import.meta.env?.BASE_URL ?? '/';
const publicAssetUrl = (path) => assetBaseUrl + path.replace(/^\//, '');
const raster = (group, key) => publicAssetUrl('/assets/raster/' + group + '/' + key + '.webp');

export const toyAssets = Object.fromEntries(
  toyKeys.map((key) => [key, vectorToyKeys.has(key) ? raster('toys', key) : publicAssetUrl('/assets/toys/' + key + '.webp')]),
);

export const vocabularyAssets = Object.fromEntries(
  vocabularyKeys.map((key) => {
    if (vocabularyIllustrations[key]) return [key, publicAssetUrl(vocabularyIllustrations[key])];
    // The care item is a cup. The word card shows a drop of water.
    if (key !== 'water' && toyAssets[key]) return [key, toyAssets[key]];
    return [key, raster('vocabulary', key)];
  }),
);

export const iconAssets = Object.fromEntries(
  iconKeys.map((key) => [key, raster('icons', key)]),
);

export const petAssets = Object.fromEntries(
  petSpecies.map((species) => [species, Object.fromEntries(
    petAnimationStates.map((state) => [state, `/assets/pets/${species}-${state}.svg`]),
  )]),
);

for (const species of petSpecies) {
  for (const state of petAnimationStates) petAssets[species][state] = publicAssetUrl(petAssets[species][state]);
}

const speciesAliases = { dog: 'puppy', kitten: 'cat', bunny: 'rabbit' };
const stateAliases = {
  sad: 'comfort',
  groom: 'wash',
  'wash/groom': 'wash',
  sleeping: 'sleep',
  eating: 'eat',
  playing: 'play',
};

/** Return a state-specific local pet image, with an idle fallback. */
export function petAsset(species = 'puppy', state = 'idle') {
  const normalizedSpecies = speciesAliases[species] || species;
  const normalizedState = stateAliases[state] || state;
  return petAssets[normalizedSpecies]?.[normalizedState] || petAssets.puppy.idle;
}

const petSpriteStateAliases = {
  idle: 'idle',
  happy: 'happy',
  celebrate: 'happy',
  comfort: 'happy',
  eat: 'happy',
  play: 'happy',
  wash: 'happy',
  surprised: 'surprised',
  sleep: 'sleep',
};

export function petSpritePose(state) {
  return petSpriteStateAliases[state] || 'idle';
}

/** Return one of the provided atlas poses with a safe idle fallback. */
export function petSpriteAsset(species = 'puppy', state = 'idle') {
  const normalizedSpecies = speciesAliases[species] || species;
  const safeSpecies = petSpecies.includes(normalizedSpecies) ? normalizedSpecies : 'puppy';
  const pose = stateAliases[state] || state;
  if (['eat', 'wash', 'comfort', 'play', 'celebrate'].includes(pose)) return petAsset(safeSpecies, pose);
  const spriteState = petSpritePose(pose);
  return publicAssetUrl('/assets/pets/sprites/' + safeSpecies + '-' + spriteState + '.png');
}

/** Resolve vocabulary, icon, or dot-separated pet asset keys. */
export function assetUrl(key) {
  if (!key) return vocabularyAssets.star;
  if (key.startsWith('/assets/')) return publicAssetUrl(key);
  if (key.startsWith('toy.')) return toyAssets[key.slice(4)] || toyAssets.star;
  if (key.startsWith('vocabulary.')) return vocabularyAssets[key.slice(11)] || vocabularyAssets.star;
  if (key.startsWith('pet.')) {
    const [, species, state] = key.split('.');
    return petAsset(species, state);
  }
  if (key.startsWith('icon.')) return iconAssets[key.slice(5)] || iconAssets.paw;
  const normalizedKey = key.replace(/^vocabulary\./, '').replaceAll('_', '-');
  return vocabularyAssets[normalizedKey] || toyAssets[normalizedKey] || vocabularyAssets.star;
}

export const assetManifest = {
  ...Object.fromEntries(Object.entries(toyAssets).map(([key, url]) => [
    key,
    { key, url, kind: 'illustration', fallback: 'star' },
  ])),
  ...Object.fromEntries(Object.entries(vocabularyAssets).map(([key, url]) => [
    key,
    { key, url, kind: 'vocabulary', fallback: 'star' },
  ])),
  ...Object.fromEntries(Object.entries(iconAssets).map(([key, url]) => [
    `icon.${key}`,
    { key: `icon.${key}`, url, kind: 'icon', fallback: 'icon.paw' },
  ])),
  ...Object.fromEntries(petSpecies.flatMap((species) => petAnimationStates.map((state) => {
    const key = `pet.${species}.${state}`;
    return [key, { key, url: petAsset(species, state), kind: 'pet', fallback: `pet.${species}.idle` }];
  }))),
};

export default assetManifest;
